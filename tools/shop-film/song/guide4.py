"""The song Somebody Told Me, written out in full: every pair of question and answer is exactly eight beats at 96 a minute (5 seconds).
Every pair starts on the home chord and ends on the chord that leads home, so any pair may follow any other."""
import numpy as np,soundfile as sf,fluidsynth,sys,json
SR=48000; B=60/96; rng=np.random.default_rng(3)
# (word piece, beat, length, note) ; notes in F major
F4,G4,Ab4,A4,Bb4,C5,D5,Eb5,F5,G5,A5=65,67,68,69,70,72,74,75,77,79,81
PAIRS=[
 ([('Who',0,.9,A4),('told',1,.45,C5),('you?',1.5,1.6,A4)],[('Some',4,.45,C5),('bo',4.5,.45,C5),('dy',5,.45,D5),('told',5.5,.45,C5),('me!',6,1.4,F5)]),
 ([('Where',0,.45,C5),('did',.5,.2,C5),('you',.75,.2,C5),('read',1,.45,D5),('it?',1.5,1.5,C5)],[('Right',4,.9,F5),('on',5,.45,D5),('his',5.5,.45,C5),('back!',6,1.4,F5)]),
 ([('Who',0,.9,C5),('told',1,.45,D5),('him?',1.5,1.6,C5)],[('Some',4,.45,C5),('bo',4.5,.45,C5),('dy',5,.45,D5),('told',5.5,.45,C5),('him!',6,1.4,F5)]),
 ([('What',0,.45,C5),('did',.5,.45,C5),('it',1,.45,D5),('say?',1.5,1.6,F5)],[('Je',4,.45,F5),('sus',4.5,.45,F5),('is',5,.2,D5),('the',5.25,.2,D5),('heal',5.5,.45,G5),('er!',6,1.4,F5)]),
 ([('What',0,.45,C5),('you',.5,.2,C5),('gon',.75,.2,D5),('na',1,.45,D5),('do?',1.5,1.6,F5)],[('Tell',4,.9,F5),('some',5,.45,G5),('bo',5.5,.45,F5),('dy!',6,1.4,A5)]),
 ([('Say',0,.45,F5),('it',.5,.45,F5),('a',1,.45,D5),('gain!',1.5,1.6,F5)],[('Tell',4,.9,F5),('some',5,.45,G5),('bo',5.5,.45,F5),('dy!',6,1.4,A5)]),
]
P2=PAIRS
def qa(q,a): return (q,a)
def Qq(ws,hi=False):
    n=len(ws); R={3:[(0,.9),(1,.45),(1.5,1.6)],4:[(0,.45),(.5,.45),(1,.45),(1.5,1.6)],5:[(0,.45),(.5,.2),(.75,.2),(1,.45),(1.5,1.6)],6:[(0,.45),(.5,.2),(.75,.2),(1,.2),(1.25,.2),(1.5,1.6)],7:[(0,.2),(.25,.2),(.5,.2),(.75,.2),(1,.2),(1.25,.2),(1.5,1.6)]}[n]
    N={3:[C5,D5,F5],4:[C5,C5,D5,F5],5:[C5,C5,D5,D5,F5],6:[C5,C5,C5,D5,D5,F5],7:[C5,C5,C5,D5,D5,D5,F5]}[n]
    if not hi: N=[x-3 if x==C5 else x-2 if x==D5 else C5 for x in N]
    return [(w,b,l,k) for w,(b,l),k in zip(ws,R,N)]
def Aa(ws):
    n=len(ws); R={3:[(4,.9),(5,.9),(6,1.4)],4:[(4,.9),(5,.45),(5.5,.45),(6,1.4)],5:[(4,.45),(4.5,.45),(5,.45),(5.5,.45),(6,1.4)],6:[(4,.45),(4.5,.45),(5,.2),(5.25,.2),(5.5,.45),(6,1.4)]}[n]
    N={3:[C5,D5,F5],4:[F5,G5,F5,A5],5:[C5,C5,D5,C5,F5],6:[C5,C5,D5,D5,C5,F5]}[n]; return [(w,b,l,k) for w,(b,l),k in zip(ws,R,N)]
