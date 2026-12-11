package io.github.aaronfilson.studiomanager.platform.telemetry;

import io.github.aaronfilson.studiomanager.platform.tenancy.TenantContext;
import io.opentelemetry.api.OpenTelemetry;
import io.opentelemetry.api.common.AttributeKey;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.SpanBuilder;
import io.opentelemetry.api.trace.SpanKind;
import io.opentelemetry.api.trace.StatusCode;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Supplier;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Emits Studio Manager's domain spans and tenant attributes on top of the auto-instrumented HTTP
 * and JDBC spans (ADR 13, plan 27 §4.1).
 *
 * <p>When {@code otel.sdk.disabled=true} (default unit/integration tests), {@link OpenTelemetry}
 * resolves to a no-op instance whose spans do not record or allocate attributes.
 */
@Component
public class StudioTelemetry {

  public static final String INSTRUMENTATION_NAME = "io.github.aaronfilson.studiomanager";

  public static final AttributeKey<String> TENANT_STUDIO_ID =
      AttributeKey.stringKey("tenant.studio_id");
  public static final AttributeKey<String> TENANT_PRINCIPAL_KIND =
      AttributeKey.stringKey("tenant.principal_kind");

  public static final AttributeKey<String> OUTBOX_CHANNEL =
      AttributeKey.stringKey("outbox.channel");
  public static final AttributeKey<String> OUTBOX_EVENT_TYPE =
      AttributeKey.stringKey("outbox.event_type");
  public static final AttributeKey<String> OUTBOX_OUTCOME =
      AttributeKey.stringKey("outbox.outcome");

  public static final AttributeKey<String> INVOICE_READER_PROVIDER =
      AttributeKey.stringKey("invoice.reader.provider");
  public static final AttributeKey<String> INVOICE_READER_MODE =
      AttributeKey.stringKey("invoice.reader.mode");
  public static final AttributeKey<String> INVOICE_READER_OUTCOME =
      AttributeKey.stringKey("invoice.reader.outcome");
  public static final AttributeKey<Long> INVOICE_READER_PAGES =
      AttributeKey.longKey("invoice.reader.pages");
  public static final AttributeKey<String> INVOICE_READER_MODEL =
      AttributeKey.stringKey("invoice.reader.model");

  public static final String SPAN_OUTBOX_DISPATCH = "outbox.dispatch";
  public static final String SPAN_INVOICE_READER_READ = "invoice.reader.read";

  private final Tracer tracer;

  @Autowired
  public StudioTelemetry(ObjectProvider<OpenTelemetry> openTelemetry) {
    this(openTelemetry.getIfAvailable(OpenTelemetry::noop));
  }

  private StudioTelemetry(OpenTelemetry openTelemetry) {
    this.tracer = openTelemetry.getTracer(INSTRUMENTATION_NAME);
  }

  public static StudioTelemetry noop() {
    return new StudioTelemetry(OpenTelemetry.noop());
  }

  /**
   * Stamps the bound studio UUID and principal kind onto the active HTTP server or job span, if a
   * span is currently recording.
   */
  public static void stampActiveSpan(TenantContext context) {
    Span span = Span.current();
    if (!span.isRecording()) {
      return;
    }
    UUID studioId = context.studioId();
    if (studioId != null) {
      span.setAttribute(TENANT_STUDIO_ID, studioId.toString());
    }
    span.setAttribute(TENANT_PRINCIPAL_KIND, context.kind().name());
  }

  /** Wraps an asynchronous outbox or post-commit event delivery that returns no value. */
  public void traceOutboxDispatch(
      String channel, String eventType, @Nullable UUID studioId, Runnable work) {
    traceOutboxDispatch(
        channel,
        eventType,
        studioId,
        () -> {
          work.run();
          return "completed";
        });
  }

