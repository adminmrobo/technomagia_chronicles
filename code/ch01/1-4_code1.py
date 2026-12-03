# 테크노마기아 1-4 기록 결정 · 코드 1: 새 과일 판정과 근거, 이웃 수 바꾸기
# 하는 일: K-최근접 이웃 모델로 새 과일 하나를 판정하고 가까운 기록 5개를 보여 준다. k = 1·3·5·9·15 비교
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
m = KNeighborsClassifier(n_neighbors=5).fit(X(L), L.name)
new = np.array([[0.55, 0.42]])
dist, idx = m.kneighbors(new)
print("판정:", m.predict(new)[0]); print(L.iloc[idx[0]][["redness", "elongation", "name"]])
# %%
for k in [1, 3, 5, 9, 15]:
    mk = KNeighborsClassifier(n_neighbors=k).fit(X(L), L.name)
    print(f"k={k:2d} → 장날 정답률", round((mk.predict(X(M)) == M.name.values).mean(), 3))
# %% 기록이 없는 구석: 가장 가까운 기록까지 거리
far = np.array([[0.95, 0.95]]); print("구석 판정:", m.predict(far)[0], "가장 가까운 기록 거리", round(m.kneighbors(far)[0][0][0], 3))
