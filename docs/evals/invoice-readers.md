# Invoice-Reader Evaluation: Corpus, Checks and Pipeline Fixtures

Generated deterministically by `InvoiceEvalReportTests` (`bash scripts/invoice-eval-report.sh`)
from the committed evaluation corpus under `api/src/test/resources/invoices/eval/` and gated in CI
against drift (Plan 27 §4.2, [ADR 18](../adr/0018-invoice-readers.md)).

## What this report does and doesn't measure

**No number here came from a live reader.** No model and no document service has been run over
this corpus and committed yet ([plan 28](../planning/28-prove-then-pilot-plan.md), lane A2).

| Part | Where it comes from | What it shows |
|---|---|---|
| §1 Corpus | 31 documents with hand-checked answer keys | What a live run will be scored against |
| §2–3 Pipeline fixtures | Answers written by hand, or copied from the answer key, in each reader's own format | That the mapper, the sanitizer, the checks and the scorer work. Not how well any reader reads |
| §4 Checks on the answer keys | `InvoiceChecks`, run on every key each time the tests run | Which documents go to "needs a look" even when they are read perfectly |
| Accuracy, time and cost of a live read | `LiveInvoiceEval` and `LiveDocumentServiceEval` (§5) | Not run yet |

## 1. Corpus & Methodology

- **Public v2 evaluation corpus:** **31 committed cases** (**13 `dev`** / **18 `test`** split,
  **96 total line items**):
  - **9 ceramic-studio synthetic cases (`MIT`):** printed clay invoices, QuickBooks glaze invoices,
    handwritten counter order forms with card slips and missing printed year, packing lists (zero
    prices), credit memos, split-payment online kiln-part orders, and thermal register receipts.
  - **22 curated public documents** (`sources.json`, synced via `bash scripts/eval-sources.sh`):
    12 `ipp-*` (`CC BY 4.0`, including severe camera shadow, ink stamp noise, bracketed credits,
    pallet freight, and an intentional wrong-total invoice), 6 `jw-*` (`CC0-1.0` scanned US retail
    receipts with bottle deposits and weighted produce), 2 `azure-*` (`MIT`), and 2 `aws-*`
    (`Apache-2.0`).
- **Documents in the repo:** **22 of 31** cases have their document file committed. The live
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
  `e2e/scripts/generate-eval-invoices.mjs --with-recorded`. They score 100% by construction.
- The answers for `synthetic-clay-order` and `synthetic-glaze-materials` were written by hand, in
  each reader's response format ([plan 24](../planning/24-invoice-reading-upgrade-plan.md)). The
  second is imperfect on purpose, to test the scorer.
- The other cases have no fixture answer.

A change in this table means the mapping, the sanitizer, the checks or the scorer changed. It
says nothing about how accurately Claude, Google Document AI or Azure Document Intelligence reads.

| Fixture | Cases | Overall Fields | `test` Fields | `dev` Fields | Supplier | Date | Freight & Tax | Line Items | Needs No Edits | Imperfect Fixtures Flagged | False Alarms / Misses |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Claude answer format (`claude.json`) | 9 | 97.5% | 100.0% | 95.2% | 9/9 (100.0%) | 9/9 (100.0%) | 8/9 (88.9%) | 96.2% | 8/9 (88.9%) | 1/1 | 0 / 0 |
| Google Document AI answer format (`google.json`) | 1 | 100.0% | — | 100.0% | 1/1 (100.0%) | 1/1 (100.0%) | 1/1 (100.0%) | 100.0% | 1/1 (100.0%) | n/a (none imperfect) | 0 / 0 |
| Azure Document Intelligence answer format (`azure.json`) | 1 | 85.7% | — | 85.7% | 1/1 (100.0%) | 1/1 (100.0%) | 0/1 (0.0%) | 100.0% | 0/1 (0.0%) | 1/1 | 0 / 0 |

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
| `synth-credit-memo` | `test` | Claude format | 9/9 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synth-handwritten-counter-order` | `test` | Claude format | 10/10 | ✓ | ✓ | ✓ / ✓ | 3/3 | yes | 0 | 0 | no |
| `synth-online-kiln-parts` | `test` | Claude format | 10/10 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synth-packing-list` | `dev` | Claude format | 9/9 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synth-printed-clay-invoice` | `dev` | Claude format | 9/9 | ✓ | ✓ | ✓ / ✓ | 4/4 | yes | 0 | 0 | no |
| `synth-quickbooks-glaze-invoice` | `test` | Claude format | 9/9 | ✓ | ✓ | ✓ / ✓ | 4/4 | yes | 0 | 0 | no |
| `synth-thermal-till-receipt` | `dev` | Claude format | 10/10 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synthetic-clay-order` | `dev` | Claude format | 7/7 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synthetic-glaze-materials` | `dev` | Claude format | 5/7 | ✓ | ✓ | ✗ / ✗ | 4/5 | no | 1 | 0 | no |
| `synthetic-clay-order` | `dev` | Google format | 7/7 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synthetic-clay-order` | `dev` | Azure format | 6/7 | ✓ | ✓ | ✗ / ✓ | 2/2 | no | 1 | 0 | no |

