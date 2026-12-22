import os
d=os.getenv('MAKEFUN_INPUT_DIR','/input');n=os.listdir(d)[0];s=open(os.getenv('MAKEFUN_OUTPUT_DIR','/output')+'/'+n[:-2]+'out','w');t=open(d+'/'+n).read().split()[1:]
while t:
 r=int(t[0]);c=int(t[1])+1;m='#'.join(t[2:2+r]);t=t[2+r:];b={m.index('S')};z=m.index('E');u=b;k=0
 while z not in b and b:
  b={j for p in b for j in(p+1,p-1,p+c,p-c)if -1<j<len(m)and m[j]!='#'}-u;u|=b;k+=1
 print(k if z in b else-1,file=s)