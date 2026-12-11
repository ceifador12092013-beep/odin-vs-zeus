#!/bin/bash
# Renders every shot at 1080x1920 30fps with animeStudio (local fallback).
# O caminho oficial da v4 é o GitHub Actions (.github/workflows/render.yml),
# que renderiza os 14 shots EM PARALELO (um job por shot).
# Uso local: ./render-all.sh
set -e
cd "$(dirname "$0")"
mkdir -p renders
for s in shot00a shot00b shot00c shot01 shot02 shot03 shot04 shot05 shot06 shot07 shot08 shot09 shot10 shot11 shot12; do
  if [ ! -f renders/$s.mp4 ]; then
    echo "=== rendering $s $(date +%H:%M:%S) ==="
    toon video $s.scene.json -o renders/$s.mp4 --width 1080 --height 1920 --workers 2
  else
    echo "=== skip $s (exists) ==="
  fi
done
echo "=== ALL RENDERED $(date +%H:%M:%S) ==="
