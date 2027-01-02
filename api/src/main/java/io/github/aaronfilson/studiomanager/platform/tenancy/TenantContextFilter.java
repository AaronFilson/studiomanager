package io.github.aaronfilson.studiomanager.platform.tenancy;

import io.github.aaronfilson.studiomanager.platform.telemetry.StudioTelemetry;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.EnumSet;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.http.server.PathContainer;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;

/**
 * Binds the {@link TenantContext} for an authenticated request.
 *
 * <p>Runs in the security filter chain after authorization. The studio comes from the URL ({@code
 * /api/v1/studios/{studioId}/...}) and is bound only once the caller's membership is confirmed, so
 * row-level security never sees a studio the caller doesn't belong to.
 *
 * <p>Every way of calling the API passes through here, so this is also the one place a deactivated
 * account is refused (ADR 28): a sign-in, an API token and an MCP token alike.
 */
public class TenantContextFilter extends OncePerRequestFilter {

  private static final PathPattern STUDIO_ROUTE =
      PathPatternParser.defaultInstance.parse("/api/v1/studios/{studioId}/**");
  private static final PathPattern STUDIO_AREA =
      PathPatternParser.defaultInstance.parse("/api/v1/studios/{studioId}/{area}/**");

  private final AccountResolver accounts;
  private final MembershipLookup memberships;
  private final RolePermissions rolePermissions;

