@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ===============================================
echo   ThankCut 一键安装向导（Windows）
echo ===============================================

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 20+（https://nodejs.org/）后重试。
  pause
  exit /b 1
)

echo [1/3] 正在安装 Node 依赖（优先使用国内镜像）…
call npm install --registry=https://registry.npmmirror.com
if errorlevel 1 (
  echo [重试] 镜像安装失败，切换 npm 官方源继续安装…
  call npm install
  if errorlevel 1 (
    echo [错误] npm install 失败，请检查网络后重试。
    pause
    exit /b 1
  )
)

echo [2/3] 正在构建本地工作台界面…
call npm run build
if errorlevel 1 (
  echo [错误] 前端构建失败，请检查上方日志。
  pause
  exit /b 1
)

echo [3/3] 检查可选 Python 环境（用于本机语音转字幕与剪映草稿）…
where python >nul 2>nul
if errorlevel 1 (
  echo [跳过] 未检测到 Python（可选功能，不影响启动、剪辑与导出；后续如需本机转字幕或剪映草稿，装好 Python 3.10~3.12 后重跑本脚本即可）。
) else (
  if not exist .venv (
    echo 正在创建 .venv 虚拟环境…
    python -m venv .venv
  )
  echo 正在安装 faster-whisper、zhconv、pyJianYingDraft…
  .venv\Scripts\python.exe -m pip install -i https://pypi.tuna.tsinghua.edu.cn/simple faster-whisper zhconv pyJianYingDraft
  if errorlevel 1 (
    echo [重试] 切换 PyPI 官方源继续安装 Python 增强包…
    .venv\Scripts\python.exe -m pip install faster-whisper zhconv pyJianYingDraft
  )
)

echo.
echo ===============================================
echo   安装完成！双击「启动一键剪辑.bat」即可启动（http://127.0.0.1:3001）
echo ===============================================
pause
