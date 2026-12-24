"""The calendar and captions of the shop's own Instagram (JESUS is the healer). Writes plan.json beside this file.
"book" says which posts go into Buffer: those up to the end of its trial.
Usage: python3 plan/shop-instagram/make_plan.py"""
import json, pathlib
from datetime import datetime
from zoneinfo import ZoneInfo
here = pathlib.Path(__file__).parent; root = here.parent.parent
ET = ZoneInfo("America/New_York")
queue = json.load(open(root / "plan/queue.json")); queue = queue if isinstance(queue, list) else next(v for v in queue.values() if isinstance(v, list))
END = ("Jesus is the healer. Nothing sold here is a promise of healing. Keep seeing your doctor.\n"
       "The people, animals, places and song are made with AI. The clothes and their words are the ones in the shop.")
STILL = END.replace("The people, animals, places and song are", "The people and places are")
TAGS = "#christianclothing #christiantshirts #prayforthesick #prayerforhealing #christiangifts"
SHOP = "See it at JesusIsTheHealer.shop. The link is in our profile."
RAW = "https://raw.githubusercontent.com/gmarsland/howtopray-instagram/main/"
def due(day, hour): return datetime.fromisoformat(f"{day}T{hour:02d}:00").replace(tzinfo=ET).isoformat()
NEW90 = "https://raw.githubusercontent.com/gmarsland/howtopray-instagram/1ade296a14220bb7fe6fbad5d0ce389fbf43e96c/media/clothing-youtube/somebody-told-me/new90.mp4"
# Our own days, US Eastern, newest films first (Graham, 24 December). Buffer's trial ends on 6 January, so nothing is booked after 5 January.
# No film that repeats another one's clips (Graham, 24 December): "My friend is sick" and "Look Again" are out.
DAYS = {"new90": "2026-12-25", "pray90": "2026-12-26", "l-arcade2": "2026-12-27", "wear": "2026-12-28", "p-tower": "2026-12-29", "newyear": "2026-12-30",
        "p-late": "2026-12-31", "p-stone": "2027-01-01", "l-disco2": "2027-01-02", "howtopray": "2027-01-03", "p-steps": "2027-01-04", "l-balls2": "2027-01-05"}
WAIT = {"newyear": "the new cut, once Graham has said yes to it", "howtopray": "the new cut, once Graham has said yes to it"}
LAST = "2027-01-05"
HOURS = {"new90": 9}                             # Christmas morning
# The first line carries the words people search for (project file plan/posts/keywords.md).
PRAYERS = "The free prayers are at HowToPrayForTheSickAndExpectAMiracle.com/pray"
WORDS = {"new90": ["Who told you about Jesus? Eighteen people in Christian T-shirts and hoodies, one song.", "Somebody told somebody, who told somebody, who told you. Who is next?", SHOP, "Send this to the one who told you."],
         "pray90": ["How do you pray for a sick friend? One, two, three, pray!", "Four friends carried one friend to Jesus. The door was shut, so they went through the roof (Mark 2). Eighteen people show you how it feels today.", SHOP, "Somebody you know cannot get up this week. Send it to the friends who will help you carry them."],
         "l-arcade2": ["A Christian hoodie you can read from behind. Where did you read it?", "Right on his back. Wait for the claw.", SHOP, "Who would the claw pick up in your family? Send it to them."],
         "wear": ["What happens when you wear a Christian T-shirt?", "Think of the last back you stood behind. Now think of what yours could say.", SHOP, "Send this to somebody who is braver on the back than out loud."],
         "p-tower": ["A prayer for a friend: how do you lift somebody?", "One, two, three, pray! Look who is at the top.", PRAYERS, "Who would stand under you? Send it to them."],
         "newyear": ["What will this new year bring? A Bible verse for 2027.", "Nobody knows what is in it. We know who is in it. “Jesus Christ is the same yesterday and today and forever.” (Hebrews 13:8)", SHOP, "Who would you like to walk into this year with? Send it to them."],
         "p-late": ["Can older people pray for the sick? Watch the clock.", "Are you too old to help somebody who is sick? Never too late.", PRAYERS, "Send this to the oldest person you know who still prays for you."],
         "p-stone": ["A prayer for strength: what if it weighs too much?", "God carries the weight. Watch the stone.", PRAYERS, "Send this to someone who is carrying too much this week."],
         "l-disco2": ["A pink Christian T-shirt at the roller rink. What did it say?", "It said it all over the walls. Watch the mirror ball.", SHOP, "Send this to the friend who dances first."],
         "howtopray": ["How to pray for someone who is sick, step by step.", "Ask: “Can I pray for you?” Ask what they need. Ask before you put a hand on a shoulder. Tell God what He has said, and ask Him. Use the name of Jesus. Then ask what has changed, pray again, and say thank You.", PRAYERS, "Save this, and send it to somebody who loves somebody who is sick."],
         "p-steps": ["Bible story: the four friends and the roof. What if the door is shut?", "Go in through the roof. Four friends did, in Mark 2.", PRAYERS, "Send this to the four friends who would do it for you."],
         "l-balls2": ["Sharing your faith, one friend at a time. Who told him?", "Count the people behind him. One told the next, and the next told him.", SHOP, "Who is next after you? Send it on to them."]}
