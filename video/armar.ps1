# Reconstruye el video de entrega: powershell -File video/armar.ps1
$ErrorActionPreference = "Stop"
$ff = "$env:USERPROFILE\ffmpeg\ffmpeg-9.0.2-essentials_build\bin"
if (Test-Path $ff) { $env:PATH = "$ff;" + $env:PATH }
python "$PSScriptRoot\armar.py"
