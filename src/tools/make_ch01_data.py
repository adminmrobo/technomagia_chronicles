"""1장 합성 과일 데이터(시드 101)를 만든다 → data/ch01_fruit.csv
열: redness, elongation, name, group, split   (split: ledger / basket / market)"""
import numpy as np, csv, os
rng = np.random.default_rng(101)
G = {  # group: (name, r_mean, r_sd, e_mean, e_sd)
 'common_apple': ('사과', .78, .10, .33, .07), 'common_pear': ('배', .28, .09, .62, .08),
 'green_apple': ('사과', .15, .05, .32, .05), 'yellow_apple': ('사과', .38, .05, .36, .05),
 'round_pear': ('배', .45, .05, .30, .04), 'red_pear': ('배', .70, .05, .63, .05)}
def draw(g, n, split):
    name, rm, rs, em, es = G[g]
    r = np.clip(rng.normal(rm, rs, n), 0, 1); e = np.clip(rng.normal(em, es, n), 0, 1)
    return [(round(float(a), 3), round(float(b), 3), name, g, split) for a, b in zip(r, e)]
rows = []
for g, n in [('common_apple', 80), ('common_pear', 80), ('green_apple', 10), ('yellow_apple', 10), ('round_pear', 10), ('red_pear', 10)]:
    rows += draw(g, n, 'ledger')
rows += draw('common_apple', 6, 'basket') + draw('common_pear', 6, 'basket')
for g in ['green_apple', 'yellow_apple', 'round_pear', 'red_pear']:
    rows += draw(g, 10, 'market')
rows += draw('common_apple', 20, 'market') + draw('common_pear', 20, 'market')
os.makedirs('data', exist_ok=True)
with open('data/ch01_fruit.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['redness', 'elongation', 'name', 'group', 'split']); w.writerows(rows)
print(len(rows), 'rows')
