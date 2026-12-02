"""YouTube title and description for each Reel in Graham's voice (Graham, 2 December 2026).
Title at most 100 characters. The description carries "Jesus is the healer.", "Keep seeing your doctor." and the address.
Not made for kids; AI use No for his own recorded voice with words and our own art; Yes for anything with a realistic picture made by AI."""
ADDRESS = "HowToPrayForTheSickAndExpectAMiracle.com"
SERIES_TAG = {"verse": "Healing Scripture read aloud", "stand": "Stand on this", "book": "From the book"}


def verse_short(title, verse, ref):
    t = f"{title.replace('|', ' ')} | {ref.replace('From ', '')} | Healing Scripture read aloud"
    if len(t) > 100:
        t = f"{title.replace('|', ' ')} | {ref.replace('From ', '')}"
    assert len(t) <= 100, t
    d = (f"“{verse}” ({ref})\n\nListen, then read it aloud yourself. It is what God has said.\n\n"
         f"Read by Graham Marsland, from the audiobook of How to Pray for the Sick and Expect a Miracle.\n\n"
         f"Jesus is the healer.\nKeep seeing your doctor.\n\n{ADDRESS}\n\n#HealingScripture #BibleVerse #JesusHeals")
    return {"title": t, "description": d, "categoryId": "22", "isAiGenerated": False}
