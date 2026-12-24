"""Join the two listeners' words: Parakeet's words and times, small.en as the check. Prints every place they differ."""
import json,re,sys,difflib
W='/home/user/work/'
FIX=json.load(open(W+'mk/fixes.json'))
ALL=FIX.get('all',[])
n1=lambda w:re.sub(r"[^a-z0-9']","",w.lower())
def load(n):
    p=json.load(open(W+f'pk/ep{n:02d}.json'));a=[list(x) for x in p['words'] if x[2].strip()]
    s=json.load(open(f'/home/user/audiobook-check/out/pod-{n:02d}.json'))
    segs=s['segments'] if isinstance(s,dict) else s
    b=[[w[0],w[1],w[2].strip()] for g in segs for w in g['words']]
    return p['duration'],a,b
def join(n,show=False):
    dur,a,b=load(n)
    ak=[n1(w[2]) for w in a];bk=[n1(w[2]) for w in b]
    diffs=[];ins=[]
    for op,i0,i1,j0,j1 in difflib.SequenceMatcher(None,ak,bk,autojunk=False).get_opcodes():
        if op=='equal':
            for k in range(i1-i0):
                x,y=a[i0+k],b[j0+k]; x[1]=max(x[1],min(y[1],x[0]+1.2))
                # a full stop the second listener does not hear, made where the sound was cut
                if k+1<i1-i0 and x[2][-1:]=='.' and y[2][-1:] not in '.?!,;:' and b[j0+k+1][2][:1].islower():
                    x[2]=x[2][:-1]; z=a[i0+k+1]
                    if not z[2].startswith(("I ","I'")) and z[2]!='I': z[2]=z[2][0].lower()+z[2][1:]
        else:
            if op=='insert': ins+=[(i0,b[j0:j1])]
            if op=='replace' and i1-i0==j1-j0:
                for k in range(i1-i0):
                    if ak[i0+k].replace("'","")==bk[j0+k].replace("'","") and "'" in bk[j0+k]: a[i0+k][2]=b[j0+k][2]
            diffs.append((a[min(i0,len(a)-1)][0],' '.join(x[2] for x in a[max(0,i0-3):i0]),' '.join(x[2] for x in a[i0:i1]),' '.join(x[2] for x in b[j0:j1])))
    for i,w in sorted(ins,key=lambda q:-q[0]):
        lo=a[i-1][1] if i else 0; hi=a[i][0] if i<len(a) else dur
        if len(w)>1 and w[0][0]>=lo-1.2 and w[-1][1]<=hi+1.2: a[i:i]=[list(x) for x in w]
    for k in range(1,len(a)): a[k][0]=max(a[k][0],a[k-1][0]); a[k-1][1]=min(max(a[k-1][1],a[k-1][0]+.05),max(a[k][0],a[k-1][0]+.05))
    for old,new in ALL+FIX.get(str(n),[]):
        old0=old;old=old.replace('’',"'");new=new.replace('’',"'")
        o=old.split();i=0;hit=0
        while i<=len(a)-len(o):
            if [x[2] for x in a[i:i+len(o)]]==o:
                q=new.split();t0,t1=a[i][0],a[i+len(o)-1][1]
                rep=[[round(t0+(t1-t0)*k/len(q),2),round(t0+(t1-t0)*(k+1)/len(q),2),w] for k,w in enumerate(q)] if len(q)!=len(o) else [[a[i+k][0],a[i+k][1],q[k]] for k in range(len(q))]
                a[i:i+len(o)]=rep;i+=len(q);hit+=1
            else:i+=1
        if not hit and [old0] not in [[q[0]] for q in ALL]: print('fix not found',n,old,file=sys.stderr)
    for k,x in enumerate(a):
        x[2]=re.sub(r"(?<=\w)'|'(?=\d0s)","\u2019",x[2]).replace('"','\u201d') if x[2][:1]!='"' else '\u201c'+x[2][1:].replace("'","\u2019")
        if k and a[k-1][2][-1] not in '.?!:”' and x[2].strip(',') in ('Well','But','And','So','Or','Because'): x[2]=x[2][0].lower()+x[2][1:]
        if (k==0 or a[k-1][2][-1] in '.?!') and x[2][0].islower(): x[2]=x[2][0].upper()+x[2][1:]
    if show:
        for d in diffs: print(f'{d[0]:7.1f} …{d[1]} [{d[2]}] / [{d[3]}]')
    return dur,a
if __name__=='__main__':
    n=int(sys.argv[1]);dur,a=join(n,'d' in sys.argv)
    if 't' in sys.argv:
        s='';t=-99
        for x in a:
            if x[0]-t>15 and s[-2:-1] in('.','?','!',''): s+=f'\n[{x[0]:.0f}] ';t=x[0]
            s+=x[2]+' '
        print(s)
