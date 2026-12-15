$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
Add-Type -AssemblyName System.IO.Compression.FileSystem
$version=(Get-Content extension/manifest.json -Raw -Encoding UTF8 | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') {throw 'Invalid version'}
$target=Join-Path $PSScriptRoot "dist\v$version"
$stage=Join-Path $target ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $stage -Force | Out-Null
$win='DL-Cut-Windows-x64.zip'
$addon='DL-Cut-Firefox-temporary.zip'
# Export committed sources only. Never include local executables or user-specific paths.
git archive --format=zip -o "$stage\source.zip" HEAD -- README.md docs extension host Install.cmd Uninstall.cmd Update.cmd setup.ps1 update.ps1 uninstall.ps1 smoke.cjs build-firefox.cjs
if ($LASTEXITCODE) {throw 'git archive failed'}
$root="$stage\DL-Cut"
[IO.Compression.ZipFile]::ExtractToDirectory("$stage\source.zip",$root)
if ((Get-Content "$root\extension\manifest.json" -Raw -Encoding UTF8 | ConvertFrom-Json).version -ne $version) {throw 'Commit changes first'}
node "$root\build-firefox.cjs"
if ($LASTEXITCODE) {throw 'Firefox build failed'}
[IO.Compression.ZipFile]::CreateFromDirectory("$root\firefox","$stage\$addon")
[IO.Compression.ZipFile]::CreateFromDirectory($root,"$stage\$win")
$lines=foreach($name in @($win,$addon)){
    Copy-Item -LiteralPath "$stage\$name" -Destination "$target\$name" -Force
    "$((Get-FileHash -LiteralPath "$target\$name").Hash.ToLowerInvariant())  $name"
}
$lines | Set-Content "$target\SHA256SUMS.txt" -Encoding ASCII
Write-Host $target
