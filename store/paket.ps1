# Baut das ZIP für den Chrome Web Store: nur was die Erweiterung braucht, Manifest ohne "key".
# Aufruf im Projektordner:  pwsh store/paket.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$manifest = Get-Content "$root/manifest.json" -Raw | ConvertFrom-Json -AsHashtable
$manifest.Remove('key')

# Alles, was die Seiten und das Hintergrundskript laden, dazu Bilder, Schrift und Lizenzen
$files = @('newtab.html', 'onboarding.html', 'offscreen.html', 'background.js', 'wallpaper.jpg', 'icon.svg', 'logo-dunkel.svg', 'LICENSE') + $manifest.icons.Values
foreach ($page in 'newtab.html', 'onboarding.html', 'offscreen.html') {
  $files += [regex]::Matches((Get-Content "$root/$page" -Raw), '(?:src|href)="([^":#]+)"') | ForEach-Object { $_.Groups[1].Value }
}
$files += [regex]::Matches(([regex]::Match((Get-Content "$root/background.js" -Raw), 'importScripts\(([^)]*)\)').Groups[1].Value), '"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
$files += Get-ChildItem "$root/fonts" -File | ForEach-Object { "fonts/$($_.Name)" }
$files = $files | Sort-Object -Unique

$out = "$PSScriptRoot/ausgabe"
$tmp = Join-Path ([IO.Path]::GetTempPath()) "tagwerk-paket-$PID"
New-Item -ItemType Directory -Force $out, $tmp | Out-Null
try {
  foreach ($f in $files) {
    $ziel = "$tmp/$f"
    New-Item -ItemType Directory -Force (Split-Path $ziel -Parent) | Out-Null
    Copy-Item "$root/$f" $ziel   # bricht ab, wenn eine Datei fehlt
  }
  [IO.File]::WriteAllText("$tmp/manifest.json", ($manifest | ConvertTo-Json -Depth 10))
  $zip = "$out/tagwerk-$($manifest.version).zip"
  Compress-Archive -Path "$tmp/*" -DestinationPath $zip -Force
  "$zip, $($files.Count + 1) Dateien, $([math]::Round((Get-Item $zip).Length / 1KB)) KB"
} finally { Remove-Item -Recurse -Force $tmp }
