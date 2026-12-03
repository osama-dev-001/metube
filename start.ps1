$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$env:DOWNLOAD_DIR = Join-Path $PSScriptRoot "downloads"
$env:STATE_DIR    = Join-Path $PSScriptRoot "state"

# A profile/channel/user URL expands to every video it contains (yt-dlp treats
# it as a playlist). Default to just the first item so pasting one of those
# doesn't silently queue hundreds of downloads - override the limit per-add
# in the UI when a bulk grab is actually wanted.
$env:DEFAULT_OPTION_PLAYLIST_ITEM_LIMIT = "1"
$env:PATH = "C:\Personal\ffmpeg-2026-07-27-git-a757b708ae-full_build\bin;" + $env:PATH

# Include resolution AND clip range in the filename (e.g. "Title_[720p]_[5s-81s].mp4")
# so re-downloading the same URL at a different quality, or a different clipped
# section, doesn't collide with an existing file and get silently skipped by
# yt-dlp's default no-overwrite behavior. Fields are omitted when not applicable
# (audio-only has no height; a non-clipped download has no section_start/end) -
# verified via yt-dlp --get-filename.
$env:OUTPUT_TEMPLATE = '%(title)s%(height&_[{}p]|)s%(section_start&_[{}s-|)s%(section_end&{}s]|)s.%(ext)s'

Write-Host "Starting MeTube on http://localhost:8081 ..."
uv run python app/main.py
