$ErrorActionPreference = "Continue"

# Refresh PATH so yt-dlp and ffmpeg are available
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
$GalleryDl = "C:\Users\zovtok\AppData\Roaming\Python\Python312\Scripts\gallery-dl.exe"
if (-not (Test-Path $GalleryDl)) { $GalleryDl = "gallery-dl" }

$Root = Split-Path -Parent $PSScriptRoot
$RawRoot = Join-Path $Root "raw_media"

$ReelsDir = Join-Path $RawRoot "reels"
$PostsDir = Join-Path $RawRoot "posts"
$HighlightsDir = Join-Path $RawRoot "highlights"

New-Item -ItemType Directory -Force -Path $ReelsDir, $PostsDir, $HighlightsDir | Out-Null

# 1. Reels (yt-dlp)
$Reels = @(
  @{ Name = "01_levitacia_summer_drone_pullback"; Url = "https://www.instagram.com/reel/DNVe-LBI3lr/" },
  @{ Name = "02_levitacia_forest_interior_cut";   Url = "https://www.instagram.com/reel/DfZP-U0sp4c/" },
  @{ Name = "03_territory_drone_cut";             Url = "https://www.instagram.com/reel/De4xGjxIKmj/" },
  @{ Name = "04_all_objects_drone_cut";           Url = "https://www.instagram.com/reel/DagT7gRIo2V/" },
  @{ Name = "05_territory_single_shot_map";       Url = "https://www.instagram.com/reel/DaI7Bcdqajb/" }
)

Write-Host "`n=== [1/3] Downloading Reels ===" -ForegroundColor Cyan
foreach ($item in $Reels) {
  $outPath = Join-Path $ReelsDir "$($item.Name).mp4"
  if (Test-Path $outPath) {
    Write-Host "SKIP (exists): $($item.Name).mp4"
    continue
  }
  Write-Host "Downloading $($item.Name)..."
  & yt-dlp --no-warnings -o (Join-Path $ReelsDir "$($item.Name).%(ext)s") $item.Url
}

# 2. Photo posts (gallery-dl)
$Posts = @(
  @{ Folder = "01_philosophy_of_mountains"; Url = "https://www.instagram.com/p/DcgsGCziKVo/" },
  @{ Folder = "02_premium_bubbles";         Url = "https://www.instagram.com/p/DaTW7fJCJce/" }
)

Write-Host "`n=== [2/3] Downloading Photo Posts ===" -ForegroundColor Cyan
foreach ($post in $Posts) {
  $targetDir = Join-Path $PostsDir $post.Folder
  New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
  Write-Host "Downloading post $($post.Folder)..."
  & $GalleryDl --cookies-from-browser firefox --directory $targetDir -f "{num:>02}_{id}.{extension}" $post.Url
}

# 3. Highlights (gallery-dl, fallback yt-dlp)
$Highlights = @(
  @{ Folder = "01_spa_17942534346018872";             Url = "https://www.instagram.com/stories/highlights/17942534346018872/" },
  @{ Folder = "02_levitacia_18172966090345241";       Url = "https://www.instagram.com/stories/highlights/18172966090345241/" },
  @{ Folder = "03_bubbles_drone_18093046238370923";   Url = "https://www.instagram.com/stories/highlights/18093046238370923/" },
  @{ Folder = "04_levitacia_drone_17973717434871642"; Url = "https://www.instagram.com/stories/highlights/17973717434871642/" }
)

Write-Host "`n=== [3/3] Downloading Highlights ===" -ForegroundColor Cyan
foreach ($hl in $Highlights) {
  $targetDir = Join-Path $HighlightsDir $hl.Folder
  New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
  Write-Host "Downloading highlight $($hl.Folder)..."
  & $GalleryDl --cookies-from-browser firefox --directory $targetDir -f "{num:>02}_{id}.{extension}" $hl.Url
}

Write-Host "`n=== Done ===" -ForegroundColor Green
