# Wydaje nową wersję gry na GitHubie.
#
# 1. Zmień w version.json: "version" (np. 1.1.0), "code" (+1) i "notes" (lista zmian).
# 2. Uruchom:  powershell -ExecutionPolicy Bypass -File .\release.ps1
#
# Skrypt buduje podpisane APK, commituje i wypycha zmiany, tworzy tag vX.Y.Z
# i wydanie na GitHubie z plikiem Impostor.apk. Telefony z grą zobaczą aktualizację przy starcie.

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$v = Get-Content version.json -Raw -Encoding UTF8 | ConvertFrom-Json
$tag = "v$($v.version)"
Write-Host "== Wydanie $tag (kod $($v.code)) ==" -ForegroundColor Cyan

if (-not (Test-Path keys\keystore.properties)) { throw 'Brak keys\keystore.properties: bez klucza podpisu nie da się wydać aktualizacji.' }
git rev-parse -q --verify "refs/tags/$tag" *> $null
if ($LASTEXITCODE -eq 0) { throw "Tag $tag już istnieje. Podbij wersję w version.json." }

if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
    $jdk = Get-ChildItem "$env:LOCALAPPDATA\Programs\Temurin" -Directory -Filter 'jdk-21*' | Select-Object -First 1
    if (-not $jdk) { throw 'Nie znaleziono JDK 21. Ustaw JAVA_HOME.' }
    $env:JAVA_HOME = $jdk.FullName
}

Write-Host '-- Synchronizacja plików gry' -ForegroundColor Cyan
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'cap sync nie powiódł się' }

Write-Host '-- Budowanie podpisanego APK' -ForegroundColor Cyan
Push-Location android
.\gradlew.bat assembleRelease --no-daemon -q
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { throw 'Budowanie APK nie powiodło się' }

New-Item -ItemType Directory -Force dist | Out-Null
$apk = 'dist\Impostor.apk'
Copy-Item android\app\build\outputs\apk\release\app-release.apk $apk -Force
Write-Host ("   {0} ({1:N1} MB)" -f $apk, ((Get-Item $apk).Length / 1MB))

Write-Host '-- Commit i wypchnięcie na GitHuba' -ForegroundColor Cyan
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -q -m "Wydanie $tag" }
git tag -a $tag -m "Impostor $($v.version)"
git push -q origin HEAD
git push -q origin $tag

Write-Host '-- Tworzenie wydania' -ForegroundColor Cyan
$notes = "## Co nowego`n`n" + (($v.notes | ForEach-Object { "- $_" }) -join "`n") +
    "`n`n---`nPobierz **Impostor.apk** poniżej i zainstaluj na Androidzie."
$notesFile = Join-Path $env:TEMP "impostor-notes-$tag.md"
[IO.File]::WriteAllText($notesFile, $notes, (New-Object Text.UTF8Encoding $false))
gh release create $tag $apk --title "Impostor $($v.version)" --notes-file $notesFile --latest
if ($LASTEXITCODE -ne 0) { throw 'Nie udało się utworzyć wydania' }
Remove-Item $notesFile

Write-Host "Gotowe! Wydano $tag." -ForegroundColor Green
