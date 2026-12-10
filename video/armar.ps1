# Arma el video de entrega.
#   powershell -File video/armar.ps1             -> video/tramo-final.mp4 (pide G1, G2 y G3)
#   powershell -File video/armar.ps1 -Borrador   -> video/tramo-borrador.mp4 (con huecos)
param([switch]$Borrador)
$ErrorActionPreference = "Stop"
$ff = "$env:USERPROFILE\ffmpeg\ffmpeg-9.0.2-essentials_build\bin"
if (Test-Path $ff) { $env:PATH = "$ff;" + $env:PATH }
$opciones = @()
if ($Borrador) {
    $opciones = @("--borrador")
} else {
    $faltan = "G1", "G2", "G3" | Where-Object {
        -not (Get-ChildItem "$PSScriptRoot\tomas-gustavo" -Filter "$_*" -ErrorAction SilentlyContinue)
    }
    if ($faltan) {
        Write-Host "Faltan en video\tomas-gustavo: $($faltan -join ', '). Para armar con huecos usa -Borrador."
        exit 1
    }
}
python "$PSScriptRoot\armar.py" @opciones
exit $LASTEXITCODE
