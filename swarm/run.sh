#!/usr/bin/env bash
# usage: swarm/run.sh <name>   (Codex, sandboxed to the project folder, no approval prompts)
[ -f /c/Users/Shahjalal/Documents/Islamic_learning/swarm/NO_CODEX ] && { echo "Codex is paused by the user (swarm/NO_CODEX)"; exit 3; }
name=$1; model=${2:-gpt-6.1-sol}
root=/c/Users/Shahjalal/Documents/Islamic_learning
cd "$root"; mkdir -p swarm/status swarm/logs swarm/tmp
log=swarm/logs/$name.log; st=swarm/status/$name
cat swarm/PREAMBLE.md swarm/prompts/$name.md > swarm/tmp/$name.prompt.md
echo "running start=$(date +%H:%M:%S)" > $st
codex exec -m "$model" -s workspace-write -c sandbox_workspace_write.network_access=true --skip-git-repo-check -C "$root" -o swarm/logs/$name.last.md - < swarm/tmp/$name.prompt.md > $log 2>&1
echo "done exit=$? end=$(date +%H:%M:%S)" > $st
