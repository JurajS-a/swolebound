"""python3 bear.py <out dir>: draws the bear with its log and boulders: stand.png, idle.png and down.png"""
import sys
from pixels import *
M=[hx('1a1220 3a2430 60392f 8e5b38 b98448 dcb670 f2dc9c'),hx('2a1c28 5c4238 94704c c49c68 e6c88c fae8b8'),hx('0c0a16 1c1624 38303c 787080'),hx('0c0a16 160e1a 2a1420 40182a'),hx('3a2a34 8c7a68 ccbc94 f0e6c0 fffbe4'),hx('3a2a34 8c8478 ccc8ac f4f0d4 fffcf0'),hx('0c0a16 0c0a16 0c0a16'),
 hx('16141e 2e2a30 4e4440 746450 a08c64 c8b484'),hx('182430 2c4450 4c6670 748c86 a4b098 d0d0ac f0ecc8'),hx('0e2028 1c3c38 34603c 5c8840 94ac4c c8cc6c'),hx('10262e 1f4838 3c7440 74a044 b4c85c'),hx('1c1018 3c2024 643830 945c38 c08c50 e4bc7c'),hx('2c4650 41626a 6c8880 a4b098 e0dcb4'),hx('3a1428 7a2c3c b04c50 dc7c6c f0a88c')]
if __name__=='__main__': finish('bear',sys.argv,M,(),dict(name='Bearbell',cls='elf'),stand=(280,235,155,222,1.0),down=(210,125,100,90,.85),rows=(157,112),at=(248,338),shade=[(-26,-4,32,7),(32,-1,36,7),(4,-3,52,6)])
