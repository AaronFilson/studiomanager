package io.github.aaronfilson.studiomanager.invoice;

import io.github.aaronfilson.studiomanager.platform.storage.BlobStore;
import io.github.aaronfilson.studiomanager.platform.telemetry.StudioTelemetry;
import io.github.aaronfilson.studiomanager.platform.tenancy.SystemActor;
import io.github.aaronfilson.studiomanager.platform.tenancy.TenantContext;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionOperations;

/**
 * Reads an invoice once its file is in, off the request thread, as the invoice reader's own system
 * account (ADR 16) bound to the invoice's studio.
 *
 * <p>Three steps, so no database connection is held while a provider works: load what to read, read
 * it with no transaction open, then save the draft and the run. Whatever happens, the invoice ends
 * up as a draft: read, or empty with the reason, for staff to fill in next to the image.
 *
 * <p>Not an {@code @ApplicationModuleListener}: that would open a transaction before the studio is
 * bound, and row-level security and Hibernate's tenant are read when a transaction begins. The
 * outbox still records it, as it does any {@code @TransactionalEventListener}.
 */
@Component
class InvoiceReadingJob {

  static final int NOTE_LENGTH = 300;

  private static final Logger log = LoggerFactory.getLogger(InvoiceReadingJob.class);

  private final InvoiceRepository invoices;
  private final InvoiceReadRepository reads;
  private final InvoiceReaders readers;
  private final InvoiceMatching matching;
  private final BlobStore blobs;
  private final TransactionOperations transactions;
  private final Clock clock;
  private final StudioTelemetry telemetry;

  InvoiceReadingJob(
      InvoiceRepository invoices,
      InvoiceReadRepository reads,
      InvoiceReaders readers,
      InvoiceMatching matching,
      BlobStore blobs,
      TransactionOperations transactions,
      Clock clock,
      StudioTelemetry telemetry) {
    this.invoices = invoices;
    this.reads = reads;
    this.readers = readers;
    this.matching = matching;
    this.blobs = blobs;
    this.transactions = transactions;
    this.clock = clock;
    this.telemetry = telemetry;
  }

  @Async
  @TransactionalEventListener
  void on(InvoiceReceived received) {
    TenantContext.callAs(
        TenantContext.system(SystemActor.INVOICE_READER, received.studioId()),
        () -> {
          telemetry.traceOutboxDispatch(
              "invoice",
              "InvoiceReceived",
              received.studioId(),
              () -> read(received.studioId(), received.invoiceId()));
          return null;
        });
  }

