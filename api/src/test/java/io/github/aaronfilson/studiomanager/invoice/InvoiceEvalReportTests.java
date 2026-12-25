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
 * <p>Runs every committed case and fixture answer under {@code src/test/resources/invoices/eval}
 * through the production mappers ({@link ClaudeInvoiceAnswer}, {@link GoogleInvoiceReader}, {@link
 * AzureInvoiceReader}), {@link InvoiceDrafts#sanitize}, {@link InvoiceChecks}, and {@link
 * InvoiceScorer}.
 *
 * <p>The fixture answers ({@code claude.json}, {@code google.json}, {@code azure.json}) were
 * written by hand or copied from the answer key, so the report says what they test: the pipeline,
 * not how well any reader reads (plan 28, lane A). Once a live eval has replaced them with real
 * answers, rewrite sections 2 and 3 of the template to say so.
 */
class InvoiceEvalReportTests {

  private static final LocalDate EVAL_REFERENCE_DATE = LocalDate.of(2026, 11, 6);
  private static final Path DEFAULT_REPORT_PATH = Path.of("../docs/evals/invoice-readers.md");

  /** The document names the live evals look for; a case without one is skipped by them. */
  private static final List<String> DOCUMENT_FILES =
      List.of("invoice.pdf", "invoice.jpg", "invoice.png");

  /** A case tagged with this has an error on the page that the checks are meant to raise. */
  private static final String DELIBERATE_ERROR_TAG = "should-flag";

