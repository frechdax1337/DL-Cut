$ErrorActionPreference='Stop'
$hosts=@{
    'Google\Chrome'='native.json'
    'Chromium'='native.json'
    'Opera Software'='native.json'
    'Microsoft\Edge'='native.json'
    'BraveSoftware\Brave-Browser'='native.json'
    'Mozilla'='native-firefox.json'
}
foreach ($browser in $hosts.Keys) {
    $key="HKCU:\Software\$browser\NativeMessagingHosts\de.dlcut.audio"
    if ((Test-Path $key) -and (Get-Item $key).GetValue('') -eq "$PSScriptRoot\host\$($hosts[$browser])") {
        Remove-Item -LiteralPath $key
        Write-Host "DL Cut fuer $browser abgemeldet."
    }
}
