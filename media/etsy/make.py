# Words, tags, category and margin of each piece that goes from Fourthwall to Etsy as a draft. python3 media/etsy/make.py writes shop.json
import json,os
AI="The words and the layout were made with the help of artificial intelligence (AI). Every Bible verse is from the Berean Standard Bible."
AIP="The people in some of the pictures were made with AI. The print on the piece is the real design."
END="Nothing sold here is a promise of healing. Keep seeing your doctor."
MADE="HOW IT IS MADE\nEach piece is made for you when you order it, by our production partner Fourthwall, and posted from the place nearest to you."
MADEUS="HOW IT IS MADE\nEach piece is made for you when you order it, by our production partner Fourthwall."
ENG="HOW IT IS MADE\nMade in England when you order it, by our production partner Fourthwall. Please allow time for the post."
SIZE="SIZE\nPlease check the size chart first. Each piece is made for you, so it cannot come back because of its size. A fault is replaced or refunded within 30 days."
FAULT="A piece that arrives with a fault is replaced or refunded within 30 days."
CODE="THE CODE ON THE BACK\nIt opens a free prayer for somebody who is sick. No email and no cost."
def cloth(*p,code=1,people=1): return "\n\n".join(list(p)+([CODE] if code else [])+[SIZE,MADE,END,AI+(" "+AIP if people else "")])
def gift(*p,made=MADE): return "\n\n".join(list(p)+[made+" "+FAULT,END,AI])
P=[]
def add(k,find,title,cat,search,tags,margin,desc):
    t=[x.strip() for x in tags.split(',')]
    if len(t)!=13 or any(len(x)>20 for x in t) or len(set(t))!=13 or len(title)>140: print('FIX',k,len(t),len(title),[x for x in t if len(x)>20 or t.count(x)>1])
    P.append(dict(k=k,find=find,title=title,cat=cat,search=search,tags=t,margin=margin,desc=desc))
GN="Gender-Neutral Adult Clothing"
add('w-tee-light',"Women&#39;s Relaxed T-Shirt in White or Pink: Jesus is the healer","Jesus Is the Healer Shirt for Women, Pink or White Christian Tee with Prayer QR Code on Back","Women's Clothing > Tops & Tees > T-shirts","t-shirts",
 "christian shirt,christian tshirt,jesus shirt,faith shirt women,womens christian tee,jesus is the healer,pink christian shirt,christian gift her,religious shirt,church shirt,prayer shirt,gift for mum,bible tee",25.35,
 cloth("The person behind you in the queue has time to read.","JESUS is the healer. Four words across the chest, and the same words on the back. A soft, light cotton T-shirt by Bella+Canvas, with a relaxed fit for women. White or pink."))
add('w-tee-navy',"Women&#39;s Relaxed T-Shirt: Jesus is the healer","Jesus Is the Healer Navy T-Shirt for Women, Relaxed Christian Tee with Prayer QR Code on Back","Women's Clothing > Tops & Tees > T-shirts","t-shirts",
 "christian shirt,christian tshirt,jesus shirt,faith shirt women,womens christian tee,jesus is the healer,navy christian shirt,christian gift her,religious shirt,church shirt,prayer shirt,gift for mum,bible tee",25.35,
 cloth("The person behind you in the queue has time to read.","JESUS is the healer. Four words across the chest, and the same words on the back. A soft, light cotton T-shirt by Bella+Canvas, in navy, with a relaxed fit for women."))
add('tee-navy',"Heavyweight T-Shirt: Jesus is the healer","Jesus Is the Healer T-Shirt, Navy Heavyweight Christian Tee with Prayer QR Code, Men and Women",GN+" > Tops & Tees > T-shirts","t-shirts",
 "christian tshirt,christian shirt men,jesus shirt,faith tee,comfort colors tee,religious shirt,christian apparel,bible shirt,church shirt,prayer shirt,christian gift him,navy christian tee,jesus is the healer",27.60,
 cloth("Four words. No small print.","JESUS is the healer, on the chest and across the back. Heavy 6.1 ounce ring-spun cotton by Comfort Colors, dyed after it is sewn, so it feels worn in from the first day. A relaxed fit, small to 4XL."))
