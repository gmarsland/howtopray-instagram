#!/bin/sh
# Draws the door and the cinema by night and with the light on, and saves them as webp in $1. About two minutes on four cores.
D=$(dirname "$0"); O=$1; T=$(mktemp -d)
while read p l r; do python3 "$D/draw.py" $p $l "$T/$p-$l.png" $r 64 >/dev/null 2>&1; python3 -c "
import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2],quality=84,method=6)" "$T/$p-$l.png" "$O/$p-$l.webp"; done <<L
door night 420
door lit 420
cinema night 340
cinema lit 340
L
rm -r "$T"
