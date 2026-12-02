"""Builds the podcast pages for howtoprayforthesickandexpectamiracle.com (26 November 2026).

The pages live in their own small Vercel project (deployed from GitHub, branch podcast-site), and the
main site shows them at /podcast through a rewrite. They use the main site's own site.css and site.js,
so they look like every other page, light and dark.

    python3 build.py            # the live build: approved episodes only
    PREVIEW=1 python3 build.py  # Graham's preview: every episode that has its finished audio

Episode data: episodes.json (from the podcast branch), plus site_state.json, which records for each
episode whether Graham has approved it and the length of its finished audio file.
"""
import json, os, html, shutil
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / 'out'
SITE = 'https://howtoprayforthesickandexpectamiracle.com'
PREVIEW = os.environ.get('PREVIEW') == '1'

data = json.load(open(HERE / 'episodes.json'))
state = json.load(open(HERE / 'site_state.json'))
LENS_ORDER = list('ABCDEFGH')

def esc(s):
    return html.escape(s, quote=True)

def book_parts(parts):
    names = []
    for p in parts:
        p = p.rstrip(':').strip()
        if p.startswith('Healing Scriptures'):
            p = 'Healing Scriptures to Stand On'
        names.append(p)
    return ' and '.join(names)

def minutes(seconds):
    m = round(seconds / 60)
    return '%d minutes' % m

# which episodes are shown
eps = []
for e in data['episodes']:
    s = state['episodes'].get(str(e['number']), {})
    # the audio goes on a page only once Graham has approved that episode (the branch is public);
    # an approved episode that is "queued" waits for its weekly release (release_next.py), and is then shown
    has_audio = bool(s.get('seconds')) and bool(s.get('approved')) and not s.get('queued')
    show = has_audio or (PREVIEW and (s.get('seconds') or s.get('made_seconds')))
    if show:
        e = dict(e, seconds=s.get('seconds') or s['made_seconds'] + 57, has_audio=has_audio, approved=bool(s.get('approved')))
        eps.append(e)
by_lens = {k: [e for e in eps if e['lens'] == k] for k in LENS_ORDER}

MARK = ('<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" '
        'stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.3">'
        '<path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>')