### What the fixtures exercise

1. **A shipping amount with nowhere to go (`synthetic-clay-order`, Azure format):**
   The answer key for Riverbend Clay Supply's invoice (`RB-20417`) has subtotal `212.50`, shipping `35.00`, tax `17.53` and total
   `265.03`. `DocumentIntelligenceAnswer` maps no shipping field, so the Azure-format fixture arrives
   without it, and `InvoiceChecks` raises:
   > *"The subtotal and tax add up to 230.03. The total is 265.03, 35.00 more: check for tax, shipping or a fee that wasn't read."*

   The Claude- and Google-format fixtures for the same case carry every field.
2. **An imperfect answer isn't a silent miss (`synthetic-glaze-materials`, Claude format):**
   The hand-written fixture leaves shipping and tax blank and drops the quantity and unit price
   from a discount row (`5/7` fields, `4/5` lines). The checks still flag it (problems
   raised: 1), so staff would be told before they confirm.
3. **Split payments explained, not flagged (`synth-handwritten-counter-order`):**
   The written total covers only the first of two card payments. `InvoiceChecks` raises 0
   problems and explains instead:
   > *"Paid 95.00 on 2026-10-18 and 82.70 on 2026-10-19: 95.00 + 82.70 = 177.70 matches subtotal and tax (written total is 95.00)."*

---

## 4. `InvoiceChecks` on the 31 Answer Keys

`InvoiceChecks.problems()` runs on every answer key, as if each document had been read perfectly:

- **Flagged:** **7 of 31** keys.
- **Nothing raised:** **24 of 31** keys.
- **Flagged keys tagged `should-flag`** (an error on the page that the checks are meant to
  raise): **1**.

**This is not a catch rate.** A key counts as flagged because the checks flagged it; nothing
here says independently which documents should be. The flagged keys without that tag are
documents that a perfect read still sends to "needs a look"; their tags say what is on the page.
`InvoiceEvalTests` pins which public documents are flagged and this table pins the rest, so a
change to the checks fails a test.

