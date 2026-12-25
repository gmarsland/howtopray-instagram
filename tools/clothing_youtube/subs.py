#!/usr/bin/env python3
"""Subtitle files (.srt) with the sung words of each film on the shop's YouTube.

Every film is made of scenes of 5 seconds: a question, then an answer from 2.4 seconds on.
The words were read from the pictures of the booked files on 25 December 2026.
Run: python3 tools/clothing_youtube/subs.py  (writes media/clothing-youtube/somebody-told-me/subs/KEY.srt)
In Studio: Languages, English (no tick at "default for my channel"), Subtitles, Upload file, With timing, Publish.
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parents[2] / 'media/clothing-youtube/somebody-told-me/subs'


def scenes(text):
    return [tuple(p.strip() for p in line.split('|')) for line in text.strip().splitlines()]


SOMEBODY = scenes("""
Who told you?|Somebody told me!
Where did you read it?|Right on his back!
Who told him?|Somebody told him!
What did it say?|JESUS is the healer!
Say it louder!|JESUS is the healer!
Who needs to hear it?|Somebody I love.
Is she still sick?|Yes, she is.
What do I bring her?|Bring her a prayer.
What do I say?|It's all in the book.
What if I'm frightened?|Go anyway.
Can I pray for you?|Yes, please do.
Who came to see you?|Somebody came!
What you gonna do?|Tell somebody!
Who you gonna tell?|Everybody!
Where will you wear it?|Everywhere I go!
Who's coming with you?|Everybody!
Say it again!|Tell somebody!
One more time!|Tell somebody!
""")
IMPOSSIBLE = scenes("""
What did you catch all day?|Nothing, till He came!
How can I sleep in this?|Even storms obey!
Is there some for us?|Yes, and so much more!
How many are left?|God has counted all three!
Will it hold me up?|Every single word!
That's impossible!|Not with Jesus!
Who left this for me?|Someone prayed for you!
How long will it rain?|Jesus stops the rain!
Where are you off to?|I have good news!
Is anybody there?|Yes, and He loves you!
Who would come to me?|Everybody came!
That's impossible!|Not with Jesus!
Is there room for me?|There is room for all!
Who goes back for one?|Jesus always does!
Can I still come home?|Love runs all the way!
How did you get out?|He said, "I am willing!"
What comes after Friday?|Sunday! Jesus lives!
That's impossible!|Not with Jesus!
""")
LIFT = scenes("""
How do you lift somebody?|One, two, three, pray!
What if I've never prayed?|Start with His name!
What do I do with fear?|Cast it all on Him!
What if I have no words?|Just say their name!
How do you lift somebody?|One, two, three, pray!
Am I too old to help?|Never too late!
What if nobody moves?|Find another way!
What if it weighs too much?|God carries the weight!
What if the door is shut?|Go in through the roof!
What did the Lord see there?|Friends with a lot of faith!
Who's waiting in that house?|Jesus is home!
What did He say to him?|Rise up, and go home!
What's that he's carrying?|The mat that carried him!
How do you lift somebody?|One, two, three, pray!
What did the whole crowd say?|Nothing like this!
What if it takes a while?|We're here to stay!
Who's got the last corner?|That one is yours!
How do you lift somebody?|One, two, three, pray!
""")

FILMS = {
    'new90': SOMEBODY,
    'new90wide': SOMEBODY,
    'impossible90': IMPOSSIBLE,
    'otp90': LIFT,
    'gift90': scenes("""
What will you get Him?|It's Jesus' birthday!
Who's awake at three?|Jesus is awake!
Is there some for me?|Even dogs get crumbs!
What if I don't believe?|He still came for you!
Who will dry my tears?|He will, every one!
Who took down the wall?|Jesus took it down!
What can we give Him?|He already had gold!
Who's out in the cold?|Give away your coat!
Who is on their own?|Pull up one more chair!
Who will say His name?|Wear it and they'll ask!
Who's afraid to pray?|Open up this book!
Who is sick tonight?|Go and pray for them!
What if they're too far?|Soon you'll pray by phone!
Too late to begin?|Start on New Year's Day!
Who was it all for?|You gave it to Him!
What will you get Him?|Happy birthday, Jesus!
"""),
    'xmas': scenes("""
Whose birthday is it?|Happy birthday, Jesus!
Who told the shepherds?|An angel told them!
What did he say, though?|"Do not be afraid!"
Who did they tell, then?|Everybody!
What can I give Him?|Pray for somebody!
Whose birthday is it?|Happy birthday, Jesus!
"""),
    'ny30': scenes("""
What will this new year bring?|Jesus is still the same!
What if I've never prayed?|Start with His name!
Am I too old to help?|Never too late!
What does a prayer cost me?|Free! Free! It's all free!
How do I pray for them?|Ask Him! Ask Him now!
Which way are we going?|All the way up!
"""),
    'bring90': scenes("""