STYLE = """
.pc-lensname { font-family: var(--sans); font-size: 0.82rem; letter-spacing: 0.12em; text-transform: uppercase; margin: 0 0 0.6rem; }
.pc-lensname a { color: var(--mark); text-decoration: none; }
.pc-lensname a:hover { text-decoration: underline; }
.pc-intro { display: grid; gap: 1.4rem; align-items: center; }
.pc-intro img { width: 100%; max-width: 15rem; height: auto; border-radius: 6px; justify-self: center; box-shadow: 0 6px 24px rgba(19, 35, 63, 0.18); }
@media (min-width: 40rem) { .pc-intro { grid-template-columns: 13rem 1fr; } .pc-intro img { max-width: 13rem; } }
.pc-who { border-left: 3px solid var(--rule); padding: 0.2rem 0 0.2rem 1rem; color: var(--muted); }
.pc-who p { margin: 0; }
.pc-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0; border-top: 1px solid var(--rule); }
.pc-list li { border-bottom: 1px solid var(--rule); }
.pc-list a { display: grid; grid-template-columns: 5.5rem 1fr; gap: 1rem; align-items: start; padding: 1rem 0.1rem; text-decoration: none; color: var(--text); min-height: 44px; }
.pc-list img { width: 5.5rem; height: 5.5rem; border-radius: 4px; display: block; }
.pc-list .pc-n { display: block; font-size: 0.85rem; color: var(--muted); }
.pc-list .pc-t { display: block; font-family: var(--serif); font-size: 1.2rem; line-height: 1.3; color: var(--title); margin: 0.1rem 0 0.3rem; }
.pc-list a:hover .pc-t { text-decoration: underline; }
.pc-list .pc-d { display: block; font-size: 0.95rem; color: var(--muted); }
.pc-ep { display: grid; gap: 1.6rem; }
.pc-ep img { width: 100%; max-width: 22rem; height: auto; border-radius: 6px; box-shadow: 0 6px 24px rgba(19, 35, 63, 0.18); justify-self: center; }
@media (min-width: 46rem) { .pc-ep { grid-template-columns: 20rem 1fr; align-items: start; } }
.pc-player audio { width: 100%; margin: 0.2rem 0 0.8rem; }
.pc-player p { margin: 0.35rem 0; }
.pc-ways { display: flex; flex-wrap: wrap; gap: 0.8rem; }
.pc-ways .btn { min-height: 44px; }
.pc-close { font-family: var(--serif); font-size: 1.15rem; }
.pc-close .healer { color: var(--title); font-size: 1.35rem; display: block; margin-bottom: 0.4rem; }
.pc-preview { background: var(--warm); border-bottom: 1px solid var(--rule); }
.pc-preview p { margin: 0; padding: 0.8rem 0; font-size: 0.95rem; }
.finder .pc-count { color: var(--muted); font-family: var(--sans); font-size: 0.95rem; }
.pc-choose { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.6rem; }
@media (min-width: 40rem) { .pc-choose { grid-template-columns: 1fr 1fr; } }
.pc-choice { display: flex; align-items: center; min-height: 48px; padding: 0.75rem 1rem; border: 1px solid var(--rule); border-radius: 8px;
  background: var(--paper); color: var(--title); font-family: var(--serif); font-size: 1.1rem; line-height: 1.3; text-decoration: none; }
.pc-choice:hover { border-color: var(--mark); }
.pc-choice[aria-pressed="true"] { background: var(--btn-bg); color: var(--btn-fg); border-color: var(--btn-bg); }
.pc-foryou { background: var(--paper); border: 1px solid var(--rule); border-radius: 8px; padding: 1.2rem 1.1rem; scroll-margin-top: 1rem; }
.pc-foryou h3 { margin: 0 0 0.9rem; }
.pc-start { border-left: 3px solid var(--mark); padding-left: 1rem; }
.pc-flag { font-family: var(--sans); font-size: 0.8rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--mark); margin: 0 0 0.2rem; }
.pc-st { font-family: var(--serif); font-size: 1.3rem; line-height: 1.3; margin: 0 0 0.4rem; }
.pc-st a { color: var(--title); }
.pc-start audio { width: 100%; margin: 0.4rem 0; }
.pc-then { margin: 1.2rem 0 0.4rem; font-weight: 700; }
"""

WHO = ('Each episode opens and closes with Graham. The two voices in between are made with artificial intelligence. '
       'They are not Graham, and they have no stories of their own. Everything they say comes from the book and from the Bible.')

CLOSE = '<p class="pc-close">If you are still sick, you are not to blame, and you are not forgotten. Keep seeing your doctor.</p>'

WAYS = (f'<div class="pc-ways"><a class="btn navy" href="{SITE}/pray">Pray tonight</a>'
        f'<a class="btn line" href="{SITE}/#start">Read Chapter One free</a>'
        f'<a class="btn line" href="{SITE}/#book">Get the book</a></div>')

