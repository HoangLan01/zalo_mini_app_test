#!/usr/bin/env bash

# Read-only capacity audit for the public "Cau hoi chuyen de" service.
# This script intentionally does not read .env files, restart services,
# change configuration, or write to the database.

set -u

section() {
  echo
  echo "===== $1 ====="
}

run_if_available() {
  local command_name="$1"
  shift

  if command -v "$command_name" >/dev/null 2>&1; then
    "$@" 2>&1 || echo "WARN: command failed: $*"
  else
    echo "SKIP: $command_name is not installed or not available in PATH."
  fi
}

section "Audit metadata"
date --iso-8601=seconds 2>/dev/null || date
printf 'Hostname: '
hostname 2>/dev/null || echo "unknown"
printf 'Kernel: '
uname -srmo 2>/dev/null || uname -a

section "CPU"
printf 'Logical CPUs: '
nproc 2>/dev/null || getconf _NPROCESSORS_ONLN 2>/dev/null || echo "unknown"
if command -v lscpu >/dev/null 2>&1; then
  lscpu | awk -F: '/^(Model name|Socket\(s\)|Core\(s\) per socket|Thread\(s\) per core|CPU\(s\)):/ {
    key=$1
    value=$2
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", value)
    print key ": " value
  }'
fi
printf 'Load average: '
cut -d' ' -f1-3 /proc/loadavg 2>/dev/null || uptime

section "Memory and disk"
run_if_available free free -h
df -h / /opt /var 2>/dev/null || df -h /
printf 'Open-file limit: '
ulimit -n

section "Installed runtime versions"
run_if_available node node --version
run_if_available npm npm --version
run_if_available pm2 pm2 --version
run_if_available nginx nginx -v
run_if_available psql psql --version

section "Service state"
if command -v systemctl >/dev/null 2>&1; then
  for service_name in nginx postgresql; do
    printf '%s: ' "$service_name"
    systemctl is-active "$service_name" 2>/dev/null || echo "unknown"
  done
else
  echo "SKIP: systemctl is not available."
fi

section "PM2 applications"
if command -v pm2 >/dev/null 2>&1; then
  pm2 list --no-color 2>&1 || echo "WARN: unable to read PM2 process list."
else
  echo "SKIP: pm2 is not available."
fi

section "Backend process resources"
backend_pids="$(pgrep -f 'dist/server\.js' 2>/dev/null | paste -sd, -)"
if [ -n "$backend_pids" ]; then
  ps -o pid,ppid,%cpu,%mem,rss,vsz,etime,cmd -p "$backend_pids" 2>&1 || true
else
  echo "No process matching dist/server.js was found."
fi

section "Listening TCP ports"
if command -v ss >/dev/null 2>&1; then
  ss -ltn 2>/dev/null | awk 'NR == 1 || /:80 |:443 |:3000 |:5432 /'
else
  echo "SKIP: ss is not available."
fi

section "Nginx validation and worker setting"
if command -v nginx >/dev/null 2>&1; then
  if command -v sudo >/dev/null 2>&1 && sudo -n true >/dev/null 2>&1; then
    sudo -n nginx -t 2>&1 || true
  else
    nginx -t 2>&1 || echo "INFO: nginx -t may require passwordless sudo."
  fi
  if [ -r /etc/nginx/nginx.conf ]; then
    awk '/^[[:space:]]*worker_processes[[:space:]]+/ { print }' /etc/nginx/nginx.conf
  else
    echo "INFO: /etc/nginx/nginx.conf is not readable by the current user."
  fi
else
  echo "SKIP: nginx is not available."
fi

section "PostgreSQL capacity"
if command -v sudo >/dev/null 2>&1 && sudo -n -u postgres true >/dev/null 2>&1; then
  sudo -n -u postgres psql -X -Atqc "SELECT 'server_version=' || current_setting('server_version');" 2>&1 || true
  sudo -n -u postgres psql -X -Atqc "SELECT 'max_connections=' || current_setting('max_connections');" 2>&1 || true
  sudo -n -u postgres psql -X -Atqc "SELECT 'superuser_reserved_connections=' || current_setting('superuser_reserved_connections');" 2>&1 || true
  sudo -n -u postgres psql -X -Atqc "SELECT 'connections_total=' || count(*) FROM pg_stat_activity;" 2>&1 || true
  sudo -n -u postgres psql -X -Atqc "SELECT 'connections_active=' || count(*) FROM pg_stat_activity WHERE state = 'active';" 2>&1 || true
  sudo -n -u postgres psql -X -Atqc "SELECT 'connections_idle=' || count(*) FROM pg_stat_activity WHERE state = 'idle';" 2>&1 || true
else
  echo "SKIP: PostgreSQL capacity queries require passwordless sudo access to the postgres OS user."
  echo "Run the six read-only SHOW/pg_stat_activity queries manually as a PostgreSQL administrator."
fi

section "Relevant kernel queue limits"
if command -v sysctl >/dev/null 2>&1; then
  sysctl net.core.somaxconn 2>/dev/null || true
  sysctl net.ipv4.tcp_max_syn_backlog 2>/dev/null || true
  sysctl fs.file-max 2>/dev/null || true
else
  echo "SKIP: sysctl is not available."
fi

section "Audit safety statement"
echo "Completed read-only checks. No .env file was read, no service was restarted,"
echo "no configuration was changed, and no database row was written."
