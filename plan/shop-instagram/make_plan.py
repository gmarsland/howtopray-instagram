"""The calendar and captions of the shop's own Instagram (JESUS is the healer). Writes plan.json beside this file.
"book" says which posts go into Buffer: those up to the end of its trial.
Usage: python3 plan/shop-instagram/make_plan.py META.json   (META: meta.json of the clothing YouTube channel)"""
import json, pathlib, sys
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
here = pathlib.Path(__file__).parent; root = here.parent.parent
meta = json.load(open(sys.argv[1])); ET = ZoneInfo("America/New_York")
queue = json.load(open(root / "plan/queue.json")); queue = queue if isinstance(queue, list) else next(v for v in queue.values() if isinstance(v, list))
END = ("Jesus is the healer. Nothing sold here is a promise of healing. Keep seeing your doctor.\n"
       "The people, animals, places and song are made with AI. The clothes and their words are the ones in the shop.")
STILL = END.replace("The people, animals, places and song are", "The people and places are")
TAGS = "#jesusisthehealer #christianclothing #christiantshirts #prayforthesick #christianstreetwear"
SHOP = "See it at JesusIsTheHealer.shop. The link is in our profile."
FREE = {"09": "The book is at HowToPrayForTheSickAndExpectAMiracle.com",
        "10": "Hear it free at HowToPrayForTheSickAndExpectAMiracle.com/podcast",
        "11": "Read it at HowToPrayForTheSickAndExpectAMiracle.com/pray",
        "13": "Hear it free at HowToPrayForTheSickAndExpectAMiracle.com/audiobook"}
RAW = "https://raw.githubusercontent.com/gmarsland/howtopray-instagram/main/"
def due(day, hour): return datetime.fromisoformat(f"{day}T{hour:02d}:00").replace(tzinfo=ET).isoformat()
NEW90 = "https://raw.githubusercontent.com/gmarsland/howtopray-instagram/1ade296a14220bb7fe6fbad5d0ce389fbf43e96c/media/clothing-youtube/somebody-told-me/new90.mp4"
# Our own days, US Eastern, newest films first (Graham, 24 December). Buffer's trial ends on 6 January, so nothing is booked after 5 January;
# the films without a day here follow from 6 January, one a day, and are booked only if the account stays in Buffer.
DAYS = {"new90": "2026-12-25", "friend": "2026-12-26", "l-arcade2": "2026-12-27", "wear": "2026-12-28", "l-lion": "2026-12-29", "newyear": "2026-12-30",
        "l-balls2": "2026-12-31", "l-up": "2027-01-01", "pray90": "2027-01-02", "howtopray": "2027-01-03", "l-disco2": "2027-01-04", "lookagain": "2027-01-05"}
LAST = "2027-01-05"
HOURS = {"new90": 9}                             # Christmas morning
WORDS = {"pray90": ["How do you lift somebody?", "Four friends carried one friend to Jesus. The door was shut, so they went through the roof (Mark 2). Eighteen people show you how it feels today.", SHOP, "Somebody you know cannot get up this week. Send it to the friends who will help you carry them."],
         "l-arcade2": ["Where did you read it?", "Right on his back. Wait for the claw.", SHOP, "Who would the claw pick up in your family? Send it to them."],
         "l-lion": ["What if I’m frightened?", "Are you frightened to visit somebody who is sick? Go anyway. Look at the shadow on the wall.", "The free prayers are at HowToPrayForTheSickAndExpectAMiracle.com/pray", "Send this to someone who has a hard visit to make."],
         "l-balls2": ["Who told him?", "Count the people behind him. One told the next, and the next told him.", SHOP, "Who is next after you? Send it on to them."],
         "l-up": ["Which way are we going this year?", "All the way up!", SHOP, "Who is on the back of your scooter this year? Send it to them."],
         "l-disco2": ["What did it say?", "It said it all over the roller rink.", SHOP, "Send this to the friend who dances first."],
         "newyear": ["What will this new year bring?", "Nobody knows what is in it. We know who is in it. “Jesus Christ is the same yesterday and today and forever.” (Hebrews 13:8)", SHOP, "Who would you like to walk into this year with? Send it to them."],
         "howtopray": ["How do I pray for them?", "Ask: “Can I pray for you?” Ask what they need. Ask before you put a hand on a shoulder. Tell God what He has said, and ask Him. Use the name of Jesus. Then ask what has changed, pray again, and say thank You.", "The free prayers are at HowToPrayForTheSickAndExpectAMiracle.com/pray", "Save this, and send it to somebody who loves somebody who is sick."],
         "lookagain": ["You prayed, and nothing has changed yet?", "It is not your fault. Jesus Himself touched a man’s eyes twice (Mark 8:25).", "The free prayers are at HowToPrayForTheSickAndExpectAMiracle.com/pray", "Send this to somebody who is still waiting, and pray with them again today."]}
