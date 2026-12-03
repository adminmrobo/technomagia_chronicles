"""2장 합성 데이터(시드 102): 1장 과일 장부에 크기·무게·썩음·얼룩 열을 더한다 → data/ch02_fruit.csv
열: redness, elongation, name, group, split, size_cm, weight_g, rotten, spot"""
import numpy as np, pandas as pd, os
rng = np.random.default_rng(102)
d = pd.read_csv('data/ch01_fruit.csv')
apple = d.name.eq('사과').values
size = np.where(apple, rng.normal(7.5, .8, len(d)), rng.normal(8.5, .9, len(d)))
base = np.where(apple, 220 / 7.5 ** 3, 260 / 8.5 ** 3)
weight = base * size ** 3 * (1 + rng.normal(0, .05, len(d)))
rotten = np.zeros(len(d), int)
for s in ['ledger', 'basket', 'market']:
    idx = np.flatnonzero(d.split.eq(s).values)
    rotten[rng.choice(idx, int(round(len(idx) * .1)), replace=False)] = 1
spot = np.clip(np.where(rotten == 1, rng.normal(.65, .15, len(d)), rng.normal(.30, .15, len(d))), 0, 1)
d['size_cm'] = size.round(2); d['weight_g'] = weight.round(1); d['rotten'] = rotten; d['spot'] = spot.round(3)
d.to_csv('data/ch02_fruit.csv', index=False)
print(len(d), 'rows · 썩은 과일', rotten.sum())
