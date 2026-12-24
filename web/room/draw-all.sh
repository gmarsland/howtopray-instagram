#!/bin/sh
# Draws the room and the bird, and saves them as webp in $1. About ten minutes on four cores.
D=$(dirname "$0"); O=$1; mkdir -p "$O/png"
for l in night lit morning; do python3 "$D/draw.py" room $l "$O/png/room-$l.png" 600 48 >/dev/null 2>&1; done
for b in sit look fly; do python3 "$D/draw.py" bird $b "$O/png/bird-$b.png" 700 48 >/dev/null 2>&1; done