  /** Reads one invoice of the bound studio, if it's still waiting to be read. */
  void read(UUID studioId, UUID invoiceId) {
    InvoiceFileType type =
        transactions.execute(tx ->
            invoices
                .findById(invoiceId)
                .filter(invoice -> invoice.status() == InvoiceStatus.READING)
                .map(Invoice::fileType)
                .orElse(null));
    if (type == null) {
      // Discarded, or read already
      return;
    }
    Optional<InvoiceReader> chosen = readers.forBoundStudio();
    if (chosen.isEmpty()) {
      save(
          invoiceId,
          null,
          null,
          "No reader is set up for this studio, so fill this one in. The owner can add an Anthropic key in Settings.");
      return;
    }
    InvoiceReader reader = chosen.get();
    byte[] content =
        blobs.head(InvoiceBlobs.name(studioId, invoiceId, type), InvoiceBlobs.MAX_BYTES);
    if (type == InvoiceFileType.PDF) {
      var pages = PdfPageCounter.countPages(content);
      if (pages.isPresent() && pages.getAsInt() > PdfPageCounter.MAX_PAGES) {
        save(
            invoiceId,
            null,
            null,
            "This PDF has %d pages; automatic reading accepts up to %d pages, so fill this one in by hand."
                .formatted(pages.getAsInt(), PdfPageCounter.MAX_PAGES));
        return;
      }
    }
    InvoiceFile original = new InvoiceFile(content, type);
    InvoiceFile copy = ReadingCopy.of(original);
    String change = ReadingCopy.change(original, copy);
    if (change != null) {
      log.info("Invoice {}: the reading copy of the {}", invoiceId, change);
    }
    record Attempt(
        @Nullable ReaderResult result, InvoiceRead.Outcome outcome, @Nullable String note) {}
    long startedNanos = System.nanoTime();
    Attempt attempt =
        telemetry.traceInvoiceReaderRead(
            reader.kind().name(),
            "inbox",
            studioId,
            recordSpan -> {
              ReaderResult readResult = null;
              InvoiceRead.Outcome readOutcome;
              String readNote = null;
              Throwable failure = null;
              try {
                readResult = reader.read(copy);
                readOutcome = InvoiceRead.Outcome.READ;
              } catch (InvoiceReadException e) {
                InvoiceFailures.log(log, reader.kind(), invoiceId, e);
                readOutcome = InvoiceRead.Outcome.of(e.failure());
                readNote = e.getMessage();
                failure = e;
              } catch (RuntimeException e) {
                // Anything else still ends as a draft to fill in, rather than waiting for the
                // outbox's retry
                InvoiceFailures.logUnexpected(log, reader.kind(), invoiceId, e);
                readOutcome = InvoiceRead.Outcome.UNAVAILABLE;
                readNote = InvoiceFailures.UNEXPECTED;
                failure = e;
              }
              ReaderResult.Usage usage = readResult == null ? null : readResult.usage();
              recordSpan.accept(
                  new StudioTelemetry.InvoiceReaderRecording(
                      readOutcome.name(),
                      usage == null ? null : usage.pages(),
                      usage == null ? null : usage.model(),
                      failure));
              return new Attempt(readResult, readOutcome, readNote);
            });
    long elapsed = Math.max(0L, (System.nanoTime() - startedNanos) / 1_000_000L);
    persistResult(
        invoiceId, reader.kind(), attempt.result(), attempt.note(), attempt.outcome(), elapsed);
  }

  /** Saves the draft (read, or empty with the reason), if the invoice is still waiting for it. */
  private void save(
      UUID invoiceId,
      @Nullable InvoiceReaderKind reader,
      @Nullable ReaderResult result,
      @Nullable String note) {
    persistResult(invoiceId, reader, result, note, null, 0L);
  }

  private void persistResult(
      UUID invoiceId,
      @Nullable InvoiceReaderKind reader,
      @Nullable ReaderResult result,
      @Nullable String note,
      InvoiceRead.@Nullable Outcome outcome,
      long elapsedMs) {
    InvoiceDraft draft;
    List<String> notes = new ArrayList<>();
    if (note != null) {
      notes.add(note);
    }
    if (result == null) {
      draft = InvoiceDraft.empty();
    } else {
      InvoiceDrafts.Sanitized sanitized =
          InvoiceDrafts.sanitize(result.draft(), LocalDate.now(clock.withZone(ZoneOffset.UTC)));
      draft = sanitized.draft();
      notes.addAll(sanitized.notes());
    }
    transactions.executeWithoutResult(tx -> {
      Optional<Invoice> existing = invoices.findAndLock(invoiceId);
      if (existing.isEmpty()) {
        return;
      }
      Invoice invoice = existing.get();
      // SQL first: matching reads supplies and aliases before any entity changes (ADR 21, rule 5)
      List<Invoice.LineMatch> matches =
          invoice.status() == InvoiceStatus.READING ? matching.matchAll(draft) : List.of();
      if (reader != null && outcome != null) {
        reads.save(
            new InvoiceRead(
                invoiceId, reader, outcome, result == null ? null : result.usage(), elapsedMs));
      }
      if (invoice.status() == InvoiceStatus.READING) {
        invoice.filled(
            draft,
            matches,
            result == null ? null : reader,
            result == null ? null : result.raw(),
            notes.isEmpty() ? null : shortened(String.join(" ", notes)));
        invoices.flush();
      }
    });
  }

  private static String shortened(String text) {
    return text.length() <= NOTE_LENGTH ? text : text.substring(0, NOTE_LENGTH - 1) + "…";
  }
}
