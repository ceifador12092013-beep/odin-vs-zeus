#!/bin/bash
# mux-shot.sh <shot-id> — muxes the NEW energetic v2 narration + SFX onto a
# rendered 1080x1920 shot, producing final-shots/<id>.mp4 (video copied, audio AAC 192k).
# Narration: loudnorm -16 LUFS + volume 1.3 (ALTA e energizante). SFX stay below
# the voice (0.3–0.9), except the S09 explosion (1.0).
# SFX are 100% synthesized originals (synth-sfx.py, CC0) — no third-party samples.
set -e
cd "$(dirname "$0")"
ID="$1"
DUR="$2"   # shot duration in seconds (e.g. 5, 5.5, 2.5)
[ -n "$ID" ] && [ -n "$DUR" ] || { echo "usage: $0 <shot-id> <duration>"; exit 1; }
[ -f "renders/$ID.mp4" ] || { echo "renders/$ID.mp4 not found"; exit 1; }
mkdir -p final-shots

# NARR: v2 narration file (empty for the silent cards 00a/00b/00c)
# SFX: "file@delay_ms:volume" list, shot-relative
case "$ID" in
  shot00a) NARR="";       SFX="thunder@200:0.5 zap@1200:0.5" ;;
  shot00b) NARR="";       SFX="thunder@200:0.4" ;;
  shot00c) NARR="";       SFX="thunder@300:0.3 zap@800:0.5" ;;
  shot01)  NARR="s01";    SFX="thunder@500:0.5 zap@3500:0.6" ;;
  shot02)  NARR="s02";    SFX="zap@1500:0.8 impact@2200:0.8 thunder@2400:0.6" ;;
  shot03)  NARR="s03";    SFX="impact@500:0.8 impact@1000:0.5" ;;
  shot04)  NARR="s04";    SFX="crow@600:0.7 crow@1400:0.7 spear@2600:0.8 impact@3300:0.8" ;;
  shot05)  NARR="s05";    SFX="hum@0:0.5 zap@2500:0.7 zap@3500:0.5" ;;
  shot06)  NARR="s06";    SFX="shield@800:0.8 impact@800:0.6" ;;
  shot07)  NARR="s07";    SFX="impact@1600:0.8 zap@1600:0.8 zap@2000:0.5" ;;
  shot08)  NARR="s08";    SFX="hum@0:0.4 zap@1000:0.6 zap@1200:0.6" ;;
  shot09)  NARR="s09";    SFX="explosion@2000:1.0 impact@2000:0.8 thunder@2200:0.7" ;;
  shot10)  NARR="s10";    SFX="thunder@200:0.35" ;;
  shot11)  NARR="s11";    SFX="zap@1200:0.9 impact@1400:0.8 thunder@1600:0.6" ;;
  shot12)  NARR="s12";    SFX="zap@500:0.7 thunder@1000:0.4" ;;
  *) echo "unknown shot $ID"; exit 1 ;;
esac

INPUTS=(-i "renders/$ID.mp4")
FILTER=""
N=0
if [ -n "$NARR" ]; then
  INPUTS+=(-i "audio_v2_energetica/$NARR.mp3")
  N=$((N+1))
  FILTER="${FILTER}[${N}:a]adelay=300|300,loudnorm=I=-16:TP=-1.5:LRA=11,volume=1.3[narr];"
fi
SFX_LABELS=""
I=0
for ev in $SFX; do
  file="${ev%%@*}"; rest="${ev#*@}"; ms="${rest%%:*}"; vol="${rest#*:}"
  INPUTS+=(-i "sfx/$file.wav")
  N=$((N+1)); I=$((I+1))
  FILTER="${FILTER}[${N}:a]adelay=${ms}|${ms},volume=${vol}[s${I}];"
  SFX_LABELS="${SFX_LABELS}[s${I}]"
done
if [ -n "$NARR" ]; then MIX="[narr]${SFX_LABELS}"; else MIX="${SFX_LABELS}"; fi
COUNT=$(echo "$MIX" | grep -o '\[' | wc -l)
FILTER="${FILTER}${MIX}amix=inputs=${COUNT}:normalize=0,alimiter=limit=0.95,atrim=0:${DUR},apad[aout]"

ffmpeg -y -v error "${INPUTS[@]}" -filter_complex "$FILTER" \
  -map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 192k -t "$DUR" "final-shots/$ID.mp4"
echo "wrote final-shots/$ID.mp4"
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate \
  -show_entries format=duration -of default=noprint_wrappers=1 "final-shots/$ID.mp4"
