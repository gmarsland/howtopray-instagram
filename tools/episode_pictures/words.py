import json,make,pathlib
from sets import S
CAP={
'want-me-well':'Does God want me well?\n\nAt Marah the water was too bitter to drink. There God told His people one of His names: “I am the LORD who heals you.” (From Exodus 15:26)\n\nOne thing to do this week: write that verse on a card, put it where you will see it, and read it aloud every morning.\n\nIf you are still sick, you are not to blame.',
'love-my-child':'Does God love my child more than I do?\n\nFor every parent of a sick child.\n\nOne thing to do this week: decide exactly what you want to ask Jesus to do. Write it down as a short, honest prayer. Then ask Him plainly.',
'someone-i-love':'What do I say when I pray for someone I love?\n\nYou do not need perfect religious words. Here are five simple steps you can use tonight. Ask permission. Ask what they need. Lay hands with honor. Pray the Word, and ask. Speak in the name of Jesus.\n\nNever blame the one who is sick.',
'my-place':'Is it really my place to pray for the sick?\n\nAnanias was an ordinary follower of Jesus. He was afraid. He went, and he laid his hands on Saul. (Acts 9:10–18)\n\nOne thing to do this week: find one person who is hurting or sick, and ask, “Can I pray for you?” If they say no, smile, and honor that.',
'keep-asking':'How long do I keep asking?\n\nElijah prayed for rain. Seven times he sent his servant to look toward the sea. (1 Kings 18:42–44)\n\nOne thing to do this week: start a record of answered prayers. When you are discouraged, read them back.\n\nIf you are still waiting, you are not to blame, and you are not forgotten.',
'still-the-same':'Is Jesus still the same today?\n\nWhen you wonder what God is like, look at Jesus.\n\nOne thing to do this week: open your Bible at the Gospel of Mark, and write down every healing you find. Notice how Jesus answers each person.',
'lead-my-church':'How do I lead my church to pray for the sick?\n\nJesus did not send His followers out alone. He sent them two by two.\n\nOne thing to do this week: find one friend, and agree to look for one person to pray for.\n\nThere is a free kit for your church: a sermon outline, slides and six Sunday guides. HowToPrayForTheSickAndExpectAMiracle.com/church',
'what-is-jesus-like':'What is Jesus like?\n\nA blind man called out beside the road. The crowd told him to be quiet. Jesus stopped. (Mark 10:46–49)\n\nOne thing to do this week: write down the thing you have been afraid to ask Him for. Do not look for fancy words. Be honest. Then ask Him.'}
TAG='#HowToPrayForTheSick #PrayerForHealing #HealingPrayer #ChristianEncouragement #JesusHeals'
SHA='SHAHERE';out=[]
for k,s in enumerate(S):
    ref,t,_=make.slides(s,k)
    doc='Jesus is the healer. Keep seeing your '+('child’s ' if s['id']=='love-my-child' else '')+'doctor.'
    cap=CAP[s['id']]+'\n\nHear this question talked through, free, on the podcast at the link in my profile. Its two voices are made with artificial intelligence.\n\n'+doc+'\n\n'+TAG
    alt=[f"{s['lens']}. {s['q']}",s['a'],f"God’s Word. {t} {ref}.",(s.get('head') or 'One thing to do this week')+'. '+' '.join(s['do']),'Jesus is the healer. '+s['end']+' Hear this question talked through, free. Scripture: Berean Standard Bible.']
    out.append(dict(id='episode-'+s['id'],kind='carousel',channels=['instagram'],series='still',layout='episode',episode=s['ep'],verses=[ref],media=[dict(url=f'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/{SHA}/media/episode-pictures/episode-{s["id"]}_slide-{i+1}_1080x1350.png',alt=a) for i,a in enumerate(alt)],caption=cap))
pathlib.Path('posts.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
import re
for o in out: assert not re.search(r"\w[’'](t|re|ll|ve|m)\b",o['caption']),o['id']
print(max(len(o['caption']) for o in out))
