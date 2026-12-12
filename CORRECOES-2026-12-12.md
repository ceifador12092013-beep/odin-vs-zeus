# Correcoes 2026-12-12 (revisao do Daniel)

- SEM AUDIO: o MP4 final sai so com video (sem stream de audio). Narracao
  (audio_v2_energetica/) e SFX (sfx/) continuam neste zip para por depois,
  mas nao sao juntados agora.
- Comeco direto no cartao de confronto animado (shot00a = primeiro frame),
  depois cartao de local (00b), individual (00c) e a batalha 01-12.
- Legendas sincronizadas com a narracao queimadas na tela (captions/*.ass,
  parte inferior, tempo de cada frase da narracao).
- Luta sem "bater e voltar de costas": walkTo (que vira o personagem)
  proibido nos shots de luta; movimento via tracks actors.<id>.x/y
  encarando o oponente + guarda/esquiva/contra-ataque.
- Cada habilidade com animacao propria sincronizada: movimento -> efeito
  -> impacto -> reacao no mesmo timing.
- Causa raiz da duracao dobrada/congelada: shots com narracao mono 96kHz
  (loudnorm) + cartoes stereo 44.1kHz; o concat interpretava os samples no
  rate errado e esticava o audio (video 74s, audio 161s). Protecao dura no
  assemble.sh: normaliza cada entrada, corta no total exato e FALHA o build
  se a duracao final != soma dos shots ou se houver stream de audio.

- ARMAS NAS MAOS (correcao Daniel): Gungnir e raio presos as maos com
  grab+fit do animeStudio em todos os shots (mao em grip por cima do
  cabo, arma acompanha golpe/pose/queda). So sai da mao no arremesso
  (shot02 raio voa e se reforma na mao; shot04 Gungnir voa, acerta e
  retorna para a mao). Escudo (06) e esfera (05) tambem segurados.
  Arena em z=-10 para a arma segurada atras do corpo nao sumir atras
  do fundo.
- EFEITO POR HABILIDADE: Odin dourado/azul (circulo de runas girando,
  anel de runas na mao/escudo, corvos bicando com penas, rastro dourado
  da Gungnir, olho azul brilhando); Zeus amarelo/branco eletrico (raio
  ramificado do ceu, nuvem de tempestade girando, esfera estalando na
  mao, trovao com onda de choque branca, feixe do raio da mao).
- CTA final "COMENTA A PROXIMA BATALHA!" na cena e na legenda do
  shot12 (narracao v2 do S12 ainda fala o CTA antigo: regravar antes
  de por o audio).
- Shot03 levanta com getUp antes do face. validate.mjs compila os 14
  shots com o motor e confere grab/walkTo/face/frases/CTA/74s; o
  workflow valida cada shot antes de renderizar.
