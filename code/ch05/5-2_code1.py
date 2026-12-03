# 테크노마기아 5-2 시험지 엿보기 · 코드 1: 장날 과일 16개를 장부에 섞으면?
# %%
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
def read(name):
    try: return pd.read_csv(f"data/{name}")                     # 저장소를 내려받아 실행할 때
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)   # Colab
d1 = read('ch01_fruit.csv'); L = d1[d1.split == 'ledger'].reset_index(drop=True); M = d1[d1.split == 'market'].reset_index(drop=True)
X = lambda t: t[['redness', 'elongation']].values
T = M.iloc[sorted(np.random.default_rng(105).choice(len(M), 16, replace=False))]
honest = KNeighborsClassifier(1).fit(X(L), L.name)
leak = KNeighborsClassifier(1).fit(np.r_[X(L), X(T)], np.r_[L.name, T.name])
print("엿본 시험", leak.score(X(T), T.name), " 정직한 시험", honest.score(X(T), T.name))
# %% 전처리 누수 막기: 크기 맞추기는 나눈 뒤 연습장으로만 (Pipeline)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
pipe = make_pipeline(StandardScaler(), KNeighborsClassifier(5)).fit(X(L), L.name)
print("Pipeline(연습장으로만 크기 맞춤) 장날 16개", pipe.score(X(T), T.name))