add('tee-light',"Heavyweight T-Shirt in White or Pink: Jesus is the healer","Jesus Is the Healer T-Shirt in White or Pink, Heavyweight Christian Tee with Prayer QR Code",GN+" > Tops & Tees > T-shirts","t-shirts",
 "christian tshirt,christian shirt,jesus shirt,faith tee,comfort colors tee,religious shirt,christian apparel,bible shirt,church shirt,prayer shirt,white christian tee,pink christian tee,jesus is the healer",27.60,
 cloth("Four words. No small print.","JESUS is the healer, on the chest and across the back. Heavy 6.1 ounce ring-spun cotton by Comfort Colors, dyed after it is sewn, so it feels worn in from the first day. A relaxed fit, small to 4XL. White or pink."))
add('hoodie-light',"Heavyweight Hoodie in White or Pink: Jesus is the healer","Jesus Is the Healer Hoodie in White or Pink, Heavyweight Christian Hoodie with Prayer QR Code",GN+" > Hoodies & Sweatshirts > Hoodies","hoodies",
 "christian hoodie,jesus hoodie,faith hoodie,jesus is the healer,christian gift,religious hoodie,christian apparel,pink faith hoodie,bible hoodie,church hoodie,white hoodie,unisex hoodie,prayer hoodie",45.76,
 cloth("Somebody told you. Now your back tells somebody.","JESUS is the healer, on the chest and across the back. Heavy 8.5 ounce fleece, soft inside. It is a unisex fit that runs small: order one size up. White or pink."))
add('crew-light',"Heavyweight Crew Sweatshirt in White or Pink: Jesus is the healer","Jesus Is the Healer Sweatshirt, White or Pink Christian Crewneck with Prayer QR Code on Back",GN+" > Hoodies & Sweatshirts > Sweatshirts","sweatshirts",
 "christian sweatshirt,jesus sweatshirt,faith sweatshirt,christian crewneck,jesus is the healer,religious gift,christian apparel,pink sweatshirt,white crewneck,church sweatshirt,prayer sweatshirt,gift for christian,scripture sweater",39.32,
 cloth("Quiet at the front. Loud at the back.","A small gold emblem over the heart, and JESUS is the healer across the back. Heavy 8.5 ounce fleece with a cotton face. It runs a little slim: order one size up. White or pink."))
SAME="If Jesus healed yesterday, He heals today. “Jesus Christ is the same yesterday and today and forever.” (Hebrews 13:8)"
add('crew-same-navy',"Premium Crew Jumper: Jesus Christ is the same yesterday and today and forever (Hebrews 13:8) – navy","Jesus Christ Is the Same Sweatshirt, Hebrews 13:8 Navy Christian Crewneck with Prayer QR Code",GN+" > Hoodies & Sweatshirts > Sweatshirts","sweatshirts",
 "hebrews 13 8,christian sweatshirt,bible verse crewneck,jesus sweatshirt,faith sweatshirt,christian crewneck,navy sweatshirt,religious gift,christian apparel,scripture sweater,church sweatshirt,verse sweatshirt,gift for christian",39.32,
 cloth(SAME,"“Jesus is the healer” is on the front, and the verse is on the back. Soft, cotton-rich fleece by Cotton Heritage, with a regular unisex fit. Small to 3XL."))
add('crew-same-light',"Premium Crew Jumper: Jesus Christ is the same yesterday and today and forever (Hebrews 13:8) – bone, white or pink","Hebrews 13:8 Christian Sweatshirt, Cream, White or Pink Bible Verse Crewneck with Prayer QR Code",GN+" > Hoodies & Sweatshirts > Sweatshirts","sweatshirts",
 "hebrews 13 8,christian sweatshirt,bible verse crewneck,jesus sweatshirt,faith sweatshirt,christian crewneck,cream sweatshirt,religious gift,christian apparel,scripture sweater,church sweatshirt,pink christian crew,gift for christian",39.32,
 cloth(SAME,"“Jesus is the healer” is on the front, and the verse is on the back. Soft, cotton-rich fleece by Cotton Heritage, with a regular unisex fit. Small to 3XL. Cream, white or pink."))
