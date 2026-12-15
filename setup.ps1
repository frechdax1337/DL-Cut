param([switch]$InstallMissing,[switch]$CheckOnly)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot

function Find-Program($name) {
    $exe=(Get-Command "$name.exe" -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
    if ($exe) { return $exe }
    if ($name -eq 'node') {
        $path="$env:ProgramFiles\nodejs\node.exe"
        if (Test-Path -LiteralPath $path) { return $path }
    } else {
        $link="$env:LOCALAPPDATA\Microsoft\WinGet\Links\ffmpeg.exe"
        if (Test-Path -LiteralPath $link) { return $link }
        foreach ($dir in "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\*FFmpeg*","$env:ProgramFiles\ffmpeg*","$env:ProgramData\chocolatey\bin","$env:USERPROFILE\scoop\shims") {
            $hit=Get-ChildItem $dir -Filter ffmpeg.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
            if ($hit) { return $hit }
        }
    }
}
function Require-Program($name,$package) {
    $exe=Find-Program $name
    if (!$exe -and $InstallMissing -and !$CheckOnly -and (Get-Command winget.exe -ErrorAction SilentlyContinue)) {
        if ((Read-Host "$name fehlt. $package mit WinGet installieren? [j/N]") -eq 'j') {
            winget.exe install --exact --id $package --source winget | Out-Host
            $exe=Find-Program $name
        }
    }
    if (!$exe) { throw "Bitte $package installieren und Setup erneut starten." }
    return $exe
}
$node=Require-Program node OpenJS.NodeJS.LTS
$ff=Require-Program ffmpeg Gyan.FFmpeg
if ([int](& $node -p 'process.versions.node.split(String.fromCharCode(46))[0]') -lt 22) { throw 'Bitte Node.js 22 oder neuer installieren.' }
if (!(Test-Path -LiteralPath 'host/yt-dlp.exe')) {
    if ($CheckOnly) {throw 'yt-dlp fehlt'}
    & .\update.ps1
}
& .\host\yt-dlp.exe --version
if ($LASTEXITCODE) {throw 'yt-dlp konnte nicht gestartet werden.'}
$ffv=& $ff -version
if ($LASTEXITCODE) {throw "FFmpeg konnte nicht gestartet werden: $ff"}
$ffv | Select-Object -First 1
if ($CheckOnly) {return}
& $node .\build-firefox.cjs
if ($LASTEXITCODE) {throw 'Firefox-Paket konnte nicht erstellt werden.'}
$id=(Get-Content host/id.txt -Raw).Trim()
$utf8=New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText("$PSScriptRoot\host\config.json",(@{ffmpeg=$ff}|ConvertTo-Json),$utf8)
"@echo off`r`nchcp 65001 >nul`r`n`"$node`" `"%~dp0main.cjs`"" | Set-Content host/start.cmd -Encoding UTF8
[IO.File]::WriteAllText("$PSScriptRoot\host\start.cmd",(Get-Content host/start.cmd -Raw -Encoding UTF8),$utf8)
$m=@{name='de.dlcut.audio';description='DL Cut';path="$PSScriptRoot\host\start.cmd";type='stdio';allowed_origins=@("chrome-extension://$id/")}
[IO.File]::WriteAllText("$PSScriptRoot\host\native.json",($m|ConvertTo-Json),$utf8)
foreach ($b in 'Google\Chrome','Chromium','Opera Software','Microsoft\Edge','BraveSoftware\Brave-Browser') {
    New-Item "HKCU:\Software\$b\NativeMessagingHosts\de.dlcut.audio" -Force -Value "$PSScriptRoot\host\native.json" | Out-Null
}
$m.Remove('allowed_origins')
$m.allowed_extensions=@((Get-Content firefox/manifest.json -Encoding UTF8 -Raw | ConvertFrom-Json).browser_specific_settings.gecko.id)
[IO.File]::WriteAllText("$PSScriptRoot\host\native-firefox.json",($m|ConvertTo-Json),$utf8)
New-Item 'HKCU:\Software\Mozilla\NativeMessagingHosts\de.dlcut.audio' -Force -Value "$PSScriptRoot\host\native-firefox.json" | Out-Null
Write-Host "Firefox: about:debugging#/runtime/this-firefox"
Write-Host "Temporaeres Add-on laden: $PSScriptRoot\firefox\manifest.json"
Write-Host "DL Cut bereit. Unter chrome://extensions den Entwicklermodus aktivieren."
Write-Host "Entpackte Erweiterung laden: $PSScriptRoot\extension"
