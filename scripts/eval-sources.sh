#!/usr/bin/env bash
# Sparse-clones pinned public invoice eval sources into a git-ignored cache folder
# (.eval-sources-cache/), lists checked-out source files, and copies curated case
# documents listed in api/src/test/resources/invoices/eval/sources.json into their
# eval case folders (docs/planning/24).
#
# Usage:
#   bash scripts/eval-sources.sh --list [source-id ...]
#   bash scripts/eval-sources.sh --files [source-id ...]
#   bash scripts/eval-sources.sh fetch [--dry-run] [--list-files] [source-id ...]
#   bash scripts/eval-sources.sh sync [--dry-run]
source "$(dirname "$0")/lib.sh"

MANIFEST="$REPO_ROOT/api/src/test/resources/invoices/eval/sources.json"
EVAL_DIR="$REPO_ROOT/api/src/test/resources/invoices/eval"
CACHE_DIR="$REPO_ROOT/.eval-sources-cache"

usage() {
    cat <<'EOF'
Usage:
  bash scripts/eval-sources.sh --list [source-id ...]
  bash scripts/eval-sources.sh --files [source-id ...]
  bash scripts/eval-sources.sh fetch [--dry-run] [--list-files] [source-id ...]
  bash scripts/eval-sources.sh sync [--dry-run]

Reads api/src/test/resources/invoices/eval/sources.json, sparse-clones pinned
public eval repositories into .eval-sources-cache/ (git-ignored), and copies
curated documents listed under "cases" into api/src/test/resources/invoices/eval/.
EOF
}

if [[ ! -f "$MANIFEST" ]]; then
    echo "Missing manifest: $MANIFEST" >&2
    exit 1
fi

NODE_PARSE_JS='
const fs = require("node:fs");
const [mode, ...filters] = process.argv.slice(1);
const manifest = JSON.parse(fs.readFileSync(0, "utf8"));
if (mode === "cases") {
  for (const c of manifest.cases || []) {
    console.log([c.caseId, c.sourceId, c.sourcePath, c.targetFile].join("\t"));
  }
  process.exit(0);
}
let sources = manifest.sources;
if (filters.length > 0) {
  const known = new Set(sources.map((s) => s.id));
  const missing = filters.filter((id) => !known.has(id));
  if (missing.length > 0) {
    console.error(`Unknown source id(s): ${missing.join(", ")}`);
    process.exit(1);
  }
  const wanted = new Set(filters);
  sources = sources.filter((s) => wanted.has(s.id));
}
for (const s of sources) {
  if (mode === "list") {
    console.log(`${s.id}\t${s.split}\t${s.fetch}\t${s.license}\t${s.repo}`);
  } else if (mode === "tsv") {
    console.log([s.id, s.repo, s.commit, s.fetch, s.license, s.paths.join(",")].join("\t"));
  }
}
'

PY_PARSE='
import json, sys
mode = sys.argv[1]
filters = sys.argv[2:]
manifest = json.load(sys.stdin)
if mode == "cases":
    for c in manifest.get("cases", []):
        print("\t".join([c["caseId"], c["sourceId"], c["sourcePath"], c["targetFile"]]))
    sys.exit(0)
sources = manifest["sources"]
if filters:
    known = {s["id"] for s in sources}
    missing = [fid for fid in filters if fid not in known]
    if missing:
        sys.stderr.write("Unknown source id(s): " + ", ".join(missing) + "\n")
        sys.exit(1)
    wanted = set(filters)
    sources = [s for s in sources if s["id"] in wanted]
for s in sources:
    if mode == "list":
        print("\t".join([s["id"], s["split"], s["fetch"], s["license"], s["repo"]]))
    elif mode == "tsv":
        print("\t".join([s["id"], s["repo"], s["commit"], s["fetch"], s["license"], ",".join(s["paths"])]))
'

parse_manifest() {
    if command -v node >/dev/null 2>&1; then
        node -e "$NODE_PARSE_JS" -- "$@" < "$MANIFEST"
    elif command -v python3 >/dev/null 2>&1; then
        python3 -c "$PY_PARSE" "$@" < "$MANIFEST"
    elif command -v docker >/dev/null 2>&1; then
        docker run --rm -i node:24 node -e "$NODE_PARSE_JS" -- "$@" < "$MANIFEST"
    else
        echo "One of node, python3, or docker is required to parse $MANIFEST" >&2
        exit 1
    fi
}

