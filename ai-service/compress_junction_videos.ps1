# TrafficMind: shrink the 4 junction demo videos so they can be pushed to GitHub
# and decoded cheaply on Render. The engine resizes every frame to 640px wide and
# streams at 12 fps anyway, so 640px / 12 fps loses nothing on the dashboard.
#
# Run from the repo root (the folder that contains ai-service\ and frontend\):
#   powershell -ExecutionPolicy Bypass -File .\compress_junction_videos.ps1
#
# Originals are copied to Desktop\trafficmind_videos_original first, so running
# this again always starts from the original files.

$videos = "ai-service\data\videos"
$names  = "indian_traffic", "pune", "hyderabad", "city_road"
$backup = Join-Path $HOME "Desktop\trafficmind_videos_original"

if (-not (Test-Path "ai-service")) {
    Write-Host "Repo root se chalao (jahan ai-service\ folder hai)." -ForegroundColor Red
    exit 1
}
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Host "ffmpeg nahi mila. Pehle chalao:  winget install Gyan.FFmpeg" -ForegroundColor Red
    Write-Host "phir naya terminal khol ke ye script dobara chalao." -ForegroundColor Red
    exit 1
}

New-Item -ItemType Directory -Force $backup | Out-Null

foreach ($n in $names) {
    $src  = Join-Path $videos "$n.mp4"
    $orig = Join-Path $backup "$n.mp4"

    if (-not (Test-Path $orig)) {
        if (-not (Test-Path $src)) {
            Write-Host "Missing: $src" -ForegroundColor Red
            exit 1
        }
        Copy-Item $src $orig
    }

    Write-Host "Compressing $n.mp4 ..."
    ffmpeg -y -loglevel error -i $orig `
        -vf "scale=640:-2,fps=12" `
        -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p `
        -an -movflags +faststart $src
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ffmpeg failed on $n.mp4" -ForegroundColor Red
        exit 1
    }

    $mb = [math]::Round((Get-Item $src).Length / 1MB, 1)
    if ($mb -gt 90) {
        Write-Host "  $n.mp4 = $mb MB  (GitHub limit 100 MB: script mein -i ke baad '-t 120' daal ke 2 min pe kaat do)" -ForegroundColor Yellow
    } else {
        Write-Host "  $n.mp4 = $mb MB" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Done. Originals backup: $backup" -ForegroundColor Green
