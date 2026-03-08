@echo off
title PhD4Moz - Iniciar Plataforma
echo ==============================================
echo PhD4Moz Co-Mentor Digital - Startup
echo ==============================================

echo.
echo [1/3] A instalar/atualizar dependencias do projeto...
call npm install

echo.
echo [2/3] A preparar o ambiente...
echo A limpar ficheiros de lock anteriores...
if exist ".next\dev\lock" del /f /q ".next\dev\lock" 2>nul
echo A garantir que a porta 3000 esta disponivel...

echo.
echo [3/3] A iniciar a aplicacao...
echo A encerrar outras instancias do servidor que possam estar abertas...
call npx kill-port 3000 > nul 2>&1

echo O seu browser vai abrir automaticamente.
echo POR FAVOR, AGUARDE: A primeira carga pode demorar 30-60 segundos enquanto a IA compila as paginas.
timeout /t 10 /nobreak > nul
start http://localhost:3000

echo A iniciar servidor PhD4Moz...
call npx next dev

pause
