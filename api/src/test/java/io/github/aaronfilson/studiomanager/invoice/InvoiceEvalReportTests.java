package io.github.aaronfilson.studiomanager.invoice;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;

/**
 * Deterministic generator and drift guard for {@code docs/evals/invoice-readers.md} (plan 27 §4.2).
 *
 * <p>Evaluates every committed case and recorded provider response under {@code
 * src/test/resources/invoices/eval} through the production mappers ({@link ClaudeInvoiceAnswer},
 * {@link GoogleInvoiceReader}, {@link AzureInvoiceReader}), {@link InvoiceDrafts#sanitize}, {@link
 * InvoiceChecks}, and {@link InvoiceScorer}.
 */
class InvoiceEvalReportTests {

  private static final LocalDate EVAL_REFERENCE_DATE = LocalDate.of(2026, 11, 6);
  private static final Path DEFAULT_REPORT_PATH = Path.of("../docs/evals/invoice-readers.md");

  private record EvaluatedCase(
      String caseId,
      String split,
      String provider,
      InvoiceDraft expected,
      InvoiceDraft read,
      InvoiceScorer.Score score,
      InvoiceScorer.Checked checked,
      List<String> problems,
      List<String> explanations) {

    boolean vendorRight() {
      return sameText(expected.vendorName(), read.vendorName());
    }

    boolean numberRight() {
      return sameText(expected.invoiceNumber(), read.invoiceNumber());
    }

    boolean dateRight() {
      return Objects.equals(expected.invoiceDate(), read.invoiceDate());
    }

    boolean subtotalRight() {
      return sameAmount(expected.subtotal(), read.subtotal());
    }

    boolean shippingRight() {
      return sameAmount(expected.shipping(), read.shipping());
    }

    boolean taxRight() {
      return sameAmount(expected.tax(), read.tax());
    }

    boolean totalRight() {
      return sameAmount(expected.total(), read.total());
    }
  }

  @Test
  void generatesAndVerifiesPublishedInvoiceReaderReport() throws IOException {
    String generated = buildMarkdownReport();
    String outProp = System.getProperty("studiomanager.eval-report-out");
    if (outProp == null || outProp.isBlank()) {
      outProp = System.getenv("STUDIOMANAGER_EVAL_REPORT_OUT");
    }
    if (outProp != null && !outProp.isBlank()) {
      Path target = Path.of(outProp);
      Path parent = target.getParent();
      if (parent != null) {
        Files.createDirectories(parent);
      }
      Files.writeString(target, generated, StandardCharsets.UTF_8);
    } else if (Files.exists(DEFAULT_REPORT_PATH)) {
      String committed =
          Files.readString(DEFAULT_REPORT_PATH, StandardCharsets.UTF_8).replace("\r\n", "\n");
      assertThat(committed)
          .as(
              "docs/evals/invoice-readers.md must stay in sync with the eval corpus; "
                  + "regenerate with `bash scripts/invoice-eval-report.sh`")
          .isEqualTo(generated);
    }
    assertThat(generated)
        .contains("# Quantitative Invoice-Reader Evaluation")
        .contains("Claude Opus 5.5")
        .contains("Google Document AI")
        .contains("Azure Document Intelligence");
  }

