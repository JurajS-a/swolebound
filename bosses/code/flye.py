"""python3 flye.py <out dir>: draws Dragon Flye"""
import sys
from pixels import *
M=[hx('1c0a1e 3c1024 6c1c28 a03028 cc5434 ec8848 fcc478'),hx('4c3024 8c6038 c89850 ecc878 fcecb0 fffce0'),hx('1c0a1e 341028 541a34 7c2c38 a84c40 cc7850'),hx('241c24 5c5048 948470 c8b890 f0e4bc'),hx('7a4e14 f4c43c fff8b0'),hx('0c0a16 0c0a16 1a0a1e 2a1024'),hx('3a3444 b4a898 e8e0c8 fffcf0'),hx('3b1c18 7a431f b5742a dca03c f4cc60 fff2b0'),hx('14121c 2a2830 484450 6c6870 98948c c4c0ac'),hx('3a3444 7f7470 b4a898 dcd4bc f8f0d8'),hx('2a0d1f 5d1626 942029 c4382f')]
if __name__=='__main__': finish('flye',sys.argv,M,(7,),dict(name='Dragon Flye',cls='knight'),stand=(330,240,170,226,.93),down=(270,150,124,104,.72),rows=(150,110),at=(262,338),shade=[(2,-3,56,9)])