add('tee-written',"Heavyweight T-Shirt: It is written (Matthew 4:4) – ivory, white or pink","It Is Written T-Shirt, Matthew 4:4 Christian Tee in Ivory, White or Pink with Prayer QR Code",GN+" > Tops & Tees > T-shirts","t-shirts",
 "it is written,matthew 4 4,christian tshirt,bible verse shirt,jesus shirt,faith tee,comfort colors tee,religious shirt,christian apparel,scripture shirt,church shirt,ivory christian tee,christian gift",27.60,
 cloth("Three times He was tempted. Three times He gave the same answer: It is written. (Matthew 4:4)","“Jesus is the healer” is on the front, and “It is written” is on the back. Heavy 6.1 ounce ring-spun cotton by Comfort Colors, with a relaxed fit. Small to 4XL. Ivory, white or pink."))
add('knit-navy',"Knitted Jumper in Navy: Jesus is the healer","Jesus Is the Healer Knitted Sweater, Navy Christian Jumper with the Words Knitted In, Unisex",GN+" > Hoodies & Sweatshirts > Sweatshirts","sweatshirts",
 "christian sweater,knitted sweater,jesus sweater,faith sweater,christian jumper,jesus is the healer,religious gift,christian apparel,navy knit sweater,church outfit,gift for christian,jacquard knit,statement sweater",0,
 cloth("Four words that people can read from across a room.","The words are knitted in, not printed on. A soft jacquard knit, 55 percent cotton and 45 percent polyester, with navy collar, cuffs and hem. A classic fit, small to 2XL. It is knitted for you, so please allow 7 to 10 days before it is posted.",code=0))
KID="Clothing > Gender-Neutral Kids' Clothing > Hoodies & Sweatshirts > Hoodies"
add('kids-children-navy',"Kids’ Hoodie: Let the little children come to Me (Matthew 19:14) – navy","Kids Christian Hoodie, Let the Little Children Come to Me, Navy Matthew 19:14 Youth Hoodie",KID,"hoodies",
 "kids faith hoodie,christian kids gift,matthew 19 14,bible verse kids,youth hoodie,jesus kids hoodie,sunday school gift,faith kids clothes,baptism gift child,christian boy gift,christian girl gift,church kids hoodie,navy kids hoodie",0,
 cloth("When the grown-ups tried to send the children away, Jesus stopped them.","“Let the little children come to Me.” (Matthew 19:14) A warm, soft hoodie by Gildan with a front pocket, in navy. Youth sizes.",people=0))
add('cushion',"The Cushion, from the Boat in the Storm","Jesus Asleep in the Storm Pillow, Mark 4:38 Navy Christian Cushion, Comfort Gift for Someone Sick","Home Decor > Throw Pillows","pillow",
 "christian pillow,bible verse pillow,faith home decor,mark 4 38,christian home decor,scripture pillow,comfort gift,jesus pillow,navy throw pillow,religious gift,get well christian,housewarming gift,storm at sea",28.05,
 gift("There was a cushion in the boat. Mark says so.","The wind was loud, and He was asleep. Keep it on the chair where you pray, or give it to somebody who cannot sleep.","It is a full cushion, not only a cover. It is printed on both sides, and the cover comes off for washing. 18 or 22 inches."))
add('sign',"Is Someone Sick? Knock. The Front Garden Sign","Is Someone Sick? Knock. Christian Yard Sign, Double Sided Prayer Lawn Sign with Metal Stake","Garden Decoration > Yard Art","yard",
 "christian yard sign,prayer yard sign,church yard sign,lawn sign,prayer ministry,neighborhood prayer,church outreach,christian gift,garden sign,jesus yard sign,pray for the sick,porch sign,faith sign",27.05,
 gift("Is someone sick? Knock. We will pray with you.","For the front garden of anyone who is willing to answer the door.","A rigid plastic sign, 24 by 18 inches (61 by 46 cm), printed on both sides, with a metal stake for the lawn. It is made for a season outdoors, or for years in a window."))