What do I bring?|Only yourself!
One more lasagne?|Bring a prayer as well!
Does my job count?|Look behind you now!
What if I can't sleep?|Your Shepherd's awake!
What if I don't believe?|Bring that to Him too!
What do I bring?|Bring Him every tear!
What if I pray it wrong?|Heaven sings along!
Who will sit with me?|I am with you always!
Where can my child hide?|Under His wings!
What if they shut me out?|Jesus turns to you!
Can I bring the dog?|Even dogs get crumbs!
What do I bring?|Bring Him all of that!
What if I still can't see?|Let Him touch again!
Must I carry it all?|He will carry you!
Can I come like this?|Come just as you are!
Is it too late now?|He wakes up the dead!
Who wants to hear it?|Everybody does!
What do I bring?|Bring them all to Him!
"""),
    'wear': scenes("""
What did you say?|I didn't say a word!
Who's behind you?|Somebody new!
What does it say?|Jesus is the healer!
What does it do?|Opens a prayer!
What will you do?|Turn myself around!
What will you say?|Can I pray for you?
"""),
    'learner90': scenes("""
Do you know how to pray?|I'm learning!
Do I need to be clever?|Peter caught fish!
Who would want me?|"I am willing."
What can open this door?|The cross of Jesus!
Whose hands can He use?|Yours will do!
Can I look it up?|It's an open book!
What's the first word to say?|Father.
What comes after amen?|Open your eyes!
What if I don't believe?|"Help my unbelief!"
What will people think?|Ask Lazarus!
Who said you could do this?|Jesus did!
What if she starts to cry?|Cry with her.
Is it hard to learn?|Nine small steps!
Who gets the clapping?|Jesus does!
What if he's only half well?|Jesus did it twice!
Am I too old to go?|Moses was eighty!
How long is one lesson?|One cup of tea!
Who's going next?|You are!
"""),
    'press30': scenes("""
What do I say to her?|Just press play!
What if I don't read much?|It reads to you!
What does it cost me, then?|Jesus paid it all!
When do I have the time?|While you wash up!
What will I hear?|Jesus has not changed!
When do we start it?|Just press play!
"""),
    'book90': scenes("""
What can I do for her?|Open the book!
Does He want to heal her?|"I am willing!"
How did He pay for it?|By His stripes.
What can these hands do now?|Lay them on the sick!
What do I say for them?|Say what God has said!
Why are we waiting here?|Nobody has asked!
What are you looking for?|I asked, and He heard!
How much faith do I need?|This much.
What if they stare at me?|Let them look at Him!
Whose name do I pray in?|Jesus of Nazareth!
Why did He heal them all?|He loved every one.
Is it so hard to learn?|Nine little steps!
What's in that chapter there?|Open the book!
Is it my fault, do you think?|No. It is not.
How far do I have to go?|Only next door!
Who needs it after me?|Somebody you love!
Where does the light come from?|Not the book. Jesus!
What can I do for her?|Open the book!
"""),
    'downhill70': scenes("""
What time did He walk on the water?|Right about now!
Who had this job before him?|Jesus did!
How do I help from here?|You can ask Him!
What if I look stupid?|Look at your feet!
What if I can't get to Him?|He came to you!
Can I be angry with Him?|Martha was!
What did He think of next?|Give her some lunch!
Is the church over now?|It's only begun!
Who is out here with me?|Right beside you!
What happens when death is over?|He'll need a new job!
Who do I tell first?|You start at home!
Is it too late for me?|"Today," He said!
Where does the stream come from?|Straight from the cross!
Where is it all going?|Down the hill to you!
"""),
    'risenew': scenes("""
Can dry bones dance?|Rise up! Rise up!
Who can lift me up?|Look up! You're free!
What if I don't believe?|He came down for you!
What can I say to him?|In Jesus' name, rise!
Is she too far gone?|Take her by the hand!
Who can do all this?|Jesus is alive!
"""),
    'hp35': scenes("""
How do I pray for them?|Ask Him! Ask Him now!
Whose name do I use, then?|Jesus of Nazareth!
What if nobody asked?|Jesus saw her tears!
What if they laugh at me?|Ask Him! Ask Him now!
What is His name to you?|He's the Lord who heals!
What did He do for you?|Gave His life for me!
What if it takes a while?|Ask Him! Ask again!
"""),
    'awake90': scenes("""
Who's still awake?|Somebody is.
Who's still awake?|Somebody is.
Who's still awake?|Somebody is.
Who's sitting up with her?|Somebody is.
What's the time now?|A quarter to three.
Who's got the kettle on?|Somebody has.
Does He ever sleep?|No, He never does.
Does He ever sleep?|No, He never does.
What if I can't pray?|Somebody will.
What do I say, then?|Just say His name.
What do I do now?|Leave a light on.
Who's still awake?|Somebody is.
Is it a long night?|Morning will come.
Does He ever sleep?|No, He never does.
Does He ever sleep?|No, He never does.
Who's still awake?|Everyone is!
What do I do now?|Leave a light on.
Does He ever sleep?|No, He never does.
"""),
    'whopays96': scenes("""
