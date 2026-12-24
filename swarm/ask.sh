#!/usr/bin/env bash
# usage: swarm/ask.sh <workbuddy|ilmu> <name>   read-only review through desktop-ai, run from the project root
app=$1; name=$2; root=/c/Users/Shahjalal/Documents/Islamic_learning; cd "$root"; echo "running start=$(date +%H:%M:%S)" > swarm/status/$name
desktop-ai $app ask --json --stats --timeout 1500 < swarm/prompts/$name.md > swarm/logs/$name.log 2>&1
echo "done exit=$? end=$(date +%H:%M:%S)" > swarm/status/$name
