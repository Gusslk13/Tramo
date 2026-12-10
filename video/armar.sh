#!/usr/bin/env bash
# Git Bash: video/armar.sh [--borrador]
set -e
cd "$(dirname "$0")"
python armar.py "$@"