Who pays for your healing?|Jesus! Jesus!
Who pays for your miracle?|Jesus! Jesus!
What if I've got nothing?|That's just what it costs!
Can I pay Him back, though?|Put your money away!
Who pays for the story?|Jesus! Jesus!
So where is the catch, then?|You! You are the catch!
Who pays for your healing?|Jesus! Jesus!
What if I get it wrong?|Jesus paid for that!
What about my daughter?|Jesus paid for her!
What if I'm still sick, though?|That is not your fault!
Who knows what it cost you?|Jesus! Jesus!
What did He pay with?|His own blood!
They say I still owe Him!|It is finished!
Who paid for the way home?|Jesus! Jesus!
How much is the prayer app?|Nothing! It is free!
So who pays for it, then?|Jesus, through His church!
Who gets all the praise, then?|Jesus! Jesus!
Who pays for your miracle?|Jesus paid for it all!
"""),
    'b-ask': scenes("""
Who can pray for the sick?|Anyone who believes!
What do I say to Him?|Tell Him what He said!
What is the key to prayer?|Ask Him! Ask Him now!
What do I do next, then?|Stand and watch for Him!
What if I still have doubts?|Help my unbelief!
Who's gonna tell them, then?|You can tell them now!
"""),
    'g-piece': [('How do we pass the time?', 'Save the last piece for him!')],
    'g-sheep': [('Where is the missing one?', 'He went out to find it!')],
    'k-trees': [('Is it too late now?', 'He wakes up the dead!')],
    'sp-mug': [("What's new this morning?", 'His mercies are new!')],
    'sp-enamel': [('Where does my help come from?', 'He made all those hills!')],
    'sp-bottle': [('Who is thirsty here?', 'Come to Me and drink!')],
    'sp-tote': [('Is it all too much?', 'Give it all to Him!')],
    'sp-cap': [("Where's the road today?", 'Right across the sea!')],
    'sp-case': [('Any news for me?', 'God has sent His word!')],
    'sp-jumper': [('What are you made of?', 'He knit every stitch!')],
    'sp-puzzle': [('Where can I lie down?', 'Green pastures for you!')],
    'sp-khood': [("Who's at the front door?", 'Let the children come!')],
    'sp-ktee': [('How big is Jesus?', 'He fills all the sky!')],
    'sp-p1jn': [('Who was here before?', 'Jesus loved us first!')],
    'sp-pex': [('What is His name, then?', 'The Lord who heals you!')],
    'sp-ps103': [('What do I forget?', 'All the gifts He gave!')],
    'sp-cards52': [("What if I've no words?", 'Pray these fifty-two!')],
}
CLIPS = {
    'laundry': (SOMEBODY, 1), 'l-arcade2': (SOMEBODY, 2), 'l-balls2': (SOMEBODY, 3), 'l-knee': (SOMEBODY, 5),
    'l-knit': (SOMEBODY, 6), 'l-card': (SOMEBODY, 8), 'l-board': (SOMEBODY, 9), 'l-roses': (SOMEBODY, 12),
    'l-lift': (SOMEBODY, 14), 'l-fall': (SOMEBODY, 15), 'l-hall': (SOMEBODY, 16),
    'i-hat': (IMPOSSIBLE, 1), 'i-cushion': (IMPOSSIBLE, 2), 'i-card': (IMPOSSIBLE, 7), 'i-blanket': (IMPOSSIBLE, 13),
    'i-bus': (IMPOSSIBLE, 14), 'i-calendar': (IMPOSSIBLE, 17),
    'p-taxi': (LIFT, 7), 'p-stone': (LIFT, 8),
}
FILMS.update({key: [film[n - 1]] for key, (film, n) in CLIPS.items()})
OPENING = {'whopays96': (2.5, 'Who pays?')}  # seconds before the first scene, and what is sung there


def stamp(seconds):
    ms = round(seconds * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def srt(key):
    start, words = OPENING.get(key, (0, None))
    lines = [(0, start - 0.1, words)] if words else []
    for i, (question, answer) in enumerate(FILMS[key]):
        t = start + 5 * i
        lines += [(t, t + 2.35, question), (t + 2.4, t + 4.7, answer)]
    return '\n'.join(f'{n}\n{stamp(a)} --> {stamp(b)}\n{text}\n' for n, (a, b, text) in enumerate(lines, 1))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for key in FILMS:
        (OUT / f'{key}.srt').write_text(srt(key), encoding='utf-8')
    print(len(FILMS), 'files in', OUT)
