# PowerShell Script - Auto Push VocaFlow to GitHub (1-Click Multi-Deploy)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding  = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = "VocaFlow - Đẩy Toàn Diện Lên GitHub (Main + Gh-Pages + User IO)"

$scriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$root = (Get-Item $scriptDir).Parent.FullName
$gitCmd = Get-Command git -ErrorAction SilentlyContinue
$git = if ($gitCmd) { $gitCmd.Source } else { $null }
$tokenFile = Join-Path $scriptDir ".git_token"
$displayUrl = "https://github.com/iamjulies/VocaFlow.git"

Clear-Host
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "   🚀 VOCAFLOW - ĐẨY CẬP NHẬT LÊN GITHUB TOÀN DIỆN" -ForegroundColor Yellow
Write-Host "   Repository: $displayUrl" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

if (-not $git -or -not (Test-Path $git)) {
    Write-Host "[X] Không tìm thấy công cụ Git trong PATH!" -ForegroundColor Red
    return
}

# Lấy Token bảo mật từ file cục bộ
$token = ""
if (Test-Path $tokenFile) {
    $token = (Get-Content -Path $tokenFile -Raw).Trim()
}

$vocaFlowRemote = if ($token) { "https://iamjulies:$token@github.com/iamjulies/VocaFlow.git" } else { "https://github.com/iamjulies/VocaFlow.git" }
$ioRemote = if ($token) { "https://iamjulies:$token@github.com/iamjulies/iamjulies.github.io.git" } else { "https://github.com/iamjulies/iamjulies.github.io.git" }

# 0. Lap ghep ma nguon CHIA DE TRI va Bien dich VocaFlow.exe
Write-Host "[0/4] Dang lap ghep ma nguon va bien dich VocaFlow.exe moi nhat..." -ForegroundColor Cyan
$buildScript = Join-Path $root "build_vocaflow.ps1"
if (Test-Path $buildScript) {
    & powershell -ExecutionPolicy Bypass -File $buildScript
}

$desktopDir = Join-Path $root "VocaFlow_Desktop"
if (Test-Path $desktopDir) {
    # Tắt tiến trình VocaFlow đang chạy nếu có để tránh lock file khi ghi đè
    Get-Process -Name "VocaFlow*" -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Milliseconds 500
    
    & dotnet publish "$desktopDir\VocaFlow.csproj" -c Release -r win-x64 --no-self-contained
    $publishedExe = Join-Path $desktopDir "bin\Release\net8.0-windows\win-x64\publish\VocaFlow.exe"
    $publishedPdb = Join-Path $desktopDir "bin\Release\net8.0-windows\win-x64\publish\VocaFlow.pdb"
    if (Test-Path $publishedExe) {
        Copy-Item $publishedExe "$root\Release_App\VocaFlow.exe" -Force
        Copy-Item $publishedExe "$root\GITHUB_RELEASE\VocaFlow_Windows_App\VocaFlow.exe" -Force
        if (Test-Path $publishedPdb) {
            Copy-Item $publishedPdb "$root\Release_App\VocaFlow.pdb" -Force
            Copy-Item $publishedPdb "$root\GITHUB_RELEASE\VocaFlow_Windows_App\VocaFlow.pdb" -Force
        }
        Write-Host "  -> Đã biên dịch và cập nhật VocaFlow.exe vào Release_App thành công!" -ForegroundColor Green
    }
}

# 1. Đồng bộ file sang index.html và Release_App
Copy-Item "$root\vocaflow.html" "$root\index.html" -Force
Copy-Item "$root\vocaflow.html" "$root\Release_App\vocaflow.html" -Force
Copy-Item "$root\sw.js" "$root\Release_App\sw.js" -Force
Copy-Item "$root\vocaflow.html" "$root\GITHUB_RELEASE\vocaflow_web_single_file.html" -Force

# 2. Cập nhật bản ZIP phát hành mới nhất
Write-Host "[1/4] Đang cập nhật gói ZIP phát hành mới nhất..." -ForegroundColor Cyan
$zipPath = Join-Path $scriptDir "VocaFlow_v1.0-4_Windows_Portable.zip"
$rootZipPath = Join-Path $root "VocaFlow_v1.0-4_Windows_Portable.zip"
$releaseDir = Join-Path $root "Release_App"

if (Test-Path $releaseDir) {
    if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
    if (Test-Path $rootZipPath) { Remove-Item $rootZipPath -Force }
    
    # Tao zip tu Release_App
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory($releaseDir, $zipPath)
    Copy-Item $zipPath $rootZipPath -Force
    
    Write-Host "  -> Đã tạo gói: VocaFlow_v1.0-4_Windows_Portable.zip" -ForegroundColor Green
}
Write-Host ""

# 3. Đẩy lên iamjulies/VocaFlow -> main
Write-Host ""
Write-Host "[2/4] Đang lưu và đẩy lên iamjulies/VocaFlow (main)..." -ForegroundColor Cyan
& $git -C $root config http.postBuffer 524288000
& $git -C $root remote remove origin 2>$null
& $git -C $root remote add origin $vocaFlowRemote
& $git -C $root branch -M main
& $git -C $root add .
$commitMsg = "feat: Release v1.0-4 (Build 363) $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
& $git -C $root commit -m $commitMsg 2>$null
& $git -C $root push -u origin main --force

# 4. Đẩy lên iamjulies/VocaFlow -> gh-pages
Write-Host ""
Write-Host "[3/4] Đang cập nhật live site gh-pages..." -ForegroundColor Cyan
$ghPagesDir = Join-Path $env:TEMP "vocaflow_gh_pages_deploy"
if (Test-Path $ghPagesDir) { Remove-Item -Recurse -Force $ghPagesDir }
New-Item -ItemType Directory -Path $ghPagesDir | Out-Null

