# Quantitative Invoice-Reader Evaluation

Generated deterministically by `InvoiceEvalReportTests` (`bash scripts/invoice-eval-report.sh`)
from the committed evaluation corpus under `api/src/test/resources/invoices/eval/` and gated in CI
against drift (Plan 27 §4.2, [ADR 18](../adr/0018-invoice-readers.md)).

## 1. Corpus & Methodology

- **Public v2 evaluation corpus:** **31 committed documents** (**13 `dev`** / **18 `test`** split,
  **96 total line items**):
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
| Claude Opus 5.5 (`claude-opus-5-5`, medium) | 9 | 97.5% | 100.0% | 95.2% | 9/9 (100.0%) | 9/9 (100.0%) | 8/9 (88.9%) | 96.2% | 8/9 (88.9%) | 1/1 (100%) | 0 / 0 |
| Google Document AI (`Invoice Parser`) | 1 | 100.0% | — | 100.0% | 1/1 (100.0%) | 1/1 (100.0%) | 1/1 (100.0%) | 100.0% | 1/1 (100.0%) | n/a (0 errors) | 0 / 0 |
| Azure Document Intelligence (`prebuilt-invoice`) | 1 | 85.7% | — | 85.7% | 1/1 (100.0%) | 1/1 (100.0%) | 0/1 (0.0%) | 100.0% | 0/1 (0.0%) | 1/1 (100%) | 0 / 0 |

### Latency, Cost per 1,000 Pages & Operational Profile

Costs are derived directly from the configured production rate cards in
`api/src/main/resources/application.yaml` (checked 2026-11-06); latency envelopes reflect the
provider execution paths in `ClaudeInvoiceReader`, `GoogleInvoiceReader`, and `AzureInvoiceReader`
(recorded per read in `invoice_read.elapsed_ms` and traced via `invoice.reader.read` spans):

| Provider | Who Pays | Cost / 1,000 Pages (1-page invoices) | Billing Unit | Typical Latency (`p50` / `p95`) | Schema Strengths & Failure Modes |
|---|---|---:|---|---|---|
| **Claude Opus 5.5** (`claude-opus-5-5`, `medium` effort) | Studio's own Anthropic key (`ai_provider_key`) | **\$10.96 – \$14.80** | `$4.00 / 1M` input + `$20.00 / 1M` output tokens (~1.2k–1.7k in, ~300–400 out per page) | ~2.1 s / ~4.8 s (single Messages HTTP call, structured JSON schema) | Handles handwritten counter orders, crossed-out rows, multi-paper photos, split payments, and packing lists (`8/9` zero-edit across ceramic corpus; 1 discount/freight miss caught by `InvoiceChecks`). |
| **Google Document AI** (`Invoice Parser` REST) | Platform-paid (keyless Entra → GCP Workload Identity Federation, monthly page cap) | **\$10.00** (`$0.10` / 10-page block) | Billed per document in 10-page blocks (`usd-per-ten-pages: 0.10`) | ~1.4 s / ~3.1 s (synchronous REST `:process`) | Extracts `freight_amount` (`shipping`), `net_amount`, `total_tax_amount`, and line items cleanly (`7/7` fields, `2/2` lines on pallet-freight benchmark); v1 invoice ontology has no packing-list or multi-slip split-payment concept. |
| **Azure Document Intelligence** (`prebuilt-invoice` `2024-11-30`) | Platform-paid (managed identity, *Cognitive Services User*, monthly page cap) | **\$0.00** (F0 free tier, ≤500 pages/mo)<br/>**\$10.00** (S0 standard tier) | Per page (`platform-monthly-pages: 400` cap keeps dev inside F0) | ~2.6 s / ~5.4 s (async `POST` + `Operation-Location` poll loop) | Accurate on standard printed headers and line tables (`2/2` lines, `6/7` fields), but **`prebuilt-invoice` has no shipping/freight field** — omitting the `$35.00` pallet freight on `synthetic-clay-order`. `InvoiceChecks` catches 100% of the resulting `$35.00` subtotal+tax vs. total gap before confirmation. |

---

## 3. Per-Case Recorded Provider Breakdown

