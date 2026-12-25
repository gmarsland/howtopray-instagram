import sys,words,re
n=int(sys.argv[1]);d,a=words.join(n);k=[words.n1(x[2]) for x in a]
print('dur',round(d,1))
for q in sys.argv[2:]:
    p=[words.n1(w) for w in q.replace("’","'").split()]
    print(q[:50],[a[i][0] for i in range(len(k)) if [z.replace("'",'') for z in k[i:i+len(p)]]==[z.replace("'",'') for z in p]][:4])