SOURCE = {"new90": NEW90, "pray90": "https://buffer-media-uploads.s3.amazonaws.com/6b071ecb19a2723798376b26/6b2cc05a2b17905d139db596"}
items = []
for k, w in WORDS.items():
    items.append({"id": "film-" + k, "kind": "reel", "day": DAYS[k], "order": DAYS[k], "ai": True, "cover_offset_ms": 1500,
                  "source": SOURCE.get(k) or f"media/shop-instagram/films/{k}.mp4", "caption": "\n\n".join(w + [END, TAGS])})
C = [("hoodie-jesus-is-the-healer", "2026-12-24", 20, "A Christian hoodie: who would you wear it for?", "The person in front of you may love somebody who is sick. The front says who Jesus is. The code on the back opens a free prayer.\n\nHeavyweight hoodie, navy, from US$79. Made when you order it. It runs small, so order one size up.", "Send this to the one who told you."),
     ("t-shirt-jesus-is-the-healer-pink", "2026-12-28", 12, "A Christian T-shirt for women. Who will ask you about it?", "Four words on the front. If somebody asks, you can say, “May I pray for you?” The code on the back opens a free prayer you can read together.\n\nWomen’s T-shirt, pink, from US$45. Made when you order it.", "Send this to the friend you would have coffee with."),
     ("t-shirt-it-is-finished", "2026-12-31", 12, "“It is finished.” A Bible verse T-shirt.", "What did He say? (John 19:30) Three words from the cross, on the back of a cream T-shirt.\n\nHeavyweight T-shirt, cream, from US$49. Made when you order it.", "Send this to the one who told you."),
     ("jumper-i-am-willing", "2027-01-04", 12, "Does God want to heal? A Christian jumper with His answer.", "A man with leprosy asked Him. Jesus reached out His hand, touched him, and said, “I am willing.” (From Mark 1:41) His answer is on the back.\n\nPremium crew jumper, cream, from US$69. Made when you order it.", "Send this to someone who is sitting beside a bed.")]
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
for x in items:
    if "order" in x: del x["order"]; x["due"] = due(x["day"], HOURS.get(x["id"][5:], 18))
    x["book"] = x["day"] <= LAST
    if x["id"][5:] in WAIT: x["waiting"] = WAIT[x["id"][5:]]
items.sort(key=lambda x: x["due"])
clash = [x["id"] for x in items if x["id"].startswith("film-") and book.get(x["id"][5:]) == x["day"]]
assert not clash, clash
assert all(len(x["caption"]) <= 2200 and x["caption"].count("#") <= 5 for x in items)
assert all((root / x["source"]).exists() for x in items if x["kind"] == "reel" and not x["source"].startswith("https"))
(here / "plan.json").write_text(json.dumps(items, indent=1, ensure_ascii=False) + "\n")
for x in items: print(x["due"], x["id"], "| book:", book.get(x["id"][5:], "-"))
