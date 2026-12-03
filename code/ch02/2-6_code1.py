# 테크노마기아 2-6 미믹 상자 · 코드 1: 자기 채점 점수와 처음 보는 과일 점수
# 하는 일: 이름 30%가 뒤섞인 300줄을 통째로 외운 기계(이웃 1)를 같은 장부로 채점하고, 장부에 없던 과일 20개로 다시 잰다.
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
mimic = KNeighborsClassifier(n_neighbors=1).fit(X(O), y)
T = M.iloc[sorted(np.random.default_rng(2027).choice(len(M), 20, replace=False))]
print("점수판(자기 장부로 채점):", round((mimic.predict(X(O)) == y).mean(), 3))
print("상자 열기(처음 보는 과일 20개):", round((mimic.predict(X(T)) == T.name.values).mean(), 3))
