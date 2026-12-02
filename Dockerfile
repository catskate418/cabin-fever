# Two images from one file (todo 2.5):
#   default (`full`): the server makes the narrator's natural voice natively (fp32 model + native
#                     ONNX runtime) — ~1.4 GB image, ~1 GB memory while the voice is loaded
#   `--target lite`:  the TV runs English Kokoro from /tts (uint8, no native Kokoro runtime).
# Both include Russian Piper on the server; build-time preparation only.

# Kokoro-82M (Apache-2.0) + the browser runtime files.
FROM node:20-slim AS fetch
WORKDIR /v
# CPU only: skip onnxruntime-node's CUDA download (its v1.21.0 GPU release asset is gone: 404).
ENV ONNXRUNTIME_NODE_INSTALL_CUDA=skip
COPY tools/fetch-kokoro.js tools/fetch-kokoro.js
RUN npm init -y >/dev/null && npm install --no-audit --no-fund --silent kokoro-js@1.2.1 onnxruntime-web@1.22.0-dev.20250409-89f8206ba4 >/dev/null
# Full precision: the server runs it natively, ~3× faster than real time.
FROM fetch AS voice
RUN node tools/fetch-kokoro.js /tts --dtype fp32
# uint8: what a browser runs fastest (WebAssembly).
FROM fetch AS voice-lite
RUN node tools/fetch-kokoro.js /tts --dtype uint8

# The Russian narrator: Silero TTS v5 (Russian) + PyTorch CPU, prepared at build time and kept at an
# absolute path, so the running container speaks offline with the venv as it was made.
FROM node:20-bookworm-slim AS ru-voice
WORKDIR /build
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv curl ca-certificates libgomp1 && rm -rf /var/lib/apt/lists/*
COPY tools/prepare-silero-ru.py tools/silero-ru.requirements.txt ./tools/
COPY core/ru-voice-worker.py ./core/
RUN python3 -I tools/prepare-silero-ru.py /opt/cabin-ru-voice

# Debian (not Alpine): the native ONNX runtimes need glibc.
FROM node:20-bookworm-slim AS base
WORKDIR /app
ENV NODE_ENV=production ONNXRUNTIME_NODE_INSTALL_CUDA=skip
# Offline narrator voice for the TV (/api/tts); openssl makes the https certificate for tilt controls.
RUN apt-get update && apt-get install -y --no-install-recommends espeak-ng openssl python3 libgomp1 && rm -rf /var/lib/apt/lists/*
# The Russian narrator lives in /opt/cabin-ru-voice: its venv was made at this exact path, so it runs
# as it is (core/ru-voice.js reads the model and that venv from RUMPUS_TTS_RU_DIR).
COPY --from=ru-voice /opt/cabin-ru-voice /opt/cabin-ru-voice
ENV RUMPUS_TTS_RU_DIR=/opt/cabin-ru-voice
RUN mkdir -p /app/data /app/music && chown node:node /app/data /app/music
COPY package.json package-lock.json* ./
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/info').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.js"]

# Lite: the browser model only, and no native runtime, removed in the same layer it is installed
# in so the image really shrinks (only core/voice-worker.mjs loads it, and RUMPUS_SERVER_VOICE=0
# means that worker never starts). No build step by design — plain JS/HTML/CSS client.
FROM base AS lite
RUN npm install --omit=dev && npm cache clean --force && rm -rf node_modules/onnxruntime-node
COPY server.js ./
COPY core ./core
COPY games ./games
COPY public ./public
COPY content ./content
COPY tools/build-ru-content.py tools/ru-coverage.js ./tools/
COPY --from=voice-lite /tts ./tts
ENV RUMPUS_SERVER_VOICE=0
USER node

# Full (the default: last stage).
FROM base AS full
RUN npm install --omit=dev && npm cache clean --force
COPY server.js ./
COPY core ./core
COPY games ./games
COPY public ./public
COPY content ./content
COPY --from=voice /tts ./tts
USER node
