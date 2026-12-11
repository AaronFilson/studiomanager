package io.github.aaronfilson.studiomanager.platform.security;

import io.github.aaronfilson.studiomanager.platform.tenancy.AccountResolver;
import io.github.aaronfilson.studiomanager.platform.tenancy.ApiTokenAuthentication;
import io.github.aaronfilson.studiomanager.platform.tenancy.ApiTokenAuthenticationFilter;
import io.github.aaronfilson.studiomanager.platform.tenancy.ApiTokenResolver;
import io.github.aaronfilson.studiomanager.platform.tenancy.McpOAuthAuthentication;
import io.github.aaronfilson.studiomanager.platform.tenancy.MembershipLookup;
import io.github.aaronfilson.studiomanager.platform.tenancy.PlatformAdmin;
import io.github.aaronfilson.studiomanager.platform.tenancy.PlatformAdminFilter;
import io.github.aaronfilson.studiomanager.platform.tenancy.RolePermissions;
import io.github.aaronfilson.studiomanager.platform.tenancy.TenantContextFilter;
import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.authorization.AuthorityAuthorizationManager;
import org.springframework.security.authorization.AuthorizationManagers;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import tools.jackson.databind.json.JsonMapper;

/**
 * The API is an OAuth 2.0 resource server: it accepts Microsoft Entra External ID access tokens
 * (issuer and audience are validated from configuration) that carry the API's {@code
 * access_as_user} scope.
 */
@Configuration(proxyBeanMethods = false)
@ConditionalOnWebApplication
@EnableMethodSecurity
@EnableConfigurationProperties({
  SecurityConfiguration.CorsProperties.class,
  McpOAuthProperties.class
})
class SecurityConfiguration {

  static final String API_SCOPE = "SCOPE_access_as_user";

  /**
   * Dedicated chain for RFC 9728 Protected Resource Metadata (ADR 26). Keeping it off the {@code
   * oauth2ResourceServer} chain ensures Spring Security's default {@code
   * OAuth2ProtectedResourceMetadataEndpointFilter} does not preempt our controller (which returns
   * 404 when MCP OAuth is disabled and serves the configured MCP audience when enabled).
   */
  @Bean
  @Order(1)
  SecurityFilterChain mcpProtectedResourceMetadataSecurity(HttpSecurity http) {
    http.securityMatcher(
            "/.well-known/oauth-protected-resource",
            "/.well-known/oauth-protected-resource/api/v1/studios/*/mcp")
        .authorizeHttpRequests(requests ->
            requests
                .requestMatchers(
                    HttpMethod.GET,
                    "/.well-known/oauth-protected-resource",
                    "/.well-known/oauth-protected-resource/api/v1/studios/*/mcp")
                .permitAll()
                .anyRequest()
                .denyAll())
        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .cors(Customizer.withDefaults());
    return http.build();
  }

