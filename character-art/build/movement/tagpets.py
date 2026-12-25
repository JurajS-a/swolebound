import sys
s=open(sys.argv[1]).read()
for n in('parrot','owl'):
    a=f"  if(k.extra==='{n}'){{";assert s.count(a)==1;i=s.index(a)+len(a);d=1;j=i
    while d:
        d+={'{':1,'}':-1}.get(s[j],0);j+=1
    s=s[:i]+"if(c.on)c.on('pet');"+s[i:j-1]+"if(c.on)c.on(null);"+s[j-1:]
open(sys.argv[2],'w').write(s)
