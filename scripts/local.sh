#!/usr/bin/env bash
# Run Cabin Fever directly on this Mac — no Docker, no VM. Russian narrator included (Silero runs
# from vendor/silero-ru; prepare it once with: python3 -I tools/prepare-silero-ru.py).
#
#   ./scripts/local.sh start     # in the background, log in data/server.log
#   ./scripts/local.sh stop
#   ./scripts/local.sh status
#   ./scripts/local.sh logs
#
# The port and the address phones use can be overridden:
#   PORT=8012 PUBLIC_URL=http://192.168.1.20:8012 ./scripts/local.sh start
set -euo pipefail

ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "$ROOT"
PORT=${PORT:-8012}
PIDFILE=data/server.pid
LOG=data/server.log

# The QR code on the TV needs this Mac's Wi-Fi address. The server works it out itself, but only when
# it can see a real LAN interface; PUBLIC_URL pins it when the guess would be wrong.
default_url() {
  local ip
  ip=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
  [ -n "$ip" ] && echo "http://$ip:$PORT" || echo ""
}

running() {
  [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null
}

case "${1:-start}" in
  start)
    if running; then
      echo "already running (pid $(cat "$PIDFILE")) on port $PORT"
      exit 0
    fi
    if [ ! -d node_modules ]; then
      echo "installing dependencies…"
      npm install --no-audit --no-fund
    fi
    URL=${PUBLIC_URL:-$(default_url)}
    mkdir -p data
    echo "starting on port $PORT${URL:+ (phones use $URL)}"
    # RUMPUS_HTTPS_PORT gives phones the https twin they need for tilt controls (Lantern Lake).
    nohup env PORT="$PORT" RUMPUS_HTTPS_PORT="${RUMPUS_HTTPS_PORT:-8443}" ${URL:+PUBLIC_URL="$URL"} \
      node server.js > "$LOG" 2>&1 &
    echo $! > "$PIDFILE"
    # Wait for it to listen (or die trying).
    for _ in $(seq 1 40); do
      if ! running; then echo "failed to start — see $LOG"; tail -20 "$LOG"; exit 1; fi
      if curl -sf -o /dev/null --max-time 1 "http://127.0.0.1:$PORT/api/info"; then
        echo "ready: http://127.0.0.1:$PORT/host   ${URL:+TV on this Mac: $URL/host}"
        exit 0
      fi
      sleep 0.5
    done
    echo "started but not answering yet — see $LOG"
    ;;
  stop)
    if running; then
      kill "$(cat "$PIDFILE")" && rm -f "$PIDFILE"
      echo "stopped"
    else
      echo "not running"
      rm -f "$PIDFILE"
    fi
    ;;
  status)
    if running; then
      echo "running (pid $(cat "$PIDFILE")) on port $PORT"
      curl -s --max-time 2 "http://127.0.0.1:$PORT/api/info" || true
      echo
    else
      echo "not running"
    fi
    ;;
  logs) tail -f "$LOG" ;;
  *) echo "usage: $0 {start|stop|status|logs}"; exit 2 ;;
esac
