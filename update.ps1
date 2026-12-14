$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$base='https://github.com/yt-dlp/yt-dlp/releases/latest/download'
$tmp=Join-Path $PSScriptRoot "host\$([guid]::NewGuid()).tmp"
try {
    $line=curl.exe -fsSL --retry 2 "$base/SHA2-256SUMS" | Where-Object { $_ -match '^[a-f0-9]{64}\s+yt-dlp\.exe$' }
    if ($LASTEXITCODE -or !$line) {throw 'Pruefsumme nicht verfuegbar.'}
    curl.exe -fsSL --retry 2 "$base/yt-dlp.exe" -o $tmp
    if ($LASTEXITCODE -or (Get-FileHash -LiteralPath $tmp).Hash -ne ($line -split '\s+')[0]) {throw 'Download oder Pruefsumme fehlerhaft.'}
    Move-Item -LiteralPath $tmp -Destination host/yt-dlp.exe -Force
    Write-Host 'yt-dlp aktualisiert.'
} finally {
    if (Test-Path -LiteralPath $tmp) {Remove-Item -LiteralPath $tmp}
}
