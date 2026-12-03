# 테크노마기아 1-7 보스전 · 코드 2: 깨끗한 장부 대 큰 장부
# 하는 일: 초파리 쪽(깨끗한 장부 200줄, 이웃 5)과 주판봇 쪽(이름 30%를 뒤섞은 300줄을 통째로 외우기 = 이웃 1)을 겨룬다
# 장부 검사 3종(범위 밖 값·중복·이웃과 이름 불일치)도 함께 돌린다
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch01_fruit.csv"
try:
    d = pd.read_csv("data/ch01_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
X = lambda t: t[["redness", "elongation"]].values
from sklearn.neighbors import KNeighborsClassifier
rng = np.random.default_rng(7)
extra = L.sample(100, random_state=7).copy(); extra[["redness", "elongation"]] += rng.normal(0, .03, (100, 2))
O = pd.concat([L, extra]).reset_index(drop=True); y = O.name.values.copy()
i = rng.choice(len(O), 90, replace=False); y[i] = np.where(y[i] == "사과", "배", "사과")
f = (KNeighborsClassifier(5).fit(X(L), L.name).predict(X(M)) == M.name.values).mean()
r = (KNeighborsClassifier(1).fit(X(O), y).predict(X(M)) == M.name.values).mean()
print("초파리(깨끗한 200줄, 이웃 5):", round(f, 4), " 주판봇(뒤섞인 300줄, 외우기):", round(r, 4))
# %% 장부 검사 3종
bad_range = O[(O.redness < 0) | (O.redness > 1) | (O.elongation < 0) | (O.elongation > 1)]
dups = O[O.duplicated(["redness", "elongation"], keep=False)]
nb = KNeighborsClassifier(6).fit(X(O), y).kneighbors(X(O), return_distance=False)[:, 1:]
odd = [j for j in range(len(O)) if (y[nb[j]] != y[j]).sum() >= 4]
print("범위 밖", len(bad_range), "· 중복", len(dups), "· 이웃과 이름이 다른 줄", len(odd))
