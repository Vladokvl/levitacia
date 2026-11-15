$ErrorActionPreference = "Stop"

$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
$Root = Split-Path -Parent $PSScriptRoot
$Raw = Join-Path $Root "raw_media"
$Pub = Join-Path $Root "public\media"

$CloudsDir = Join-Path $Pub "clouds"
$HeroDir = Join-Path $Pub "hero"
$StaysDir = Join-Path $Pub "stays"
$MapDir = Join-Path $Pub "map"
$AtmDir = Join-Path $Pub "atmosphere"

New-Item -ItemType Directory -Force -Path $CloudsDir, $HeroDir, $StaysDir, $MapDir, $AtmDir | Out-Null

Write-Host "1) Copying cloud layers..." -ForegroundColor Cyan
$RefClouds = "C:\Users\zovtok\MyProjects\projects\zrubypodchopkom\public\assets\hero\clouds"
foreach ($i in 1..3) {
  $src = Join-Path $RefClouds "cloud-wave-$i.png"
  if (Test-Path $src) {
    Copy-Item $src (Join-Path $CloudsDir "cloud-wave-$i.png") -Force
  }
}

Write-Host "2) Creating reversed & compressed Hero drone video (09_None.mp4 -> hero-drone.mp4)..." -ForegroundColor Cyan
$HeroSrc = Join-Path $Raw "highlights\02_levitacia_18172966090345241\09_None.mp4"
$HeroOut = Join-Path $HeroDir "hero-drone.mp4"
$HeroPoster = Join-Path $HeroDir "hero-poster.webp"
# Trim start slightly (from 1.2s before reverse -> ends cleanly over forest) and reverse so drone descends toward Levitacia
& ffmpeg -y -v error -ss 0 -t 8.2 -i $HeroSrc -vf "reverse,scale=720:1280:flags=lanczos" -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -crf 25 -preset slow -movflags +faststart -an $HeroOut
& ffmpeg -y -v error -i $HeroOut -frames:v 1 -q:v 85 $HeroPoster

Write-Host "3) Extracting crisp WebP assets for Stays & Backdrops..." -ForegroundColor Cyan
# Backdrop Intro: moody storm clouds & spruce silhouette (from 02_levitacia_forest_interior_cut.mp4, horizontal crop 16:9 / wide)
$ReelCut = Join-Path $Raw "reels\02_levitacia_forest_interior_cut.mp4"
$TerrSingle = Join-Path $Raw "reels\05_territory_single_shot_map.mp4"
$AllObjects = Join-Path $Raw "reels\04_all_objects_drone_cut.mp4"

# Backdrop 1: moody dark clouds & spruce forest silhouette (from 02_levitacia_forest_interior_cut.mp4, 16:9 center crop)
& ffmpeg -y -v error -ss 0.8 -i $ReelCut -frames:v 1 -vf "crop=1080:608:0:350,scale=1920:1080:flags=lanczos" -q:v 86 (Join-Path $StaysDir "backdrop-intro.webp")
# Backdrop 2: wide bubbles + sunset Carpathians (from 02_premium_bubbles/01_None.jpg)
& ffmpeg -y -v error -i (Join-Path $Raw "posts\02_premium_bubbles\01_None.jpg") -vf "scale=1920:-1" -q:v 86 (Join-Path $StaysDir "backdrop-main.webp")

# Stay cards (4:5 / crisp portraits & architectural shots)
# Levitacia: clean exterior architectural frame on stilts with misty peaks from 09_None.mp4 at t=0.5s
& ffmpeg -y -v error -ss 0.5 -i $HeroSrc -frames:v 1 -vf "scale=1080:-1" -q:v 88 (Join-Path $StaysDir "levitacia.webp")
# Philosophy of Mountains
& ffmpeg -y -v error -i (Join-Path $Raw "posts\01_philosophy_of_mountains\01_None.jpg") -vf "scale=1200:-1" -q:v 88 (Join-Path $StaysDir "philosophy.webp")
# Premium Bubbles
& ffmpeg -y -v error -i (Join-Path $Raw "posts\02_premium_bubbles\03_None.jpg") -vf "scale=1400:-1" -q:v 88 (Join-Path $StaysDir "bubbles.webp")

Write-Host "4) Generating rotated 1920x1080 Territory Map..." -ForegroundColor Cyan
& ffmpeg -y -v error -ss 9.5 -i $TerrSingle -frames:v 1 -vf "transpose=2,scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080" -q:v 88 (Join-Path $MapDir "territory-map.webp")

Write-Host "5) Preparing Atmosphere & SPA images (text-free crops)..." -ForegroundColor Cyan
# Chan overlooking mountains (clean, no text)
& ffmpeg -y -v error -i (Join-Path $Raw "highlights\01_spa_17942534346018872\10_None.jpg") -vf "scale=1080:-1" -q:v 88 (Join-Path $AtmDir "chan.webp")
# Glowing night sauna (crop out top 22% with IG caption)
& ffmpeg -y -v error -i (Join-Path $Raw "highlights\01_spa_17942534346018872\15_None.jpg") -vf "crop=iw:ih*0.78:0:ih*0.22,scale=1080:-1" -q:v 88 (Join-Path $AtmDir "sauna.webp")
# Interior A-frame panoramic window
& ffmpeg -y -v error -ss 5.5 -i $ReelCut -frames:v 1 -vf "scale=1080:-1" -q:v 88 (Join-Path $AtmDir "interior.webp")
# Hanging chan at Philosophy of Mountains
& ffmpeg -y -v error -i (Join-Path $Raw "posts\01_philosophy_of_mountains\02_None.jpg") -vf "scale=1080:-1" -q:v 88 (Join-Path $AtmDir "chan-wood.webp")

# OG image for Telegram/Instagram preview
Copy-Item (Join-Path $MapDir "territory-map.webp") (Join-Path $Pub "og-image.webp") -Force

Write-Host "Done! Web media sizes:" -ForegroundColor Green
Get-ChildItem $Pub -Recurse -File | ForEach-Object {
  "$($_.FullName.Replace($Root + '\','')) | $([math]::Round($_.Length/1KB,1)) KB"
}
