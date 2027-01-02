package io.github.aaronfilson.studiomanager.platform.tenancy;

import java.util.Optional;
import java.util.UUID;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Maps a validated access token to its account, creating the account the first time the person
 * signs in. Implemented by the account module; declared here so tenancy doesn't depend on it.
 */
@FunctionalInterface
public interface AccountResolver {

  UUID resolve(Jwt token);

  /**
   * As {@link #resolve}, and whether the person has deactivated the account (ADR 28), from the same
   * read. {@link TenantContextFilter} asks this on every signed-in request.
   */
  default Resolved resolveWithState(Jwt token) {
    return new Resolved(resolve(token), false);
  }

  /**
   * Looks up an existing person account for an MCP OAuth token subject without creating one (ADR
   * 26). Never matches a system account.
   */
  default Optional<UUID> findBySubject(String tokenIssuer, String subject) {
    return Optional.empty();
  }

  /**
   * Whether the person behind {@code accountId} has deactivated it. For the callers that arrive
   * with an account id rather than a sign-in token: API tokens and MCP tokens.
   */
  default boolean isDeactivated(UUID accountId) {
    return false;
  }

  /**
   * An account and whether it is switched off.
   *
   * @param deactivated true while the person has the account deactivated
   */
  record Resolved(UUID accountId, boolean deactivated) {}
}
