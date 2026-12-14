#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-${WORKBENCH_PORT:-3001}}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

echo "==============================================="
echo "  ThankCut 一键剪辑本地引擎 (macOS / Linux)"
echo "==============================================="

if ! command -v node >/dev/null 2>&1; then
  echo "[错误] 未检测到 Node.js，请先安装 Node.js 20+（https://nodejs.org/ 或 brew install node）"
  exit 1
fi
echo "[OK] Node: $(node -v)"

if [ ! -d "$ROOT/node_modules" ]; then
  echo "[1/2] 首次启动，正在安装依赖…"
  npm install --registry=https://registry.npmmirror.com || npm install
fi

if [ ! -f "$ROOT/dist/index.html" ]; then
  echo "[1.5/2] 首次启动，正在构建本地界面…"
  npm run build
fi

export WORKBENCH_PORT="$PORT"
export WORKBENCH_OPEN="${WORKBENCH_OPEN:-1}"
export PYTHONIOENCODING="utf-8"

echo "[2/2] 正在启动本地剪辑引擎：http://127.0.0.1:$PORT"
echo "启动完成后，打开 http://127.0.0.1:$PORT 或回到 https://thankli.cn/ 点击「检测本机引擎」即可使用！"
exec node "$ROOT/server/index.mjs"
