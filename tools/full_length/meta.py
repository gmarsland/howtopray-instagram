"""python3 meta.py  -> writes meta/NN.json (title, description, playlists) for every planned episode."""
import json,glob,os
F={1:('“I am willing”','https://youtu.be/F94MlEUQmN4'),2:('“Daughter”','https://youtu.be/5osmNP008wc'),3:('“In the name of Jesus”','https://youtu.be/PBH1Pfe7t-o'),4:('“Call him”','https://youtu.be/Bjj2_IVntdc')}
PL={'A':'I am sick','B':'My child is sick','C':'I am caring for someone who is sick','D':'I have never prayed for anyone','E':'I have prayed, and I am still waiting','F':'I am not sure God still heals today','G':'I lead others: a church, a group or a team','H':'I am getting to know Jesus'}
# n: (who it is for, the question, the story, the verse to stand on, film of this story or None, next film)
T={
22:("For you, if you are not sure God still heals today.","Is Jesus still the same as He was?","A man with leprosy asked Jesus if He was willing. Jesus touched him and said, “I am willing.”","Mark 1:41",1,2),
17:("For you, if you are the one who is sick.","Can I come to Jesus myself, just as I am?","A woman had been ill for twelve years. She reached through the crowd and touched His cloak.","Mark 5:28",2,3),
8:("For you, if you are only now getting to know Jesus.","How do I begin with Jesus?","Everyone who calls on His name is welcome.","Romans 10:13",None,4),
2:("For you, if your child is sick.","Does Jesus care about my child?","A father fell at the feet of Jesus and asked Him to come home with him.","Mark 5:36",None,2),
5:("For you, if you have prayed and you are still waiting.","I have prayed, and nothing has changed. What now?","A father asked Jesus for help, and he was honest about his doubt.","Mark 9:24",None,4),
12:("For you, if you have never prayed for a sick person.","What do I say when I pray for someone?","Peter had no silver and no gold. He gave what he had, in the name of Jesus.","Acts 3:6",3,1),
11:("For you, if you are caring for someone who is sick.","How do I keep going when I am tired?","Moses grew tired, and his friends held up his hands until the sun went down.","Exodus 17:12",None,2),
7:("For you, if you lead a church, a group or a team.","How do we begin to pray for the sick together?","Jesus sent His friends out two by two.","Mark 6:7",None,3),
9:("For you, if you are the one who is sick.","What do I hold on to when the symptoms shout?","An officer said to Jesus, “Just say the word.” He trusted the word before he saw anything change.","Matthew 8:8",None,1),
13:("For you, if you have prayed and you are still waiting.","How long do I keep asking?","Elijah sent his servant to look at the sea seven times before there was one small cloud.","1 Kings 18:44",None,4),
10:("For you, if your child is sick.","Does God love my child more than I do?","Jesus asked which father would give his son a stone when he asks for bread.","Matthew 7:11",None,2),
18:("For you, if your child is sick and you are tired of asking.","Can I keep asking for my child?","A mother came to Jesus for her daughter. She was told to leave, and she asked again.","Matthew 15:28",None,2),
}
def ts(t): t=int(t); return f'{t//60}:{t%60:02d}'
E=json.load(open('/home/user/podcast-src/episodes.json'));E=E if isinstance(E,list) else E['episodes'];E={e['number']:e for e in E}
def main():
    os.makedirs('meta',exist_ok=True)
    for n,(who,q,st,sc,fl,nx) in T.items():
        d=json.load(open(f'ep/{n:02d}.json'));e=E[n]
        ch=[(c['t'],c['title']) for c in d['chapters']];ch[0]=(0,ch[0][1])
        assert all(b[0]-a[0]>=10 for a,b in zip(ch,ch[1:])),n
        films=(f"Watch the film of this story: {F[fl][0]} {F[fl][1]}\n" if fl else '')+f"Watch {'next' if fl else 'a short film from the book'}: {F[nx][0]} {F[nx][1]}"
        t=e['title'].strip();title=f'{t} | Full length'
        desc=f"""Pray tonight, free: https://howtoprayforthesickandexpectamiracle.com/pray
The book, How to Pray for the Sick and Expect a Miracle: https://howtoprayforthesickandexpectamiracle.com/#book
Listen to the whole book, free: https://howtoprayforthesickandexpectamiracle.com/free-copy

{who} {q} {st} Stand on this: {sc}.

{films}

Two voices made with artificial intelligence talk my book through, one question at a time. The opening and the closing are in my own voice. Jesus is the healer. If you are still sick, you are not to blame. Please keep seeing your doctor.

In this video
"""+'\n'.join(f'{ts(a)} {b}' for a,b in ch)+"""

Bible words on the screen are from the Berean Standard Bible.

#Jesus #Prayer #Healing"""
        assert len(title)<=100 and len(desc)<4900
        json.dump(dict(title=title,desc=desc,list=PL[e['lens']]),open(f'meta/{n:02d}.json','w'),ensure_ascii=False,indent=1)
        print(n,title,len(desc),e['scripture'],'|',e['description'])
main()
