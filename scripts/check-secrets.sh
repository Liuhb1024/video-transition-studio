#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PATTERN='(sk-[A-Za-z0-9]{16,}|AKID[A-Za-z0-9]{16,}|COS_SECRET_KEY=[^"'\''[:space:]]+|DMXAPI_KEY=sk-[A-Za-z0-9]+|postgresql://[^:]+:[^@/]+@)'

scan_files() {
  git diff --cached --name-only --diff-filter=ACM 2>/dev/null || true
}

fail=0

while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  [[ "$file" == ".env.example" ]] && continue
  [[ "$file" == "scripts/check-secrets.sh" ]] && continue
  [[ "$file" == ".githooks/pre-commit" ]] && continue
  [[ "$file" == *".md" ]] && continue
  if grep -qE "$PATTERN" "$file" 2>/dev/null; then
    echo "❌ 疑似密钥: $file"
    fail=1
  fi
done < <(scan_files)

if git diff --cached | grep -qE "$PATTERN"; then
  echo "❌ staged diff 中检测到疑似密钥"
  fail=1
fi

for f in .env .env.local .env.production .env.development; do
  if git diff --cached --name-only | grep -qx "$f"; then
    echo "❌ 禁止提交: $f"
    fail=1
  fi
done

if [[ "$fail" -ne 0 ]]; then
  echo ""
  echo "提交已阻止。请从暂存区移除密钥文件后再 commit。"
  exit 1
fi

echo "✅ 密钥扫描通过"
