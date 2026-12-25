"""python3 kraken.py <out dir>: draws the kraken and its weights: stand.png, idle.png (its arms sway) and down.png"""
import sys
from pixels import *
M=[hx('220c22 4c1734 84283e bc4640 e07a4a f4b06c fcdca4'),hx('4c1734 8c4c50 cc8c78 f0c8a4 fff0d4'),hx('3a2024 8c5a24 d49c34 f4d464 fff6b8'),hx('0c0a16 0c0a16 0c0a16'),hx('0c0a16 160e1a 2a1420 40182a'),hx('14121c 2c2834 544c54 8c8478 c4bca0'),hx('0c1620 1c2c38 34485a 586e78 88a09c c0ccb8 f0ecd0'),hx('1c1018 442428 6c3830 94583a bc8048 dcac64'),hx('2b1520 5b3021 935a26 c78b32 ebbd55 fbe79a'),hx('3a3a4c 7c7c80 b0ac9c dcd4b8 fcf4dc'),hx('0c3448 124a5a 1c6c74 34949a 7cc4b4'),hx('2c3c48 5c6c70 909c90 c8ccb0 f4f0d4'),hx('1a0a1e 34102a 641e36 963038 c05a40 dc8c54')]
if __name__=='__main__': finish('kraken',sys.argv,M,(6,8),dict(name='Kraken a Sweat',cls='pirate'),stand=(310,225,160,210,1.0),down=(230,130,112,90,.90),rows=(3,2),at=(250,340),shade=[(4,-4,74,9)],frames=[(k/16,) for k in range(16)])
