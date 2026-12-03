# 테크노마기아 5-1 세 방 시험장 · 코드 1: 층화 3분할(120 / 40 / 40), 모의고사로 k 고르고 본시험은 한 번
# %%
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
def read(name):
    try: return pd.read_csv(f"data/{name}")                     # 저장소를 내려받아 실행할 때
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)   # Colab
d1 = read('ch01_fruit.csv'); L = d1[d1.split == 'ledger'].reset_index(drop=True); M = d1[d1.split == 'market'].reset_index(drop=True)
X = lambda t: t[['redness', 'elongation']].values
idx = np.arange(200)
tv, te = train_test_split(idx, test_size=40, stratify=L.name, random_state=105)
tr, va = train_test_split(tv, test_size=40, stratify=L.name[tv], random_state=105)
s = lambda m, i: round(m.score(X(L.iloc[i]), L.name.iloc[i]), 3)
m5 = KNeighborsClassifier(5).fit(X(L.iloc[tr]), L.name.iloc[tr])
print("이웃 5: 연습장", s(m5, tr), " 모의고사", s(m5, va), " 본시험", s(m5, te))
# %% 모의고사로 k 고르기 → 봉인 열기
kv = {k: s(KNeighborsClassifier(k).fit(X(L.iloc[tr]), L.name.iloc[tr]), va) for k in (1, 3, 5, 9, 15)}
kb = max(kv, key=lambda k: (kv[k], -k)); print("모의고사 점수", kv, "→ 고른 k =", kb)
print("본시험(한 번만):", s(KNeighborsClassifier(kb).fit(X(L.iloc[tr]), L.name.iloc[tr]), te))
