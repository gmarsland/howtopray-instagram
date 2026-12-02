"""Finish an episode Graham has approved and put it in the weekly queue (from 2 December 2026).

    python3 add_episode.py <number> <notebook file (.m4a)> "<Graham's words approving it, with the date>"

Adds Graham's opening and closing (finish.py), checks the loudness and peak, copies the MP3 to
media/audio/episode-NN.mp3 and marks the episode approved and queued in site_state.json. Nothing goes on the
website or in the feed until release_next.py releases it in its week. An episode is queued only on Graham's own
word that he has listened to it.
"""
import json, shutil, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import finish  # noqa: E402


def main():
    if len(sys.argv) != 4 or not sys.argv[3].strip():
        print(__doc__)
        return 2
    n, src, words = int(sys.argv[1]), sys.argv[2], sys.argv[3].strip()
    state_path = HERE / 'site_state.json'
    state = json.loads(state_path.read_text())
    s = state['episodes'].setdefault(str(n), {})
    if s.get('published'):
        print('Episode %d is already released; nothing changed.' % n)
        return 1
    r = finish.finish(n, src)
    ok = abs(r['final_lufs'] + 16) <= 1.0 and r['mp3_tp'] <= -1.0
    if not ok:
        print('Episode %d did not pass the loudness or peak check; nothing queued: %s' % (n, json.dumps(r)))
        return 1
    shutil.copy(finish.OUT / r['mp3'], HERE / 'media' / 'audio' / ('episode-%02d.mp3' % n))
    s.update(approved=True, queued=True, seconds=r['seconds'], approved_note=words)
    state_path.write_text(json.dumps(state, indent=1))
    print(json.dumps({'queued': n, 'seconds': r['seconds'], 'final_lufs': r['final_lufs'], 'mp3_tp': r['mp3_tp']}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
