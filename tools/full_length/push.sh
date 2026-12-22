#!/bin/bash
# push.sh NN... : put the finished videos, pictures, subtitles and texts on the branch
D=/home/user/howtopray-instagram; cd /home/user/work/mk
for n in "$@"; do cp out/$n.mp4 $D/media/full-length/; done
cp out/thumb-*.jpg out/*.srt $D/media/full-length/; cp *.py *.sh *.js fixes.json $D/tools/full_length/; cp ep/*.json $D/tools/full_length/ep/; cp meta/*.json $D/tools/full_length/meta/
cd $D; git add -A media tools; git commit -qm "Full length videos: $*

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01S6Uh6SCabKLxz6PAKfWp63"; git push -q 2>&1 | grep -v -i "warning\|LFS\|large"; git rev-parse HEAD