  @Bean
  @Order(2)
  SecurityFilterChain apiSecurity(
      HttpSecurity http,
      AccountResolver accounts,
      MembershipLookup memberships,
      RolePermissions rolePermissions,
      ApiTokenResolver apiTokens,
      McpOAuthProperties mcpOAuth,
      McpOAuthJwtVerifier mcpOAuthVerifier,
      JsonMapper json) {
    ProblemJsonSecurityHandler problems = new ProblemJsonSecurityHandler(json, mcpOAuth);
    DefaultBearerTokenResolver jwtBearer = new DefaultBearerTokenResolver();
    McpOAuthAuthenticationFilter mcpOAuthFilter =
        new McpOAuthAuthenticationFilter(mcpOAuth, mcpOAuthVerifier, problems, json);
    http.authorizeHttpRequests(requests ->
            requests
                .requestMatchers("/actuator/health/**", "/error")
                .permitAll()
                // Only people with the Platform.Admin app role; never an API token or MCP token
                // (ADR 24)
                .requestMatchers("/api/v1/admin/**")
                .access(
                    AuthorizationManagers.allOf(
                        AuthorityAuthorizationManager.hasAuthority(API_SCOPE),
                        AuthorityAuthorizationManager.hasAuthority(PlatformAdmin.AUTHORITY)))
                // MCP accepts Entra sign-in, personal API tokens, and MCP OAuth access tokens
                .requestMatchers("/api/v1/studios/*/mcp")
                .hasAnyAuthority(
                    API_SCOPE, ApiTokenAuthentication.AUTHORITY, McpOAuthAuthentication.AUTHORITY)
                // Regular REST endpoints never accept MCP OAuth access tokens (ADR 26)
                .requestMatchers("/api/**")
                .hasAnyAuthority(API_SCOPE, ApiTokenAuthentication.AUTHORITY)
                .anyRequest()
                .denyAll())
        .oauth2ResourceServer(oauth2 ->
            oauth2
                // Personal API tokens and MCP OAuth JWTs have their own filters before this one;
                // once one of them authenticates the request, skip Entra's bearer resolver.
                .bearerTokenResolver(request -> {
                  Authentication existing = SecurityContextHolder.getContext().getAuthentication();
                  if (existing instanceof ApiTokenAuthentication
                      || existing instanceof McpOAuthAuthentication) {
                    return null;
                  }
                  return jwtBearer.resolve(request);
                })
                .jwt(jwt -> jwt.jwtAuthenticationConverter(scopesAndAppRoles()))
                .authenticationEntryPoint(problems)
                .accessDeniedHandler(problems))
        .exceptionHandling(exceptions ->
            exceptions.authenticationEntryPoint(problems).accessDeniedHandler(problems))
        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        // Keep CsrfFilter active for any cookie-bearing request without an explicit Bearer header,
        // while allowing stateless Authorization: Bearer calls and cookie-less 401 challenges.
        .csrf(csrf ->
            csrf.requireCsrfProtectionMatcher(SecurityConfiguration::requiresCsrfProtection))
        .cors(Customizer.withDefaults())
        .addFilterBefore(
            new ApiTokenAuthenticationFilter(apiTokens, problems),
            BearerTokenAuthenticationFilter.class)
        .addFilterBefore(mcpOAuthFilter, BearerTokenAuthenticationFilter.class)
        .addFilterAfter(
            new TenantContextFilter(accounts, memberships, rolePermissions),
            AuthorizationFilter.class)
        .addFilterAfter(new PlatformAdminFilter(), TenantContextFilter.class);
    return http.build();
  }

  /**
   * Enforces CSRF tokens whenever a state-changing request carries browser cookies without an
   * explicit {@code Authorization: Bearer} credential. Legitimate API clients authenticate via the
   * {@code Authorization} header (which browsers never attach automatically cross-origin), while
   * cookie-less unauthenticated probes still reach the OAuth 2.0 entry point for {@code 401
   * WWW-Authenticate} discovery (RFC 9728).
   */
  private static boolean requiresCsrfProtection(HttpServletRequest request) {
    if (!CsrfFilter.DEFAULT_CSRF_MATCHER.matches(request)) {
      return false;
    }
    String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
    if (authorization != null && authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
      return false;
    }
    return request.getHeader(HttpHeaders.COOKIE) != null
        || (request.getCookies() != null && request.getCookies().length > 0);
  }

  /**
   * Authorities from the access token: its scopes ({@code scp}) as {@code SCOPE_...}, as Spring's
   * default does, and its app roles ({@code roles}) as {@code APPROLE_...}.
   */
  static JwtAuthenticationConverter scopesAndAppRoles() {
    JwtGrantedAuthoritiesConverter scopes = new JwtGrantedAuthoritiesConverter();
    JwtGrantedAuthoritiesConverter appRoles = new JwtGrantedAuthoritiesConverter();
    appRoles.setAuthoritiesClaimName("roles");
    appRoles.setAuthorityPrefix("APPROLE_");
    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(token -> {
      List<GrantedAuthority> authorities = new ArrayList<>(scopes.convert(token));
      authorities.addAll(appRoles.convert(token));
      return authorities;
    });
    return converter;
  }

  @Bean
  CorsConfigurationSource corsConfigurationSource(CorsProperties properties) {
    CorsConfiguration cors = new CorsConfiguration();
    cors.setAllowedOrigins(properties.allowedOrigins());
    cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE"));
    cors.setAllowedHeaders(List.of(HttpHeaders.AUTHORIZATION, HttpHeaders.CONTENT_TYPE));
    // Content-Disposition carries a download's file name, such as the studio export's
    cors.setExposedHeaders(List.of(HttpHeaders.LOCATION, HttpHeaders.CONTENT_DISPOSITION));
    cors.setMaxAge(3600L);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", cors);
    return source;
  }

  /**
   * @param allowedOrigins origins of the web app, for example the Static Web App's URL
   */
  @ConfigurationProperties("studiomanager.cors")
  record CorsProperties(List<String> allowedOrigins) {}
}
