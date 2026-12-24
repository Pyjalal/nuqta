#!/usr/bin/env bash
# usage: swarm/krun.sh <name> [model]   (Kiro CLI, full tool access, non-interactive)
name=$1; model=${2:-claude-sonnet-5.5}; root=/c/Users/Shahjalal/Documents/Islamic_learning
cd "$root"; cat swarm/PREAMBLE.md swarm/prompts/$name.md > swarm/tmp/$name.prompt.md
echo "running start=$(date +%H:%M:%S)" > swarm/status/$name
kiro-cli chat --no-interactive --trust-all-tools --model "$model" "$(cat swarm/tmp/$name.prompt.md)" > swarm/logs/$name.log 2>&1
echo "done exit=$? end=$(date +%H:%M:%S)" > swarm/status/$name
