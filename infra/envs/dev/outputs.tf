# The deploy workflow reads these with `terraform output -json`; keep them non-sensitive.

output "resource_group_name" {
  value = data.azurerm_resource_group.env.name
}

output "api_url" {
  value = module.api.url
}

output "api_container_app_name" {
  value = module.api.container_app_name
}

output "migration_job_name" {
  value = module.api.migration_job_name
}

output "sweep_job_name" {
  value = module.api.sweep_job_name
}

output "bridge_container_app_name" {
  description = "The GitHub sign-in bridge's Container App, or empty while github_sign_in is off."
  value       = var.github_sign_in.enabled ? module.github_bridge[0].container_app_name : ""
}

output "bridge_issuer" {
  description = "The bridge's issuer, for Entra's custom OIDC identity provider; empty while github_sign_in is off."
  value       = var.github_sign_in.enabled ? module.github_bridge[0].issuer : ""
}

output "static_web_app_name" {
  value = azurerm_static_web_app.web.name
}

output "static_web_app_hostname" {
  value = azurerm_static_web_app.web.default_host_name
}

output "web_url" {
  description = "Public URL of the web app (custom domain when configured, otherwise the default Static Web Apps hostname)."
  value       = local.web_origin
}

output "api_identity_name" {
  description = "Its Postgres role name. Create it once with pgaadauth_create_principal (docs/runbooks/first-deploy.md)."
  value       = azurerm_user_assigned_identity.api.name
}

output "api_identity_principal_id" {
  description = "For infra/gcp: only this identity's tokens are exchanged for Google ones."
  value       = azurerm_user_assigned_identity.api.principal_id
}

output "migrator_identity_name" {
  value = azurerm_user_assigned_identity.migrator.name
}

output "postgres_fqdn" {
  value = module.postgres.fqdn
}

output "database_name" {
  value = module.postgres.database_name
}

output "db_admin_group_name" {
  value = var.db_admin_group.display_name
}

output "email_domain_dns_records" {
  description = "The DNS records to add for email_custom_domain, or null while none is set."
  value       = module.email.custom_domain_verification_records
}

output "web_build_env" {
  description = "Build-time settings for the web app (VITE_* variables are public by design)."
  value = {
    VITE_ENTRA_CLIENT_ID = var.entra_web_client_id
    # The tenant id must be in the path: External ID serves no OpenID metadata at the bare host
    VITE_ENTRA_AUTHORITY = "https://${var.entra_external_tenant_subdomain}.ciamlogin.com/${var.entra_external_tenant_id}/"
    VITE_API_SCOPES      = "api://${var.entra_api_client_id}/access_as_user"
    VITE_API_BASE_URL    = module.api.url
  }
}
