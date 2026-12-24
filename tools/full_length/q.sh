#!/bin/bash
# waits for the running render, then makes the rest one after another
cd /home/user/work/mk
while pgrep -f "render.py 22$" >/dev/null; do sleep 3; done
for n in "$@"; do python3 render.py $n > out/$n.log 2>&1; done
