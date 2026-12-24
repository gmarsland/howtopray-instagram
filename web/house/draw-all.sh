#!/bin/sh
# Draws every piece of the house and saves it as webp in $1. About ten minutes on four cores.
D=$(dirname "$0"); O=$1; mkdir -p "$O/png"
while read p l r; do [ -e "$O/$p-$l.webp" ] && continue; python3 "$D/draw.py" $p $l "$O/png/$p-$l.png" $r 72 >/dev/null 2>&1; python3 -c "
import sys; from PIL import Image; a=Image.open(sys.argv[1]); a=a.convert('RGB') if sys.argv[3] in('brick','room') else a; a.save(sys.argv[2],quality=80,method=6)" "$O/png/$p-$l.png" "$O/$p-$l.webp" $p; done <<L
room night 520
room lit 520
room morning 520
wina night 520
wina lit 520
wina morning 520
winb night 520
winb lit 520
winb morning 520
brick night 480
brick lit 480
brick morning 480
cornice night 480
cornice morning 480
band night 480
band morning 480
awning morning 480
flowers night 480
flowers morning 480
L
