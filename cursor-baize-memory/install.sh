#!/bin/sh
# Baize Memory (白泽记忆) — Cursor hook installer (macOS / Linux)
# Copies the hook engine to ~/.baize/hooks/baize-hook.mjs and merges the
# Baize hooks into ~/.cursor/hooks.json without removing existing hooks.
# Safe to re-run: existing Baize entries are replaced, never duplicated.
set -u

SRC_DIR=$(cd "$(dirname "$0")" && pwd)
BAIZE_DIR="$HOME/.baize/hooks"
CURSOR_DIR="$HOME/.cursor"
TARGET_HOOKS="$CURSOR_DIR/hooks.json"

if [ ! -f "$SRC_DIR/hooks/baize-hook.mjs" ] || [ ! -f "$SRC_DIR/hooks.json" ]; then
  echo "Run this script from the extracted cursor-baize-memory folder." >&2
  exit 1
fi

mkdir -p "$BAIZE_DIR" "$CURSOR_DIR"
cp "$SRC_DIR/hooks/baize-hook.mjs" "$BAIZE_DIR/baize-hook.mjs"
chmod 644 "$BAIZE_DIR/baize-hook.mjs"
echo "Installed hook engine: $BAIZE_DIR/baize-hook.mjs"

PY=""
for c in python3 /usr/bin/python3 /opt/homebrew/bin/python3 /usr/local/bin/python3; do
  if command -v "$c" >/dev/null 2>&1; then PY="$c"; break; fi
done

if [ -z "$PY" ]; then
  echo "python3 not found: ~/.cursor/hooks.json was NOT changed."
  echo "Merge the contents of $SRC_DIR/hooks.json into ~/.cursor/hooks.json manually."
else
  "$PY" - "$SRC_DIR/hooks.json" "$TARGET_HOOKS" <<'PYEOF'
import json, os, sys, tempfile

src_path, dst_path = sys.argv[1], sys.argv[2]
with open(src_path, encoding="utf-8") as f:
    ours = json.load(f)

existing = {}
if os.path.exists(dst_path):
    with open(dst_path, encoding="utf-8") as f:
        raw = f.read()
    if raw.strip():
        try:
            existing = json.loads(raw)
        except Exception as e:
            print("~/.cursor/hooks.json is not valid JSON (%s); left unchanged." % e)
            print("Fix it, then re-run this script, or merge hooks.json manually.")
            sys.exit(2)
    if not isinstance(existing, dict):
        print("~/.cursor/hooks.json is not a JSON object; left unchanged.")
        sys.exit(2)

hooks = existing.get("hooks")
if hooks is None:
    hooks = {}
if not isinstance(hooks, dict):
    print("~/.cursor/hooks.json has a non-object \"hooks\" value; left unchanged.")
    sys.exit(2)

def is_baize(entry):
    return isinstance(entry, dict) and "baize-hook.mjs" in str(entry.get("command", ""))

added = []
for event, entries in ours["hooks"].items():
    current = hooks.get(event)
    if current is None:
        current = []
    if not isinstance(current, list):
        print("hooks.%s is not a list; left unchanged." % event)
        sys.exit(2)
    kept = [e for e in current if not is_baize(e)]
    hooks[event] = kept + entries
    added.append(event)

existing["hooks"] = hooks
if "version" not in existing:
    existing["version"] = 1

fd, tmp = tempfile.mkstemp(prefix=".hooks.", suffix=".json", dir=os.path.dirname(dst_path))
with os.fdopen(fd, "w", encoding="utf-8") as f:
    f.write(json.dumps(existing, indent=2, ensure_ascii=False) + "\n")
os.replace(tmp, dst_path)
print("Merged Baize hooks into %s (%s). Other hooks were kept." % (dst_path, ", ".join(added)))
PYEOF
  MERGE_RC=$?
  if [ "$MERGE_RC" -ne 0 ]; then exit "$MERGE_RC"; fi
fi

MCP_TARGET="$CURSOR_DIR/mcp.json"
if [ -f "$MCP_TARGET" ] && grep -q "baize" "$MCP_TARGET" 2>/dev/null; then
  echo "MCP: ~/.cursor/mcp.json already references Baize Memory."
else
  echo "MCP: merge mcp.json from this folder into ~/.cursor/mcp.json (existing servers are kept)."
fi
echo "Set BAIZE_API_KEY in your environment (or keep a key already saved by another Baize plugin)."
echo "Restart Cursor, then check the Hooks output channel to confirm the hooks run."
