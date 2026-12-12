#!/usr/bin/env bash
# One-command start for macOS / Linux
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then echo "Node.js 20+ is required. Get it from https://nodejs.org"; exit 1; fi
[ -d node_modules ] || npm install
npm start
