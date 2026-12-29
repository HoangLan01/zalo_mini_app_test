#!/usr/bin/env bash
set -u

duration_seconds="${1:-60}"
interval_seconds="${2:-2}"

if ! [[ "$duration_seconds" =~ ^[1-9][0-9]*$ ]] || ! [[ "$interval_seconds" =~ ^[1-9][0-9]*$ ]]; then
  echo "Usage: bash monitor-special-topic-load.sh [duration_seconds] [interval_seconds]" >&2
  exit 2
fi

finish_at=$((SECONDS + duration_seconds))

echo "special-topic load monitor"
echo "started_at=$(date --iso-8601=seconds) duration_seconds=$duration_seconds interval_seconds=$interval_seconds"
echo "This script is read-only and does not read application environment files."

while ((SECONDS <= finish_at)); do
  echo
  echo "timestamp=$(date --iso-8601=seconds)"
  uptime
  free -m | awk 'NR == 1 || /^Mem:/ || /^Swap:/'

  if command -v ss >/dev/null 2>&1; then
    established_count=$(ss -Htan state established 2>/dev/null | wc -l | tr -d ' ')
    time_wait_count=$(ss -Htan state time-wait 2>/dev/null | wc -l | tr -d ' ')
    echo "tcp_established=$established_count tcp_time_wait=$time_wait_count"
  fi

  ps -C node -o pid=,pcpu=,pmem=,rss=,etime=,cmd= 2>/dev/null || true

  if command -v psql >/dev/null 2>&1 && sudo -n -u postgres true 2>/dev/null; then
    pg_counts=$(sudo -n -u postgres psql -X -Atqc \
      "SELECT count(*) || ',' || count(*) FILTER (WHERE state = 'active') || ',' || count(*) FILTER (WHERE wait_event IS NOT NULL) FROM pg_stat_activity;" \
      2>/dev/null || true)
    if [[ -n "$pg_counts" ]]; then
      IFS=',' read -r pg_total pg_active pg_waiting <<<"$pg_counts"
      echo "pg_connections=$pg_total pg_active=$pg_active pg_waiting=$pg_waiting"
    fi
  else
    echo "pg_connections=SKIP reason=passwordless_sudo_unavailable"
  fi

  sleep "$interval_seconds"
done

echo "finished_at=$(date --iso-8601=seconds)"
