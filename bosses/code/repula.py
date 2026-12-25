"""python3 repula.py <out dir>: draws Count Repula"""
import sys
from pixels import *
M=[hx('241c38 4a3c58 786c80 a49ca0 ccc8bc ece8d4 fcf8ec'),hx('0a0914 14121f 24243a 40445c 747c90'),hx('0a0914 161426 262240 3c365c 5c5480 8880a4'),hx('2a0d1f 5d1626 942029 c4382f e46848'),hx('0c0c18 1a1a2a 2c2e42 444a5e 6c7484'),hx('2b1520 5b3021 935a26 c78b32 ebbd55 fbe79a'),hx('3a3444 7f7470 b4a898 dcd4bc f8f0d8'),hx('2a0d1f 5d1626 a4242c d4483c f08058'),hx('0c0a16 0c0a16 1a0a1e 2a1024'),hx('5d1626 c81c1c ff4c34'),hx('1c1018 35201f 553428 7a4e34 a17147 c49a66'),hx('10161f 1c2a30 2c4044 40585a 587470'),hx('1c1018 442428 6c3830 94583a bc8048 dcac64'),hx('4d1226 7a1b2b a63c44')]
if __name__=='__main__': finish('repula',sys.argv,M,(5,),dict(name='Count Repula',cls='knight'),stand=(300,240,160,226,1.10),down=(250,140,110,98,.86),rows=(150,112),at=(262,338),shade=[(2,-3,50,8)])
