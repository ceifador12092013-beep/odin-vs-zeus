#!/bin/bash
# assemble.sh — v4: muxa cada shot renderizado com a narração energizante v2
# + efeitos sonoros (mux-shot.sh) e concatena tudo em odin-vs-zeus-v4-final.mp4.
# Ordem: cartão de local (00b), cartão individual do Zeus (00c), cartão VS
# animado (00a), depois a batalha 01..12. Durações: 00a 5.0s (v4, animado),
# 00b/00c 2.5s, 04 8s, 05/12 5.5s, demais 5s. Total ~74s.
# Uso: ./assemble.sh   (depois de ./render-all.sh, ou no GitHub Actions)
set -e
cd "$(dirname "$0")"

declare -a SHOTS=(
  "shot00b:2.5" "shot00c:2.5" "shot00a:5.0"
  "shot01:5" "shot02:5" "shot03:5" "shot04:8" "shot05:5.5" "shot06:5"
  "shot07:5" "shot08:5" "shot09:5" "shot10:5" "shot11:5" "shot12:5.5"
)

mkdir -p final-shots
> concat-final.txt
for entry in "${SHOTS[@]}"; do
  IFS=':' read -r shot dur <<< "$entry"
  [ -s "renders/$shot.mp4" ] || { echo "MISSING renders/$shot.mp4 — renderize antes (./render-all.sh ou GitHub Actions)"; exit 1; }
  ./mux-shot.sh "$shot" "$dur"
  echo "file 'final-shots/$shot.mp4'" >> concat-final.txt
done

ffmpeg -y -v error -f concat -safe 0 -i concat-final.txt -c copy odin-vs-zeus-v4-final.mp4
echo "=== FINAL ==="
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=codec_name,codec_type,width,height,r_frame_rate \
  -of default=noprint_wrappers=1 odin-vs-zeus-v4-final.mp4