import os; SONG=os.environ['SONG']; G4=67; E5=76
def L(q,a): return ([tuple(x) for x in q],[tuple(x) for x in a])
SONGS=dict(
corner=[
 L([("Who's",0,.45,C5),('got',.5,.45,C5),('a',1,.4,D5),('cor',1.5,.6,F5),('ner?',2.25,.9,D5)],[("I've",4,.45,F5),('got',4.5,.45,F5),('a',5,.4,D5),('cor',5.5,.7,G5),('ner!',6.25,1.2,F5)]),
 L([("Who's",0,.45,C5),('got',.5,.45,D5),('a',1,.4,D5),('cor',1.5,.6,G5),('ner?',2.25,.9,F5)],[("I've",4,.45,F5),('got',4.5,.45,F5),('a',5,.4,G5),('cor',5.5,.7,A5),('ner!',6.25,1.2,F5)]),
 L([('What',0,.45,C5),('if',.5,.2,C5),('the',.75,.2,C5),("door's",1,.45,D5),('blocked?',1.5,1.5,F5)],[('Go',4,.9,F5),('through',5,.45,G5),('the',5.5,.4,F5),('roof!',6,1.4,A5)]),
 L([("Who's",0,.45,C5),('got',.5,.2,C5),('the',.75,.2,C5),('last',1,.45,D5),('one?',1.5,1.5,F5)],[('That',4,.9,F5),('one',5,.45,G5),('is',5.5,.4,F5),('yours!',6,1.4,A5)])],
awake=[
 L([("Who's",0,.9,A4),('still',1,.45,C5),('a',1.5,.4,C5),('wake?',2,1.5,D5)],[('Some',4,.45,D5),('bo',4.5,.45,D5),('dy',5,.9,C5),('is.',6,1.4,A4)]),
 L([("Who's",0,.45,A4),('sit',.5,.2,C5),('ting',.75,.2,C5),('up',1,.45,D5),('with',1.5,.4,C5),('her?',2,1.5,A4)],[('Some',4,.45,D5),('bo',4.5,.45,D5),('dy',5,.9,F5),('is.',6,1.4,D5)]),
 L([('Does',0,.45,A4),('He',.5,.45,C5),('ev',1,.45,D5),('er',1.5,.4,C5),('sleep?',2,1.5,D5)],[('No,',4,.9,F5),('He',5,.4,D5),('nev',5.5,.25,C5),('er',5.75,.25,C5),('does.',6,1.4,D5)]),
 L([('What',0,.45,A4),('do',.5,.2,C5),('I',.75,.2,C5),('do',1,.9,D5),('now?',2,1.5,C5)],[('Leave',4,.9,F5),('a',5,.4,D5),('light',5.5,.45,C5),('on.',6,1.4,F5)])],
behind=[
 L([("Who's",0,.45,C5),('right',.5,.45,C5),('be',1,.4,D5),('hind',1.5,.45,F5),('you?',2,1.3,D5)],[('Some',4,.45,F5),('bo',4.5,.45,F5),('dy',5,.9,G5),('new!',6,1.4,F5)]),
 L([('What',0,.45,C5),('can',.5,.2,C5),('they',.75,.2,C5),('see',1,.45,D5),('now?',1.5,1.5,F5)],[('Right',4,.9,F5),('on',5,.45,G5),('my',5.5,.4,F5),('back!',6,1.4,A5)]),
 L([('What',0,.45,C5),('if',.5,.2,C5),('they',.75,.2,D5),('ask',1,.45,F5),('you?',1.5,1.5,D5)],[('Tell',4,.9,F5),('them',5,.45,G5),('His',5.5,.4,F5),('name!',6,1.4,A5)]),
 L([("Who's",0,.45,C5),('right',.5,.45,D5),('be',1,.4,D5),('hind',1.5,.45,G5),('you?',2,1.3,F5)],[('Turn',4,.45,F5),('round',4.5,.45,F5),('and',5,.4,G5),('say',5.5,.45,A5),('it!',6,1.4,F5)])])
PAIRS=SONGS[SONG]
ORDER=[0,1,2,3]
INTRO=4                                                      # beats before the first question
E=[]                                                          # time, channel, on, key, velocity
def n(ch,b,l,k,v,h=.006):
    for q in np.atleast_1d(k):
        t=max(0,b*B+rng.uniform(-h,h)); E.append((t,ch,1,int(q),int(np.clip(v+rng.integers(-6,7),1,127)))); E.append((t+l*B-.008,ch,0,int(q),0))
