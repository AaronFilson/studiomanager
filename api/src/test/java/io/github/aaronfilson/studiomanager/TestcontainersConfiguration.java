package io.github.aaronfilson.studiomanager;

import com.azure.storage.blob.BlobServiceClientBuilder;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Duration;
import java.util.UUID;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import org.testcontainers.utility.MountableFile;

/**
 * Shared PostgreSQL 18 and Azurite containers for the test JVM, with an isolated database per
 * Spring context so parallel or cached contexts (TelemetryTests, RateLimitApiTests, StreamTests,
 * module tests, and JobProfilesStartTests) never start redundant Docker containers or share rows.
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

  /** Azurite's fixed development key, which is public. */
  private static final String AZURITE_KEY =
      "Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==";

  private static final Duration STARTUP_TIMEOUT = Duration.ofMinutes(3);

  private static PostgreSQLContainer sharedPostgres;
  private static String sharedStorageConnectionString;

  /** Returns the JVM-wide started PostgreSQL 18 container (stopped by Ryuk when the JVM exits). */
  public static synchronized PostgreSQLContainer postgres() {
    if (sharedPostgres == null) {
      PostgreSQLContainer container =
          new PostgreSQLContainer(DockerImageName.parse("postgres:18-alpine"))
              .withCommand(
                  "postgres",
                  "-c",
                  "max_connections=300",
                  "-c",
                  "fsync=off",
                  "-c",
                  "synchronous_commit=off",
                  "-c",
                  "full_page_writes=off")
              .withCopyFileToContainer(
                  MountableFile.forHostPath("dev/postgres-init/00-app-role.sql"),
                  "/docker-entrypoint-initdb.d/00-app-role.sql")
              .withStartupTimeout(STARTUP_TIMEOUT);
      container.start();
      sharedPostgres = container;
    }
    return sharedPostgres;
  }

  /** Creates a fresh empty database in the shared PostgreSQL container and returns its JDBC URL. */
  public static String createDatabase() {
    PostgreSQLContainer container = postgres();
    String dbName = "ctx_" + UUID.randomUUID().toString().replace("-", "");
    try (Connection admin =
            DriverManager.getConnection(
                container.getJdbcUrl(), container.getUsername(), container.getPassword());
        Statement statement = admin.createStatement()) {
      statement.execute("CREATE DATABASE " + dbName);
    } catch (SQLException e) {
      throw new IllegalStateException("Failed to create test database " + dbName, e);
    }
    return container.getJdbcUrl().replaceFirst("/[^/?]+(\\?|$)", "/" + dbName + "$1");
  }

  /** Returns the connection string for the JVM-wide Azurite blob emulator. */
  public static synchronized String storageConnectionString() {
    if (sharedStorageConnectionString == null) {
      GenericContainer<?> container =
          new GenericContainer<>(
                  DockerImageName.parse("mcr.microsoft.com/azure-storage/azurite:3.35.0"))
              .withCommand(
                  "azurite-blob",
                  "--blobHost",
                  "0.0.0.0",
                  "--skipApiVersionCheck",
                  "--inMemoryPersistence")
              .withExposedPorts(10000)
              .waitingFor(Wait.forListeningPort().withStartupTimeout(STARTUP_TIMEOUT));
      container.start();
      String connectionString =
          "DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=%s;BlobEndpoint=http://%s:%d/devstoreaccount1;"
              .formatted(AZURITE_KEY, container.getHost(), container.getMappedPort(10000));
      new BlobServiceClientBuilder()
          .connectionString(connectionString)
          .buildClient()
          .getBlobContainerClient("piece-photos")
          .createIfNotExists();
      sharedStorageConnectionString = connectionString;
    }
    return sharedStorageConnectionString;
  }

  /**
   * Flyway as the container's superuser, which owns the schema; the application as
   * studiomanager_app. Each Spring context gets its own isolated database in the shared container.
   */
  @Bean
  DynamicPropertyRegistrar databaseLogins() {
    PostgreSQLContainer postgres = postgres();
    String jdbcUrl = createDatabase();
    return registry -> {
      registry.add("spring.datasource.url", () -> jdbcUrl);
      registry.add("spring.datasource.username", () -> "studiomanager_app");
      registry.add("spring.datasource.password", () -> "studiomanager_app");
      registry.add("spring.datasource.hikari.maximum-pool-size", () -> "4");
      registry.add("spring.datasource.hikari.minimum-idle", () -> "1");
      registry.add("spring.flyway.user", postgres::getUsername);
      registry.add("spring.flyway.password", postgres::getPassword);
    };
  }

  /** Creates the photo container up front, rather than racing the API's own background setup. */
  @Bean
  DynamicPropertyRegistrar blobStorage() {
    String connectionString = storageConnectionString();
    return registry ->
        registry.add("studiomanager.storage.connection-string", () -> connectionString);
  }
}