  /**
   * Wraps an asynchronous outbox or webhook delivery whose supplier returns the outcome label (for
   * example {@code "completed"}, {@code "delivered"}, {@code "will_retry"}, or {@code "gave_up"}).
   */
  public String traceOutboxDispatch(
      String channel, String eventType, @Nullable UUID studioId, Supplier<String> work) {
    SpanBuilder builder =
        tracer
            .spanBuilder(SPAN_OUTBOX_DISPATCH)
            .setSpanKind(SpanKind.CONSUMER)
            .setAttribute(OUTBOX_CHANNEL, channel)
            .setAttribute(OUTBOX_EVENT_TYPE, eventType);
    applyTenantAttributes(builder, studioId);
    Span span = builder.startSpan();
    try (Scope _ = span.makeCurrent()) {
      String outcome = work.get();
      span.setAttribute(OUTBOX_OUTCOME, outcome);
      return outcome;
    } catch (RuntimeException ex) {
      span.setAttribute(OUTBOX_OUTCOME, "failed");
      span.recordException(ex);
      span.setStatus(StatusCode.ERROR, ex.getMessage() == null ? "" : ex.getMessage());
      throw ex;
    } finally {
      span.end();
    }
  }

  /** Outcome metadata recorded at the end of an {@code invoice.reader.read} span. */
  public record InvoiceReaderRecording(
      String outcome,
      @Nullable Integer pages,
      @Nullable String model,
      @Nullable Throwable failure) {}

  /**
   * Wraps an invoice-reader provider call ({@code CLAUDE}, {@code GOOGLE_DOCUMENT_AI}, or {@code
   * AZURE_DOCUMENT_INTELLIGENCE}) in a {@code SpanKind.CLIENT} span, passing a recorder callback
   * for the provider's outcome and usage metadata.
   */
  public <T> T traceInvoiceReaderRead(
      String provider,
      String mode,
      UUID studioId,
      Function<Consumer<InvoiceReaderRecording>, T> work) {
    SpanBuilder builder =
        tracer
            .spanBuilder(SPAN_INVOICE_READER_READ)
            .setSpanKind(SpanKind.CLIENT)
            .setAttribute(INVOICE_READER_PROVIDER, provider)
            .setAttribute(INVOICE_READER_MODE, mode);
    applyTenantAttributes(builder, studioId);
    Span span = builder.startSpan();
    try (Scope _ = span.makeCurrent()) {
      return work.apply(recording -> finishInvoiceReaderSpan(span, recording));
    } catch (RuntimeException ex) {
      span.setAttribute(INVOICE_READER_OUTCOME, "UNAVAILABLE");
      span.recordException(ex);
      span.setStatus(StatusCode.ERROR, ex.getMessage() == null ? "" : ex.getMessage());
      throw ex;
    } finally {
      span.end();
    }
  }

  private static void finishInvoiceReaderSpan(Span span, InvoiceReaderRecording recording) {
    span.setAttribute(INVOICE_READER_OUTCOME, recording.outcome());
    Integer pages = recording.pages();
    if (pages != null) {
      span.setAttribute(INVOICE_READER_PAGES, pages.longValue());
    }
    String model = recording.model();
    if (model != null) {
      span.setAttribute(INVOICE_READER_MODEL, model);
    }
    Throwable failure = recording.failure();
    if (failure != null) {
      span.recordException(failure);
    }
    if (!"READ".equals(recording.outcome())) {
      String description =
          failure != null && failure.getMessage() != null
              ? failure.getMessage()
              : recording.outcome();
      span.setStatus(StatusCode.ERROR, description);
    }
  }

  private static void applyTenantAttributes(SpanBuilder builder, @Nullable UUID explicitStudioId) {
    TenantContext current = TenantContext.current().orElse(null);
    UUID studioId =
        explicitStudioId != null ? explicitStudioId : (current == null ? null : current.studioId());
    if (studioId != null) {
      builder.setAttribute(TENANT_STUDIO_ID, studioId.toString());
    }
    if (current != null) {
      builder.setAttribute(TENANT_PRINCIPAL_KIND, current.kind().name());
    }
  }
}
