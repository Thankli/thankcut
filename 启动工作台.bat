@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 首次运行，正在安装依赖…
  call npm install
)
rem 上次关窗口时没退出的工作台（node 进程还占着 3001 / 5173 端口）先关掉，否则新版本起不来
powershell -NoProfile -ExecutionPolicy Bypass -Command "$n=0; foreach($port in 3001,5173){ Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | ForEach-Object { $p=Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; if($p -and $p.ProcessName -eq 'node'){ Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue; $n++ } } }; if($n){ Start-Sleep -Milliseconds 800 }; exit $n"
if errorlevel 1 echo 已关闭上次没退出的工作台，重新启动…
echo 正在启动动效工作台，浏览器会自动打开 http://127.0.0.1:5173
echo 关闭这个窗口即可退出。
call npm run dev
pause