  private record EvaluatedCase(
      String caseId,
      String split,
      String fixture,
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
        .contains("# Invoice-Reader Evaluation: Corpus, Checks and Pipeline Fixtures")
        // The report must keep saying what its numbers are until a live eval has been committed
        .contains("No number here came from a live reader")
        .contains("Claude answer format")
        .contains("Google Document AI answer format")
        .contains("Azure Document Intelligence answer format");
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
    int casesWithDocument = 0;
    int flaggedKeys = 0;
    int flaggedDeliberateErrors = 0;
    int passedKeys = 0;

    List<String> corpusRows = new ArrayList<>();

    for (Path folder : folders) {
      String id = folder.getFileName().toString();
      InvoiceEvalTests.CaseMeta meta = InvoiceEvalTests.caseMeta(folder);
      List<String> tags = meta.tags() == null ? List.of() : meta.tags();
      String split = meta.effectiveSplit();
      if ("test".equals(split)) {
        testCases++;
      } else {
        devCases++;
      }
      boolean hasDocument =
          DOCUMENT_FILES.stream().anyMatch(name -> Files.exists(folder.resolve(name)));
      if (hasDocument) {
        casesWithDocument++;
      }
      InvoiceDraft expected =
          InvoiceDrafts.sanitize(InvoiceEvalTests.expected(folder), EVAL_REFERENCE_DATE).draft();
      totalExpectedLines += expected.lines().size();
      List<String> expectedProblems = InvoiceChecks.problems(expected);
      List<String> expectedExplanations = InvoiceChecks.explanations(expected);
      // What the checks say about a perfect read. Nothing independent says what they should say.
      boolean flagged = !expectedProblems.isEmpty();
      if (flagged) {
        flaggedKeys++;
        if (tags.contains(DELIBERATE_ERROR_TAG)) {
          flaggedDeliberateErrors++;
        }
      } else {
        passedKeys++;
      }

      List<String> fixtureAnswers = new ArrayList<>();
      Path claudeFile = folder.resolve("claude.json");
      if (Files.exists(claudeFile)) {
        fixtureAnswers.add("Claude");
        claudeRuns.add(
            evaluate(
                id,
                split,
                "Claude format",
                expected,
                InvoiceEvalTests.answer(claudeFile).toDraft()));
      }
      Path googleFile = folder.resolve("google.json");
      if (Files.exists(googleFile)) {
        fixtureAnswers.add("Google");
        googleRuns.add(
            evaluate(
                id,
                split,
                "Google format",
                expected,
                google.toResult(Files.readString(googleFile)).draft()));
      }
      Path azureFile = folder.resolve("azure.json");
      if (Files.exists(azureFile)) {
        fixtureAnswers.add("Azure");
        azureRuns.add(
            evaluate(
                id,
                split,
                "Azure format",
                expected,
                azure.toResult(azure.parse(Files.readString(azureFile))).draft()));
      }

      String docType =
          expected.documentType() == null ? "INVOICE (v1)" : expected.documentType().name();
      String checkOutcome =
          flagged
              ? "Flagged (%d)".formatted(expectedProblems.size())
              : (!expectedExplanations.isEmpty() ? "Nothing raised (explained)" : "Nothing raised");
      corpusRows.add(
          "| `%s` | `%s` | `%s` | %s | %d | %s | %s | %s | %s |"
              .formatted(
                  id,
                  split,
                  meta.license() == null ? "-" : meta.license(),
                  docType,
                  expected.lines().size(),
                  hasDocument ? "yes" : "no",
                  checkOutcome,
                  fixtureAnswers.isEmpty() ? "—" : String.join(", ", fixtureAnswers),
                  tags.isEmpty() ? "—" : String.join(", ", tags)));
    }

    assertThat(totalCases).isGreaterThanOrEqualTo(31);
    assertThat(claudeRuns).isNotEmpty();
    assertThat(googleRuns).isNotEmpty();
    assertThat(azureRuns).isNotEmpty();

    Map<String, List<EvaluatedCase>> byFixture = new LinkedHashMap<>();
    byFixture.put("Claude answer format (`claude.json`)", claudeRuns);
    byFixture.put("Google Document AI answer format (`google.json`)", googleRuns);
    byFixture.put("Azure Document Intelligence answer format (`azure.json`)", azureRuns);

    List<String> summaryRows = new ArrayList<>();
    for (Map.Entry<String, List<EvaluatedCase>> entry : byFixture.entrySet()) {
      List<EvaluatedCase> runs = entry.getValue();
      List<InvoiceScorer.Score> allScores = runs.stream().map(EvaluatedCase::score).toList();
      List<InvoiceScorer.Score> testSplitScores =
          runs.stream().filter(r -> "test".equals(r.split())).map(EvaluatedCase::score).toList();
      List<InvoiceScorer.Score> devSplitScores =
          runs.stream().filter(r -> "dev".equals(r.split())).map(EvaluatedCase::score).toList();
      long zeroEdits = runs.stream().filter(r -> r.score().needsNoEdits()).count();
      long needsEdits = runs.size() - zeroEdits;
      long flaggedNeedsEdits =
          runs.stream().filter(r -> !r.score().needsNoEdits() && !r.checked().missed()).count();
      int falseAlarms = runs.stream().mapToInt(r -> r.checked().falseAlarms()).sum();
      long silentMisses = runs.stream().filter(r -> r.checked().missed()).count();

      String flaggedDisplay =
          needsEdits == 0
              ? "n/a (none imperfect)"
              : "%d/%d".formatted(flaggedNeedsEdits, needsEdits);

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
                  flaggedDisplay,
                  falseAlarms,
                  silentMisses));
    }

    List<String> perCaseRows = new ArrayList<>();
    List<EvaluatedCase> allFixtures = new ArrayList<>();
    allFixtures.addAll(claudeRuns);
    allFixtures.addAll(googleRuns);
    allFixtures.addAll(azureRuns);
    for (EvaluatedCase run : allFixtures) {
      perCaseRows.add(
          "| `%s` | `%s` | %s | %d/%d | %s | %s | %s / %s | %d/%d | %s | %d | %d | %s |"
              .formatted(
                  run.caseId(),
                  run.split(),
                  run.fixture(),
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

    // The three examples under section 3 quote what the pipeline really says about these fixtures
    EvaluatedCase clayAzure = fixture(azureRuns, "synthetic-clay-order");
    assertThat(clayAzure.problems()).isNotEmpty();
    assertThat(fixture(claudeRuns, "synthetic-clay-order").score().needsNoEdits()).isTrue();
    assertThat(fixture(googleRuns, "synthetic-clay-order").score().needsNoEdits()).isTrue();
    EvaluatedCase glazeClaude = fixture(claudeRuns, "synthetic-glaze-materials");
    assertThat(glazeClaude.score().needsNoEdits()).isFalse();
    assertThat(glazeClaude.checked().missed()).isFalse();
    EvaluatedCase counterClaude = fixture(claudeRuns, "synth-handwritten-counter-order");
    assertThat(counterClaude.problems()).isEmpty();
    assertThat(counterClaude.explanations()).isNotEmpty();

    return """
    # Invoice-Reader Evaluation: Corpus, Checks and Pipeline Fixtures

    Generated deterministically by `InvoiceEvalReportTests` (`bash scripts/invoice-eval-report.sh`)
    from the committed evaluation corpus under `api/src/test/resources/invoices/eval/` and gated in CI
    against drift (Plan 27 §4.2, [ADR 18](../adr/0018-invoice-readers.md)).

    ## What this report does and doesn't measure

    **No number here came from a live reader.** No model and no document service has been run over
    this corpus and committed yet ([plan 28](../planning/28-prove-then-pilot-plan.md), lane A2).

    | Part | Where it comes from | What it shows |
    |---|---|---|
    | §1 Corpus | %d documents with hand-checked answer keys | What a live run will be scored against |
    | §2–3 Pipeline fixtures | Answers written by hand, or copied from the answer key, in each reader's own format | That the mapper, the sanitizer, the checks and the scorer work. Not how well any reader reads |
    | §4 Checks on the answer keys | `InvoiceChecks`, run on every key each time the tests run | Which documents go to "needs a look" even when they are read perfectly |
    | Accuracy, time and cost of a live read | `LiveInvoiceEval` and `LiveDocumentServiceEval` (§5) | Not run yet |

    ## 1. Corpus & Methodology

    - **Public v2 evaluation corpus:** **%d committed cases** (**%d `dev`** / **%d `test`** split,
      **%d total line items**):
      - **9 ceramic-studio synthetic cases (`MIT`):** printed clay invoices, QuickBooks glaze invoices,
        handwritten counter order forms with card slips and missing printed year, packing lists (zero
        prices), credit memos, split-payment online kiln-part orders, and thermal register receipts.
      - **22 curated public documents** (`sources.json`, synced via `bash scripts/eval-sources.sh`):
        12 `ipp-*` (`CC BY 4.0`, including severe camera shadow, ink stamp noise, bracketed credits,
        pallet freight, and an intentional wrong-total invoice), 6 `jw-*` (`CC0-1.0` scanned US retail
        receipts with bottle deposits and weighted produce), 2 `azure-*` (`MIT`), and 2 `aws-*`
        (`Apache-2.0`).
    - **Documents in the repo:** **%d of %d** cases have their document file committed. The live
      evals skip a case without one.
    - **Exact production pipeline:** Every fixture answer (`claude.json`, `google.json`,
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

    ## 2. Pipeline Fixtures: Mapper, Checks and Scorer

    These rows score **fixture answers, not readers.** Where they came from, as of 2026-12-22:

    - Seven `synth-*/claude.json` files are the answer key itself, written by
      `e2e/scripts/generate-eval-invoices.mjs --with-recorded`. They score 100%% by construction.
    - The answers for `synthetic-clay-order` and `synthetic-glaze-materials` were written by hand, in
      each reader's response format ([plan 24](../planning/24-invoice-reading-upgrade-plan.md)). The
      second is imperfect on purpose, to test the scorer.
    - The other cases have no fixture answer.

    A change in this table means the mapping, the sanitizer, the checks or the scorer changed. It
    says nothing about how accurately Claude, Google Document AI or Azure Document Intelligence reads.

    | Fixture | Cases | Overall Fields | `test` Fields | `dev` Fields | Supplier | Date | Freight & Tax | Line Items | Needs No Edits | Imperfect Fixtures Flagged | False Alarms / Misses |
    |---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
    %s

    ### Rate card (configuration, not measurement)

    From `api/src/main/resources/application.yaml` (prices checked 2026-11-06). The app records the
    time and cost of every read, and the live evals write both for each case. Neither has been
    measured on this corpus, so this report gives no latency and no cost per page.

    | Reader | Who pays | Configured rate | Default monthly caps |
    |---|---|---|---|
    | **Claude** (model and effort are settings; the defaults are `claude-opus-5-5` and `medium`) | The studio's own Anthropic key | `$4.00` per million input tokens, `$20.00` per million output tokens | None: it's the studio's bill |
    | **Google Document AI** (`Invoice Parser`) | The platform | `$0.10` per document for each block of 10 pages, so a one-page invoice bills one block | 50 pages a studio, 400 across the platform |
    | **Azure Document Intelligence** (`prebuilt-invoice`) | The platform | `$0` on the F0 free tier (500 pages a month). S0's rate isn't confirmed | 50 pages a studio, 400 across the platform |

    ---

    ## 3. Per-Case Fixture Breakdown

    | Case | Split | Fixture | Fields | Supplier | Date | Ship / Tax | Lines | No Edits | `InvoiceChecks` Problems | False Alarms | Silent Miss |
    |---|---|---|---:|:---:|:---:|:---:|---:|:---:|---:|---:|:---:|
    %s

    ### What the fixtures exercise

    1. **A shipping amount with nowhere to go (`synthetic-clay-order`, Azure format):**
       The answer key for %s's invoice (`%s`) has subtotal `%s`, shipping `%s`, tax `%s` and total
       `%s`. `DocumentIntelligenceAnswer` maps no shipping field, so the Azure-format fixture arrives
       without it, and `InvoiceChecks` raises:
       > *"%s"*

       The Claude- and Google-format fixtures for the same case carry every field.
    2. **An imperfect answer isn't a silent miss (`synthetic-glaze-materials`, Claude format):**
       The hand-written fixture leaves shipping and tax blank and drops the quantity and unit price
       from a discount row (`%d/%d` fields, `%d/%d` lines). The checks still flag it (problems
       raised: %d), so staff would be told before they confirm.
    3. **Split payments explained, not flagged (`synth-handwritten-counter-order`):**
       The written total covers only the first of two card payments. `InvoiceChecks` raises %d
       problems and explains instead:
       > *"%s"*

    ---

    ## 4. `InvoiceChecks` on the %d Answer Keys

    `InvoiceChecks.problems()` runs on every answer key, as if each document had been read perfectly:

    - **Flagged:** **%d of %d** keys.
    - **Nothing raised:** **%d of %d** keys.
    - **Flagged keys tagged `should-flag`** (an error on the page that the checks are meant to
      raise): **%d**.

    **This is not a catch rate.** A key counts as flagged because the checks flagged it; nothing
    here says independently which documents should be. The flagged keys without that tag are
    documents that a perfect read still sends to "needs a look"; their tags say what is on the page.
    `InvoiceEvalTests` pins which public documents are flagged and this table pins the rest, so a
    change to the checks fails a test.

    | Case | Split | License | Document Type | Lines | Document in Repo | Checks on the Answer Key | Fixture Answers | Tags |
    |---|---|---|---|---:|:---:|---|---|---|
    %s

    ---

    ## 5. Running the Live Evals

    1. **Recompute this report offline from the committed corpus and fixtures (runs in <5 s, zero API
       keys):**

       ```sh
       bash scripts/invoice-eval-report.sh
       ```

    2. **Sync the 22 public documents from pinned upstream commits:**

       ```sh
       bash scripts/eval-sources.sh fetch drew-ipp-benchmark jenswalter-my-receipts azure-form-recognizer-samples aws-textractor-fixtures
       bash scripts/eval-sources.sh sync
       ```

    3. **Run the live evals.** Each reads every case that has a document file, replaces that case's
       fixture answer (`claude.json`, `google.json`, `azure.json`) with what the reader said, and
       writes a dated report beside this one. Once real answers are committed, sections 2 and 3 of
       this report's template need rewriting to say so:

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
            totalCases,
            devCases,
            testCases,
            totalExpectedLines,
            casesWithDocument,
            totalCases,
            String.join("\n", summaryRows),
            String.join("\n", perCaseRows),
            clayAzure.expected().vendorName(),
            clayAzure.expected().invoiceNumber(),
            amount(clayAzure.expected().subtotal()),
            amount(clayAzure.expected().shipping()),
            amount(clayAzure.expected().tax()),
            amount(clayAzure.expected().total()),
            clayAzure.problems().get(0),
            glazeClaude.score().fieldsRight(),
            glazeClaude.score().fieldsTotal(),
            glazeClaude.score().linesRight(),
            glazeClaude.score().linesTotal(),
            glazeClaude.problems().size(),
            counterClaude.problems().size(),
            counterClaude.explanations().get(0),
            totalCases,
            flaggedKeys,
            totalCases,
            passedKeys,
            totalCases,
            flaggedDeliberateErrors,
            String.join("\n", corpusRows));
  }

  private static EvaluatedCase evaluate(
      String caseId, String split, String fixture, InvoiceDraft expected, InvoiceDraft rawRead) {
    InvoiceDraft sanitized = InvoiceDrafts.sanitize(rawRead, EVAL_REFERENCE_DATE).draft();
    InvoiceScorer.Score score = InvoiceScorer.score(expected, sanitized);
    InvoiceScorer.Checked checked = InvoiceScorer.checks(expected, sanitized, score);
    return new EvaluatedCase(
        caseId,
        split,
        fixture,
        expected,
        sanitized,
        score,
        checked,
        InvoiceChecks.problems(sanitized),
        InvoiceChecks.explanations(sanitized));
  }

  private static EvaluatedCase fixture(List<EvaluatedCase> runs, String caseId) {
    return runs.stream()
        .filter(run -> run.caseId().equals(caseId))
        .findFirst()
        .orElseThrow(() -> new AssertionError("No fixture answer for " + caseId));
  }

  private static String amount(@Nullable BigDecimal value) {
    return value == null ? "—" : value.toPlainString();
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
