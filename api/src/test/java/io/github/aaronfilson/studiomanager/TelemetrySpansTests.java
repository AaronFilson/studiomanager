package io.github.aaronfilson.studiomanager;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.jayway.jsonpath.JsonPath;
import com.sun.net.httpserver.HttpServer;
import io.github.aaronfilson.studiomanager.platform.telemetry.StudioTelemetry;
import io.opentelemetry.api.trace.SpanKind;
import io.opentelemetry.sdk.autoconfigure.spi.AutoConfigurationCustomizerProvider;
import io.opentelemetry.sdk.testing.exporter.InMemorySpanExporter;
import io.opentelemetry.sdk.trace.data.SpanData;
import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.json.JsonMapper;

/**
 * Verifies the {@code observability} OTLP profile and Studio Manager's custom spans and tenant
 * attributes:
 *
 * <ul>
 *   <li>{@code tenant.studio_id} and {@code tenant.principal_kind} stamped onto studio HTTP server
 *       spans,
 *   <li>{@code outbox.dispatch} consumer spans emitted across async virtual threads (inheriting the
 *       originating HTTP request's trace ID),
 *   <li>{@code invoice.reader.read} client spans recording provider latency, mode, model, and
 *       outcome, and
 *   <li>real OTLP/HTTP trace batches delivered to {@code /v1/traces}.
 * </ul>
 */
@IntegrationTest
@ActiveProfiles({"test", "observability"})
@Import(TelemetrySpansTests.SpanCaptureConfiguration.class)
class TelemetrySpansTests {

  private static final String ANTHROPIC_KEY = "sk-ant-api03-" + "a".repeat(40) + "Wxyz";
  private static final byte[] PDF = "%PDF-1.7\n% an invoice\n".getBytes(StandardCharsets.US_ASCII);

  private static final AtomicInteger otlpTraceBatches = new AtomicInteger();
  private static final HttpServer STUB_SERVERS = startStubs();

  @TestConfiguration(proxyBeanMethods = false)
  static class SpanCaptureConfiguration {
    @Bean
    InMemorySpanExporter inMemorySpanExporter() {
      return InMemorySpanExporter.create();
    }

    @Bean
    AutoConfigurationCustomizerProvider inMemorySpanProcessorCustomizer(
        InMemorySpanExporter exporter) {
      return customizer ->
          customizer.addTracerProviderCustomizer(
              (builder, _) -> builder.addSpanProcessor(SimpleSpanProcessor.create(exporter)));
    }
  }

  @DynamicPropertySource
  static void endpoints(DynamicPropertyRegistry registry) {
    String baseUrl = "http://127.0.0.1:" + STUB_SERVERS.getAddress().getPort();
    registry.add("otel.exporter.otlp.endpoint", () -> baseUrl);
    registry.add("otel.bsp.schedule.delay", () -> "100ms");
    registry.add("studiomanager.ai.anthropic-base-url", () -> baseUrl);
  }

  @AfterAll
  static void stopStubs() {
    STUB_SERVERS.stop(0);
  }

  @Autowired MockMvcTester mvc;
  @Autowired InMemorySpanExporter spans;
  @Autowired RecordingEmailSender emails;

  private final HttpClient http = HttpClient.newHttpClient();
  private final TestUser owner = TestUser.named("Olive");

  @BeforeEach
  void resetSpans() {
    spans.reset();
  }

