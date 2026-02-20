@echo off
title MarkDown Forge
echo.
echo  ============================================
echo    MarkDown Forge - Convertidor MD a DOCX
echo  ============================================
echo.

:: Verificar que Node.js esté instalado
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js no esta instalado.
    echo  Descargalo en: https://nodejs.org
    echo.
    pause
    exit /b 1
)

:: Verificar que las dependencias estén instaladas
if not exist "node_modules" (
    echo  Instalando dependencias por primera vez...
    echo.
    npm install
    echo.
)

echo  Iniciando servidor de desarrollo...
echo  Abre tu navegador en: http://localhost:3000
echo.
echo  Presiona Ctrl+C para detener el servidor.
echo.

npm run dev
