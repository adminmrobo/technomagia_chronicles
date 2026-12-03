# 테크노마기아 2-7 보스전 · 코드 2: 실물 표본 검사 20개와 표본의 흔들림
# 하는 일: 장날 과일에서 20개를 뽑아 기계 A(초파리)와 미믹 M(주판봇)의 정답률을 잰다. 표본을 여러 번 다시 뽑아 흔들림도 본다.
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
from sklearn.neighbors import KNeighborsClassifier
rng = np.random.default_rng(7)
extra = L.sample(100, random_state=7).copy(); extra[["redness", "elongation"]] += rng.normal(0, .03, (100, 2))
O = pd.concat([L, extra]).reset_index(drop=True); y = O.name.values.copy()
i = rng.choice(len(O), 90, replace=False); y[i] = np.where(y[i] == "사과", "배", "사과")
X = lambda t: t[["redness", "elongation"]].values
A = KNeighborsClassifier(n_neighbors=5).fit(X(L), L.name); Mi = KNeighborsClassifier(n_neighbors=1).fit(X(O), y)
T = M.iloc[sorted(np.random.default_rng(2027).choice(len(M), 20, replace=False))]
f, r = (A.predict(X(T)) == T.name.values).mean(), (Mi.predict(X(T)) == T.name.values).mean()
print("보스전 표본 20개 → 초파리(A)", f, " 주판봇(M)", r, " 차이", round(f - r, 2))
# %% 표본을 200번 다시 뽑으면?
g = np.random.default_rng(0); fa, ra = [], []
for _ in range(200):
    s = M.iloc[g.choice(len(M), 20, replace=False)]
    fa.append((A.predict(X(s)) == s.name.values).mean()); ra.append((Mi.predict(X(s)) == s.name.values).mean())
print("A 표본 정답률 범위", min(fa), "~", max(fa), " M 범위", min(ra), "~", max(ra))