  @Test
  void stampsStudioTenantAndPropagatesTraceAcrossOutboxAndInvoiceReaders() throws Exception {
    UUID studioId =
        UUID.fromString(
            read(
                post(
                    owner,
                    "/api/v1/studios",
                    """
                    {"name": "Trace Clay Studio", "unitSystem": "US_CUSTOMARY", "timeZone": "America/Chicago", "country": "US"}
                    """),
                "$.id"));
    String studioPath = "/api/v1/studios/" + studioId;
    spans.reset();

    // 1. Studio notice -> HTTP server span + post-commit outbox email dispatch on virtual thread
    assertThat(
            post(
                owner,
                studioPath + "/notices",
                """
                {"title": "Kiln room firing", "body": "Cone 6 glaze load tonight."}
                """))
        .hasStatusOk();

    await()
        .atMost(Duration.ofSeconds(10))
        .until(() -> !emails.sentTo(owner.email()).isEmpty() && hasOutboxSpan("notify", studioId));

    List<SpanData> recordedAfterNotice = spans.getFinishedSpanItems();
    SpanData noticeServerSpan =
        recordedAfterNotice.stream()
            .filter(s ->
                s.getKind() == SpanKind.SERVER
                    && studioId
                        .toString()
                        .equals(s.getAttributes().get(StudioTelemetry.TENANT_STUDIO_ID)))
            .findFirst()
            .orElseThrow(() ->
                new AssertionError(
                    "Expected SERVER span with tenant.studio_id, saw: " + recordedAfterNotice));
    assertThat(noticeServerSpan.getAttributes().get(StudioTelemetry.TENANT_PRINCIPAL_KIND))
        .isEqualTo("PERSON");

    SpanData notifyOutboxSpan =
        recordedAfterNotice.stream()
            .filter(s ->
                StudioTelemetry.SPAN_OUTBOX_DISPATCH.equals(s.getName())
                    && "notify".equals(s.getAttributes().get(StudioTelemetry.OUTBOX_CHANNEL))
                    && studioId
                        .toString()
                        .equals(s.getAttributes().get(StudioTelemetry.TENANT_STUDIO_ID)))
            .findFirst()
            .orElseThrow();
    assertThat(notifyOutboxSpan.getKind()).isEqualTo(SpanKind.CONSUMER);
    assertThat(notifyOutboxSpan.getAttributes().get(StudioTelemetry.OUTBOX_EVENT_TYPE))
        .isEqualTo("NotificationCreated");
    assertThat(notifyOutboxSpan.getAttributes().get(StudioTelemetry.OUTBOX_OUTCOME))
        .isEqualTo("completed");
    assertThat(notifyOutboxSpan.getTraceId()).isEqualTo(noticeServerSpan.getTraceId());

    // 2. Upload invoice -> async InvoiceReceived outbox span + CLAUDE reader span + Compare readers
    assertThat(
            send(
                owner,
                HttpMethod.PUT,
                studioPath + "/ai-key",
                "{\"provider\": \"ANTHROPIC\", \"apiKey\": \"%s\"}".formatted(ANTHROPIC_KEY)))
        .hasStatusOk();

    MvcTestResult started = post(owner, studioPath + "/invoices", "{\"fileType\": \"PDF\"}");
    assertThat(started).hasStatus(HttpStatus.CREATED);
    String uploadUrl = read(started, "$.uploadUrl");
    String invoiceId = read(started, "$.invoiceId");
    int blobPutStatus =
        http.send(
                HttpRequest.newBuilder(URI.create(uploadUrl))
                    .header("x-ms-blob-type", "BlockBlob")
                    .PUT(HttpRequest.BodyPublishers.ofByteArray(PDF))
                    .build(),
                HttpResponse.BodyHandlers.discarding())
            .statusCode();
    assertThat(blobPutStatus).isEqualTo(201);

    assertThat(post(owner, studioPath + "/invoices/" + invoiceId + "/complete", ""))
        .hasStatus(HttpStatus.ACCEPTED);

    await()
        .atMost(Duration.ofSeconds(15))
        .until(() -> {
          MvcTestResult poll =
              mvc.get().uri(studioPath + "/invoices/" + invoiceId).with(owner.token()).exchange();
          return "READY".equals(read(poll, "$.status")) && hasOutboxSpan("invoice", studioId);
        });

    SpanData inboxReaderSpan =
        spans.getFinishedSpanItems().stream()
            .filter(s ->
                StudioTelemetry.SPAN_INVOICE_READER_READ.equals(s.getName())
                    && "inbox".equals(s.getAttributes().get(StudioTelemetry.INVOICE_READER_MODE)))
            .findFirst()
            .orElseThrow();
    assertThat(inboxReaderSpan.getAttributes().get(StudioTelemetry.INVOICE_READER_PROVIDER))
        .isEqualTo("CLAUDE");
    assertThat(inboxReaderSpan.getAttributes().get(StudioTelemetry.TENANT_PRINCIPAL_KIND))
        .isEqualTo("SYSTEM");

    spans.reset();
    MvcTestResult compared =
        post(owner, studioPath + "/invoices/" + invoiceId + "/compare-readers", "");
    assertThat(compared).hasStatusOk();

    await()
        .atMost(Duration.ofSeconds(5))
        .until(() ->
            spans.getFinishedSpanItems().stream()
                    .anyMatch(s ->
                        StudioTelemetry.SPAN_INVOICE_READER_READ.equals(s.getName())
                            && "compare"
                                .equals(s.getAttributes().get(StudioTelemetry.INVOICE_READER_MODE)))
                && otlpTraceBatches.get() > 0);

    List<SpanData> compareSpans = spans.getFinishedSpanItems();
    SpanData compareServerSpan =
        compareSpans.stream()
            .filter(s ->
                s.getKind() == SpanKind.SERVER
                    && studioId
                        .toString()
                        .equals(s.getAttributes().get(StudioTelemetry.TENANT_STUDIO_ID)))
            .findFirst()
            .orElseThrow();
    SpanData claudeCompareSpan =
        compareSpans.stream()
            .filter(s ->
                StudioTelemetry.SPAN_INVOICE_READER_READ.equals(s.getName())
                    && "CLAUDE"
                        .equals(s.getAttributes().get(StudioTelemetry.INVOICE_READER_PROVIDER))
                    && "compare".equals(s.getAttributes().get(StudioTelemetry.INVOICE_READER_MODE)))
            .findFirst()
            .orElseThrow();
    assertThat(claudeCompareSpan.getKind()).isEqualTo(SpanKind.CLIENT);
    assertThat(claudeCompareSpan.getAttributes().get(StudioTelemetry.INVOICE_READER_OUTCOME))
        .isEqualTo("READ");
    assertThat(claudeCompareSpan.getAttributes().get(StudioTelemetry.INVOICE_READER_MODEL))
        .isEqualTo("claude-opus-5-5");
    assertThat(claudeCompareSpan.getAttributes().get(StudioTelemetry.TENANT_STUDIO_ID))
        .isEqualTo(studioId.toString());
    // Virtual-thread fan-out in ReaderComparison keeps the parent HTTP request's trace ID
    assertThat(claudeCompareSpan.getTraceId()).isEqualTo(compareServerSpan.getTraceId());
    assertThat(otlpTraceBatches.get()).isPositive();
  }

