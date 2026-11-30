#!/usr/bin/env bash
# Restart the local production server on port 3100 (used by the audit scripts).
pkill -f 'next-server' 2>/dev/null
sleep 1
nohup npx next start -p 3100 > "${1:-/tmp/next-server.log}" 2>&1 &
for i in $(seq 1 30); do curl -s -o /dev/null localhost:3100/ && break; sleep 1; done
echo "server up"
