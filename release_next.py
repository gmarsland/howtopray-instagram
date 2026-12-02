"""The weekly podcast episode: release the next queued episode (from 2 December 2026).

Graham, 2 December 2026: "A new episode each week." Each new episode is made in the notebook, Graham listens to it,
and only the episodes he approves are finished (add_episode.py) and marked "queued" in site_state.json. Once a week
this script releases the lowest-numbered queued episode: it sets "published" to now, removes "queued", rebuilds the
pages and the feed (build.py), and, with --push, publishes the result to the podcast-site branch and saves the new
state to the podcast-src branch. The Vercel deployment of podcast-site is a separate step (see README.md).

    python3 release_next.py --check     say what would happen; change nothing
    python3 release_next.py             release locally and rebuild out/ (nothing pushed)
    python3 release_next.py --push      release, rebuild, and push both branches

Exit codes: 0 released (or --check found one to release); 3 nothing is queued; 4 an episode was already
released in the last five days (a second run in the same week publishes nothing); 1 anything else went wrong.
"""
import datetime, json, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
STATE = HERE / 'site_state.json'
NOW = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
MIN_GAP = datetime.timedelta(days=5)


def git(*args, cwd=HERE):
    return subprocess.run(['git'] + list(args), cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()


def identity(cwd):
    # a fresh session may have no git identity; the commits are then made as Claude
    if not subprocess.run(['git', 'config', 'user.email'], cwd=cwd, capture_output=True, text=True).stdout.strip():
        git('config', 'user.name', 'Claude', cwd=cwd)
        git('config', 'user.email', 'noreply@anthropic.com', cwd=cwd)


def main():
    args = sys.argv[1:]
    state = json.loads(STATE.read_text())
    eps = {e['number']: e for e in json.loads((HERE / 'episodes.json').read_text())['episodes']}
    queued = sorted(int(n) for n, s in state['episodes'].items() if s.get('queued'))
    published = [datetime.datetime.fromisoformat(s['published']) for s in state['episodes'].values() if s.get('published')]
    last = max(published) if published else None
    report = {'now': NOW.isoformat(), 'queued': queued, 'last_release': last.isoformat() if last else None}

    if not queued:
        print(json.dumps(dict(report, result='nothing queued: nothing was released')))
        return 3
    if last and NOW - last < MIN_GAP:
        print(json.dumps(dict(report, result='an episode was already released in the last five days: nothing was released')))
        return 4

    n = queued[0]
    s = state['episodes'][str(n)]
    problems = []
    if not s.get('approved'):
        problems.append('not approved by Graham')
    if not s.get('seconds'):
        problems.append('no finished length')
    for f in ['media/audio/episode-%02d.mp3' % n] + ['media/covers/%s/episode-%02d.jpg' % (z, n) for z in ('400', '1000', '3000')]:
        if not (HERE / f).exists():
            problems.append('missing ' + f)
    if n not in eps:
        problems.append('not in episodes.json')
    if problems:
        print(json.dumps(dict(report, episode=n, result='not released: ' + '; '.join(problems))))
        return 1
    title = eps[n]['title']
    if '--check' in args:
        print(json.dumps(dict(report, episode=n, title=title, still_queued_after=queued[1:], result='would release')))
        return 0

    s['published'] = NOW.isoformat()
    del s['queued']
    STATE.write_text(json.dumps(state, indent=1))
    built = subprocess.run([sys.executable, str(HERE / 'build.py')], cwd=HERE, check=True, capture_output=True, text=True).stdout
    feed = (HERE / 'out' / 'podcast' / 'feed.xml').read_text()
    assert 'howtoprayforthesick-podcast-episode-%02d<' % n in feed, 'the new episode is not in the feed'
    assert (HERE / 'out' / 'podcast' / 'media' / 'audio' / ('episode-%02d.mp3' % n)).exists(), 'the audio was not copied'
    assert (HERE / 'out' / 'podcast' / (eps[n]['slug'] + '.html')).exists(), 'the episode page was not built'
    for later in queued[1:]:
        assert 'episode-%02d<' % later not in feed, 'a later queued episode leaked into the feed'
    report.update(episode=n, title=title, slug=eps[n]['slug'], published=s['published'], still_queued=queued[1:],
                  build=built.strip().splitlines()[-1])

    if '--push' in args:
        site = HERE.parent / 'podcast-site-release'
        if site.exists():
            shutil.rmtree(site)
        git('fetch', '--depth', '1', 'origin', 'podcast-site')
        git('worktree', 'add', '--detach', str(site), 'FETCH_HEAD')
        for p in site.iterdir():          # replace everything except .git and the branch's own README.md
            if p.name in ('.git', 'README.md'):
                continue
            shutil.rmtree(p) if p.is_dir() else p.unlink()
        for p in (HERE / 'out').iterdir():
            (shutil.copytree if p.is_dir() else shutil.copy2)(p, site / p.name)
        msg = ('Podcast: Episode %d, "%s", released (the weekly episode, %s UTC)\n\n'
               'Released by release_next.py from the podcast-src branch.' % (n, title, NOW.strftime('%-d %B %Y %H:%M')))
        identity(site)
        git('add', '-A', cwd=site)
        git('commit', '-q', '-m', msg, cwd=site)
        git('push', 'origin', 'HEAD:refs/heads/podcast-site', cwd=site)
        report['podcast_site_commit'] = git('rev-parse', 'HEAD', cwd=site)
        identity(HERE)
        git('add', 'site_state.json')
        git('commit', '-q', '-m', 'Podcast state: Episode %d released %s' % (n, s['published']))
        git('push', 'origin', 'HEAD:refs/heads/podcast-src')
        report['podcast_src_commit'] = git('rev-parse', 'HEAD')
    print(json.dumps(dict(report, result='released')))
    return 0


if __name__ == '__main__':
    sys.exit(main())