def groove(o,first=False,fill=False,big=0):
    D=9
    for b in range(8):
        n(D,o+b,.2,36,112 if b%2==0 else 70); 
        if b%2: n(D,o+b,.2,38,115); n(D,o+b,.2,39,110); n(D,o+b,.2,54,112)
        for h in (0,.5): n(D,o+b+h,.2,42,70 if h==0 else 54); n(D,o+b+h,.2,54,60)
        n(D,o+b+.75,.2,42,34)
    n(D,o+2.5,.2,36,95); n(D,o+6.75,.2,36,90)
    if fill:
        for i,h in enumerate((7,7.25,7.5,7.75)): n(D,o+h,.2,38,80+12*i)
    if first or big: n(D,o,1.5,49,100)
CH=[(0,[53,57,60],41),(2,[58,62,65],46),(4,[53,57,60],41),(6,[52,58,60],36)]        # F, B flat, F, C seventh
def band(o,big):
    # bass: a walking soul line
    for b,l,k in ((0,.7,41),(.75,.2,41),(1,.45,45),(1.5,.45,48),(2,.7,46),(2.75,.2,46),(3,.45,50),(3.5,.45,48),(4,.7,41),(4.75,.2,41),(5,.45,45),(5.5,.45,48),(6,.7,48),(6.75,.2,48),(7,.45,46),(7.5,.45,43)): n(1,o+b,l,k,108)
    for b,c,_ in CH:
        n(3,o+b,1.95,[k+12 for k in c],70)                                            # organ
        for h in (0,.5,1,1.5): n(2,o+b+h,.42,[k+12 for k in c],80 if h in(1,) else 62) # piano
    # brass answers the choir
    for b,l,k in ((3.0,.2,[65,69,72,77]),(3.5,.35,[65,70,74,77])): n(4,o+b,l,k,108)
    for b,l,k in ((7,.2,[64,67,70,76]),(7.25,.2,[64,67,70,76]),(7.5,.4,[67,70,72,79])): n(4,o+b,l,k,112)
    n(5,o,.7,41,100); n(5,o+4,.7,41,100)
def sing(o,p,big):
    q,a=PAIRS[p]
    for w,b,l,k in q: n(6,o+b,l,k,120,.003); n(7,o+b,l,k-12,60,.003)
    H={F5:[72,69],D5:[70,65],C5:[69,65],G5:[76,70],A5:[77,72]}
    for w,b,l,k in a: n(8,o+b,l,[k]+H.get(k,[k-4]),120,.004); n(10,o+b,l,[k-12]+[x-12 for x in H.get(k,[k-4])],100,.004)
for b in range(INTRO):
    if b%2: n(9,b,.2,39,115); n(9,b,.2,54,110); n(9,b,.2,38,90)
    n(9,b,.2,36,100)
for i,h in enumerate((3,3.25,3.5,3.75)): n(9,h,.2,38,70+15*i)
n(1,3.5,.45,48,110); n(1,3,.4,46,105)
sw=lambda b:b
if SONG!='corner': E.clear()
def second(o,first):
    for b in range(8):
        n(9,o+b,.2,36,112 if b in(0,3,4,7) else 80); n(9,o+b+.5,.2,42,60)
        for h,v in ((0,60),(.33,48),(.67,88 if b%2 else 62)): n(9,o+b+h,.12,38,v)
        if b%2: n(9,o+b,.2,39,112); n(9,o+b,.2,54,108)
    n(9,o+2.67,.2,36,100); n(9,o,1.2,49,95)
    for b,l,k in ((0,.6,41),(1,.4,48),(1.67,.3,45),(2,.6,46),(3,.4,41),(3.67,.3,43),(4,.6,41),(5,.4,48),(5.67,.3,50),(6,.6,48),(7,.4,46),(7.67,.3,43)): n(1,o+b,l,k,115)
    for b,c,_ in CH: n(3,o+b,1.8,[k+12 for k in c],46); n(2,o+b+.67,.3,[k+12 for k in c],75); n(2,o+b+1.67,.3,[k+12 for k in c],70)
    for b,l,k in ((3,.25,[65,69,72,77]),(3.33,.25,[67,70,74,79]),(3.67,.3,[69,72,77,81]),(7,.25,[64,67,70,76]),(7.33,.25,[65,69,72,77]),(7.67,.3,[67,70,76,79])): n(4,o+b,l,k,112)
    for b,k in ((0,53),(1.67,55),(2,58),(4,53),(5.67,50),(6,48)): n(5,o+b,.5,k,105)