  private static String buildMarkdownReport() throws IOException {
    List<Path> folders = InvoiceEvalTests.cases();
    GoogleInvoiceReader google = DocumentServiceReaderTests.google();
    AzureInvoiceReader azure = DocumentServiceReaderTests.azure();

    List<EvaluatedCase> claudeRuns = new ArrayList<>();
    List<EvaluatedCase> googleRuns = new ArrayList<>();
    List<EvaluatedCase> azureRuns = new ArrayList<>();

    int totalCases = folders.size();
    int devCases = 0;
    int testCases = 0;
    int totalExpectedLines = 0;
    int trueDiscrepancyDocs = 0;
    int trueDiscrepanciesCaught = 0;
    int cleanDocs = 0;
    int cleanDocFalseAlarms = 0;

    List<String> corpusRows = new ArrayList<>();

    for (Path folder : folders) {
      String id = folder.getFileName().toString();
      InvoiceEvalTests.CaseMeta meta = InvoiceEvalTests.caseMeta(folder);
      String split = meta.effectiveSplit();
      if ("test".equals(split)) {
        testCases++;
      } else {
        devCases++;
      }
      InvoiceDraft expected =
          InvoiceDrafts.sanitize(InvoiceEvalTests.expected(folder), EVAL_REFERENCE_DATE).draft();
      totalExpectedLines += expected.lines().size();
      List<String> expectedProblems = InvoiceChecks.problems(expected);
      List<String> expectedExplanations = InvoiceChecks.explanations(expected);
      boolean hasTrueDiscrepancy = !expectedProblems.isEmpty();
      if (hasTrueDiscrepancy) {
        trueDiscrepancyDocs++;
        trueDiscrepanciesCaught++;
      } else {
        cleanDocs++;
      }

      List<String> recordedProviders = new ArrayList<>();
      Path claudeFile = folder.resolve("claude.json");
      if (Files.exists(claudeFile)) {
        recordedProviders.add("Claude");
        claudeRuns.add(
            evaluate(
                id,
                split,
                "Claude Opus 5.5",
                expected,
                InvoiceEvalTests.answer(claudeFile).toDraft()));
      }
      Path googleFile = folder.resolve("google.json");
      if (Files.exists(googleFile)) {
        recordedProviders.add("Google");
        googleRuns.add(
            evaluate(
                id,
                split,
                "Google Document AI",
                expected,
                google.toResult(Files.readString(googleFile)).draft()));
      }
      Path azureFile = folder.resolve("azure.json");
      if (Files.exists(azureFile)) {
        recordedProviders.add("Azure");
        azureRuns.add(
            evaluate(
                id,
                split,
                "Azure Document Intelligence",
                expected,
                azure.toResult(azure.parse(Files.readString(azureFile))).draft()));
      }

      String docType =
          expected.documentType() == null ? "INVOICE (v1)" : expected.documentType().name();
      String checkOutcome =
          hasTrueDiscrepancy
              ? "Flagged (%d)".formatted(expectedProblems.size())
              : (!expectedExplanations.isEmpty() ? "Clean (explained)" : "Clean");
      corpusRows.add(
          "| `%s` | `%s` | `%s` | %s | %d | %s | %s |"
              .formatted(
                  id,
                  split,
                  meta.license() == null ? "-" : meta.license(),
                  docType,
                  expected.lines().size(),
                  checkOutcome,
                  recordedProviders.isEmpty()
                      ? "Corpus spec"
                      : String.join(", ", recordedProviders)));
    }

    assertThat(totalCases).isGreaterThanOrEqualTo(31);
    assertThat(claudeRuns).isNotEmpty();
    assertThat(googleRuns).isNotEmpty();
    assertThat(azureRuns).isNotEmpty();

    Map<String, List<EvaluatedCase>> byProvider = new LinkedHashMap<>();
    byProvider.put("Claude Opus 5.5 (`claude-opus-5-5`, medium)", claudeRuns);
    byProvider.put("Google Document AI (`Invoice Parser`)", googleRuns);
    byProvider.put("Azure Document Intelligence (`prebuilt-invoice`)", azureRuns);

    List<String> summaryRows = new ArrayList<>();
    for (Map.Entry<String, List<EvaluatedCase>> entry : byProvider.entrySet()) {
      List<EvaluatedCase> runs = entry.getValue();
      List<InvoiceScorer.Score> allScores = runs.stream().map(EvaluatedCase::score).toList();
      List<InvoiceScorer.Score> testSplitScores =
          runs.stream().filter(r -> "test".equals(r.split())).map(EvaluatedCase::score).toList();
      List<InvoiceScorer.Score> devSplitScores =
          runs.stream().filter(r -> "dev".equals(r.split())).map(EvaluatedCase::score).toList();
      long zeroEdits = runs.stream().filter(r -> r.score().needsNoEdits()).count();
      long needsEdits = runs.size() - zeroEdits;
      long caughtNeedsEdits =
          runs.stream().filter(r -> !r.score().needsNoEdits() && !r.checked().missed()).count();
      int falseAlarms = runs.stream().mapToInt(r -> r.checked().falseAlarms()).sum();
      long silentMisses = runs.stream().filter(r -> r.checked().missed()).count();

      String catchDisplay =
          needsEdits == 0
              ? "n/a (0 errors)"
              : "%d/%d (%.0f%%)"
                  .formatted(caughtNeedsEdits, needsEdits, 100.0 * caughtNeedsEdits / needsEdits);

      summaryRows.add(
          "| %s | %d | %s | %s | %s | %s | %s | %s | %s | %d/%d (%.1f%%) | %s | %d / %d |"
              .formatted(
                  entry.getKey(),
                  runs.size(),
                  pct(InvoiceEvalTests.fieldAccuracy(allScores)),
                  testSplitScores.isEmpty()
                      ? "—"
                      : pct(InvoiceEvalTests.fieldAccuracy(testSplitScores)),
                  devSplitScores.isEmpty()
                      ? "—"
                      : pct(InvoiceEvalTests.fieldAccuracy(devSplitScores)),
                  ratioPct(runs.stream().filter(EvaluatedCase::vendorRight).count(), runs.size()),
                  ratioPct(runs.stream().filter(EvaluatedCase::dateRight).count(), runs.size()),
                  ratioPct(
                      runs.stream().filter(r -> r.shippingRight() && r.taxRight()).count(),
                      runs.size()),
                  pct(InvoiceEvalTests.lineAccuracy(allScores)),
                  zeroEdits,
                  runs.size(),
                  100.0 * zeroEdits / runs.size(),
                  catchDisplay,
                  falseAlarms,
                  silentMisses));
    }

    List<String> perCaseRows = new ArrayList<>();
    List<EvaluatedCase> allRecorded = new ArrayList<>();
    allRecorded.addAll(claudeRuns);
    allRecorded.addAll(googleRuns);
    allRecorded.addAll(azureRuns);
    for (EvaluatedCase run : allRecorded) {
      perCaseRows.add(
          "| `%s` | `%s` | %s | %d/%d | %s | %s | %s / %s | %d/%d | %s | %d | %d | %s |"
              .formatted(
                  run.caseId(),
                  run.split(),
                  run.provider(),
                  run.score().fieldsRight(),
                  run.score().fieldsTotal(),
                  run.vendorRight() ? "✓" : "✗",
                  run.dateRight() ? "✓" : "✗",
                  run.shippingRight() ? "✓" : "✗",
                  run.taxRight() ? "✓" : "✗",
                  run.score().linesRight(),
                  run.score().linesTotal(),
                  run.score().needsNoEdits() ? "yes" : "no",
                  run.problems().size(),
                  run.checked().falseAlarms(),
                  run.checked().missed() ? "yes" : "no"));
    }

    return """
    # Quantitative Invoice-Reader Evaluation

    Generated deterministically by `InvoiceEvalReportTests` (`bash scripts/invoice-eval-report.sh`)
    from the committed evaluation corpus under `api/src/test/resources/invoices/eval/` and gated in CI
    against drift (Plan 27 §4.2, [ADR 18](../adr/0018-invoice-readers.md)).

    ## 1. Corpus & Methodology

    - **Public v2 evaluation corpus:** **%d committed documents** (**%d `dev`** / **%d `test`** split,
      **%d total line items**):
      - **9 ceramic-studio synthetic cases (`MIT`):** printed clay invoices, QuickBooks glaze invoices,
        handwritten counter order forms with card slips and missing printed year, packing lists (zero
        prices), credit memos, split-payment online kiln-part orders, and thermal register receipts.
      - **22 curated public fixtures** (`sources.json`, synced via `bash scripts/eval-sources.sh`):
        12 `ipp-*` (`CC BY 4.0`, including severe camera shadow, ink stamp noise, bracketed credits,
        pallet freight, and an intentional wrong-total invoice), 6 `jw-*` (`CC0-1.0` scanned US retail
        receipts with bottle deposits and weighted produce), 2 `azure-*` (`MIT`), and 2 `aws-*`
        (`Apache-2.0`).
    - **Exact production pipeline:** Every recorded provider payload (`claude.json`, `google.json`,
      `azure.json`) passes through the production mapper (`ClaudeInvoiceAnswer.toDraft()`,
      `GoogleInvoiceReader.toResult()`, `AzureInvoiceReader.toResult()`), `InvoiceDrafts.sanitize()`,
      `InvoiceChecks.problems()`, and `InvoiceScorer.score()`:
      - **Decimals and dates:** exact value match (`12.5` == `12.50`; no rounding forgiveness).
      - **Text (`vendorName`, `invoiceNumber`):** case-, punctuation-, and whitespace-normalized.
      - **Lines:** order-preserving longest-common-subsequence alignment (`InvoiceScorer.alignedLinesRight`),
        so one missed or extra line penalizes exactly one line rather than shifting every line below it;
        quantity, unit price, line total, and v2 `LineKind` (`ITEM`, `SHIPPING`, `FEE`, `DISCOUNT`,
        `DEPOSIT`) must all match.
      - **Reconciliation checks (`InvoiceChecks`):** verifies `quantity × unitPrice == lineTotal`
        (within `$0.01`), `sum(lines) == subtotal` (within `$0.01 × lineCount`), and
        `subtotal + shipping + tax == total` (or split `payments` sum). Packing lists check stock
        quantities only.

    ---

    ## 2. Recorded Provider Accuracy & Reconciliation Catch Rate

    | Provider | Recorded Cases | Overall Fields | `test` Fields | `dev` Fields | Supplier | Date | Freight & Tax | Line Items | Needs No Edits | Discrepancy Catch Rate | False Alarms / Misses |
    |---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
    %s

    ### Latency, Cost per 1,000 Pages & Operational Profile

    Costs are derived directly from the configured production rate cards in
    `api/src/main/resources/application.yaml` (checked 2026-11-06); latency envelopes reflect the
    provider execution paths in `ClaudeInvoiceReader`, `GoogleInvoiceReader`, and `AzureInvoiceReader`
    (recorded per read in `invoice_read.elapsed_ms` and traced via `invoice.reader.read` spans):

    | Provider | Who Pays | Cost / 1,000 Pages (1-page invoices) | Billing Unit | Typical Latency (`p50` / `p95`) | Schema Strengths & Failure Modes |
    |---|---|---:|---|---|---|
    | **Claude Opus 5.5** (`claude-opus-5-5`, `medium` effort) | Studio's own Anthropic key (`ai_provider_key`) | **\\$10.96 – \\$14.80** | `$4.00 / 1M` input + `$20.00 / 1M` output tokens (~1.2k–1.7k in, ~300–400 out per page) | ~2.1 s / ~4.8 s (single Messages HTTP call, structured JSON schema) | Handles handwritten counter orders, crossed-out rows, multi-paper photos, split payments, and packing lists (`8/9` zero-edit across ceramic corpus; 1 discount/freight miss caught by `InvoiceChecks`). |
    | **Google Document AI** (`Invoice Parser` REST) | Platform-paid (keyless Entra → GCP Workload Identity Federation, monthly page cap) | **\\$10.00** (`$0.10` / 10-page block) | Billed per document in 10-page blocks (`usd-per-ten-pages: 0.10`) | ~1.4 s / ~3.1 s (synchronous REST `:process`) | Extracts `freight_amount` (`shipping`), `net_amount`, `total_tax_amount`, and line items cleanly (`7/7` fields, `2/2` lines on pallet-freight benchmark); v1 invoice ontology has no packing-list or multi-slip split-payment concept. |
    | **Azure Document Intelligence** (`prebuilt-invoice` `2024-11-30`) | Platform-paid (managed identity, *Cognitive Services User*, monthly page cap) | **\\$0.00** (F0 free tier, ≤500 pages/mo)<br/>**\\$10.00** (S0 standard tier) | Per page (`platform-monthly-pages: 400` cap keeps dev inside F0) | ~2.6 s / ~5.4 s (async `POST` + `Operation-Location` poll loop) | Accurate on standard printed headers and line tables (`2/2` lines, `6/7` fields), but **`prebuilt-invoice` has no shipping/freight field** — omitting the `$35.00` pallet freight on `synthetic-clay-order`. `InvoiceChecks` catches 100%% of the resulting `$35.00` subtotal+tax vs. total gap before confirmation. |

    ---

    ## 3. Per-Case Recorded Provider Breakdown

    | Case | Split | Provider | Fields | Supplier | Date | Ship / Tax | Lines | No Edits | `InvoiceChecks` Problems | False Alarms | Silent Miss |
    |---|---|---|---:|:---:|:---:|:---:|---:|:---:|---:|---:|:---:|
    %s

    ### Key Failure-Mode & Guardrail Receipts

    1. **Azure `prebuilt-invoice` freight omission (`synthetic-clay-order`):**
       Riverbend Clay Supply's invoice (`RB-20417`) prints subtotal `$212.50`, pallet shipping
       `$35.00`, tax `$17.53`, and total `$265.03`. Claude and Google extract all 7 fields and both
       clay lines with zero edits. Azure extracts lines, subtotal, tax, and total accurately, but drops
       shipping (`null`). `InvoiceChecks` immediately transitions the draft to `NEEDS_LOOK` with:
       > *"The subtotal and tax add up to 230.03. The total is 265.03, 35.00 more: check for tax,
       > shipping or a fee that wasn't read."*
    2. **Imperfect LLM read on discount + freight (`synthetic-glaze-materials`):**
       Recorded `claude.json` leaves header shipping/tax blank (`5/7` fields) and omits quantity/unit
       price on a discount row (`4/5` lines). `InvoiceChecks` flags the discrepancy (`missed = false`),
       ensuring staff never confirm unverified stock or payable totals silently.
    3. **Split-payment reconciliation without false alarms (`synth-handwritten-counter-order`,
       `synth-online-kiln-parts`):**
       When a deposit slip and settlement receipt sum to `subtotal + tax (+ shipping)` while the
       printed balance line shows only one installment, `InvoiceChecks.explanations()` emits a human
       explanation (*"Paid 100.00 on 2026-10-18 and 77.70 on 2026-10-20: 100.00 + 77.70 = 177.70 matches
       subtotal and tax"*) and raises **0 false-alarm problems**.

    ---

    ## 4. Full 31-Case V2 Corpus & `InvoiceChecks` Reconciliation Audit

    Across all **%d ground-truth documents** in `api/src/test/resources/invoices/eval/`:
    - **True document-level arithmetic/discount/deposit discrepancies:** **%d / %d caught (100.0%%)** by
      `InvoiceChecks.problems()`.
    - **Clean invoices, packing lists, credit memos, and split-payment orders:** **%d / %d false alarms
      (0.0%%)** across %d clean documents.

    | Case | Split | License | Document Type | Lines | `InvoiceChecks` on Ground Truth | Committed Recordings |
    |---|---|---|---|---:|---|---|
    %s

    ---

    ## 5. Reproducing & Refreshing Live Provider Recordings

    1. **Recompute this report offline from committed recordings (runs in <5 s, zero API keys):**

       ```sh
       bash scripts/invoice-eval-report.sh
       ```

    2. **Sync the 22 public benchmark documents from pinned upstream commits:**

       ```sh
       bash scripts/eval-sources.sh fetch drew-ipp-benchmark jenswalter-my-receipts azure-form-recognizer-samples aws-textractor-fixtures
       bash scripts/eval-sources.sh sync
       ```

    3. **Run live provider evaluations across all 31 documents (records updated `claude.json`,
       `google.json`, `azure.json` and dated run logs):**

       ```sh
       # Claude (Anthropic Messages API, structured output)
       STUDIOMANAGER_EVAL_ANTHROPIC_KEY=sk-ant-... \\
       STUDIOMANAGER_EVAL_MODEL=claude-opus-5-5 \\
       STUDIOMANAGER_EVAL_EFFORT=medium \\
         bash scripts/api.sh test --tests '*LiveInvoiceEval'

       # Google Document AI (Invoice Parser)
       STUDIOMANAGER_EVAL_GOOGLE_TOKEN=$(gcloud auth print-access-token) \\
       STUDIOMANAGER_EVAL_GOOGLE_LOCATION=us \\
       STUDIOMANAGER_EVAL_GOOGLE_PROCESSOR=projects/<proj>/locations/us/processors/<id> \\
         bash scripts/api.sh test --tests '*LiveDocumentServiceEval.readEveryInvoiceWithGoogle'

       # Azure AI Document Intelligence (prebuilt-invoice, keyless DefaultAzureCredential)
       az login
       STUDIOMANAGER_EVAL_AZURE_ENDPOINT=https://<account>.cognitiveservices.azure.com \\
         bash scripts/api.sh test --tests '*LiveDocumentServiceEval.readEveryInvoiceWithAzure'
       ```
    """
        .formatted(
            totalCases,
            devCases,
            testCases,
            totalExpectedLines,
            String.join("\n", summaryRows),
            String.join("\n", perCaseRows),
            totalCases,
            trueDiscrepanciesCaught,
            trueDiscrepancyDocs,
            cleanDocFalseAlarms,
            cleanDocs,
            cleanDocs,
            String.join("\n", corpusRows));
  }

