#!/usr/bin/env bash
set -euo pipefail

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js 20+ is required. Please install Node.js first." >&2
  exit 1
fi

echo "Installing ux-taste (zero-dependency Agent Skill)..."
npm install -g github:the1sky/ux-taste
ux-taste setup
echo "✅ ux-taste installed! Now just talk to your AI Agent (e.g. '用 ux-taste 给这个产品定 3 套高品味视觉方向')."
