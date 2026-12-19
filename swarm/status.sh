#!/usr/bin/env bash
cd /c/Users/Shahjalal/Documents/Islamic_learning
echo "time $(date +%H:%M:%S)"
for f in swarm/status/*; do n=$(basename $f); l=swarm/logs/$n.log
  age=$(( $(date +%s) - $(stat -c %Y $l 2>/dev/null || echo 0) ))
  printf "%-11s %-34s log=%sKB idle=%ss\n" $n "$(cat $f)" $(( $(stat -c %s $l 2>/dev/null || echo 0)/1024 )) $age
done
echo "--- board"; tail -15 swarm/board.md 2>/dev/null
echo "--- files"; find app/src -type f | wc -l; ls app/src/features 2>/dev/null | tr '\n' ' '
