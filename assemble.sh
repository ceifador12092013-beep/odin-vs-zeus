#!/bin/bash
# assemble.sh — monta o MP4 final SEM AUDIO (ordem do Daniel 2026-12-12:
# "tira tudo e nao junta, nao quero audio, a gente poe depois").
# Comeca DIRETO no cartao de confronto animado (shot00a primeiro frame),
# depois cartao de local (00b), individual (00c) e a batalha 01..12.
# Legendas sincronizadas queimadas por shot (captions/*.ass via mux-shot.sh).
# Narracao/SFX ficam no zip para por depois; nao sao juntados agora.
#
# CAUSA RAIZ da duracao dobrada/congelada (investigada 2026-12-12, NUNCA MAIS):
# shots com narracao saiam mono 96kHz (loudnorm) e cartoes stereo 44.1kHz;
# o concat interpretava os samples no rate errado e esticava o audio
# (ex.: video 74s, audio 161s, ultimo frame congelado ate o audio acabar).
# Protecao dura: sem audio nenhum agora + normalizar fps/formato/SAR/timebase
# de cada entrada + cortar no total exato + verificacao ffprobe que FALHA
# o build se a duracao final != soma dos shots ou se houver stream de audio.
set -e
cd "$(dirname "$0")"

declare -a SHOTS=(
  "shot00a:5.0"
  "shot00b:2.5"
  "shot00c:2.5"
  "shot01:5"
  "shot02:5"
  "shot03:5"
  "shot04:8"
  "shot05:5.5"
  "shot06:5"
  "shot07:5"
  "shot08:5"
  "shot09:5"
  "shot10:5"
  "shot11:5"
  "shot12:5.5"
)

mkdir -p final-shots
> concat-final.txt
for entry in "${SHOTS[@]}"; do
  IFS=':' read -r shot dur <<< "$entry"
  [ -s "renders/$shot.mp4" ] || { echo "MISSING renders/$shot.mp4 — renderize antes (./render-all.sh ou GitHub Actions)"; exit 1; }
  ./mux-shot.sh "$shot" "$dur"
  echo "file 'final-shots/$shot.mp4'" >> concat-final.txt
done

TOTAL=0; for entry in "${SHOTS[@]}"; do TOTAL=$(awk -v t="$TOTAL" -v d="${entry#*:}" 'BEGIN{printf "%.3f", t+d}'); done
INPUTS=""; N=0; FC=""; CONCAT_IN=""
while read -r _ f; do
  f=${f//\'/}; INPUTS="$INPUTS -i $f"
  FC="${FC}[$N:v]fps=30,format=yuv420p,setsar=1,settb=AVTB[v$N];"
  CONCAT_IN="${CONCAT_IN}[v$N]"; N=$((N+1))
done < concat-final.txt
ffmpeg -y -v error $INPUTS -filter_complex "${FC}${CONCAT_IN}concat=n=$N:v=1:a=0[v]" -map "[v]" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 -t "$TOTAL" -movflags +faststart odin-vs-zeus-v4-final.mp4
echo "=== FINAL (sem audio) ==="
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,codec_type,width,height,r_frame_rate -of default=noprint_wrappers=1 odin-vs-zeus-v4-final.mp4
VDUR=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 odin-vs-zeus-v4-final.mp4)
NAUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 odin-vs-zeus-v4-final.mp4 | wc -l)
echo "TOTAL esperado=${TOTAL}s video=${VDUR}s streams_de_audio=${NAUDIO}"
[ "$NAUDIO" -eq 0 ] || { echo "ERRO: MP4 final tem stream de audio (Daniel pediu sem audio)"; exit 1; }
awk -v t="$TOTAL" -v v="$VDUR" 'BEGIN{dv=v-t; if(dv<0)dv=-dv; if(dv>0.6){print "ERRO: duracao fora do esperado (congelamento?)"; exit 1} print "OK: duracao exata, sem audio, sem frame congelado"}'