def head(title, desc, path, image, extra=''):
    url = SITE + path
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="{SITE}/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
{'<meta name="robots" content="noindex">' if PREVIEW else ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,500;0,700;1,400;1,700&amp;family=Carlito:ital,wght@0,400;0,700;1,400&amp;display=swap">
<link rel="stylesheet" href="{SITE}/site.css">
<style>{STYLE}</style>
{extra}
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<header class="top"><div class="wrap">
  <a class="brand" href="{SITE}/" aria-label="How to Pray for the Sick and Expect a Miracle, home">{MARK}<span>How to Pray for the Sick<span class="long"> and Expect a Miracle</span></span></a>
  <nav aria-label="Site"><a href="{SITE}/pray"><span class="wide">Free prayer</span><span class="tight">Prayer</span></a><a href="{SITE}/cards"><span class="wide">Prayer cards</span><span class="tight">Cards</span></a><a href="{SITE}/films"><span class="wide">The films</span><span class="tight">Films</span></a><a href="{SITE}/#book"><span class="wide">The book</span><span class="tight">Book</span></a><a href="{SITE}/audiobook"><span class="wide">The audiobook</span><span class="tight">Audiobook</span></a><a href="{SITE}/podcast" aria-current="page"><span class="wide">The podcast</span><span class="tight">Podcast</span></a></nav>
</div></header>
{preview_bar()}<main id="main">
"""

def preview_bar():
    if not PREVIEW:
        return ''
    return ('<div class="pc-preview"><div class="wrap narrow"><p><b>Preview for Graham.</b> These pages are not on the live site. '
            'Only the episodes you approve will appear there.</p></div></div>\n')

FOOT = f"""</main>
<footer><div class="wrap">
  <p class="glory">Jesus is the healer.</p>
  <p class="care">This site and the book are not medical advice. Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first. And find a Bible-believing local church where the sick are prayed for: you were never meant to do this alone.</p>
  <p class="sendpage"><button class="btn sendbtn" type="button" data-send-page="">Send this page to someone</button><span class="sendmsg" role="status" aria-live="polite"></span></p>
  <nav aria-label="Footer"><a href="{SITE}/">Home</a><a href="{SITE}/pray">Free prayer</a><a href="{SITE}/cards">Prayer cards</a><a href="{SITE}/films">The films</a><a href="{SITE}/#book">The book</a><a href="{SITE}/audiobook">The audiobook</a><a href="{SITE}/podcast">The podcast</a><a href="{SITE}/privacy">Privacy</a></nav>
  <p class="follow">Follow: <a href="https://www.instagram.com/howtoprayforthesick/" rel="noopener">Instagram</a> <a href="https://www.youtube.com/@HowtoPrayfortheSick" rel="noopener">YouTube</a></p>
  <p class="fine">© 2026 Graham Marsland. Scripture quotations from the Berean Standard Bible.</p>
</div></footer>
<script src="{SITE}/site.js" defer></script>
</body>
</html>
"""

def thumb(e):
    return '/podcast/media/covers/400/episode-%02d.jpg' % e['number']

def big(e):
    return '/podcast/media/covers/1000/episode-%02d.jpg' % e['number']

AUDIO_HOST = 'https://howtopray-podcast.vercel.app'


def audio(e):
    # Audio is played straight from the podcast project. Through the main site's rewrite, the CDN cached a
    # partial (range) response and served it to every player (26 November 2026, 4:10 pm), so audio is not proxied.
    return AUDIO_HOST + '/podcast/media/audio/episode-%02d.mp3' % e['number']

def item(e):
    return (f'<li><a href="/podcast/{e["slug"]}"><img src="{thumb(e)}" width="88" height="88" loading="lazy" '
            f'alt="Cover of Episode {e["number"]}: {esc(e["picture"][0].lower() + e["picture"][1:])}">'
            f'<span><span class="pc-n">Episode {e["number"]} · {minutes(e["seconds"])}</span>'
            f'<span class="pc-t">{esc(e["title"])}</span><span class="pc-d">{esc(e["description"])}</span></span></a></li>')

CHOICES = {
    'A': 'I am sick',
    'B': 'My child is sick',
    'C': 'I am caring for someone who is sick',
    'D': 'I have never prayed for anyone',
    'E': 'I have prayed, and I am still waiting',
    'F': 'I am not sure God still heals today',
    'G': 'I lead others: a church, a group or a team',
    'H': 'I am getting to know Jesus',
}


def chooser(lenses):
    """'What describes your situation best?': eight answers in the listener's own words. Without JavaScript each
    answer is a link to that lens's episodes further down; with it, the episodes for that answer appear right
    under the question, the first one ready to play."""
    pick = {}
    for k in lenses:
        pick[k.lower()] = {
            'lens': data['lenses'][k],
            'episodes': [{'n': e['number'], 'slug': e['slug'], 'title': e['title'], 'desc': e['description'],
                          'min': round(e['seconds'] / 60), 'thumb': thumb(e), 'audio': audio(e) if e['has_audio'] else None,
                          'pic': e['picture'][0].lower() + e['picture'][1:]}
                         for e in sorted(by_lens[k], key=lambda e: e['number'])],
        }
    items = ''.join(f'<li><a class="pc-choice" href="#{lens_id(k)}" data-for="{k.lower()}" aria-pressed="false">{esc(CHOICES[k])}</a></li>'
                    for k in lenses)
    js = """
(function () {
  var P = %s;
  var box = document.getElementById('foryou');
  var links = Array.prototype.slice.call(document.querySelectorAll('.pc-choice'));
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  function show(k, scroll) {
    var p = P[k]; if (!p) return;
    links.forEach(function (a) { a.setAttribute('aria-pressed', a.getAttribute('data-for') === k ? 'true' : 'false'); });
    var f = p.episodes[0], rest = p.episodes.slice(1);
    var h = '<h3>For you: ' + esc(p.lens) + '</h3>';
    h += '<div class="pc-start"><p class="pc-flag">Start here</p>';
    h += '<p class="pc-st"><a href="/podcast/' + f.slug + '">' + esc(f.title) + '</a></p>';
    h += '<p>' + esc(f.desc) + '</p>';
    if (f.audio) h += '<audio controls preload="none" src="' + f.audio + '"></audio>';
    h += '<p class="muted small">Episode ' + f.n + ' · ' + f.min + ' minutes · <a href="/podcast/' + f.slug + '">The episode page</a></p></div>';
    if (rest.length) {
      h += '<p class="pc-then">Then:</p><ul class="pc-list">';
      rest.forEach(function (e) {
        h += '<li><a href="/podcast/' + e.slug + '"><img src="' + e.thumb + '" width="88" height="88" loading="lazy" alt="Cover of Episode ' + e.n + ': ' + esc(e.pic) + '">' +
             '<span><span class="pc-n">Episode ' + e.n + ' · ' + e.min + ' minutes</span><span class="pc-t">' + esc(e.title) + '</span><span class="pc-d">' + esc(e.desc) + '</span></span></a></li>';
      });
      h += '</ul>';
    }
    h += '<p class="small"><a href="#choose" class="pc-again">Choose a different answer</a></p>';
    box.innerHTML = h; box.hidden = false;
    try { localStorage.setItem('podcastFor', k); } catch (e) {}
    if (history.replaceState) { try { history.replaceState(null, '', '#for-' + k); } catch (e) {} }
    if (scroll) box.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  links.forEach(function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); show(a.getAttribute('data-for'), true); });
  });
  box.addEventListener('click', function (ev) {
    if (ev.target.classList && ev.target.classList.contains('pc-again')) {
      ev.preventDefault(); box.hidden = true;
      links.forEach(function (a) { a.setAttribute('aria-pressed', 'false'); });
      try { localStorage.removeItem('podcastFor'); } catch (e) {}
      if (history.replaceState) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
      document.getElementById('choose').scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  });
  var m = /^#for-([a-h])$/.exec(location.hash);
  if (m) { show(m[1], true); return; }
  var saved = null; try { saved = localStorage.getItem('podcastFor'); } catch (e) {}
  if (saved && P[saved]) show(saved, false);
})();
""" % json.dumps(pick, ensure_ascii=False)
    return ('<section class="band mist" id="choose"><div class="wrap narrow stack">'
            '<h2>What describes your situation best?</h2>'
            '<p class="muted">Choose the answer closest to yours, and the episodes for you appear here.</p>'
            f'<ul class="pc-choose">{items}</ul>'
            '<div class="pc-foryou" id="foryou" aria-live="polite" hidden></div>'
            f'</div></section><script>{js}</script>')


def lens_id(k):
    return 'lens-' + k.lower()

def podcast_page():
    lenses = [k for k in LENS_ORDER if by_lens[k]]
    desc = ('Short conversations from the book by Graham Marsland, each for someone in particular: the one who is sick, '
            'a parent, a carer, someone still waiting. A story from the Bible, a Scripture to stand on, and a prayer you can pray aloud. Free to listen.')
    ld = {
        '@context': 'https://schema.org', '@type': 'PodcastSeries',
        'name': data['show']['title'], 'url': SITE + '/podcast', 'description': desc,
        'image': SITE + '/podcast/media/covers/1000/show.jpg',
        'author': {'@type': 'Person', 'name': 'Graham Marsland'}, 'inLanguage': 'en',
    }
    out = [head('The podcast: How to Pray for the Sick and Expect a Miracle', desc, '/podcast',
                '/podcast/media/covers/1000/show.jpg',
                '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')]
    out.append('<section class="pagehead"><div class="wrap narrow"><h1>The podcast</h1>'
               '<p class="lede">One question at a time, for the person asking it.</p></div></section>')
    out.append('<section class="band"><div class="wrap narrow stack-lg"><div class="pc-intro">'
               '<img src="/podcast/media/covers/1000/show.jpg" width="1000" height="1000" '
               'alt="The podcast cover: the gold sun and cross on navy, with the words Jesus is the healer.">'
               '<p>Each episode is for someone in particular: the one who is sick, a frightened parent, a tired carer, '
               'someone who has never prayed for anyone, someone still waiting, someone not sure God still heals, '
               'someone who leads others, someone getting to know Jesus. It answers one question that person is already asking, '
               'from the book and the Bible, and ends with a prayer you can pray aloud. Start with the one that is yours.</p></div>'
               f'<div class="pc-who"><p>{WHO}</p></div></div></section>')
    out.append(chooser(lenses))
    for i, k in enumerate(lenses):
        cls = 'band' if i % 2 == 0 else 'band mist'
        out.append(f'<section class="{cls}" id="{lens_id(k)}"><div class="wrap narrow stack"><h2>{esc(data["lenses"][k])}</h2><ul class="pc-list">')
        out += [item(e) for e in sorted(by_lens[k], key=lambda e: e['number'])]
        out.append('</ul></div></section>')
    out.append('<section class="band mist"><div class="wrap narrow stack"><h2>Every episode</h2><ol class="finder pc-all">')
    out += [f'<li><a href="/podcast/{e["slug"]}"><span class="pc-count">{e["number"]}.</span> {esc(e["title"])}</a></li>' for e in sorted(eps, key=lambda e: e['number'])]
    out.append('</ol></div></section>')
    out.append(f'<section class="band"><div class="wrap narrow stack"><h2>Where to go from here</h2>{WAYS}{CLOSE}</div></section>')
    out.append(FOOT)
    return '\n'.join(out)

def episode_page(e):
    path = '/podcast/' + e['slug']
    desc = e['description']
    title = e['title'] + ' · The podcast · How to Pray for the Sick and Expect a Miracle'
    ld = {
        '@context': 'https://schema.org', '@type': 'PodcastEpisode',
        'name': e['title'], 'url': SITE + path, 'description': desc, 'episodeNumber': e['number'],
        'image': SITE + big(e),
        'timeRequired': 'PT%dM' % round(e['seconds'] / 60),
        'associatedMedia': {'@type': 'MediaObject', 'contentUrl': audio(e), 'encodingFormat': 'audio/mpeg'},
        'partOfSeries': {'@type': 'PodcastSeries', 'name': data['show']['title'], 'url': SITE + '/podcast'},
    }
    out = [head(title, desc, path, big(e), '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')]
    out.append(f'<section class="pagehead"><div class="wrap narrow"><p class="pc-lensname"><a href="/podcast#{lens_id(e["lens"])}">{esc(e["lensTitle"])}</a></p>'
               f'<h1>{esc(e["title"])}</h1><p class="lede">{esc(desc)}</p></div></section>')
    if e['has_audio']:
        player = (f'<audio controls preload="none" src="{audio(e)}">Your browser cannot play this here. '
                  f'<a href="{audio(e)}">Open the episode</a>.</audio>')
    else:
        player = ('<p class="pc-preview" style="padding:0.8rem 1rem;border-radius:6px">Preview: the finished episode, '
                  'with your opening and closing, goes here once you attach the file.</p>')
    out.append(f'<section class="band"><div class="wrap stack-lg" style="max-width:56rem"><div class="pc-ep">'
               f'<img src="{big(e)}" width="1000" height="1000" alt="Cover of Episode {e["number"]}: {esc(e["picture"][0].lower() + e["picture"][1:])}">'
               f'<div class="pc-player"><h2 class="vh">Listen</h2>{player}'
               f'<p class="muted">Episode {e["number"]} · {minutes(e["seconds"])}</p>'
               f'<p><b>Stand on this:</b> {esc(e["scripture"])}</p>'
               f'<p><b>From the book:</b> {esc(book_parts(e["fromTheBook"]))}</p>'
               f'<div class="pc-who" style="margin-top:1.2rem"><p>{WHO}</p></div></div></div></div></section>')
    out.append(f'<section class="band mist"><div class="wrap narrow stack"><h2>Where to go from here</h2>{WAYS}</div></section>')
    more = [x for x in by_lens[e['lens']] if x['number'] != e['number']]
    if more:
        out.append(f'<section class="band"><div class="wrap narrow stack"><h2>More for you</h2><ul class="pc-list">')
        out += [item(x) for x in sorted(more, key=lambda x: x['number'])]
        out.append('</ul></div></section>')
    out.append(f'<section class="band"><div class="wrap narrow stack">{CLOSE}<p><a href="/podcast">Every episode of the podcast</a></p></div></section>')
    out.append(FOOT)
    return '\n'.join(out)


# ---------------------------------------------------------------------------------------------------------------
# The podcast feed for Apple Podcasts, Spotify and YouTube (2 December 2026). One feed; the apps read it.
FEED_URL = SITE + '/podcast/feed.xml'
OWNER_EMAIL = 'graham@howtoprayforthesickandexpectamiracle.com'   # Graham, 2 December 2026: the book's address
SHOW_DESCRIPTION = (
    'One question at a time, from the book How to Pray for the Sick and Expect a Miracle by Graham Marsland. '
    'Each episode is for someone in particular: the one who is sick, a frightened parent, a tired carer, someone who has '
    'never prayed for anyone, someone still waiting, someone not sure God still heals, someone who leads others, someone '
    'getting to know Jesus. Graham opens and closes every episode. The two voices in between are made with artificial '
    'intelligence from the text of the book: they talk it through from the book and the Bible, and end with a prayer you '
    'can pray aloud. Jesus is the healer. Keep seeing your doctor. A free prayer, and the first chapter of the book free: '
    'https://howtoprayforthesickandexpectamiracle.com')
AI_LINE = ('Each episode opens and closes with Graham Marsland. The two voices in between are made with artificial '
           'intelligence from the text of the book How to Pray for the Sick and Expect a Miracle. They are not Graham, and '
           'they have no stories of their own.')


def x(s):
    return html.escape(s, quote=True)


def cdata(s):
    return '<![CDATA[' + s.replace(']]>', ']]]]><![CDATA[>') + ']]>'


def rfc822(dt):
    from email.utils import format_datetime
    return format_datetime(dt)


def feed_episodes():
    """Episodes in the feed: approved, with audio, oldest first. pubDate: when it went on the website."""
    import datetime
    out = []
    for e in sorted([e for e in eps if e['has_audio']], key=lambda e: e['number']):
        s = state['episodes'][str(e['number'])]
        if s.get('published'):
            dt = datetime.datetime.fromisoformat(s['published'])
        else:   # the first 24 went on the website on 26 November 2026 (6:00 pm Melbourne time, one minute apart)
            dt = datetime.datetime(2026, 11, 26, 7, 0, tzinfo=datetime.timezone.utc) + datetime.timedelta(minutes=e['number'])
        out.append((e, dt))
    return out


def feed():
    import uuid, datetime
    show_guid = uuid.uuid5(uuid.UUID('ead4c236-bf58-58c6-a2c6-a07b3bd7ec2b'), FEED_URL.split('://', 1)[1])
    items = []
    for e, dt in feed_episodes():
        n = e['number']
        mp3 = HERE / 'media' / 'audio' / ('episode-%02d.mp3' % n)
        page = SITE + '/podcast/' + e['slug']
        text = (f"{e['description']}\n\nStand on this: {e['scripture']}. From the book: {book_parts(e['fromTheBook'])}.\n\n"
                f"{AI_LINE}\n\nJesus is the healer. If you are still sick, you are not to blame, and you are not forgotten. "
                f"Keep seeing your doctor.\n\nA free prayer to pray tonight, and the first chapter of the book free: "
                f"https://howtoprayforthesickandexpectamiracle.com")
        rich = ''.join('<p>' + x(par) + '</p>' for par in text.split('\n\n')[:-1]) + \
            '<p>A free prayer to pray tonight, and the first chapter of the book free: ' \
            '<a href="https://howtoprayforthesickandexpectamiracle.com">HowToPrayForTheSickAndExpectAMiracle.com</a></p>' \
            f'<p>This episode on the website: <a href="{page}">{x(page)}</a></p>'
        items.append(f"""    <item>
      <title>{x(e['title'])}</title>
      <itunes:title>{x(e['title'])}</itunes:title>
      <description>{cdata(text)}</description>
      <content:encoded>{cdata(rich)}</content:encoded>
      <link>{page}</link>
      <guid isPermaLink="false">howtoprayforthesick-podcast-episode-{n:02d}</guid>
      <pubDate>{rfc822(dt)}</pubDate>
      <enclosure url="{AUDIO_HOST}/podcast/media/audio/episode-{n:02d}.mp3" length="{mp3.stat().st_size}" type="audio/mpeg"/>
      <itunes:duration>{int(round(e['seconds']))}</itunes:duration>
      <itunes:episode>{n}</itunes:episode>
      <itunes:episodeType>full</itunes:episodeType>
      <itunes:image href="{AUDIO_HOST}/podcast/media/covers/3000/episode-{n:02d}.jpg"/>
      <itunes:explicit>false</itunes:explicit>
    </item>""")
    last = max(dt for _, dt in feed_episodes())
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>{x(data['show']['title'])}</title>
    <itunes:title>{x(data['show']['title'])}</itunes:title>
    <link>{SITE}/podcast</link>
    <atom:link href="{FEED_URL}" rel="self" type="application/rss+xml"/>
    <language>en</language>
    <copyright>© 2026 Graham Marsland</copyright>
    <description>{cdata(SHOW_DESCRIPTION)}</description>
    <itunes:author>Graham Marsland</itunes:author>
    <itunes:owner>
      <itunes:name>Graham Marsland</itunes:name>
      <itunes:email>{OWNER_EMAIL}</itunes:email>
    </itunes:owner>
    <itunes:image href="{AUDIO_HOST}/podcast/media/covers/3000/show.jpg"/>
    <image>
      <url>{AUDIO_HOST}/podcast/media/covers/3000/show.jpg</url>
      <title>{x(data['show']['title'])}</title>
      <link>{SITE}/podcast</link>
    </image>
    <itunes:category text="Religion &amp; Spirituality">
      <itunes:category text="Christianity"/>
    </itunes:category>
    <itunes:explicit>false</itunes:explicit>
    <itunes:type>episodic</itunes:type>
    <podcast:guid>{show_guid}</podcast:guid>
    <podcast:txt purpose="ai-content">true</podcast:txt>
    <lastBuildDate>{rfc822(last)}</lastBuildDate>
{chr(10).join(reversed(items))}
  </channel>
</rss>
"""
    (OUT / 'podcast' / 'feed.xml').write_text(xml)
    return len(items)


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / 'podcast').mkdir(parents=True)
    (OUT / 'podcast.html').write_text(podcast_page())
    for e in eps:
        (OUT / 'podcast' / (e['slug'] + '.html')).write_text(episode_page(e))
    # media is kept in media/ next to this script and copied in: the show cover, and the covers and audio of shown
    # episodes only, so that a queued episode stays private until its week comes
    m = OUT / 'podcast' / 'media'
    for size in ('400', '1000', '3000'):
        (m / 'covers' / size).mkdir(parents=True)
        names = ['show.jpg'] + ['episode-%02d.jpg' % e['number'] for e in eps]
        for name in names:
            if (HERE / 'media' / 'covers' / size / name).exists():
                shutil.copy(HERE / 'media' / 'covers' / size / name, m / 'covers' / size)
    (m / 'audio').mkdir()
    for e in eps:
        if e['has_audio']:
            shutil.copy(HERE / 'media' / 'audio' / ('episode-%02d.mp3' % e['number']), m / 'audio')
    (OUT / 'index.html').write_text('<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/podcast">'
                                    '<link rel="canonical" href="' + SITE + '/podcast"><title>The podcast</title><a href="/podcast">The podcast</a>')
    (OUT / 'vercel.json').write_text(json.dumps({
        'cleanUrls': True, 'trailingSlash': False,
        'headers': [
            {'source': '/podcast/media/(.*)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=86400'}]},
            {'source': '/podcast/media/audio/(.*)', 'headers': [{'key': 'Content-Type', 'value': 'audio/mpeg'}]},
            {'source': '/podcast/feed.xml', 'headers': [{'key': 'Content-Type', 'value': 'application/rss+xml; charset=utf-8'},
                                                        {'key': 'Cache-Control', 'value': 'public, max-age=300'}]},
        ],
    }, indent=2))
    nfeed = feed() if not PREVIEW else 0
    print('built', 'preview' if PREVIEW else 'live', ':', len(eps), 'episodes:', [e['number'] for e in eps], '| feed items', nfeed)

if __name__ == '__main__':
    build()
