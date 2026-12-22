import bisect,glob
p,=glob.glob('/input/*')
a=map(int,open(p).read().split())
f=open(p.replace('in','out'),'w')
for _ in[0]*next(a):
 d=[]
 for _ in[0]*next(a):x=next(a);j=bisect.bisect(d,x-1);d[j:j+1]=x,
 print(len(d),file=f)
