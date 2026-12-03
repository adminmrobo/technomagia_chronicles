# 테크노마기아 1-3 기록 장부 · 코드 1: 규칙 대신 기록을 보여 주기
# 하는 일: 기록 장부에서 10·20·50·100·200줄을 써서 '가까운 기록 5개의 투표'로 장날 과일 80개를 판정한다
# 정식 이름: K-최근접 이웃(KNN). 본문에서는 '가까운 기록들의 투표'라고 부른다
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
order = np.random.default_rng(101).permutation(len(L))   # 장부를 넣는 순서(고정)
# %%
for n in [10, 20, 50, 100, 200]:
    part = L.iloc[order[:n]]
    m = KNeighborsClassifier(n_neighbors=5).fit(X(part), part.name)
    print(f"기록 {n:3d}줄 → 장날 정답률", round((m.predict(X(M)) == M.name.values).mean(), 3))
