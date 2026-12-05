variable "environment" {
  description = "Short environment name. Kept short because it is part of globally unique names with tight length limits (Key Vault: 24 characters)."
  type        = string

  validation {
    condition     = can(regex("^[a-z]{2,5}$", var.environment))
    error_message = "Use 2-5 lowercase letters, e.g. dev or prod."
  }
}

variable "location" {
  type    = string
  default = "westus"
}

variable "static_web_app_location" {
  description = "Static Web Apps is offered in fewer regions (for example westus2, centralus, eastus2, westeurope, eastasia)."
  type        = string
  default     = "westus2"
}

variable "web_custom_domain" {
  description = "Custom hostname for the web Static Web App (for example studiomanager.glazecalcapp.com). Requires a DNS CNAME pointing to static_web_app_hostname before applying. Null: default azurestaticapps.net hostname only."
  type        = string
  default     = null

  validation {
    condition     = var.web_custom_domain == null || can(regex("^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$", var.web_custom_domain))
    error_message = "Must be a lowercase hostname (e.g. studiomanager.glazecalcapp.com) with no scheme or path, or null."
  }
}

variable "communication_data_location" {
  description = "Where Communication Services keeps email data at rest. A geography, not a region."
  type        = string
  default     = "United States"
}

variable "email_custom_domain" {
  description = "The domain to send email from, once chosen (docs/runbooks/email-domain.md). Null: the Azure-managed domain only."
  type        = string
  default     = null
}

variable "email_send_from_custom_domain" {
  description = "Send from email_custom_domain. Turn on in a second apply, after Azure shows the domain verified."
  type        = bool
  default     = false
}

variable "api_image" {
  description = "Image used only when the Container App and job are first created. CI rolls later images after migrations."
  type        = string
  default     = "ghcr.io/aaronfilson/studiomanager-api:main"
}

variable "entra_external_tenant_id" {
  description = "From `terraform output env_tfvars` in infra/identity."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$", var.entra_external_tenant_id))
    error_message = "Must be a GUID. Copy it from the infra/identity outputs."
  }
}

variable "entra_external_tenant_subdomain" {
  description = "From `terraform output env_tfvars` in infra/identity."
  type        = string

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.entra_external_tenant_subdomain))
    error_message = "Must be the tenant's domain prefix. Copy it from the infra/identity outputs."
  }
}

variable "entra_api_client_id" {
  description = "From `terraform output env_tfvars` in infra/identity."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$", var.entra_api_client_id))
    error_message = "Must be a GUID. Copy it from the infra/identity outputs."
  }
}

variable "entra_web_client_id" {
  description = "From `terraform output env_tfvars` in infra/identity."
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$", var.entra_web_client_id))
    error_message = "Must be a GUID. Copy it from the infra/identity outputs."
  }
}

variable "db_admin_group" {
  description = "From `terraform output db_admin_groups` in infra/bootstrap: the people who are Postgres Entra admins."
  type = object({
    object_id    = string
    display_name = string
  })

  validation {
    condition     = can(regex("^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$", var.db_admin_group.object_id))
    error_message = "object_id must be a GUID. Copy it from the infra/bootstrap outputs."
  }
}

variable "github_sign_in" {
  description = "The GitHub sign-in bridge (ADR 20, docs/runbooks/github-sign-in.md). Off by default; turn it on only after its three Key Vault secrets exist. github_client_id is the GitHub OAuth app's client ID; entra_client_id is the ID Entra's custom OIDC identity provider uses with the bridge."
  type = object({
    enabled          = bool
    github_client_id = optional(string, "")
    entra_client_id  = optional(string, "studiomanager-entra")
  })
  default = {
    enabled = false
  }

  validation {
    condition     = !var.github_sign_in.enabled || length(var.github_sign_in.github_client_id) > 0
    error_message = "Set github_sign_in.github_client_id (the GitHub OAuth app's client ID) to turn the bridge on."
  }
}

variable "bridge_image" {
  description = "Bridge image used only when its Container App is first created. CI rolls later images."
  type        = string
  default     = "ghcr.io/aaronfilson/studiomanager-auth:main"
}

variable "mcp_oauth" {
  description = "Phase 2 OAuth 2.1 authorization server for MCP on the GitHub sign-in bridge (ADR 26, docs/runbooks/github-sign-in.md). Off by default; requires github_sign_in.enabled = true."
  type = object({
    enabled                      = bool
    scopes                       = optional(string, "read,propose")
    pre_registered_client_id     = optional(string, "")
    pre_registered_redirect_uris = optional(list(string), [])
  })
  default = {
    enabled = false
  }

  validation {
    condition     = !var.mcp_oauth.enabled || var.github_sign_in.enabled
    error_message = "MCP OAuth runs on the GitHub sign-in bridge: set github_sign_in.enabled = true before turning mcp_oauth.enabled on."
  }
}

variable "invoice_demo_studio_id" {
  description = "The demo studio, for which the platform-paid invoice readers are on until the admin page says otherwise. Empty: no studio."
  type        = string
  default     = ""

  validation {
    condition     = var.invoice_demo_studio_id == "" || can(regex("^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$", var.invoice_demo_studio_id))
    error_message = "Must be a studio's id (a GUID), or empty."
  }
}

variable "google_invoice_reader" {
  description = "From `terraform output api_env` in infra/gcp. Empty values leave the Google Document AI reader off."
  type = object({
    location                   = string
    processor_name             = string
    workload_identity_audience = string
    service_account_email      = string
    azure_token_scope          = string
  })
  default = {
    location                   = ""
    processor_name             = ""
    workload_identity_audience = ""
    service_account_email      = ""
    azure_token_scope          = ""
  }
}

variable "api_min_replicas" {
  type    = number
  default = 0
}
