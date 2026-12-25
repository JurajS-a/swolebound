"""python3 crusher.py <out dir>: draws Skull Crusher"""
import sys
from pixels import *
M=[hx('241a28 5c4844 947c64 c4b084 e8dcac fcf8dc'),hx('07060e 07060e 0f0c1a 171226'),hx('7a2414 f0702c ffe08c'),hx('0c1018 1c222e 343c4c 545e6c 88949c c8d0cc'),hx('2b1520 5b3021 935a26 c78b32 ebbd55 fbe79a'),hx('1c1018 35201f 553428 7a4e34 a17147 c49a66'),hx('140c26 281a48 44307a 6a4ca0 987cc0'),hx('3a3444 7f7470 b4a898 dcd4bc f8f0d8'),hx('2a0d1f 5d1626 942029 c4382f e46848'),hx('3a3444 7f7470 dcd4bc f8f0d8'),hx('1c1018 442428 6c3830 94583a bc8048')]
if __name__=='__main__': finish('crusher',sys.argv,M,(3,4),dict(name='Skull Crusher',cls='knight'),stand=(360,255,220,240,1.0),down=(250,140,110,98,.80),rows=(170,125),at=(262,338),shade=[(2,-3,54,8)])
