"""python3 deadlifter.py <out dir>: draws The Deadlifter"""
import sys
from pixels import *
M=[hx('14141f 2c3040 505c60 7c8c80 aab498 d4d8b4 f4f2d8'),hx('0f0c1a 221a34 3c2a50 5e406c 8c6484 bc9498'),hx('2a0d1f 4d1226 7a1b2b a62c2f'),hx('2a2438 6c6060 a89c84 dccca4 f8f0d0'),hx('07060e 07060e 0f0c1a 171226'),hx('145040 2c9068 74d890 dcffd0'),hx('1c1018 35201f 553428 7a4e34 a17147 c49a66'),hx('2b1520 5b3021 935a26 c78b32 ebbd55 fbe79a'),hx('10111f 23263a 3c4254 5c6878 8c98a0 c4ccc4'),hx('1c1e2a 34384a 545c68 7c8484 a8aca0 d0ceb8 ece8d0'),hx('1c2430 2c4438 4c6844 7c9050 b0b468'),hx('3a3444 7f7470 b4a898 dcd4bc f8f0d8')]
if __name__=='__main__': finish('deadlifter',sys.argv,M,(7,8),dict(name='The Deadlifter',cls='knight'),stand=(290,240,155,226,1.10),down=(240,130,110,92,.90),rows=(150,110),at=(262,338),shade=[(2,-3,56,8)])
