# Odin vs Zeus v4 — 1080x1920, 30 fps, ~74 s

Vídeo 2D chapado (traço grosso, vertical 9:16) feito com **animeStudio**
(TypeScript, sem Manim, sem Remotion, sem voxel). Zeus vence. Mitologia
original, sem Marvel, sem roleta, sem historinha.

**v4 — o que mudou em relação à v3:**
- Cartão de confronto (shot00a) **ANIMADO e corrigido**: eu estudei os frames
  de referência de verdade (`ref-frames/anubis-cartao-vs-01.jpg`,
  `ciclope-cartao-vs-01.jpg`, medidos em `ref-frames/LAYOUT-CARTAO-VS.md`).
  No original, o protetor fica VERDE EM CIMA e o caçador VERMELHO EMBAIXO,
  com diagonal rasgada subindo da esquerda para a direita (~25°), sunburst,
  nome dourado enorme, VS prateado gigante no centro, faixa amarela com a
  dica, chamas nas laterais e ⚡ ao lado do VS. Aqui: **ODIN em cima (verde)
  e ZEUS embaixo (vermelho)**, como o Daniel pediu. Animação em 4 batidas
  (5,0 s): Odin desliza da esquerda → Zeus desliza da direita → VS entra
  com slam (tremor + explosão, escala 0.2→1.15→1.0) → faixa desliza e as
  chamas acendem → VS pulsa com zoom da câmera. A pílula confusa sob o nome
  do Odin foi corrigida: em cima "BATALHA", embaixo "ZEUS VS ODIN".
  Sem rótulos de atacante/defensor — é BATALHA.
- Assets melhorados: barba do Odin com mais mechas e ponta, brilho no olho,
  aba larga do chapéu com faixa e fivela, mais runas e barra no manto;
  louro do Zeus com bagas e mais folhas, dobras na toga, cachos no cabelo;
  Gungnir com anéis e veios na ponta, raio com mais ramificações e halo,
  águia de Zeus (prop novo, S01).
- **NADA foi renderizado localmente nesta versão.** A renderização é feita
  pelo GitHub Actions (ver abaixo).

## Stack

- **animeStudio 0.6.2** (MIT) — `@anime-studio/core`, `@anime-studio/kit`,
  `@anime-studio/cli` (`toon`). Personagens `cartoonCharacter()` + injeções de
  SVG por código (tapa-olho, barba longa, runas, coroa de louro, faixa) e
  adereços SVG (Gungnir, raio, escudo rúnico, esfera de raios, águia)
  animados por `tracks`. FX do motor: lightning, explosion, shockwave,
  impact, beam, dust, smoke, stars. Corvos Huginn e Muninn via
  `birdCharacter()`.
- **rsvg-convert** (librsvg2-bin, LGPL) — rasterização dos frames SVG do
  `toon video`.
- **ffmpeg** — concatenação dos shots e mixagem da narração.
- **Narração pt-BR v2 (energizante)** — voz `avocado_v2:MAI_03_pt_br`.
  Só existe UMA voz pt-BR no catálogo (outras vozes testadas foram
  substituídas por ela pelo TTS). Energia veio de texto exclamativo,
  `--speed 110` e loudnorm −16 LUFS + volume 1.3 no mix. Arquivos em
  `audio_v2_energetica/` (total 47,7 s) e completo em
  `audio_v2_energetica/narr-v2-completa.mp3`. A v1 (`audio/`) foi substituída.
- **Efeitos sonoros sintetizados** — `sfx/` (8 arquivos, ver
  `sfx/SFX-SOURCES.md`): zap, trovão, explosão, lança, escudo, zumbido
  elétrico, corvo, impacto. 100% sintetizados com Python (numpy/scipy,
  `synth-sfx.py`), CC0, sem samples de terceiros. Mix por shot em
  `mux-shot.sh` (narração sempre por cima, exceto a explosão do S09).

## Como renderizar — GitHub Actions (caminho oficial da v4)

Estimativa: **~10-15 min** no total. Os 14 shots rodam EM PARALELO (um job
por shot); localmente, sequencial, levava ~90 min. Em repositório PÚBLICO
no GitHub, o Actions é grátis e sem limite de minutos.

1. Crie um repositório **PÚBLICO** no GitHub (ex.: `odin-vs-zeus`).
   Não suba nada por conta própria para um repositório que não seja o seu —
   o Daniel decide o repositório.
2. Suba o conteúdo DESTE diretório (o ZIP `odin-vs-zeus-v4-codigo.zip`):
   pode ser pela página do GitHub (Add file → Upload files) ou por git:
   ```bash
   git init && git add . && git commit -m "Odin vs Zeus v4"
   git remote add origin https://github.com/SEU-USUARIO/odin-vs-zeus.git
   git push -u origin main
   ```
