$ErrorActionPreference='Stop'
$key='HKCU:\Software\Google\Chrome\NativeMessagingHosts\de.dlcut.audio'
if ((Test-Path $key) -and (Get-Item $key).GetValue('') -eq "$PSScriptRoot\host\native.json") {
    Remove-Item -LiteralPath $key
    Write-Host 'DL Cut wurde fuer dieses Windows-Konto abgemeldet.'
}
