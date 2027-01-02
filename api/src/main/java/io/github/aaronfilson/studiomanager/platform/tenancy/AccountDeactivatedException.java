package io.github.aaronfilson.studiomanager.platform.tenancy;

import org.springframework.security.access.AccessDeniedException;

/**
 * The caller, or the person their token acts for, has deactivated their account (ADR 28). A 403
 * with its own problem code, {@code account-deactivated}, so the apps can offer to reactivate
 * rather than show "not allowed".
 */
public class AccountDeactivatedException extends AccessDeniedException {

  private static final long serialVersionUID = 1L;

  public AccountDeactivatedException(String message) {
    super(message);
  }
}
