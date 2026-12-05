data "azurerm_client_config" "current" {}

# Created by infra/bootstrap, so the CI identities' rights can be scoped to it.
data "azurerm_resource_group" "env" {
  name = "rg-studiomanager-${var.environment}"
}

locals {
  name = "studiomanager-${var.environment}"

  # Short, stable suffix for globally unique names.
  suffix = substr(sha1("${data.azurerm_client_config.current.subscription_id}-${var.environment}"), 0, 6)

  tags = {
    app          = "studiomanager"
    env          = var.environment
    "managed-by" = "terraform"
  }

  default_web_origin = "https://${azurerm_static_web_app.web.default_host_name}"
  web_origin         = var.web_custom_domain != null ? "https://${var.web_custom_domain}" : local.default_web_origin
  web_cors_origins   = distinct([local.web_origin, local.default_web_origin])
  issuer_uri         = "https://${var.entra_external_tenant_id}.ciamlogin.com/${var.entra_external_tenant_id}/v2.0"
}

# --- Identities ---------------------------------------------------------------------------
# User-assigned rather than system-assigned so they exist before the app does: Postgres needs
# the migrator as an admin, and role assignments need the API's principal, before first deploy.

resource "azurerm_user_assigned_identity" "api" {
  name                = "id-${local.name}-api"
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.location
  tags                = local.tags
}

resource "azurerm_user_assigned_identity" "migrator" {
  name                = "id-${local.name}-migrator"
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.location
  tags                = local.tags
}

# --- Data and platform --------------------------------------------------------------------

module "platform" {
  source = "../../modules/platform"

  name                = local.name
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.location
  tags                = local.tags
}

module "postgres" {
  source = "../../modules/postgres"

  server_name         = "psql-${local.name}-${local.suffix}"
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.location
  tenant_id           = data.azurerm_client_config.current.tenant_id
  migrator_identity = {
    principal_id = azurerm_user_assigned_identity.migrator.principal_id
    name         = azurerm_user_assigned_identity.migrator.name
  }
  admin_group = var.db_admin_group
  tags        = local.tags
}

module "storage" {
  source = "../../modules/storage"

  account_name         = "ststudiomgr${var.environment}${local.suffix}"
  resource_group_name  = data.azurerm_resource_group.env.name
  location             = var.location
  containers           = ["piece-photos"]
  cors_allowed_origins = local.web_cors_origins
  tags                 = local.tags
}

module "email" {
  source = "../../modules/email"

  communication_service_name = "acs-${local.name}-${local.suffix}"
  email_service_name         = "ecs-${local.name}"
  resource_group_name        = data.azurerm_resource_group.env.name
  data_location              = var.communication_data_location
  custom_domain              = var.email_custom_domain
  send_from_custom_domain    = var.email_send_from_custom_domain
  tags                       = local.tags
}

module "document_intelligence" {
  source = "../../modules/document_intelligence"

  name                = "di-${local.name}-${local.suffix}"
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.location
  tags                = local.tags
}

module "key_vault" {
  source = "../../modules/key_vault"

  name                = "kv-studiomgr-${var.environment}-${local.suffix}"
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.location
  tenant_id           = data.azurerm_client_config.current.tenant_id
  tags                = local.tags
}

# --- Web and API --------------------------------------------------------------------------

resource "azurerm_static_web_app" "web" {
  name                = "stapp-${local.name}"
  resource_group_name = data.azurerm_resource_group.env.name
  location            = var.static_web_app_location
  sku_tier            = "Free"
  sku_size            = "Free"
  tags                = local.tags
}

# Requires the DNS CNAME (<web_custom_domain> -> default_host_name) to exist before applying.
resource "azurerm_static_web_app_custom_domain" "web" {
  count = var.web_custom_domain != null ? 1 : 0

  static_web_app_id = azurerm_static_web_app.web.id
  domain_name       = var.web_custom_domain
  validation_type   = "cname-delegation"
}

# Keys that encrypt secrets the app stores (webhook signing secrets, studios' AI keys). They live
# in Terraform state, which is in Entra-only storage, and reach the app as Container App secrets.
# A bare key is key version 1; to rotate, see docs/adr/0023 and the keyring format.
resource "random_bytes" "webhook_secret_key" {
  length = 32
}

resource "random_bytes" "ai_key_encryption_key" {
  length = 32
}

module "api" {
  source = "../../modules/api"

  name                         = local.name
  resource_group_name          = data.azurerm_resource_group.env.name
  location                     = var.location
  container_app_environment_id = module.platform.container_app_environment_id
  image                        = var.api_image
  min_replicas                 = var.api_min_replicas

  api_identity = {
    id        = azurerm_user_assigned_identity.api.id
    client_id = azurerm_user_assigned_identity.api.client_id
    name      = azurerm_user_assigned_identity.api.name
  }
  migrator_identity = {
    id        = azurerm_user_assigned_identity.migrator.id
    client_id = azurerm_user_assigned_identity.migrator.client_id
    name      = azurerm_user_assigned_identity.migrator.name
  }

  db_host                                = module.postgres.fqdn
  db_name                                = module.postgres.database_name
  auth_issuer_uri                        = local.issuer_uri
  auth_audience                          = var.entra_api_client_id
  cors_allowed_origins                   = local.web_cors_origins
  blob_endpoint                          = module.storage.primary_blob_endpoint
  web_origin                             = local.web_origin
  mail_acs_endpoint                      = module.email.endpoint
  mail_from                              = module.email.sender_address
  application_insights_connection_string = module.platform.application_insights_connection_string
  webhook_secret_key                     = random_bytes.webhook_secret_key.base64
  ai_key_encryption_key                  = random_bytes.ai_key_encryption_key.base64
  invoice_reader_env                     = local.invoice_reader_env
  mcp_oauth_env                          = local.mcp_oauth_env
  tags                                   = local.tags
}