add('mat',"The Mat, a Rug for Coming Home","Get Up, Pick Up Your Mat and Go Home, Mark 2:11 Christian Rug, Navy and Gold Entryway Mat","Floor & Rugs > Rugs","rug",
 "christian rug,bible verse rug,mark 2 11,christian home decor,faith home decor,entryway rug,christian gift,scripture decor,religious gift,housewarming gift,navy gold rug,get well christian,prayer rug christian",34.94,
 gift("“...get up, pick up your mat, and go home.” (Mark 2:11)","Four friends carried him in on it. He carried it out. A rug in navy, cream and gold, for the door you come home through.","Chenille, printed on the top, with hemmed edges and a coated back. 36 by 24 inches for a door (91 by 61 cm), or 72 by 48 for a room (183 by 122 cm).",made=MADEUS))
add('mug',"Mug: Jesus is the healer","Jesus Is the Healer Mug, Christian Coffee Mug, 11 or 15 oz, Faith Gift for a Friend","Drinkware > Mugs","mugs",
 "christian mug,jesus mug,faith mug,christian coffee mug,jesus is the healer,religious gift,christian gift,church gift,pastor gift,get well gift,prayer mug,gift for christian,scripture mug",23.05,
 gift("Put His name on the table every morning.","JESUS is the healer. A white glossy ceramic mug, printed on both sides. 11 or 15 ounces. Dishwasher and microwave safe."))
add('last-piece',"The Last Piece, a Puzzle for a Hospital Table","The Last Piece, 100 Large Piece Christian Puzzle for a Hospital Table, Gift for Someone Sick","Puzzles > Jigsaw Puzzles","jigsaw",
 "christian puzzle,100 piece puzzle,hospital gift,get well puzzle,large piece puzzle,bible puzzle,gift for sick friend,faith puzzle,elderly gift,caregiver gift,jesus puzzle,recovery gift,christian gift",30.55,
 gift("For the hours when nobody knows what to say.","100 large pieces, made for a small table. It is 18 by 12 inches (46 by 30 cm) when finished, and comes in a printed box.",made=ENG))
add('hem',"The Hem, a Knitted Blanket with a Fringe to Hold","The Hem Knitted Blanket, She Touched His Cloak, Navy and Gold Christian Throw, Get Well Gift","Blankets & Throws > Throws","throws",
 "christian blanket,prayer blanket,get well gift,hospital blanket,bible blanket,faith home decor,knitted throw,comfort blanket,gift for sick friend,religious gift,navy gold blanket,jesus blanket,caregiver gift",43.00,
 gift("She only reached for the hem.","All the gold is at the edge of this blanket. The band, the words and the fringe are knitted into it: the fringe is a picture, not loose threads.","Soft cotton and polyester, machine washable. Four sizes, from a lap or a hospital bed (30 by 42 inches) to a couch (50 by 70 inches)."))
add('blessing',"Knitted Blessing Blanket: May the LORD bless you and keep you","May the Lord Bless You and Keep You Knitted Blanket, Numbers 6:24 Christian Throw, Comfort Gift","Blankets & Throws > Throws","throws",
 "christian blanket,prayer blanket,blessing blanket,numbers 6 24,bible verse blanket,baptism gift,knitted throw,comfort blanket,wedding gift faith,religious gift,navy gold blanket,get well gift,christian gift",43.00,
 gift("“May the LORD bless you and keep you.” (Numbers 6:24)","The emblem and the blessing are knitted in, not printed, in navy, bone and mustard gold.","Soft cotton and polyester, machine washable. Four sizes, from a lap throw (30 by 42 inches) to a bed blanket (50 by 70 inches). It is knitted for you, so please allow 12 to 18 days."))
add('bowl',"The Crumbs, a Bowl for the Dog","The Crumbs Dog Bowl, Matthew 15:27 Christian Pet Bowl, Non Slip Stainless Steel, Pet Lover Gift","Pet Feeding > Pet Bowls","bowls",
 "christian dog bowl,dog bowl,pet bowl,bible verse pet,dog lover gift,matthew 15 27,cat bowl,faith gift,stainless dog bowl,christian gift,new puppy gift,religious pet gift,non slip bowl",29.05,
 gift("The cleverest answer anybody gave Jesus had a dog in it.","“Even the dogs eat the crumbs that fall from their master’s table.” (Matthew 15:27)","A stainless steel bowl with a base that does not slip, printed all the way round. 18 or 32 ounces. It suits a dog or a cat."))