| Case | Split | License | Document Type | Lines | Document in Repo | Checks on the Answer Key | Fixture Answers | Tags |
|---|---|---|---|---:|:---:|---|---|---|
| `aws-east-repair-invoice` | `dev` | `Apache-2.0` | INVOICE | 3 | yes | Nothing raised | — | public, printed, dd-mm-yyyy |
| `aws-mega-bigbox-receipt` | `dev` | `Apache-2.0` | RECEIPT | 4 | yes | Flagged (1) | — | public, receipt, thermal, no-quantities |
| `azure-contoso-receipt` | `dev` | `MIT` | RECEIPT | 2 | yes | Nothing raised | — | public, photo, receipt, no-unit-price |
| `azure-sample-invoice` | `dev` | `MIT` | INVOICE | 1 | yes | Flagged (1) | — | public, digital-pdf, amount-due, previous-balance, line-math-mismatch |
| `ipp-clean-us-credit-applied` | `test` | `CC-BY-4.0` | INVOICE | 2 | yes | Flagged (1) | — | public, digital-pdf, credit-applied |
| `ipp-clean-us-freight-alias` | `test` | `CC-BY-4.0` | INVOICE | 1 | yes | Nothing raised | — | public, digital-pdf, freight-header |
| `ipp-clean-us-many-lines` | `test` | `CC-BY-4.0` | INVOICE | 15 | yes | Nothing raised | — | public, digital-pdf, many-lines |
| `ipp-clean-us-net30` | `test` | `CC-BY-4.0` | INVOICE | 2 | yes | Nothing raised | — | public, digital-pdf, net-30, due-date |
| `ipp-clean-us-simple` | `dev` | `CC-BY-4.0` | INVOICE | 3 | yes | Nothing raised | — | public, digital-pdf, clean |
| `ipp-clean-us-trade-discount` | `dev` | `CC-BY-4.0` | INVOICE | 2 | yes | Flagged (1) | — | public, digital-pdf, summary-discount |
| `ipp-clean-us-with-shipping` | `test` | `CC-BY-4.0` | INVOICE | 3 | yes | Nothing raised | — | public, digital-pdf, shipping-header |
| `ipp-clean-us-wrong-total` | `test` | `CC-BY-4.0` | INVOICE | 2 | yes | Flagged (1) | — | public, digital-pdf, wrong-total, should-flag |
| `ipp-credit-brackets-us` | `test` | `CC-BY-4.0` | CREDIT_MEMO | 1 | yes | Nothing raised | — | public, digital-pdf, credit-memo, negative-brackets |
| `ipp-freight-carrier-us-1` | `test` | `CC-BY-4.0` | INVOICE | 5 | yes | Nothing raised | — | public, digital-pdf, freight-carrier, fuel-surcharge, fee-lines |
| `ipp-photo-shadow-severe` | `test` | `CC-BY-4.0` | INVOICE | 4 | yes | Nothing raised | — | public, photo, shadow, decimal-comma, dd-mm-yyyy |
| `ipp-scan-stamp-moderate` | `test` | `CC-BY-4.0` | INVOICE | 4 | yes | Nothing raised | — | public, scan, stamp, dd-mm-yyyy |
| `jw-cocacola-store` | `dev` | `CC0-1.0` | RECEIPT | 3 | yes | Nothing raised | — | public, real-scan, receipt, retail, sku |
| `jw-cvs-deposit` | `test` | `CC0-1.0` | RECEIPT | 3 | yes | Nothing raised | — | public, real-scan, receipt, retail, deposit-line |
| `jw-fiveguys-receipt` | `dev` | `CC0-1.0` | RECEIPT | 3 | yes | Nothing raised | — | public, real-scan, receipt, thermal, no-unit-price |
| `jw-innout-burger` | `test` | `CC0-1.0` | RECEIPT | 3 | yes | Nothing raised | — | public, real-scan, receipt, thermal, no-unit-price |
| `jw-walgreens-cookies` | `test` | `CC0-1.0` | RECEIPT | 1 | yes | Flagged (1) | — | public, real-scan, receipt, retail, sku |
| `jw-wholefoods-weighted` | `test` | `CC0-1.0` | RECEIPT | 3 | yes | Flagged (1) | — | public, real-scan, receipt, retail, weighted-lb |
| `synth-credit-memo` | `test` | `MIT` | CREDIT_MEMO | 2 | no | Nothing raised | Claude | synthetic, credit-memo, negative-amounts |
| `synth-handwritten-counter-order` | `test` | `MIT` | ORDER_FORM | 3 | no | Nothing raised (explained) | Claude | synthetic, handwritten, split-payments, crossed-out, rotated, no-unit-price |
| `synth-online-kiln-parts` | `test` | `MIT` | ORDER_FORM | 2 | no | Nothing raised | Claude | synthetic, online-order, serial-numbers, shipping-header |
| `synth-packing-list` | `dev` | `MIT` | PACKING_LIST | 2 | no | Nothing raised | Claude | synthetic, packing-list, show-through, no-prices |
| `synth-printed-clay-invoice` | `dev` | `MIT` | INVOICE | 4 | no | Nothing raised | Claude | synthetic, printed, shipping-line, fee-line, three-decimal-price |
| `synth-quickbooks-glaze-invoice` | `test` | `MIT` | INVOICE | 4 | no | Nothing raised | Claude | synthetic, quickbooks, discount-line, glaze-materials |
| `synth-thermal-till-receipt` | `dev` | `MIT` | RECEIPT | 2 | no | Nothing raised | Claude | synthetic, receipt, thermal |
| `synthetic-clay-order` | `dev` | `MIT` | INVOICE (v1) | 2 | no | Nothing raised | Claude, Google, Azure | v1, synthetic, clay, printed |
| `synthetic-glaze-materials` | `dev` | `MIT` | INVOICE (v1) | 5 | no | Nothing raised | Claude | v1, synthetic, glaze-materials, discount |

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
   STUDIOMANAGER_EVAL_ANTHROPIC_KEY=sk-ant-... \
   STUDIOMANAGER_EVAL_MODEL=claude-opus-5-5 \
   STUDIOMANAGER_EVAL_EFFORT=medium \
     bash scripts/api.sh test --tests '*LiveInvoiceEval'

   # Google Document AI (Invoice Parser)
   STUDIOMANAGER_EVAL_GOOGLE_TOKEN=$(gcloud auth print-access-token) \
   STUDIOMANAGER_EVAL_GOOGLE_LOCATION=us \
   STUDIOMANAGER_EVAL_GOOGLE_PROCESSOR=projects/<proj>/locations/us/processors/<id> \
     bash scripts/api.sh test --tests '*LiveDocumentServiceEval.readEveryInvoiceWithGoogle'

   # Azure AI Document Intelligence (prebuilt-invoice, keyless DefaultAzureCredential)
   az login
   STUDIOMANAGER_EVAL_AZURE_ENDPOINT=https://<account>.cognitiveservices.azure.com \
     bash scripts/api.sh test --tests '*LiveDocumentServiceEval.readEveryInvoiceWithAzure'
   ```
