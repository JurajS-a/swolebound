"""python3 bell_ogre.py <out dir>: draws the Bell Ogre: every picture of it"""
import sys,json,math
from pixels import *
SK=hx('17152a 2c2844 47495c 66735f 8c9a6c b8bd86 e2ddab')
M=[SK,hx('1c1526 3f2630 6e4030 a06a34 cf9c48 f0cc78 fdf0bc'),hx('10111f 23263a 3c4254 5c6878 8c98a0 c4ccc4'),hx('1a1222 33212c 543834 7c5840 a68254 ccae78'),hx('2b1c26 5a3c30 8f683e c49a58 ecce8c'),
 hx('220f1e 4a1c28 80322a b4552e dc8840 f6c070'),hx('0c0a16 0c0a16 15121f 1f1a2c'),hx('3a2a34 7c6a58 b8a880 e6dcb0 fcf8dc'),hx('12222c 203f44 3a6660 62927a 98b994 d0dcb0'),
 hx('26162c 4a2c44 7c4a50 ac6e5a d09a74 ecc89c'),hx('3a2a34 8c8478 ccc8ac f4f0d4 fffcf0'),hx('0c0a16 0c0a16 0c0a16'),hx('2b1520 5b3021 935a26 c78b32 ebbd55 fbe79a'),hx('2a0d1f 4d1226 7a1b2b a62c2f c94a37 e07650'),hx('3a2a34 7f6d6a ab998a d2c3a8 eee4c8'),hx('3a1428 7a2c3c b04c50 d87868'),hx('100e1a 1e1826 34262c 543a30 785436')]
METAL=(1,2,8,12)
if __name__=='__main__':
    # ids and files are called dumbbell-ogre
    finish('bell_ogre',sys.argv,M,METAL,dict(name='Dumbbell Ogre',cls='knight'),stand=(270,240,146,230,1.0),down=(210,120,94,82,.86),rows=(169,122),frames=[round(2.4*math.sin(2*math.pi*t/16)/1.2)*1.2 for t in range(16)],at=(270,338),shade=[(-14,-4,34,7),(30,-1,36,7),(16,-3,50,6)],shade_down=[(-8,-10,92,9),(60,-2,32,6)])