def night(o,i):
    for b in (1,3,5,7): n(9,o+b,.2,39,60+6*i)
    for b in range(8): n(9,o+b+.67,.2,42,26)
    for b,c,r in ((0,[53,57,60,64],50),(2,[58,62,65,69],55),(4,[50,53,57,60],46),(6,[52,55,58,62],48)): n(2,o+b,1.95,[k+7 if k<55 else k for k in c],62); n(3,o+b,1.98,[k+12 for k in c],50); n(1,o+b,1.3,r-12,90); n(1,o+b+1.5,.4,r-5,70)
    n(4,o+3,.9,[69],52); n(4,o+3.5,.5,[72],50); n(4,o+7,.9,[74],54)
def afro(o,first):
    for b in range(8):
        n(9,o+b,.2,36,110)
        for h in (0,.25,.5,.75): n(9,o+b+h,.1,70,70 if h in(.5,) else 46)
        if b%2: n(9,o+b,.2,39,100)
        n(9,o+b+.5,.2,46,52)
    for m in (0,4):
        for h in (0,.75,1.5,2.5,3): n(9,o+m+h,.15,37,100)
        for h,k in ((.5,63),(1.25,64),(1.75,63),(2.25,64),(3.5,63),(3.75,64)): n(9,o+m+h,.15,k,88)
        for h,l,k in ((0,.4,41),(.75,.3,41),(1.5,.4,46),(2,.4,46),(2.75,.3,48),(3.5,.4,43)): n(1,o+m+h,l,k,115)
        for h,k in zip(np.arange(0,4,.25),(77,81,84,81,77,81,82,86,77,82,84,79,76,79,82,79)): n(5,o+m+h,.22,k,78)
    for b,c,_ in CH: n(3,o+b+.5,.4,[k+12 for k in c],72); n(3,o+b+1.25,.4,[k+12 for k in c],66)
    for b,l,k in ((3.0,.2,[65,69,72,77]),(3.5,.3,[67,72,76,79]),(7,.2,[64,67,72,76]),(7.5,.3,[65,69,72,77])): n(4,o+b,l,k,104)
if SONG=='awake': night(-4,0)
if SONG=='behind': afro(-4,True); E[:]=[e for e in E if e[0]>=0]
for i,p in enumerate(ORDER):
    o=INTRO+8*i; dict(corner=second,awake=night,behind=afro)[SONG](o,i); sing(o,p,i>1)
end=INTRO+8*len(ORDER)
if SONG!='awake': n(9,end,2,49,115); n(9,end,.3,36,120)
if SONG!='awake': n(1,end,2.5,41,115); n(2,end,2.5,[65,69,72,77],105); n(3,end,3,[65,69,72],90); n(4,end,2.5,[65,69,72,77],115)
else: n(1,end,3,38,85); n(2,end,3,[62,65,69,72],60); n(3,end,3.4,[74,77,81],50)
fs=fluidsynth.Synth(samplerate=float(SR),gain=.5); sid=fs.sfload('/usr/share/sounds/sf3/MuseScore_General.sf3')
INS={'corner':{1:58,2:0,5:57},'awake':{1:32,2:4,3:52,4:59},'behind':{1:33,5:27,3:17}}[SONG]
for ch,(bk,pr,vol,pan) in {1:(0,33,112,64),2:(0,1,78,44),3:(0,18,62,84),4:(0,61,84,78),5:(0,67,70,54),6:(0,54,127,64),7:(0,66,40,64),8:(0,52,122,64),9:(128,0,112,64),10:(0,53,90,64)}.items(): fs.program_select(ch,sid,bk,INS.get(ch,pr)); fs.cc(ch,7,vol); fs.cc(ch,10,pan)
fs.set_reverb(.35,.4,.6,.25); E.sort(key=lambda e:(e[0],e[2])); pos=0; out=[]
T=(end+4)*B
for t,ch,on,k,v in E+[(T,0,0,0,0)]:
    m=int(t*SR)-pos
    if m>0: out.append(fs.get_samples(m)); pos+=m
    fs.noteon(ch,k,v) if on else fs.noteoff(ch,k)
x=np.concatenate(out).reshape(-1,2)/32768.; x=np.tanh(x/np.abs(x).max()*1.6)*.8; sf.write(sys.argv[1],x,SR); print(len(x)/SR,'first question at',INTRO*B)
