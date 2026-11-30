package io.github.aaronfilson.studiomanager;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIf;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * Starts the application under the {@code migrate} and {@code sweep} profiles ({@code
 * spring.main.web-application-type: none}), matching the Azure Container App jobs ({@code
 * caj-*-migrate} and {@code caj-*-sweep}). Catches any non-web bean wiring failure, Flyway callback
 * failure, or sweep failure before deploy-dev runs.
 */
@EnabledIf(
    value = "io.github.aaronfilson.studiomanager.DockerAvailability#dockerAvailableOrCi",
    disabledReason = "Integration tests need Docker")
class JobProfilesStartTests {

  @Test
  void migrateAndSweepNonWebJobsRunAndExitZero() {
    PostgreSQLContainer postgres = TestcontainersConfiguration.postgres();
    String jdbcUrl = TestcontainersConfiguration.createDatabase();
    String storageConnectionString = TestcontainersConfiguration.storageConnectionString();

    ConfigurableApplicationContext migrateContext =
        new SpringApplicationBuilder(StudioManagerApplication.class)
            .profiles("test", "migrate")
            .run(
                "--spring.datasource.url=" + jdbcUrl,
                "--spring.datasource.username=" + postgres.getUsername(),
                "--spring.datasource.password=" + postgres.getPassword(),
                "--spring.flyway.user=" + postgres.getUsername(),
                "--spring.flyway.password=" + postgres.getPassword(),
                "--spring.flyway.placeholders.apiPrincipal=studiomanager_app",
                "--studiomanager.storage.connection-string=" + storageConnectionString,
                "--studiomanager.mail.sender=log");
    assertThat(SpringApplication.exit(migrateContext)).isZero();

    ConfigurableApplicationContext sweepContext =
        new SpringApplicationBuilder(StudioManagerApplication.class)
            .profiles("test", "sweep")
            .run(
                "--spring.datasource.url=" + jdbcUrl,
                "--spring.datasource.username=studiomanager_app",
                "--spring.datasource.password=studiomanager_app",
                "--spring.flyway.enabled=false",
                "--studiomanager.storage.connection-string=" + storageConnectionString,
                "--studiomanager.mail.sender=log");
    assertThat(SpringApplication.exit(sweepContext)).isZero();
  }
}