add('mark',"Every Word of Mark, 1,000 Piece Puzzle","Every Word of Mark, 1000 Piece Bible Puzzle, the Whole Gospel on One Jigsaw, Christian Gift","Puzzles > Jigsaw Puzzles","jigsaw",
 "bible puzzle,1000 piece puzzle,christian puzzle,gospel of mark,scripture puzzle,christian gift,pastor gift,bible study gift,faith puzzle,church group gift,religious puzzle,jesus puzzle,hard puzzle adults",36.02,
 gift("The whole Gospel of Mark is on this puzzle. Every word.","1,000 pieces, 26 by 20 inches (66 by 50 cm) when finished, in a printed box.",made=ENG))
add('scan',"What Does It Say? The Puzzle You Can Scan","What Does It Say? QR Code Puzzle You Can Scan, Christian Jigsaw, 500 or 1000 Pieces, Funny Gift","Puzzles > Jigsaw Puzzles","jigsaw",
 "qr code puzzle,secret message gift,christian puzzle,1000 piece puzzle,500 piece puzzle,hard puzzle adults,bible puzzle,youth group gift,family game night,faith puzzle,unusual gift,church group gift,jesus puzzle",36.02,
 gift("This is a real code. Put it together, then point your phone at the table.","500 pieces (50 by 38 cm) or 1,000 pieces (66 by 50 cm), in a printed box. It looks well in a frame, and the code still works on the wall.",made=ENG))
add('sight',"Not by Sight, the Almost Impossible Puzzle","Not by Sight, the Almost Impossible Christian Puzzle, 2 Corinthians 5:7, 500 or 1000 Pieces","Puzzles > Jigsaw Puzzles","jigsaw",
 "impossible puzzle,christian puzzle,hard puzzle adults,1000 piece puzzle,500 piece puzzle,walk by faith,bible puzzle,navy blue puzzle,faith puzzle,puzzle lover gift,religious puzzle,challenge puzzle,christian gift",36.02,
 gift("Nearly every piece is the same blue. There is one small light.","“For we walk by faith, not by sight.” (2 Corinthians 5:7) Choose 500 if you would like to keep your friends.","500 pieces (50 by 38 cm) or 1,000 pieces (66 by 50 cm), in a printed box.",made=ENG))
add('sheep',"Ninety-Nine and One, the Lost Sheep Puzzle","The Lost Sheep Puzzle, Ninety-Nine and One, Luke 15 Christian Jigsaw, 500 or 1000 Pieces","Puzzles > Jigsaw Puzzles","jigsaw",
 "lost sheep,sheep puzzle,christian puzzle,1000 piece puzzle,500 piece puzzle,luke 15,bible puzzle,leaves the 99,family game night,faith puzzle,sunday school gift,good shepherd,christian gift",36.02,
 gift("There are ninety-nine sheep in the pasture. Count them.","Then find the one. 500 pieces (50 by 38 cm) or 1,000 pieces (66 by 50 cm), in a printed box.",made=ENG))
add('map',"Where Jesus Healed, a Map in Pieces","Where Jesus Healed, Bible Map Puzzle of 36 Healings, Christian Jigsaw, 500 or 1000 Pieces","Puzzles > Jigsaw Puzzles","jigsaw",
 "bible map,map puzzle,christian puzzle,1000 piece puzzle,500 piece puzzle,holy land map,bible study gift,sunday school gift,bible puzzle,faith puzzle,pastor gift,home group gift,christian gift",36.02,
 gift("Thirty-six accounts of Jesus healing the sick, on one map.","Good for a home group, a Sunday school table, or one person and a long weekend. 500 pieces (50 by 38 cm) or 1,000 pieces (66 by 50 cm), in a printed box.",made=ENG))
