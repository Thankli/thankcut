@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [1/2] 安装界面依赖…
call npm install
echo [2/2] 安装语音识别（faster-whisper）…
if not exist .venv python -m venv .venv
.venv\Scripts\python.exe -m pip install faster-whisper zhconv pyJianYingDraft
echo.
echo 安装完成！双击「启动工作台.bat」开始使用。
pause
