# one cut list for both shapes. times in frames at 24
F=24
S='src/'
W,D,N,C=('i-am-willing-v21','daughter-v10','in-the-name-of-jesus-v4','call-him-v5')
# (film, start s, frames, top, scale, centre x) or ('card', words, frames) or ('black',None,frames)
CUT=[('black',None,14),
(W,0.10,48,.17,.74,.42),('card','No one would touch him.',34),
(D,0.10,34,.17,.74,.48),('card','Anyone who touched her|became unclean.',40),
(C,0.55,28,.17,.74,.48),('card','They told the blind man|to be quiet.',34),
(N,0.05,28,.17,.74,.50),('card','Lame from birth.',28),
(W,13.00,31,0,.80,.58),(W,14.75,42,.04,.62,.62),
(D,6.25,36,0,.80,.48),(C,11.20,62,0,.80,.50),
(N,9.30,20,0,.80,.52),(N,12.90,27,0,.80,.48),
(W,17.00,22,0,.80,.58),(D,12.60,19,0,.80,.45),(C,14.00,17,0,.80,.50),(N,24.00,15,0,.80,.60),
(W,20.60,13,0,.80,.55),(C,16.90,12,0,.80,.60),(D,8.60,12,0,.80,.50),(N,19.10,12,0,.80,.50),
(C,8.65,10,.02,.80,.50),(D,14.20,10,0,.80,.42),(W,11.20,9,0,.80,.55),(N,27.00,8,0,.80,.74),
(C,30.10,8,0,.80,.52),(D,28.10,7,0,.80,.62),(W,25.60,7,0,.80,.55),(N,29.10,6,0,.80,.45),
(C,35.60,6,0,.80,.55),(N,30.90,5,0,.80,.60),(D,15.00,5,0,.80,.50),(W,24.30,4,0,.80,.55),
(C,36.40,4,0,.80,.55),(N,31.90,4,0,.80,.70),(W,32.50,4,0,.80,.50),
(D,40.60,3,0,.80,.55),(C,37.60,3,0,.80,.50),(N,32.40,3,0,.80,.66),(W,19.20,3,0,.80,.60),(N,40.60,3,0,.80,.45),(C,38.40,3,0,.80,.45),
('black',None,22),('line','“What do you want Me to do for you?”|Mark 10:51',84),('black',None,8),('end',None,138)]
starts=[];n=0
for c in CUT: starts.append(n); n+=c[2]
TOTAL=n
def at(film,t): # output frame where film time t begins, for the first shot holding it
    for c,s in zip(CUT,starts):
        if c[0]==film and c[1]-.01<=t<c[1]+c[2]/F: return s+(t-c[1])*F
def idx(i): return starts[i]
STOP=[s for c,s in zip(CUT,starts) if c[0]=='black'][1]
LINE=[s for c,s in zip(CUT,starts) if c[0]=='line'][0]
END=[s for c,s in zip(CUT,starts) if c[0]=='end'][0]
NAME=STOP-round(4.15*F)   # "In the name of Jesus Christ of Nazareth"
# voices: (file, from s, to s, output frame, gain)
V=[(S+W+'.wav',13.02,13.86,at(W,13.02),0),(S+W+'.wav',14.84,16.50,at(W,14.84),0),
(S+D+'.wav',6.28,7.80,at(D,6.28),0),
('../f4d/au/lines/b_s2.wav',0,2.93,None,0),
(S+N+'.wav',12.94,13.98,at(N,12.94),0),
(S+N+'.wav',19.86,22.24,NAME,0),
('../f4d/au/lines/j4b.wav',0,1.49,LINE+6,0)]
CAPS=[('If You are willing,',at(W,13.02),idx(10)),('You can make me clean.',idx(10)+1,idx(11)-1),
('If only I touch His garments,',at(D,6.40),idx(12)),('Son of David, have mercy on me!',idx(12)+2,idx(13)-2),
('Look at us!',at(N,12.98),idx(15)-1),('In the name of Jesus Christ of Nazareth' ,NAME,NAME+58)]
if __name__=='__main__':
    import json;json.dump(CAPS,open('caps.json','w'),ensure_ascii=False)
    print('seconds',TOTAL/F,'stop',STOP/F,'line',LINE/F,'end',END/F,'name',NAME/F)
    for c,s in zip(CUT,starts): print(round(s/F,2),c[0],c[1],c[2])
