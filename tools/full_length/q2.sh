#!/bin/bash
cd /home/user/work/mk
for n in "$@"; do python3 render.py $n > out/$(printf %02d $n).log 2>&1; tail -1 out/$(printf %02d $n).log >> out/q3.log; done