  public TenantContextFilter(
      AccountResolver accounts, MembershipLookup memberships, RolePermissions rolePermissions) {
    this.accounts = accounts;
    this.memberships = memberships;
    this.rolePermissions = rolePermissions;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    TenantContext context;
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication instanceof JwtAuthenticationToken jwt) {
      AccountResolver.Resolved account = accounts.resolveWithState(jwt.getToken());
      if (account.deactivated() && !isOwnAccountRoute(request)) {
        throw new AccountDeactivatedException(
            "This account is deactivated. Reactivate it to carry on.");
      }
      TenantContext caller = TenantContext.forAccount(account.accountId());
      UUID studioId = studioIdFrom(request);
      context = studioId == null ? caller : inStudio(caller, studioId);
    } else if (authentication instanceof ApiTokenAuthentication token) {
      context = tokenContext(request, token.token());
    } else if (authentication instanceof McpOAuthAuthentication mcpToken) {
      context = mcpOAuthContext(request, mcpToken.token());
    } else {
      chain.doFilter(request, response);
      return;
    }
    try {
      TenantContext.callAs(
          context,
          () -> {
            StudioTelemetry.stampActiveSpan(context);
            chain.doFilter(request, response);
            return null;
          });
    } catch (ServletException | IOException | RuntimeException ex) {
      throw ex;
    } catch (Exception ex) {
      // chain.doFilter declares only the exceptions above
      throw new ServletException(ex);
    }
  }

  /**
   * A token works only in its own studio, only where {@link TokenPolicy} allows its scopes, and
   * only while its person holds {@code api_tokens.own} there. It holds what its person holds now
   * and its scopes allow ({@link TokenScope#allowedBy}), resolved on every request, so a change to
   * the person's role or their role's set applies to the token at once (plan 21 §5).
   */
  private TenantContext tokenContext(
      HttpServletRequest request, ApiTokenResolver.ResolvedToken token) {
    UUID studioId = studioIdFrom(request);
    if (studioId != null && !studioId.equals(token.studioId())) {
      throw new AccessDeniedException("This token works only in the studio it was made for.");
    }
    String area = studioId == null ? null : areaOf(request);
    String subPath = studioId == null || area == null ? null : subPathOf(request, studioId, area);
    TokenPolicy.refusal(token.scopes(), request.getMethod(), area, subPath)
        .ifPresent(why -> {
          throw new AccessDeniedException(why);
        });
    // A token is never more than its person, and a deactivated person can do nothing (ADR 28)
    if (accounts.isDeactivated(token.accountId())) {
      throw new AccountDeactivatedException(
          "This token's owner has deactivated their account. It works again once they reactivate.");
    }
    TenantContext person = inStudio(TenantContext.forAccount(token.accountId()), token.studioId());
    if (!person.holds(Permission.API_TOKENS_OWN)) {
      throw new AccessDeniedException(
          "This token's owner may no longer use API tokens in this studio.");
    }
    EnumSet<Permission> held = EnumSet.noneOf(Permission.class);
    held.addAll(person.permissions());
    held.retainAll(TokenScope.allowedBy(token.scopes()));
    return person.viaToken(token.tokenId()).withPermissions(held);
  }

  /**
   * An MCP OAuth token works only on {@code /api/v1/studios/{studioId}/mcp} for its bound {@code
   * studio_id}, and holds the caller's live permissions intersected with {@link
   * TokenScope#allowedBy} (ADR 26). Losing membership or {@code mcp.use} cuts access off on the
   * next request.
   */
  private TenantContext mcpOAuthContext(
      HttpServletRequest request, McpOAuthAuthentication.ResolvedMcpToken token) {
    UUID studioId = studioIdFrom(request);
    if (studioId == null || !"mcp".equals(areaOf(request))) {
      throw new AccessDeniedException("MCP OAuth tokens work only on the MCP endpoint.");
    }
    if (!studioId.equals(token.studioId())) {
      throw new AccessDeniedException("This token works only in the studio it was made for.");
    }
    TokenPolicy.refusal(token.scopes(), request.getMethod(), "mcp")
        .ifPresent(why -> {
          throw new AccessDeniedException(why);
        });
    UUID accountId =
        accounts
            .findBySubject(token.issuer(), token.subject())
            .orElseThrow(
                () -> new AccessDeniedException("No Studio Manager account matches this token."));
    if (accounts.isDeactivated(accountId)) {
      throw new AccountDeactivatedException(
          "Your Studio Manager account is deactivated. Sign in to the app and reactivate it.");
    }
    TenantContext person = inStudio(TenantContext.forAccount(accountId), token.studioId());
    if (!person.holds(Permission.MCP_USE)) {
      throw new AccessDeniedException("Your role in this studio doesn't include the MCP server.");
    }
    EnumSet<Permission> held = EnumSet.noneOf(Permission.class);
    held.addAll(person.permissions());
    held.retainAll(TokenScope.allowedBy(token.scopes()));
    return person.withPermissions(held);
  }

  /**
   * The caller in {@code studioId}, once their membership is confirmed, holding what their role and
   * duties there give them. The lookups run bound to the studio, so row-level security lets them
   * read its roles and duties.
   */
  private TenantContext inStudio(TenantContext caller, UUID studioId) {
    MemberRole role = roleIn(studioId, caller);
    // Bound at the role's base; a custom role's own set is what they hold
    TenantContext member = caller.inStudio(studioId, role.base());
    return TenantContext.callAs(member, () -> rolePermissions.resolve(member, role));
  }

  private static String areaOf(HttpServletRequest request) {
    String path = request.getRequestURI().substring(request.getContextPath().length());
    PathPattern.PathMatchInfo match = STUDIO_AREA.matchAndExtract(PathContainer.parsePath(path));
    // STUDIO_AREA always captures {area}, so a match always has it
    return match == null ? "" : match.getUriVariables().getOrDefault("area", "");
  }

  private static String subPathOf(HttpServletRequest request, UUID studioId, String area) {
    if (area.isEmpty()) {
      return "";
    }
    String path = request.getRequestURI().substring(request.getContextPath().length());
    String prefix = "/api/v1/studios/" + studioId + "/" + area;
    if (!path.regionMatches(true, 0, prefix, 0, prefix.length())) {
      return "";
    }
    String rest = path.substring(prefix.length());
    while (rest.endsWith("/")) {
      rest = rest.substring(0, rest.length() - 1);
    }
    return rest;
  }

  private MemberRole roleIn(UUID studioId, TenantContext caller) {
    return TenantContext.callAs(caller, () -> memberships.roleOf(caller.accountId(), studioId))
        .orElseThrow(() -> new AccessDeniedException("You are not a member of this studio."));
  }

  /**
   * What a deactivated person can still reach: their own account, to see that it is off and to
   * switch it back on (ADR 28). Everything else is refused, in a studio or out of one.
   */
  private static boolean isOwnAccountRoute(HttpServletRequest request) {
    String path = request.getRequestURI().substring(request.getContextPath().length());
    return switch (request.getMethod()) {
      case "GET" -> "/api/v1/me".equals(path);
      // Deactivating twice is harmless, so a retry isn't answered with "you're deactivated"
      case "POST" -> "/api/v1/me/reactivate".equals(path) || "/api/v1/me/deactivate".equals(path);
      default -> false;
    };
  }

  private static @Nullable UUID studioIdFrom(HttpServletRequest request) {
    String path = request.getRequestURI().substring(request.getContextPath().length());
    PathPattern.PathMatchInfo match = STUDIO_ROUTE.matchAndExtract(PathContainer.parsePath(path));
    if (match == null) {
      return null;
    }
    try {
      return UUID.fromString(match.getUriVariables().get("studioId"));
    } catch (IllegalArgumentException notAUuid) {
      // No tenant to bind; MVC rejects the malformed path variable with a 400
      return null;
    }
  }
}