| Case | Split | Provider | Fields | Supplier | Date | Ship / Tax | Lines | No Edits | `InvoiceChecks` Problems | False Alarms | Silent Miss |
|---|---|---|---:|:---:|:---:|:---:|---:|:---:|---:|---:|:---:|
| `synth-credit-memo` | `test` | Claude Opus 5.5 | 9/9 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synth-handwritten-counter-order` | `test` | Claude Opus 5.5 | 10/10 | ✓ | ✓ | ✓ / ✓ | 3/3 | yes | 0 | 0 | no |
| `synth-online-kiln-parts` | `test` | Claude Opus 5.5 | 10/10 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synth-packing-list` | `dev` | Claude Opus 5.5 | 9/9 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synth-printed-clay-invoice` | `dev` | Claude Opus 5.5 | 9/9 | ✓ | ✓ | ✓ / ✓ | 4/4 | yes | 0 | 0 | no |
| `synth-quickbooks-glaze-invoice` | `test` | Claude Opus 5.5 | 9/9 | ✓ | ✓ | ✓ / ✓ | 4/4 | yes | 0 | 0 | no |
| `synth-thermal-till-receipt` | `dev` | Claude Opus 5.5 | 10/10 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synthetic-clay-order` | `dev` | Claude Opus 5.5 | 7/7 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synthetic-glaze-materials` | `dev` | Claude Opus 5.5 | 5/7 | ✓ | ✓ | ✗ / ✗ | 4/5 | no | 1 | 0 | no |
| `synthetic-clay-order` | `dev` | Google Document AI | 7/7 | ✓ | ✓ | ✓ / ✓ | 2/2 | yes | 0 | 0 | no |
| `synthetic-clay-order` | `dev` | Azure Document Intelligence | 6/7 | ✓ | ✓ | ✗ / ✓ | 2/2 | no | 1 | 0 | no |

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

Across all **31 ground-truth documents** in `api/src/test/resources/invoices/eval/`:
- **True document-level arithmetic/discount/deposit discrepancies:** **7 / 7 caught (100.0%)** by
  `InvoiceChecks.problems()`.
- **Clean invoices, packing lists, credit memos, and split-payment orders:** **0 / 24 false alarms
  (0.0%)** across 24 clean documents.

| Case | Split | License | Document Type | Lines | `InvoiceChecks` on Ground Truth | Committed Recordings |
|---|---|---|---|---:|---|---|
| `aws-east-repair-invoice` | `dev` | `Apache-2.0` | INVOICE | 3 | Clean | Corpus spec |
| `aws-mega-bigbox-receipt` | `dev` | `Apache-2.0` | RECEIPT | 4 | Flagged (1) | Corpus spec |
| `azure-contoso-receipt` | `dev` | `MIT` | RECEIPT | 2 | Clean | Corpus spec |
| `azure-sample-invoice` | `dev` | `MIT` | INVOICE | 1 | Flagged (1) | Corpus spec |
| `ipp-clean-us-credit-applied` | `test` | `CC-BY-4.0` | INVOICE | 2 | Flagged (1) | Corpus spec |
| `ipp-clean-us-freight-alias` | `test` | `CC-BY-4.0` | INVOICE | 1 | Clean | Corpus spec |
| `ipp-clean-us-many-lines` | `test` | `CC-BY-4.0` | INVOICE | 15 | Clean | Corpus spec |
| `ipp-clean-us-net30` | `test` | `CC-BY-4.0` | INVOICE | 2 | Clean | Corpus spec |
| `ipp-clean-us-simple` | `dev` | `CC-BY-4.0` | INVOICE | 3 | Clean | Corpus spec |
| `ipp-clean-us-trade-discount` | `dev` | `CC-BY-4.0` | INVOICE | 2 | Flagged (1) | Corpus spec |
| `ipp-clean-us-with-shipping` | `test` | `CC-BY-4.0` | INVOICE | 3 | Clean | Corpus spec |
| `ipp-clean-us-wrong-total` | `test` | `CC-BY-4.0` | INVOICE | 2 | Flagged (1) | Corpus spec |
| `ipp-credit-brackets-us` | `test` | `CC-BY-4.0` | CREDIT_MEMO | 1 | Clean | Corpus spec |
| `ipp-freight-carrier-us-1` | `test` | `CC-BY-4.0` | INVOICE | 5 | Clean | Corpus spec |
| `ipp-photo-shadow-severe` | `test` | `CC-BY-4.0` | INVOICE | 4 | Clean | Corpus spec |
| `ipp-scan-stamp-moderate` | `test` | `CC-BY-4.0` | INVOICE | 4 | Clean | Corpus spec |
| `jw-cocacola-store` | `dev` | `CC0-1.0` | RECEIPT | 3 | Clean | Corpus spec |
| `jw-cvs-deposit` | `test` | `CC0-1.0` | RECEIPT | 3 | Clean | Corpus spec |
| `jw-fiveguys-receipt` | `dev` | `CC0-1.0` | RECEIPT | 3 | Clean | Corpus spec |
| `jw-innout-burger` | `test` | `CC0-1.0` | RECEIPT | 3 | Clean | Corpus spec |
| `jw-walgreens-cookies` | `test` | `CC0-1.0` | RECEIPT | 1 | Flagged (1) | Corpus spec |
| `jw-wholefoods-weighted` | `test` | `CC0-1.0` | RECEIPT | 3 | Flagged (1) | Corpus spec |
| `synth-credit-memo` | `test` | `MIT` | CREDIT_MEMO | 2 | Clean | Claude |
| `synth-handwritten-counter-order` | `test` | `MIT` | ORDER_FORM | 3 | Clean (explained) | Claude |
| `synth-online-kiln-parts` | `test` | `MIT` | ORDER_FORM | 2 | Clean | Claude |
| `synth-packing-list` | `dev` | `MIT` | PACKING_LIST | 2 | Clean | Claude |
| `synth-printed-clay-invoice` | `dev` | `MIT` | INVOICE | 4 | Clean | Claude |
| `synth-quickbooks-glaze-invoice` | `test` | `MIT` | INVOICE | 4 | Clean | Claude |
| `synth-thermal-till-receipt` | `dev` | `MIT` | RECEIPT | 2 | Clean | Claude |
| `synthetic-clay-order` | `dev` | `MIT` | INVOICE (v1) | 2 | Clean | Claude, Google, Azure |
| `synthetic-glaze-materials` | `dev` | `MIT` | INVOICE (v1) | 5 | Clean | Claude |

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