add('pastures',"Jigsaw Puzzle, 100 Large Pieces: Green Pastures (Psalm 23:2)","Psalm 23 Green Pastures Puzzle, 100 Large Pieces, Christian Get Well Gift for Older Hands","Puzzles > Jigsaw Puzzles","jigsaw",
 "psalm 23,100 piece puzzle,large piece puzzle,christian puzzle,get well gift,elderly gift,sheep puzzle,bible puzzle,hospital gift,green pastures,faith puzzle,gift for grandma,christian gift",0,
 gift("“He makes me lie down in green pastures.” (Psalm 23:2)","100 large pieces, 18 by 12 inches (46 by 30 cm) when finished, in a printed box. The picture was made with artificial intelligence (AI), in the style of an old oil painting.",made=ENG))
add('calendar',"2027 Wall Calendar: A Year of Healing Scripture","2027 Christian Wall Calendar, a Year of Healing Scripture, Bible Verse for Each Month","Wall Calendars","calendars",
 "2027 calendar,christian calendar,bible calendar,scripture calendar,healing scriptures,wall calendar 2027,new year gift,christian gift,church gift,bible verse calendar,get well christian,faith calendar,verse of the month",0,
 gift("Twelve months. A healing verse for each one.","Each month has a large page with the verse above a page of dates. Closed, it is 10.8 by 8.4 inches (27.4 by 21.3 cm). Thick semi-gloss paper, a silver wire binding and a hole for hanging. Holidays are not marked.",made=MADEUS))
add('candle',"Soy Candle: Your word is a lamp to my feet (Psalm 119:105)","Your Word Is a Lamp to My Feet Candle, Psalm 119:105 Unscented Soy Candle, Christian Gift","Candles > Container Candles","candles",
 "christian candle,bible verse candle,psalm 119 105,soy candle,unscented candle,prayer candle,faith gift,scripture candle,religious gift,comfort gift,get well christian,baptism gift,christian home",0,
 gift("“Your word is a lamp to my feet and a light to my path.” (Psalm 119:105)","A soy wax candle in a clear glass jar, with a navy label and a cotton wick. It has no added scent, so it is kind to a sick room. 3.76 inches tall and 3.13 inches across (95 by 79 mm). Never leave a burning candle alone, and never burn one near oxygen.",made=MADEUS))
add('camp-mug',"Enamel Camp Mug: I lift up my eyes to the hills (Psalm 121:1-2)","I Lift Up My Eyes to the Hills Enamel Mug, Psalm 121 Christian Camping Mug, 12 oz","Drinkware > Mugs","mugs",
 "psalm 121,christian camp mug,enamel mug,bible verse mug,hiking gift,camping mug,christian mug,faith gift,outdoor lover gift,scripture mug,christian gift him,church camp gift,mountain mug",0,
 gift("“I lift up my eyes to the hills. From where does my help come? My help comes from the LORD.” (Psalm 121:1-2)","A white enamel mug with a silver rim, printed on both sides. 12 ounces. Hand wash only, and not for the microwave: it is metal."))
add('bottle',"Insulated Water Bottle: Jesus is the healer","Jesus Is the Healer Water Bottle, Insulated Stainless Steel Christian Bottle, 17 oz, Navy and White","Drinkware > Water Bottles","water bottles",
 "christian bottle,jesus water bottle,faith water bottle,insulated bottle,jesus is the healer,christian gift,hospital gift,church gift,gym bottle,religious gift,scripture bottle,gift for christian,youth group gift",0,
 gift("For the gym, the office and the hospital ward.","JESUS is the healer, on a double-walled stainless steel bottle, white with a deep navy band. 17 ounces (500 ml). It keeps drinks hot or cold for about 6 hours, and the cap does not leak. Hand wash only. A code on the side opens a free prayer."))
add('tote',"Organic Cotton Tote: Jesus is the healer","Jesus Is the Healer Tote Bag, Large Organic Cotton Christian Tote for Church and Bible","Bags & Purses > Totes","totes",
 "christian tote bag,jesus tote bag,bible tote,church bag,faith tote,organic cotton tote,jesus is the healer,christian gift her,religious gift,bible study bag,large tote bag,pastor wife gift,prayer bag",0,
 gift("Big enough for a Bible, a journal and the groceries.","JESUS is the healer is on one side. A code on the other side opens a free prayer. Natural organic cotton twill, 20 by 14 by 5 inches, with long shoulder straps."))