# The platform-paid invoice readers (docs/planning/20, "Invoice readers"). Azure's endpoint comes
# from the module above; Google's values come from `terraform output api_env` in infra/gcp, which
# the owner applies by hand. Blank values leave a reader off.
locals {
  invoice_reader_env = {
    STUDIOMANAGER_INVOICES_AZURE_ENDPOINT           = module.document_intelligence.endpoint
    STUDIOMANAGER_INVOICES_DEMO_STUDIO_ID           = var.invoice_demo_studio_id
    STUDIOMANAGER_INVOICES_GOOGLE_LOCATION          = var.google_invoice_reader.location
    STUDIOMANAGER_INVOICES_GOOGLE_PROCESSOR_NAME    = var.google_invoice_reader.processor_name
    STUDIOMANAGER_INVOICES_GOOGLE_WIF_AUDIENCE      = var.google_invoice_reader.workload_identity_audience
    STUDIOMANAGER_INVOICES_GOOGLE_SERVICE_ACCOUNT   = var.google_invoice_reader.service_account_email
    STUDIOMANAGER_INVOICES_GOOGLE_AZURE_TOKEN_SCOPE = var.google_invoice_reader.azure_token_scope
  }

  # Derived from the Container Apps environment domain (rather than module.api.url) so
  # module.github_bridge and module.api stay acyclic when MCP OAuth connects them.
  api_origin        = "https://ca-${local.name}-api.${module.platform.container_app_environment_default_domain}"
  mcp_oauth_enabled = var.github_sign_in.enabled && var.mcp_oauth.enabled

  mcp_oauth_env = local.mcp_oauth_enabled ? {
    STUDIOMANAGER_MCP_OAUTH_ISSUER   = module.github_bridge[0].issuer
    STUDIOMANAGER_MCP_OAUTH_AUDIENCE = local.api_origin
  } : {}
}

# --- GitHub sign-in bridge (ADR 20) -------------------------------------------------------
# Off until var.github_sign_in.enabled; see docs/runbooks/github-sign-in.md.

module "github_bridge" {
  source = "../../modules/github_bridge"
  count  = var.github_sign_in.enabled ? 1 : 0

  name                                     = local.name
  resource_group_name                      = data.azurerm_resource_group.env.name
  location                                 = var.location
  container_app_environment_id             = module.platform.container_app_environment_id
  container_app_environment_default_domain = module.platform.container_app_environment_default_domain
  image                                    = var.bridge_image
  key_vault_id                             = module.key_vault.id
  key_vault_uri                            = module.key_vault.vault_uri
  github_client_id                         = var.github_sign_in.github_client_id
  entra_client_id                          = var.github_sign_in.entra_client_id
  # Entra External ID's federation callbacks, by tenant ID and by initial domain
  entra_redirect_uris = [
    "https://${var.entra_external_tenant_subdomain}.ciamlogin.com/${var.entra_external_tenant_id}/federation/oauth2",
    "https://${var.entra_external_tenant_subdomain}.ciamlogin.com/${var.entra_external_tenant_subdomain}.onmicrosoft.com/federation/oauth2",
  ]
  mcp_enabled                      = local.mcp_oauth_enabled
  mcp_allowed_resources            = local.mcp_oauth_enabled ? [local.api_origin] : []
  mcp_scopes                       = var.mcp_oauth.scopes
  mcp_pre_registered_client_id     = local.mcp_oauth_enabled ? var.mcp_oauth.pre_registered_client_id : ""
  mcp_pre_registered_redirect_uris = local.mcp_oauth_enabled ? var.mcp_oauth.pre_registered_redirect_uris : []
  tags                             = local.tags
}

# --- Data-plane access for the API identity -----------------------------------------------
# principal_type must be set: the deploy identity's role-assignment rights are conditioned on
# it (see infra/bootstrap), and the condition can't match an assignment that omits it.

resource "azurerm_role_assignment" "api_blob" {
  scope                            = module.storage.id
  role_definition_name             = "Storage Blob Data Contributor"
  principal_id                     = azurerm_user_assigned_identity.api.principal_id
  principal_type                   = "ServicePrincipal"
  skip_service_principal_aad_check = true
}

resource "azurerm_role_assignment" "api_key_vault" {
  scope                            = module.key_vault.id
  role_definition_name             = "Key Vault Secrets User"
  principal_id                     = azurerm_user_assigned_identity.api.principal_id
  principal_type                   = "ServicePrincipal"
  skip_service_principal_aad_check = true
}

# Lets the API read invoices with Document Intelligence as itself, with no key
resource "azurerm_role_assignment" "api_document_intelligence" {
  scope                            = module.document_intelligence.id
  role_definition_name             = "Cognitive Services User"
  principal_id                     = azurerm_user_assigned_identity.api.principal_id
  principal_type                   = "ServicePrincipal"
  skip_service_principal_aad_check = true
}

# Lets the API send email with its own identity. The custom role is defined in infra/bootstrap,
# and assigned directly to the identity: Communication Services doesn't honour group assignments
# for managed identities.
resource "azurerm_role_assignment" "api_email" {
  scope                            = module.email.communication_service_id
  role_definition_name             = "Studio Manager Email Sender"
  principal_id                     = azurerm_user_assigned_identity.api.principal_id
  principal_type                   = "ServicePrincipal"
  skip_service_principal_aad_check = true
}
