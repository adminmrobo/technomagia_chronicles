# 테크노마기아 1-7 엉터리 장부 · 코드 1: 이름을 뒤섞으면 정답률은?
# 하는 일: 기록 장부 이름을 0~50% 뒤섞어 학습하고 장날 과일 80개 정답률을 잰다. 치우친 장부 실험 포함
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
rng = np.random.default_rng(101)
for frac in [0, .1, .2, .3, .5]:
    y = L.name.values.copy(); i = rng.choice(len(L), int(len(L) * frac), replace=False)
    y[i] = np.where(y[i] == "사과", "배", "사과")
    m = KNeighborsClassifier(5).fit(X(L), y)
    print(f"뒤섞기 {int(frac*100):2d}% → 장날 정답률", round((m.predict(X(M)) == M.name.values).mean(), 3))
# %% 치우친 장부: 사과 기록이 '흔한 사과'뿐이면 초록 사과는?
Lb = L[(L.name == "배") | (L.group == "common_apple")]
g = M[M.group == "green_apple"]
print("초록 사과 판정:", KNeighborsClassifier(5).fit(X(Lb), Lb.name).predict(X(g)))