add('journal-book',"Prayer Journal: What I asked. What He did.","What I Asked, What He Did, Hardcover Prayer Journal, Navy Christian Notebook with Ribbon","Blank Books > Journals & Notebooks","notebooks",
 "prayer journal,christian journal,hardcover journal,answered prayer,faith journal,bible study journal,christian gift,prayer notebook,navy notebook,religious gift,lined journal,gift for christian,gratitude journal",0,
 gift("Write down what you asked. Then write down what He did.","A hardcover journal in navy, 5.5 by 8.5 inches, with 80 pages of cream lined paper, a ribbon marker and an elastic closure.",made=MADEUS))
add('socks',"Crew Socks: How beautiful are the feet (Romans 10:15)","How Beautiful Are the Feet Christian Socks, Romans 10:15 Navy and Gold Crew Socks, Pastor Gift",GN+" > Socks & Hosiery > Casual Socks","socks",
 "christian socks,bible verse socks,romans 10 15,pastor gift,faith socks,funny church gift,crew socks,missionary gift,navy gold socks,christian gift,religious socks,stocking filler,jesus socks",0,
 gift("Somebody carried the good news to you. These are for the ones who carry it on.","“How beautiful are the feet of those who bring good news!” (Romans 10:15) Navy crew socks with two gold stripes, knitted from recycled plastic bottles. One size fits most."))
PO="Museum-quality thick matte paper, ready for a standard frame. The frame is not included. 12 by 16 or 18 by 24 inches."
def poster(k,f,title,tags,*d): add(k,f,title,"Prints > Digital Prints","digital prints",tags,28.00,gift(*d,PO))
poster('poster-diseases',"Poster: He heals all your diseases (Psalm 103:2-3)","Psalm 103 Bible Verse Print, He Heals All Your Diseases, Cream and Navy Christian Wall Art",
 "psalm 103,bible verse print,christian wall art,scripture print,healing scripture,christian home decor,faith wall art,church wall art,religious gift,navy gold print,prayer room decor,get well christian,verse poster",
 "“...He who forgives all your iniquities and heals all your diseases.” (Psalm 103:3)","David told his own soul not to forget. Hang it where you will see it. Navy and gold on cream.")
poster('poster-willing',"Poster: I am willing (Mark 1:40-41)","I Am Willing Bible Verse Print, Mark 1:41 Navy and Gold Christian Wall Art, Prayer Room Decor",
 "mark 1 41,bible verse print,christian wall art,scripture print,i am willing,christian home decor,faith wall art,church wall art,religious gift,navy gold print,prayer room decor,jesus print,verse poster",
 "“I am willing,” He said. “Be clean!” (Mark 1:41)","A man with leprosy asked Jesus one question. This was the answer. Cream and gold on deep navy.")
poster('poster-heals',"Poster: For I am the LORD who heals you (Exodus 15:26)","The Lord Who Heals You Print, Exodus 15:26 Navy and Gold Christian Wall Art, Scripture Decor",
 "exodus 15 26,bible verse print,christian wall art,scripture print,healing scripture,christian home decor,faith wall art,church wall art,religious gift,navy gold print,prayer room decor,get well christian,verse poster",
 "“For I am the LORD who heals you.” (Exodus 15:26)","God gave His people His own name. Cream and gold on deep navy.")
poster('poster-love',"Poster: We love because He first loved us (1 John 4:19)","We Love Because He First Loved Us Print, 1 John 4:19 Navy and Gold Christian Wall Art","1 john 4 19,bible verse print,christian wall art,scripture print,wedding gift faith,christian home decor,faith wall art,church wall art,religious gift,navy gold print,nursery bible verse,anniversary gift,verse poster",
 "“We love because He first loved us.” (1 John 4:19)","Here is where everything begins. Gold and cream on deep navy, inside a fine gold line.")
SHOP={'knit-navy':99,'kids-children-navy':55,'pastures':49,'calendar':49,'candle':35,'camp-mug':39,'bottle':49,'tote':59,'journal-book':39,'socks':29}
for p in P:
    if p['k'] in SHOP: p['price']=SHOP[p['k']]
json.dump(P,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shop.json'),'w'),ensure_ascii=False,indent=1)
print(len(P),'pieces')
