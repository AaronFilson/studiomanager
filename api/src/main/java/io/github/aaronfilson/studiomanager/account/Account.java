package io.github.aaronfilson.studiomanager.account;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * A person, as known to the identity provider. Global rather than per-studio, because one person
 * can belong to several studios. Written by {@link AccountService}'s upsert.
 */
// Hibernate reads and writes the mapped fields by reflection; some have no Java reader
@SuppressWarnings("UnusedVariable")
@Entity
@Table(name = "account")
class Account {

  @Id private UUID id;

  private String issuer;

  private String subject;

  private @Nullable String displayName;

  private @Nullable String email;

  private Instant createdAt;

  private Instant updatedAt;

  private @Nullable Instant deactivatedAt;

  protected Account() {}

  UUID id() {
    return id;
  }

  String issuer() {
    return issuer;
  }

  @Nullable String displayName() {
    return displayName;
  }

  @Nullable String email() {
    return email;
  }

  /** When the person switched the account off, or null while it is on (ADR 28). */
  @Nullable Instant deactivatedAt() {
    return deactivatedAt;
  }

  boolean hasProfile(@Nullable String displayName, @Nullable String email) {
    return Objects.equals(this.displayName, displayName) && Objects.equals(this.email, email);
  }
}
