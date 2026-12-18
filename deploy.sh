#!/usr/bin/env bash
set -e

cd /opt/demo

export PATH=/home/ubuntu/.local/node22/bin:$PATH
export NUXT_TELEMETRY_DISABLED=1

git fetch origin
git reset --hard origin/main
git clean -fd

npm ci || npm install
npm run build

sudo systemctl restart demo-live-server1
sudo systemctl status demo-live-server1 --no-pager

curl -IL https://demo.live-server1.com/
