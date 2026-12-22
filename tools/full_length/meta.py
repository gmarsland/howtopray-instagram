"""python3 meta.py  -> writes meta/NN.json (title, description, playlists) for every planned episode."""
import json,glob,os
F={1:('“I am willing”','https://youtu.be/F94MlEUQmN4'),2:('“Daughter”','https://youtu.be/5osmNP008wc'),3:('“In the name of Jesus”','https://youtu.be/PBH1Pfe7t-o'),4:('“Call him”','https://youtu.be/Bjj2_IVntdc')}
PL={'A':'I am sick','B':'My child is sick','C':'I am caring for someone who is sick','D':'I have never prayed for anyone','E':'I have prayed, and I am still waiting','F':'I am not sure God still heals today','G':'I lead others: a church, a group or a team','H':'I am getting to know Jesus'}
# n: (who it is for, the question, the story, film of this story or None, next film)
T={
22:("For you, if you are not sure God still heals today.","Is Jesus still the same as He was?","A man with leprosy asked Jesus if He was willing. Jesus touched him and said, “I am willing.”",1,2),
17:("For you, if you are the one who is sick.","Can I come to Jesus myself, just as I am?","A woman had been ill for twelve years. She came through the crowd and touched His cloak.",2,3),
8:("For you, if you are only now getting to know Jesus.","What is He like?","Blind Bartimaeus kept calling out when the crowd told him to be quiet, and Jesus stopped.",None,4),
2:("For you, if your child is sick and you are frightened.","How do I pray for my child?","A father brought his son to Jesus and cried out, “I do believe; help my unbelief!”",None,2),
5:("For you, if you have prayed and you are still sick.","Is it my fault?","No. A person who is still sick is never to blame, and it is right to keep asking.",None,4),
12:("For you, if you have never prayed for a sick person.","What if I pray and look foolish?","On Mount Carmel, Elijah prayed in front of everyone.",None,3),
11:("For you, if you are caring for someone you love.","How do I love them well while they are sick?","Jesus took a blind man by the hand and led him out of the village.",None,2),
7:("For you, if you lead a church, a group or a team.","How do we begin to pray for the sick?","Jesus sent seventy-two of His followers out two by two.",None,3),
9:("For you, if you are the one who is sick.","What do I hold on to when the symptoms shout?","A Roman centurion told Jesus, “Just say the word.”",None,1),
13:("For you, if you have prayed and you are still waiting.","How long do I keep asking?","Elijah prayed for rain and sent his servant to look towards the sea seven times.",None,4),
10:("For you, if your child is sick.","Does God love my child more than I do?","If you know how to give good gifts to your children, how much more will your Father in heaven?",None,2),
18:("For you, if your child is sick and you are tired of asking.","Can I keep asking for my child?","A mother kept asking Jesus for her daughter, and He said, “Your faith is great.”",None,2),
1:("For you, if you are the one who is sick.","Does God want me well?","At Marah the water was too bitter to drink, and there God told His people one of His names: “I am the LORD who heals you.”",1,2),
14:("For you, if you are not sure God still heals today.","What did Jesus carry for us?","Four friends lowered a man through a roof, and Jesus forgave him and healed him. The cross is never a weapon against anyone who is still sick.",None,1),
16:("For you, if you are getting to know Jesus.","Why do Christians pray “in Jesus’ name”?","Peter said to a man named Aeneas, “Jesus Christ heals you!”",None,3),
21:("For you, if you have prayed and doubts have come while you wait.","What do I do with my doubts?","Peter walked on the water, saw the wind and began to sink, and Jesus reached out His hand.",None,4),
15:("For you, if you lead a church, a group or a team.","Why did Jesus heal?","At the gate of Nain nobody asked Him for anything. He saw a widow, and He had compassion on her.",None,1),
23:("For you, if you lead a church, a group or a team.","Who gets the glory?","Peter and John met a man at the gate called Beautiful. Every answered prayer points to Jesus.",3,2),
3:("For you, if someone you love is sick.","What do I say when I pray for them?","The book tells how Graham prayed for his friend Brian in a car, in the rain, with a few plain words.",None,2),
19:("For you, if you have just prayed for someone you love.","What do we do after we pray?","Ten men with leprosy went on their way as Jesus told them, and one came back to give thanks.",None,1),
4:("For you, if you think praying for the sick is only for pastors.","Is it really my place?","Ananias was an ordinary follower of Jesus when God sent him to lay his hands on Saul.",None,3),
20:("For you, if you want to pray for a friend and do not know the words.","What do I actually say?","Peter knelt and prayed, then he said, “Tabitha, get up!”",None,3),
24:("For you, if you are new to faith, or coming back.","Where do I begin?","With one sentence: find what God has said in His Word, ask Him to do what He said, and expect Him to do it.",None,1),
6:("For you, if you are not sure God still heals today.","Does God still heal today?","An honest account of a young woman in Perth, as the book tells it, and why every story like it points to Jesus.",None,1),
}
def ts(t): t=int(t); return f'{t//60}:{t%60:02d}'
E=json.load(open('/home/user/podcast-src/episodes.json'));E=E if isinstance(E,list) else E['episodes'];E={e['number']:e for e in E}
def main():
    os.makedirs('meta',exist_ok=True)
    for n,(who,q,st,fl,nx) in T.items():
        sc=E[n]['scripture']
        d=json.load(open(f'ep/{n:02d}.json'));e=E[n]
        ch=[(c['t'],c['title']) for c in d['chapters']];ch[0]=(0,ch[0][1])
        assert all(b[0]-a[0]>=10 for a,b in zip(ch,ch[1:])),n
        films=(f"Watch the film of this story: {F[fl][0]} {F[fl][1]}\n" if fl else '')+f"Watch {'next' if fl else 'a short film from the book'}: {F[nx][0]} {F[nx][1]}"
        t=e['title'].strip();title=f'{t} | Full length'
        ch0="Do you lead a church? The free kit: https://howtoprayforthesickandexpectamiracle.com/church?utm_source=youtube\n" if e['lens']=='G' else ''
        desc=ch0+f"""Pray tonight, free: https://howtoprayforthesickandexpectamiracle.com/pray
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