list_checked_out_files() {
    local id="$1"
    [[ -d "$CACHE_DIR/$id/.git" ]] || return 0
    git -C "$CACHE_DIR/$id" ls-files -t | sed -n "s|^H |$id/|p"
}

CMD="${1:-}"
case "$CMD" in
    --list|list)
        shift
        parse_manifest list "$@"
        ;;
    --files|files)
        shift
        rows="$(parse_manifest tsv "$@")"
        while IFS=$'\t' read -r id _rest; do
            [[ -n "$id" ]] || continue
            list_checked_out_files "$id"
        done <<< "$rows"
        ;;
    fetch)
        shift
        DRY_RUN=0
        LIST_FILES=0
        while [[ "${1:-}" == --* ]]; do
            case "$1" in
                --dry-run) DRY_RUN=1; shift ;;
                --list-files) LIST_FILES=1; shift ;;
                *) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
            esac
        done
        rows="$(parse_manifest tsv "$@")"
        mkdir -p "$CACHE_DIR"
        while IFS=$'\t' read -r id repo commit fetch_kind license paths_csv; do
            [[ -n "$id" ]] || continue
            target="$CACHE_DIR/$id"
            echo "== $id ($license) from $repo [$commit]"
            if [[ "$fetch_kind" == "git+lfs" ]]; then
                echo "   note: uses git-lfs; install git-lfs before pulling full image assets"
            fi
            if [[ "$DRY_RUN" -eq 1 ]]; then
                echo "   [dry-run] would sparse-clone into $target with paths: $paths_csv"
                continue
            fi
            if [[ ! -d "$target/.git" ]]; then
                git clone --filter=blob:none --no-checkout "$repo" "$target"
            else
                git -C "$target" fetch --depth=1 origin "$commit"
            fi
            git -C "$target" sparse-checkout init --no-cone
            IFS=',' read -r -a sparse_paths <<< "$paths_csv"
            git -C "$target" sparse-checkout set "${sparse_paths[@]}"
            if [[ "$commit" == "HEAD" && -f "$target/.git/FETCH_HEAD" ]]; then
                git -C "$target" checkout FETCH_HEAD
            else
                git -C "$target" checkout "$commit"
            fi
            if [[ "$LIST_FILES" -eq 1 ]]; then
                list_checked_out_files "$id"
            fi
        done <<< "$rows"
        echo "Done. Review licenses and strip any customer details before copying into api/src/test/resources/invoices/eval/."
        ;;
    sync)
        shift
        DRY_RUN=0
        while [[ $# -gt 0 ]]; do
            case "$1" in
                --dry-run) DRY_RUN=1; shift ;;
                *) echo "Unknown option for sync: $1" >&2; usage >&2; exit 1 ;;
            esac
        done
        case_rows="$(parse_manifest cases)"
        count=0
        while IFS=$'\t' read -r case_id source_id source_path target_file; do
            [[ -n "$case_id" ]] || continue
            if [[ "$case_id" == */* || "$case_id" == *..* || "$source_id" == */* || "$source_id" == *..* || "$target_file" == */* || "$target_file" == *..* || "$source_path" == /* || "$source_path" == *..* ]]; then
                echo "Invalid path segment in manifest case '$case_id'" >&2
                exit 1
            fi
            src_file="$CACHE_DIR/$source_id/$source_path"
            dest_dir="$EVAL_DIR/$case_id"
            dest_file="$dest_dir/$target_file"
            if [[ ! -f "$src_file" ]]; then
                echo "Missing cached source file: $src_file (run 'bash scripts/eval-sources.sh fetch $source_id' first)" >&2
                exit 1
            fi
            if [[ "$DRY_RUN" -eq 1 ]]; then
                echo "[dry-run] $src_file -> $dest_file"
            else
                mkdir -p "$dest_dir"
                cp "$src_file" "$dest_file"
            fi
            count=$((count + 1))
        done <<< "$case_rows"
        echo "Synced $count public eval document(s) into $EVAL_DIR."
        ;;
    -h|--help|"")
        usage
        ;;
    *)
        echo "Unknown command: $CMD" >&2
        usage >&2
        exit 1
        ;;
esac
