#!/usr/bin/env bash
# Regenerates docs/evals/invoice-readers.md deterministically from the committed evaluation corpus
# and recorded provider outputs under api/src/test/resources/invoices/eval/ (plan 27 §4.2).
source "$(dirname "$0")/lib.sh"

use_jdk_25
REPORT_FILE="$REPO_ROOT/docs/evals/invoice-readers.md"
if command -v cygpath >/dev/null 2>&1; then
    STUDIOMANAGER_EVAL_REPORT_OUT="$(cygpath -m "$REPORT_FILE")"
else
    STUDIOMANAGER_EVAL_REPORT_OUT="$REPORT_FILE"
fi
export STUDIOMANAGER_EVAL_REPORT_OUT

cd "$REPO_ROOT/api"
./gradlew --console=plain :test --rerun --tests '*InvoiceEvalReportTests'
echo "Wrote $REPORT_FILE"
