"""Words of the fourteen shop clips. Instagram: one a day at 12.50 pm Melbourne, 8 to 21 January 2027.
YouTube (by hand, 11 to 24 January): title and first line below."""
TAIL = "Jesus is the healer. Nothing sold here is a promise of healing. Keep seeing your doctor. Pictures and voices made with AI."
A = "JesusIsTheHealer.shop/shop/"
SEND = " We send it to the US, Canada, the UK, Australia and New Zealand."
# key: (address, first line, story, question, five hashtags, YouTube title)
W = {
"sp-mug": ("mug", "A Christian coffee mug for tired mornings.",
  "His mercies “are new every morning”. (From Lamentations 3:23) Somebody wrote that in a ruined city. On the mug: “Jesus is the healer.”",
  "Who do you know who dreads tomorrow morning?", "#ChristianMug #MorningCoffee #Lamentations3 #BibleVerse #NewEveryMorning",
  "Christian coffee mug: what is new this morning? (Lamentations 3:23)"),
"sp-tote": ("tote", "A Bible verse for anxiety, on the day the bag is too heavy.",
  "“Cast all your anxiety on Him, because He cares for you.” (1 Peter 5:7) Worry, the bills, the test: each one is a stone.",
  "Which stone would you hand Him first?", "#BibleVerse #1Peter57 #FaithOverFear #ToteBag #CastYourCares",
  "Bible verse for anxiety: is it all too much? (1 Peter 5:7)"),
"sp-cap": ("cap", "A Christian cap for the day you see no way forward.",
  "He “makes a way in the sea”. (From Isaiah 43:16) The road ended at the water once before.",
  "Where does your road end today?", "#ChristianCap #Isaiah43 #WayMaker #RoadTrip #BibleVerse",
  "God makes a way in the sea: where is the road today? (Isaiah 43:16)"),
"sp-p1jn": ("poster-1-john-4-19", "Bible verse wall art for a bedroom: 1 John 4:19.",
  "“We love because He first loved us.” Before the house, before the room, before the first morning.",
  "Who told you that you had to go first?", "#BibleVerseWallArt #1John419 #ChristianHome #ScripturePrint #HeFirstLovedUs",
  "Bible verse wall art: who was here before? (1 John 4:19)"),
"sp-bottle": ("bottle", "Living water: what Jesus called out on the last day of the feast.",
  "“If anyone is thirsty, let him come to Me and drink.” (From John 7:37) He said it to everybody, in a loud voice.",
  "Who is thirsty where you are?", "#LivingWater #John737 #WaterBottle #HikingLife #ChristianGifts",
  "Living water: who is thirsty here? (John 7:37)"),
"sp-khood": ("kids-hoodie", "A Christian hoodie for kids, and boots by the front door.",
  "Some people wanted to send the children away. Jesus said, “Let the little children come to Me.” (From Matthew 19:14)",
  "Whose boots stand in your hall?", "#KidsHoodie #ChristianKids #Matthew19 #Grandparents #ChristianFamily",
  "Let the little children come: who is at the front door? (Matthew 19:14)"),
"sp-case": ("samsung-case", "A Christian phone case with good news on the back.",
  "“He sent forth His word and healed them.” (From Psalm 107:20) You will pick up your phone many times today.",
  "What was the last good news it gave you?", "#PhoneCase #SamsungCase #Psalm107 #ChristianGifts #GoodNews",
  "Christian phone case: any news for me? (Psalm 107:20)"),
"sp-pex": ("poster-exodus-15", "A healing scripture for the wall: Exodus 15:26.",
  "“For I am the LORD who heals you.” (From Exodus 15:26) He told them His name in a desert, beside bitter water.",
  "Whose wall needs His name on it?", "#HealingScripture #Exodus15 #ScripturePoster #ChristianHome #BibleVerse",
  "Healing scripture: what is His name, then? (Exodus 15:26)"),
"sp-puzzle": ("puzzle", "A Psalm 23 jigsaw puzzle for two people and one slow afternoon.",
  "“He makes me lie down in green pastures.” (From Psalm 23:2) One hundred large pieces." + SEND,
  "Who would sit there with you?", "#JigsawPuzzle #Psalm23 #GreenPastures #ChristianGifts #SlowAfternoon",
  "Psalm 23 puzzle: where can I lie down? (Psalm 23:2)"),
"sp-enamel": ("enamel-mug", "Psalm 121 for a foggy morning at the camp.",
  "“My help comes from the LORD, the Maker of heaven and earth.” (Psalm 121:2) Fog hides a mountain. It does not move it.",
  "Who would you take camping?", "#Psalm121 #CampMug #CampingLife #ChristianGifts #BibleVerse",
  "Psalm 121: where does my help come from? Wait for the fog"),
"sp-ktee": ("kids-t-shirt", "How big is Jesus? A question for Sunday school.",
  "A ruler was not long enough, so the crayons got up. Read Ephesians 4:10 with a child, and ask them to draw it.",
  "What did they draw?", "#SundaySchool #ChristianKids #KidsTShirt #Ephesians4 #KidsMinistry",
  "How big is Jesus? A Sunday school question (Ephesians 4:10)"),
"sp-ps103": ("poster-psalm-103", "Psalm 103 on the wall, for the days when we forget.",
  "“Bless the LORD, O my soul, and do not forget all His kind deeds.” (Psalm 103:2) Fresh bread. It rained at last. Mum rang.",
  "What would you write on yours?", "#Psalm103 #ScripturePoster #Gratitude #BibleVerseWallArt #ChristianHome",
  "Psalm 103: what do I forget? Read the little notes"),
"sp-jumper": ("jumper", "Psalm 139 for somebody who does not feel wonderful today.",
  "“You knit me together in my mother’s womb.” (From Psalm 139:13) Every stitch, by hand, and by Him.",
  "Who needs to hear that they were made with care?", "#Psalm139 #ChristianJumper #Knitwear #BibleVerse #MadeByGod",
  "Psalm 139: what are you made of? Watch the thread"),
"sp-cards52": ("52-prayers-for-the-sick-to-print-at-home", "What to pray for someone who is sick, when you have no words.",
  "The Spirit “helps us in our weakness.” (From Romans 8:26) Fifty-two short prayers to print at home, one for each week, for US$7. Write their name in the gap.",
  "Whose name comes first?", "#PrayerForTheSick #PrayerCards #Romans8 #HowToPray #PrayForSomeone",
  "What to pray for someone who is sick: what if I have no words? (Romans 8:26)"),
}
IG = ["sp-mug","sp-tote","sp-cap","sp-p1jn","sp-bottle","sp-khood","sp-case","sp-pex","sp-puzzle","sp-enamel","sp-ktee","sp-ps103","sp-jumper","sp-cards52"]
YT = ["sp-enamel","sp-ktee","sp-mug","sp-tote","sp-jumper","sp-ps103","sp-khood","sp-bottle","sp-cards52","sp-cap","sp-p1jn","sp-puzzle","sp-case","sp-pex"]
def instagram(k):
    a, first, story, q, tags, _ = W[k]
    return "\n\n".join([first, story, q, A + a, TAIL, tags])
def youtube(k):
    a, first, story, q, tags, title = W[k]
    typed = A + a + "\n(A link does not open in a Short, so please type it in.)"
    return title, "\n\n".join([first, story, q, typed, TAIL, " ".join(tags.split()[:3])])
