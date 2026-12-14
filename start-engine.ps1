param([int]$Port = 3001)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  ThankCut 一键剪辑本地引擎 · 云端直连版" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host "[错误] 未检测到 Node.js，请先安装 Node.js 20 或 22+（https://nodejs.org/）后再双击启动。" -ForegroundColor Red
  exit 1
}
Write-Host "[OK] Node: $(& node -v)" -ForegroundColor Green

if (-not (Test-Path (Join-Path $Root "node_modules"))) {
  Write-Host "[1/2] 首次启动，正在安装依赖（约 1~3 分钟）…" -ForegroundColor Yellow
  & npm install --registry=https://registry.npmmirror.com
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[重试] 切换官方源继续安装依赖…" -ForegroundColor Yellow
    & npm install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }
}

if (-not (Test-Path (Join-Path $Root "dist\index.html"))) {
  Write-Host "[1.5/2] 首次运行，正在构建本地界面…" -ForegroundColor Yellow
  & npm run build
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

$compDir = Join-Path $Root "node_modules\@remotion\compositor-win32-x64-msvc"
if (Test-Path $compDir) {
  $env:Path = "$compDir;" + $env:Path
}
$env:WORKBENCH_PORT = "$Port"
if (-not $env:WORKBENCH_OPEN) { $env:WORKBENCH_OPEN = "1" }
$env:PYTHONIOENCODING = "utf-8"

Write-Host "[2/2] 正在启动本地剪辑引擎：http://127.0.0.1:$Port" -ForegroundColor Green
Write-Host "启动完成后，回到 https://thankli.cn/ 左侧「一键剪辑」点击「检测本机引擎」即可无缝使用！" -ForegroundColor Cyan
Write-Host "（保持本窗口开启；按 Ctrl+C 可停止）" -ForegroundColor DarkGray
& node (Join-Path $Root "server\index.mjs")