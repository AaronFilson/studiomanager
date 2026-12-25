package io.github.aaronfilson.studiomanager.account;

import io.github.aaronfilson.studiomanager.platform.ConflictException;
import io.github.aaronfilson.studiomanager.platform.tenancy.TenantContext;
import io.github.aaronfilson.studiomanager.studio.StudioService;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * A person switching their own account off, and on again (ADR 28).
 *
 * <p>Deactivating is refused while it would leave a studio that other people use with no owner who
 * can still sign in. Which studios those are is the studio module's to say.
 */
@Component
class AccountDeactivation {

  private final AccountService accounts;
  private final StudioService studios;

  AccountDeactivation(AccountService accounts, StudioService studios) {
    this.accounts = accounts;
    this.studios = studios;
  }

  /**
   * Not one transaction, because the studios are each read in their own (see {@link
   * StudioService#studiosOnlyThisOwnerCanRun}), so the check and the switch aren't atomic. The
   * person undoes a deactivation by signing in, which is why that is acceptable here.
   */
  void deactivate(TenantContext caller) {
    List<String> leftWithoutAnOwner = studios.studiosOnlyThisOwnerCanRun(caller);
    if (!leftWithoutAnOwner.isEmpty()) {
      throw new ConflictException(
          "You're the only owner of %s. Make someone else an owner first, then deactivate."
              .formatted(String.join(" and ", leftWithoutAnOwner)));
    }
    accounts.deactivate(caller.accountId());
  }

  void reactivate(TenantContext caller) {
    accounts.reactivate(caller.accountId());
  }
}
