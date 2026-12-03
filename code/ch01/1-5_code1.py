# 테크노마기아 1-5 세 배움① · 코드 1: 정답표 없이 무리 짓기
# 하는 일: 기록 장부의 이름 칸을 가리고 k-평균으로 2·3무리를 지은 뒤, 실제 이름과 겹쳐 본다
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch01_fruit.csv"
try:
    d = pd.read_csv("data/ch01_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
X = lambda t: t[["redness", "elongation"]].values
from sklearn.cluster import KMeans
for k in [2, 3]:
    km = KMeans(n_clusters=k, random_state=101, n_init=10).fit(X(L))   # 이름(정답표)은 쓰지 않는다
    tab = pd.crosstab(km.labels_, L.name, rownames=["무리"], colnames=["실제 이름"])
    print(tab); print("무리-이름 일치율", round(tab.max(axis=1).sum() / len(L), 3), "\n")
