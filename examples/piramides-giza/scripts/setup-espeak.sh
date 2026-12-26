#!/usr/bin/env bash
# Instala o sintetizador offline espeak-ng (voz pt-br) e um utilitário que exvolume dataPath
# os eventos de palavra (início de cada palavra em ms), usados pela narração.
#
# Por que espeak-ng: a rede deste ambiente bloqueia edge-tts (speech.platform.bing.com)
# e o download de vozes neurais (release-assets.githubusercontent.com). O espeak-ng é
# compilado do código-fonte hospedado em codeload.github.com, que é acessível.
#
# Uso:
#   bash scripts/setup-espeak.sh          # compila em /tmp/espeak-build (≈40 s)
#   ESPEAK_PREFIX=/opt/espeak bash scripts/setup-espeak.sh
#
# Saída: $ESPEAK_PREFIX/bin/espeak-ng, $ESPEAK_PREFIX/share/espeak-ng-data e
#        $ESPEAK_PREFIX/bin/espeak-ng-words (último argumento: o texto).
set -euo pipefail

PREFIX="${ESPEAK_PREFIX:-/tmp/espeak-build}"
VERSION="1.52.0"
SRC="/tmp/espeak-src"
mkdir -p "$SRC"

if [ ! -x "$PREFIX/bin/espeak-ng-words" ]; then
  command -v cmake >/dev/null || pip install --break-system-packages --quiet cmake
  if [ ! -d "$SRC/espeak-ng-$VERSION" ]; then
    curl -sL -o "$SRC/espeak.tar.gz" "https://codeload.github.com/espeak-ng/espeak-ng/tar.gz/refs/tags/$VERSION"
    tar -xzf "$SRC/espeak.tar.gz" -C "$SRC"
  fi
  cd "$SRC/espeak-ng-$VERSION"
  cmake -B build -DCMAKE_BUILD_TYPE=Release -DUSE_ASYNC=OFF -DUSE_LIBPCAUDIO=OFF \
    -DUSE_LIBSONIC=OFF -DUSE_MBROLA=OFF -DUSE_SPEECHPLAYER=OFF -DUSE_KLATT=ON -DBUILD_SHARED_LIBS=OFF >/dev/null
  cmake --build build -j"$(nproc)" >/dev/null
  cmake --install build --prefix "$PREFIX" >/dev/null

  # Utilitário: sintetiza para WAV e imprime os eventos de palavra (espeakEVENT_WORD).
  cat > "$SRC/words.c" << 'C'
#include <espeak-ng/speak_lib.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static FILE *g_events, *g_wav;
static int g_samples = 0, g_rate = 22050, g_header = 0;

static void put32(unsigned int v) { fputc(v & 0xff, g_wav); fputc((v >> 8) & 0xff, g_wav); fputc((v >> 16) & 0xff, g_wav); fputc((v >> 24) & 0xff, g_wav); }
static void put16(unsigned int v) { fputc(v & 0xff, g_wav); fputc((v >> 8) & 0xff, g_wav); }

static int cb(short *wav, int n, espeak_EVENT *events) {
  for (espeak_EVENT *e = events; e && e->type != espeakEVENT_LIST_TERMINATED; e++) {
    if (e->type == espeakEVENT_WORD || e->type == espeakEVENT_SENTENCE)
      fprintf(g_events, "%c %d %d\n", e->type == espeakEVENT_WORD ? 'W' : 'S', (int)e->audio_position, e->text_position);
  }
  if (n > 0 && wav) {
    if (!g_header) {
      fwrite("RIFF", 1, 4, g_wav); put32(0); fwrite("WAVEfmt ", 1, 8, g_wav);
      put32(16); put16(1); put16(1); put32(g_rate); put32(g_rate * 2); put16(2); put16(16);
      fwrite("data", 1, 4, g_wav); put32(0); fflush(g_wav); g_header = 1;
    }
    fwrite(wav, 2, n, g_wav);
    g_samples += n;
  }
  return 0;
}

int main(int argc, char **argv) {
  if (argc < 8) { fprintf(stderr, "uso: %s voice speed volume dataPath out.wav events.txt text\n", argv[0]); return 2; }
  g_rate = espeak_Initialize(AUDIO_OUTPUT_SYNCHRONOUS, 0, argv[4], 0);
  if (g_rate <= 0) { fprintf(stderr, "init falhou\n"); return 1; }
  g_events = fopen(argv[6], "w");
  g_wav = fopen(argv[5], "wb");
  if (!g_events || !g_wav) { fprintf(stderr, "sem arquivo\n"); return 1; }
  espeak_SetSynthCallback(cb);
  espeak_VOICE spec; memset(&spec, 0, sizeof(spec));
  spec.name = argv[1]; spec.languages = argv[1];
  if (espeak_SetVoiceByProperties(&spec) != EE_OK) { fprintf(stderr, "voz falhou\n"); return 1; }
  espeak_SetParameter(espeakRATE, atoi(argv[2]), 0);
  espeak_SetParameter(espeakVOLUME, atoi(argv[3]), 0);
  espeak_SetParameter(espeakPITCH, 50, 0);
  espeak_SetParameter(espeakWORDGAP, 1, 0);
  unsigned int uid = 0;
  if (espeak_Synth(argv[7], strlen(argv[7]) + 1, 0, POS_CHARACTER, 0, espeakCHARS_AUTO, &uid, NULL) != EE_OK) {
    fprintf(stderr, "synth falhou\n"); return 1;
  }
  espeak_Synchronize();
  fclose(g_events);
  if (g_header) { fseek(g_wav, 4, SEEK_SET); put32(36 + g_samples * 2); fseek(g_wav, 40, SEEK_SET); put32(g_samples * 2); }
  fclose(g_wav);
  return 0;
}
C
  gcc -O2 -o "$PREFIX/bin/espeak-ng-words" "$SRC/words.c" \
    -I"$SRC/espeak-ng-$VERSION/src/include" -L"$PREFIX/lib" \
    -lespeak-ng "$SRC/espeak-ng-$VERSION/build/src/ucd-tools/libucd.a" -lm -lpthread
fi

echo "espeak-ng: $PREFIX/bin/espeak-ng"
echo "dados:     $PREFIX/share/espeak-ng-data"
"$PREFIX/bin/espeak-ng" --version | head -n 1
