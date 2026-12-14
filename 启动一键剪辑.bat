@echo off
chcp 65001 >nul
title ThankCut 一键剪辑本地引擎 (127.0.0.1:3001)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-engine.ps1"
if errorlevel 1 (
  echo.
  echo 启动出现错误，请检查上方提示后按任意键关闭。
  pause >nul
)