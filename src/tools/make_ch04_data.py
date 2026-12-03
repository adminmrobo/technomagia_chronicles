"""4장 합성 데이터(시드 104) → data/ch04_fruit.csv
split: train(연습장 44 = 1장 장부에서 40 + 이름이 잘못 붙은 4) / val(실전 시험장 60, 새로 생성) / big(더 많은 기록 160) """
import numpy as np, pandas as pd
rng = np.random.default_rng(104)
L = pd.read_csv('data/ch01_fruit.csv'); L = L[L.split == 'ledger'].reset_index(drop=True)
idx = rng.permutation(len(L)); tr = L.iloc[idx[:44]].copy(); big = L.iloc[idx[44:204]].copy()
flip = rng.choice(44, 4, replace=False)
tr['noisy'] = 0; tr.iloc[flip, tr.columns.get_loc('noisy')] = 1
tr.loc[tr.noisy == 1, 'name'] = tr.loc[tr.noisy == 1, 'name'].map({'사과': '배', '배': '사과'})
G = {'common_apple': ('사과', .78, .10, .33, .07), 'common_pear': ('배', .28, .09, .62, .08), 'green_apple': ('사과', .15, .05, .32, .05),
     'yellow_apple': ('사과', .38, .05, .36, .05), 'round_pear': ('배', .45, .05, .30, .04), 'red_pear': ('배', .70, .05, .63, .05)}
rows = []
for g, n in [('common_apple', 24), ('common_pear', 24), ('green_apple', 3), ('yellow_apple', 3), ('round_pear', 3), ('red_pear', 3)]:
    nm, rm, rs, em, es = G[g]
    for a, b in zip(np.clip(rng.normal(rm, rs, n), 0, 1), np.clip(rng.normal(em, es, n), 0, 1)):
        rows.append((round(float(a), 3), round(float(b), 3), nm, g))
val = pd.DataFrame(rows, columns=['redness', 'elongation', 'name', 'group'])
tr['split'] = 'train'; big['split'] = 'big'; big['noisy'] = 0; val['split'] = 'val'; val['noisy'] = 0
out = pd.concat([tr, val, big])[['redness', 'elongation', 'name', 'group', 'split', 'noisy']]
out.to_csv('data/ch04_fruit.csv', index=False); print(out.split.value_counts().to_dict())
