package io.github.aaronfilson.studiomanager.studio;

import io.github.aaronfilson.studiomanager.platform.tenancy.MemberRole;
import io.github.aaronfilson.studiomanager.platform.tenancy.StudioRole;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * A person in the studio the request is bound to.
 *
 * @param role their role's base
 * @param roleId the role row they hold: a system role or a custom one (plan 21, lane R7)
 * @param roleName that role's name in the studio, such as {@code Staff} or {@code Kiln tech}
 * @param deactivated true while they have their account switched off (ADR 28): still a member, with
 *     the same role, but unable to sign in until they reactivate
 */
public record MemberView(
    UUID accountId,
    @Nullable String displayName,
    StudioRole role,
    UUID roleId,
    String roleName,
    Instant joinedAt,
    boolean deactivated) {

  /** The role they hold, for asking what it gives them. */
  public MemberRole memberRole() {
    return new MemberRole(role, roleId);
  }
}