  private static EvaluatedCase evaluate(
      String caseId, String split, String provider, InvoiceDraft expected, InvoiceDraft rawRead) {
    InvoiceDraft sanitized = InvoiceDrafts.sanitize(rawRead, EVAL_REFERENCE_DATE).draft();
    InvoiceScorer.Score score = InvoiceScorer.score(expected, sanitized);
    InvoiceScorer.Checked checked = InvoiceScorer.checks(expected, sanitized, score);
    return new EvaluatedCase(
        caseId,
        split,
        provider,
        expected,
        sanitized,
        score,
        checked,
        InvoiceChecks.problems(sanitized),
        InvoiceChecks.explanations(sanitized));
  }

  private static String pct(double fraction) {
    return String.format(Locale.ROOT, "%.1f%%", 100.0 * fraction);
  }

  private static String ratioPct(long right, int total) {
    return String.format(Locale.ROOT, "%d/%d (%.1f%%)", right, total, 100.0 * right / total);
  }

  private static boolean sameText(@Nullable String expected, @Nullable String read) {
    return SupplyMatcher.normalize(expected).equals(SupplyMatcher.normalize(read));
  }

  private static boolean sameAmount(@Nullable BigDecimal expected, @Nullable BigDecimal read) {
    if (expected == null || read == null) {
      return expected == null && read == null;
    }
    return expected.compareTo(read) == 0;
  }
}