3. No GitHub, aba **Actions** → workflow **"Render Odin vs Zeus v4"** →
   **Run workflow** (ou faça um push na main — o workflow também roda).
4. Aguarde o job `assemble` terminar (os 14 jobs de `render` terminam
   primeiro, em paralelo).
5. Na página da execução do workflow, baixe o artifact
   **odin-vs-zeus-v4-final** — é o `odin-vs-zeus-v4-final.mp4`
   (1080x1920, 30 fps, com narração + efeitos).
6. Os 14 shots separados também ficam nos artifacts `renders-shotXX`
   (7 dias de retenção; o final fica 30 dias).

## Como rodar localmente (alternativa, lento)

```bash
sudo apt-get install -y librsvg2-bin   # rsvg-convert
npm install                            # @anime-studio/core @anime-studio/kit
npm install -g @anime-studio/cli       # comando `toon`
node build-chars.mjs && node customize.mjs   # Odin, Zeus, corvos (+ detalhes SVG)
node build-shots.mjs                   # gera shot00a..shot12 .scene.json
./render-all.sh                        # renderiza cada shot em renders/*.mp4
./assemble.sh                          # muxa narração+efeitos e monta o final
```

Saída: `odin-vs-zeus-v4-final.mp4` (1080x1920, 30 fps, com áudio).

## Shots

| # | Duração | Conteúdo |
|---|---------|----------|
| 00b | 2,5 s | Cartão de local: MONTE OLIMPO / NOITE DE TEMPESTADE |
| 00c | 2,5 s | Cartão individual: ZEUS (poderes com barras, PODER: "ninguém escapa do raio", selo "ESCOLHIDO"); embaixo "ZEUS VS ODIN / BATALHA DE DEUSES!" |
| 00a | 5,0 s | **Cartão VS ANIMADO (v4):** ODIN verde em cima, ZEUS vermelho embaixo, diagonal rasgada, VS gigante com slam e pulso, faixa "NÃO OLHE!", chamas 🔥 e ⚡. Pílulas "BATALHA" (em cima) e "ZEUS VS ODIN" (embaixo) |
| 01 | 5 s | Entrada Odin vs Zeus, águia de Zeus, chamas nas laterais, relâmpago branco ao lado do VS, medidor RAIO 20% |
| 02 | 5 s | Zeus lança o raio; "CRASH!" com linhas de movimento |
| 03 | 5 s | Odin cai; "CADA RAIO = + CHOQUE" |
| 04 | 8 s | Corvos distraem; Gungnir acerta; "O TRUQUE DE ODIN"; RAIO 50% |
| 05 | 5,5 s | Esfera gigante de raios; "O TRUQUE DE ZEUS / ELE VIRA CINZA" |
| 06 | 5 s | Escudo rúnico azul e avanço de Odin; "VOCÊ SOBREVIVEU" |
| 07 | 5 s | Joelhada de raio; "CRASH!"; RAIO 80% |
| 08 | 5 s | "CARDÁPIO: VOCÊ" |
| 09 | 5 s | Choque, explosão, arena racha; "PERDIDO PRA SEMPRE"; RAIO 100% |
| 10 | 5 s | Poeira baixa; "OS DOIS DE PÉ!" |
| 11 | 5 s | Golpe final de Zeus, Odin cai; "NÃO SOBREVIVEU" |
| 12 | 5,5 s | "ZEUS VENCE!" + CTA "COMENTA A DUPLA!" |

## Frases na tela (estilo @roletadofolcloreofc, exatas/adaptadas)

Frases de 2–5 palavras em CAIXA ALTA, pergunta/desafio, sem rótulo de
atacante/defensor (ordem do Daniel: é BATALHA). "ZÁS!" não existe no
referencial — o impacto é "CRASH!" (amarelo, estilo quadrinhos, com linhas
de movimento), a única onomatopeia vista nos vídeos. Faixa do cartão VS:
"NÃO OLHE!". Textos por shot na tabela acima. Narração v2 S12: "Zeus
vence! Comenta a dupla!"

## Licenças

- animeStudio — MIT © Dener Fernandes — https://github.com/denerFernandes/animeStudio
- Rhubarb Lip Sync — MIT (não usado na v4; narração é voice-over muxada no ffmpeg)
- ffmpeg — LGPL/GPL (ferramenta de linha de comando)
- Referências de estilo: https://www.youtube.com/shorts/6E9mlVPZFv4 e
  https://www.youtube.com/shorts/ta1H1XU7pJA
