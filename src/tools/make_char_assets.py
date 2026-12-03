"""연구실 식구 표정 그림(fruitfly-lab-expressions)을 작은 webp로 줄여 src/assets/chars/에 둔다.
사용: python src/tools/make_char_assets.py /path/to/fruitfly-lab-expressions/images
"""
import sys, os
from PIL import Image
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'chars')
CHARS = ['haru', 'doctor', 'fruitfly', 'jupanbot', 'sia', 'moa', 'x1', 'x2', 'x3']
EXPR = ['E01_joy', 'E02_sadness', 'E04_surprise', 'E05_fear', 'E14_sheepish', 'E15_flustered', 'E21_waterfall_tears', 'E07_explaining', 'E08_guiding', 'E09_thinking',
        'E10_confirming', 'E12_cheering', 'E13_neutral', 'E16_proud', 'E18_sulking',
        'E19_sparkle_eyes', 'E20_sweat_drop', 'E24_shock']
os.makedirs(OUT, exist_ok=True)
n = 0
for c in CHARS:
    for e in EXPR:
        p = os.path.join(SRC, c, e + '.png')
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert('RGBA')
        im.thumbnail((144, 144), Image.LANCZOS)
        im.save(os.path.join(OUT, f'{c}_{e[:3]}.webp'), 'WEBP', quality=82, method=6)
        n += 1
print('saved', n)
