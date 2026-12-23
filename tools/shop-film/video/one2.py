import sys; from scenes2 import *
name,nxt,out=sys.argv[1:4]; s=ALL[name](); x=ALL[nxt]() if nxt!=name else s; film([s,x],None,out,part=0)