  private boolean hasOutboxSpan(String channel, UUID studioId) {
    return spans.getFinishedSpanItems().stream()
        .anyMatch(s ->
            StudioTelemetry.SPAN_OUTBOX_DISPATCH.equals(s.getName())
                && channel.equals(s.getAttributes().get(StudioTelemetry.OUTBOX_CHANNEL))
                && studioId
                    .toString()
                    .equals(s.getAttributes().get(StudioTelemetry.TENANT_STUDIO_ID)));
  }

  private MvcTestResult post(TestUser user, String uri, String body) {
    return send(user, HttpMethod.POST, uri, body);
  }

  private MvcTestResult send(TestUser user, HttpMethod method, String uri, String body) {
    return mvc.method(method)
        .uri(uri)
        .with(user.token())
        .contentType(MediaType.APPLICATION_JSON)
        .content(body)
        .exchange();
  }

  private static String read(MvcTestResult result, String jsonPath) {
    try {
      Object value = JsonPath.read(result.getResponse().getContentAsString(), jsonPath);
      return String.valueOf(Objects.requireNonNull(value));
    } catch (IOException e) {
      throw new IllegalStateException(e);
    }
  }

  private static HttpServer startStubs() {
    try {
      String answer =
          Files.readString(
              Path.of("src/test/resources/invoices/eval/synthetic-clay-order/claude.json"));
      JsonMapper json = JsonMapper.builder().build();
      byte[] message =
          json.writeValueAsBytes(
              Map.of(
                  "id", "msg_trace_test",
                  "type", "message",
                  "role", "assistant",
                  "model", "claude-opus-5-5",
                  "content", List.of(Map.of("type", "text", "text", answer)),
                  "stop_reason", "end_turn",
                  "usage", Map.of("input_tokens", 1200, "output_tokens", 300)));
      HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
      server.createContext(
          "/v1/messages",
          exchange -> {
            exchange.getRequestBody().readAllBytes();
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, message.length);
            exchange.getResponseBody().write(message);
            exchange.close();
          });
      for (String otlpPath : List.of("/v1/traces", "/v1/metrics", "/v1/logs")) {
        server.createContext(
            otlpPath,
            exchange -> {
              byte[] body = exchange.getRequestBody().readAllBytes();
              if ("/v1/traces".equals(otlpPath) && body.length > 0) {
                otlpTraceBatches.incrementAndGet();
              }
              byte[] ok = "{}".getBytes(StandardCharsets.UTF_8);
              exchange.getResponseHeaders().add("Content-Type", "application/json");
              exchange.sendResponseHeaders(200, ok.length);
              exchange.getResponseBody().write(ok);
              exchange.close();
            });
      }
      server.start();
      return server;
    } catch (IOException e) {
      throw new IllegalStateException(e);
    }
  }
}
