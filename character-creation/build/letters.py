"""python3 letters.py <fonts dir> <site dir>: turns Grenze into on-off pixel letters in two sizes"""
import sys,json;from PIL import Image,ImageFont,ImageDraw
F,S=sys.argv[1:3];out={}
for k,f,z in [('sign','grenze-latin-600-normal',24),('text','grenze-latin-600-normal',18)]:
    f=ImageFont.truetype(f'{F}/{f}.woff',z);g={}
    for c in [chr(i) for i in range(32,127)]+list('’–…'):
        im=Image.new('1',(60,50));d=ImageDraw.Draw(im);d.fontmode='1';d.text((12,34),c,font=f,fill=1,anchor='ls');b=im.getbbox();a=round(f.getlength(c))
        if not b: g[c]=[max(a,4)];continue
        l,r=b[0]-12,b[2]-12   # even gaps: one empty pixel after every letter
        if c.isdigit(): a=max(a,r-l+1);l=(a-1-(r-l)+1)//2
        else: a=r-l+1;l=0
        g[c]=[a,l,b[1]-34,[''.join('#' if im.getpixel((x,y)) else '.' for x in range(b[0],b[2])) for y in range(b[1],b[3])]]
    if k=='text' and g['U'][3][0]=='#'*10: g['U'][3][0]='####..####'   # the serifs touch at this size and close the U
    out[k]=g
json.dump(out,open(S+'/letters.json','w'),separators=(',',':'),ensure_ascii=False)
