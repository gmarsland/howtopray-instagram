#!/bin/bash
# site_commit.sh "message" : puts the built podcast site on this branch as a commit of its own, then brings the branch's own files straight back.
# Prints the commit that Vercel can deploy. (podcast-site itself is only written by release_next.py.)
R=/home/user/howtopray-instagram; O=/home/user/podcast-src/out; cd $R; set -e
[ -z "$(git diff --cached --name-only)" ] || { echo "something is staged"; exit 1; }
git fetch -q origin podcast-site; export GIT_INDEX_FILE=/tmp/site.idx; rm -f $GIT_INDEX_FILE
git show FETCH_HEAD:README.md > /tmp/site-readme.md; cp /tmp/site-readme.md $O/README.md; git --work-tree=$O add -Af . >/dev/null
T=$(git write-tree); unset GIT_INDEX_FILE; H=$(git rev-parse HEAD); TAIL=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01S6Uh6SCabKLxz6PAKfWp63'
A=$(git commit-tree $T -p $H -m "Podcast site, built: $1$TAIL"); B=$(git commit-tree $H^{tree} -p $A -m "The branch's own files again$TAIL")
git update-ref refs/heads/claude/project-thread-tyfs2l $B $H; git push -q origin claude/project-thread-tyfs2l 2>&1 | grep -iv "large\|lfs\|warning" || true
echo $A; git diff --stat FETCH_HEAD $A | tail -3
