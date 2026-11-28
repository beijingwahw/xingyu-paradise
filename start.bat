@echo off
chcp 65001 >nul
title 星语乐园 · 聋哑儿童智能康健系统
cd /d "%~dp0"
echo.
echo  ⭐ 正在启动 星语乐园...
echo.
node server.js
if errorlevel 1 (
  echo.
  echo  ❌ 启动失败：请先安装 Node.js（https://nodejs.org）
  echo     或者使用 Python: python -m http.server 8080
)
pause