items = []
for k, m in meta.items():
    if k.startswith("l-"): continue                  # the new single clips have their own words above
    if k in ("wide", "wearwide", "new90wide", "xmas", "new30"): continue   # new30 is the short form of new90; the wide films are for YouTube; the Christmas film is on the book's Instagram that day
    paras = m["desc"].split("\n\n"); send = next((p for p in paras if p.startswith("Send this")), "Send this to the one who told you.")
    q = m["title"].split(" | ")[0]
    if k in ("new90", "30"): q = "Who told you?"
    if "Send" in paras[0]: send = ""                       # its first words already ask the reader to send it
    items.append({"id": "film-" + k, "kind": "reel", "day": DAYS.get(k), "order": m["et_day"], "ai": True, "cover_offset_ms": 1500,
                  "source": NEW90 if k == "new90" else f"media/shop-instagram/films/{k}.mp4",
                  "caption": "\n\n".join(filter(None, [q, paras[0], FREE.get(k, SHOP), send, END, TAGS]))})
for k, w in WORDS.items():
    items.append({"id": "film-" + k, "kind": "reel", "day": DAYS[k], "order": DAYS[k], "ai": True, "cover_offset_ms": 1500,
                  "source": "https://buffer-media-uploads.s3.amazonaws.com/6b071ecb19a2723798376b26/6b2cc05a2b17905d139db596" if k == "pray90" else f"media/shop-instagram/films/{k}.mp4", "caption": "\n\n".join(w + [END, TAGS])})
C = [("hoodie-jesus-is-the-healer", "2026-12-24", 20, "Who would you wear it for?", "The person in front of you may love somebody who is sick. The front says who Jesus is. The code on the back opens a free prayer.\n\nHeavyweight hoodie, navy, from US$79. Made when you order it. It runs small, so order one size up.", "Send this to the one who told you."),
     ("t-shirt-jesus-is-the-healer-pink", "2026-12-28", 12, "Who will ask you about it?", "Four words on the front. If somebody asks, you can say, “May I pray for you?” The code on the back opens a free prayer you can read together.\n\nWomen’s T-shirt, pink, from US$45. Made when you order it.", "Send this to the friend you would have coffee with."),
     ("t-shirt-it-is-finished", "2026-12-31", 12, "What did He say?", "“It is finished.” (From John 19:30) Three words from the cross, on the back of a cream T-shirt.\n\nHeavyweight T-shirt, cream, from US$49. Made when you order it.", "Send this to the one who told you."),
     ("jumper-i-am-willing", "2027-01-04", 12, "Is He willing?", "A man with leprosy asked Him. Jesus reached out His hand, touched him, and said, “I am willing.” (From Mark 1:41) His answer is on the back.\n\nPremium crew jumper, cream, from US$69. Made when you order it.", "Send this to someone who is sitting beside a bed.")]
for i, d, h, q, t, s in C:
    items.append({"id": "pictures-" + i, "kind": "carousel", "day": d, "due": due(d, h), "ai": True,
                  "media": [RAW + f"media/shop-instagram/carousels/{i}_{n}.jpg" for n in (1, 2, 3)], "caption": "\n\n".join([q, t, SHOP, s, STILL, TAGS])})
# No film on the day the book's Instagram has the same one.
book = {}
NAMES = "laundry arcade balls disco pottery bench candle greeting book podcast prayer roses listen bumper falls stage bounce finale".split()
for x in queue:
    if "instagram" in x.get("channels", []) and x["id"].startswith("clothing-") and x.get("day"):
        n = x["id"].removeprefix("clothing-"); k = n[5:] if n.startswith("film-") else f"{NAMES.index(n)+1:02d}"
        book[k] = x["day"]
    if "instagram" in x.get("channels", []) and x["id"].startswith("wear-") and x.get("day"):
        book[x["id"].replace("wear-film", "wear").replace("wear-scene-", "wear")] = x["day"]
    if x["id"] == "somebody-new-90": book["new90"] = x["day"]
rest = sorted((x for x in items if x["day"] is None), key=lambda x: x["order"]); day = date.fromisoformat(LAST)
while rest:
    day += timedelta(days=1)
    x = next((x for x in rest if book.get(x["id"][5:]) != day.isoformat()), None)
    if x: x["day"] = day.isoformat(); rest.remove(x)
for x in items:
    if "order" in x: del x["order"]; x["due"] = due(x["day"], HOURS.get(x["id"][5:], 18))
    x["book"] = x["day"] <= LAST
items.sort(key=lambda x: x["due"])
clash = [x["id"] for x in items if x["id"].startswith("film-") and book.get(x["id"][5:]) == x["day"]]
assert not clash, clash
assert all(len(x["caption"]) <= 2200 and x["caption"].count("#") <= 5 for x in items)
for x in items:                                 # films whose version with the shop's address is not here yet
    if x["kind"] == "reel" and not x["source"].startswith("https") and not (root / x["source"]).exists(): x["waiting"] = "the version with the shop's address"
(here / "plan.json").write_text(json.dumps(items, indent=1, ensure_ascii=False) + "\n")
for x in items: print(x["due"], x["id"], "| book:", book.get(x["id"][5:], "-"))
