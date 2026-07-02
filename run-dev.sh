#!/usr/bin/env bash
# Starts the Vite dev server with caffeinate (keeps the Mac awake so the
# server doesn't get killed by system sleep), and cleans up any previous
# instance of itself before starting a new one.
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT=5173
PID_FILE="$PROJECT_DIR/.dev-server.pid"
LOG_FILE="$PROJECT_DIR/.dev-server.log"

cleanup_previous() {
  if [[ -f "$PID_FILE" ]]; then
    local old_pid
    old_pid="$(cat "$PID_FILE" 2>/dev/null || true)"
    if [[ -n "${old_pid:-}" ]] && kill -0 "$old_pid" 2>/dev/null; then
      echo "Stopping previous dev server (pid $old_pid)..."
      kill "$old_pid" 2>/dev/null || true
      sleep 1
      kill -9 "$old_pid" 2>/dev/null || true
    fi
    rm -f "$PID_FILE"
  fi

  # Catch-all: kill anything else still bound to the port (e.g. started
  # outside this script), so we never end up with two servers fighting
  # over the same port.
  local port_pids
  port_pids="$(lsof -ti tcp:"$PORT" 2>/dev/null || true)"
  if [[ -n "$port_pids" ]]; then
    echo "Killing stray process(es) on port $PORT: $port_pids"
    kill $port_pids 2>/dev/null || true
    sleep 1
    kill -9 $port_pids 2>/dev/null || true
  fi
}

cleanup_previous

echo "Starting Vite dev server on port $PORT..."
cd "$PROJECT_DIR"
nohup npm run dev -- --port "$PORT" --host 127.0.0.1 > "$LOG_FILE" 2>&1 &
SERVER_PID=$!
echo "$SERVER_PID" > "$PID_FILE"

# Keep the Mac from sleeping (display/idle/disk/system) for as long as the
# dev server is alive; caffeinate exits by itself once SERVER_PID exits.
nohup caffeinate -dimsu -w "$SERVER_PID" > /dev/null 2>&1 &
disown

sleep 2
if kill -0 "$SERVER_PID" 2>/dev/null; then
  echo "Dev server running: pid=$SERVER_PID  log=$LOG_FILE"
  echo "caffeinate is keeping the Mac awake while this pid is alive."
else
  echo "Dev server failed to start, check $LOG_FILE" >&2
  exit 1
fi