Copy-Item "$root\index.html" "$ghPagesDir\index.html" -Force
Copy-Item "$root\vocaflow.html" "$ghPagesDir\vocaflow.html" -Force
Copy-Item "$root\sw.js" "$ghPagesDir\sw.js" -Force
Copy-Item "$root\manifest.json" "$ghPagesDir\manifest.json" -Force
Copy-Item "$root\xlsx.full.min.js" "$ghPagesDir\xlsx.full.min.js" -Force
Copy-Item "$root\ads.txt" "$ghPagesDir\ads.txt" -Force
if (Test-Path "$root\404.html") { Copy-Item "$root\404.html" "$ghPagesDir\404.html" -Force }
if (Test-Path "$root\icons") { Copy-Item "$root\icons" "$ghPagesDir\icons" -Recurse -Force }
if (Test-Path "$root\audio") { Copy-Item "$root\audio" "$ghPagesDir\audio" -Recurse -Force }
New-Item -ItemType File -Path "$ghPagesDir\.nojekyll" -Force | Out-Null

& $git -C $ghPagesDir init | Out-Null
& $git -C $ghPagesDir config user.email "dev@vocaflow.app"
& $git -C $ghPagesDir config user.name "iamjulies"
& $git -C $ghPagesDir remote add origin $vocaFlowRemote
& $git -C $ghPagesDir add .
& $git -C $ghPagesDir commit -m "deploy: GitHub Pages release $(Get-Date -Format 'yyyy-MM-dd HH:mm')" | Out-Null
& $git -C $ghPagesDir branch -M gh-pages
& $git -C $ghPagesDir push -u origin gh-pages --force

# 5. Đẩy lên iamjulies/iamjulies.github.io -> main (Root chỉ chứa redirect nhẹ + SW tự hủy, KHÔNG chứa app VocaFlow)
Write-Host ""
Write-Host "[4/4] Đang cập nhật root redirect & cleanup SW cho iamjulies.github.io..." -ForegroundColor Cyan
$ioDir = Join-Path $env:TEMP "vocaflow_user_io_deploy"
if (Test-Path $ioDir) { Remove-Item -Recurse -Force $ioDir }
New-Item -ItemType Directory -Path $ioDir | Out-Null

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$rootRedirectHtml = @'
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Đang chuyển hướng đến VocaFlow...</title>
  <meta name="robots" content="noindex">
  <script>
    (function () {
      var target = 'https://iamjulies.github.io/VocaFlow/' + (window.location.search || '') + (window.location.hash || '');
      window.location.replace(target);
    })();
  </script>
  <meta http-equiv="refresh" content="0; url=https://iamjulies.github.io/VocaFlow/">
</head>
<body style="background: #0f172a; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;">
  <div style="text-align: center; padding: 24px;">
    <h2 style="color: #818cf8; margin-bottom: 8px;">⚡ Đang chuyển hướng đến VocaFlow...</h2>
    <p style="color: #94a3b8; font-size: 14px;">Nếu trình duyệt không tự chuyển, <a id="vf-redirect-link" href="https://iamjulies.github.io/VocaFlow/" style="color: #38bdf8;">bấm vào đây</a>.</p>
  </div>
  <script>
    var a = document.getElementById('vf-redirect-link');
    if (a) a.href = 'https://iamjulies.github.io/VocaFlow/' + (window.location.search || '') + (window.location.hash || '');
  </script>
</body>
</html>
'@

$rootCleanupSw = @'
// Self-destructing cleanup Service Worker for iamjulies.github.io root
// Deletes legacy root VocaFlow caches, unregisters root SW, and reloads open root tabs.
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      } catch (e) {}

      try {
        await self.clients.claim();
      } catch (e) {}

      try {
        await self.registration.unregister();
      } catch (e) {}

      try {
        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clients) {
          if (client && typeof client.navigate === 'function' && client.url) {
            client.navigate(client.url).catch(() => {});
          }
        }
      } catch (e) {}
    })()
  );
});
'@

[System.IO.File]::WriteAllText((Join-Path $ioDir "index.html"), $rootRedirectHtml, $utf8NoBom)
[System.IO.File]::WriteAllText((Join-Path $ioDir "sw.js"), $rootCleanupSw, $utf8NoBom)
New-Item -ItemType File -Path "$ioDir\.nojekyll" -Force | Out-Null

& $git -C $ioDir init | Out-Null
& $git -C $ioDir config user.email "dev@vocaflow.app"
& $git -C $ioDir config user.name "iamjulies"
& $git -C $ioDir remote add origin $ioRemote
& $git -C $ioDir add .
& $git -C $ioDir commit -m "chore: isolate root redirect & cleanup legacy SW $(Get-Date -Format 'yyyy-MM-dd HH:mm')" | Out-Null
& $git -C $ioDir branch -M main
& $git -C $ioDir push -u origin main --force
& $git -C $ioDir branch -M gh-pages
& $git -C $ioDir push -u origin gh-pages --force

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "  🎉 HOÀN TẤT! ĐÃ ĐẨY CẬP NHẬT LÊN TOÀN BỘ 3 KHO GITHUB!" -ForegroundColor Green
Write-Host "  👉 Repository: https://github.com/iamjulies/VocaFlow" -ForegroundColor Cyan
Write-Host "  👉 Web Live PWA: https://iamjulies.github.io/VocaFlow/" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Green
