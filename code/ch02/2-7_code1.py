# 테크노마기아 2-7 측정기 셋 · 코드 1: 후보 기계 4대의 계기판
# 하는 일: 기계 A·M·B·C를 장부에 없던 장날 과일 80개로 잰다 — 정답률, 썩은 과일 놓침(8개 중), 무게 평균 틀림. 점수판(자기 장부 채점)도 함께.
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
X = lambda t, w=1: np.c_[t.redness, t.elongation * w]
#        장부 이름표       이웃  길쭉함 무게  썩음 문턱  무게 상수
SPEC = {"A": (L, L.name.values, 5, 1.0, .40, .46), "M": (O, y, 1, 1.0, .70, .56),
        "B": (L, L.name.values, 15, .3, .55, .42), "C": (L, L.name.values, 3, .6, .50, .50)}
rows = []
for k, (D, Y, nn, w, thr, c) in SPEC.items():
    m = KNeighborsClassifier(n_neighbors=nn).fit(X(D, w), Y)
    board = (m.predict(X(D, w)) == Y).mean()
    acc = (m.predict(X(M, w)) == M.name.values).mean()
    miss = int(((M.spot < thr) & (M.rotten == 1)).sum())
    mae = np.abs(c * M.size_cm ** 3 - M.weight_g).mean()
    rows.append((k, round(board, 3), round(acc, 3), miss, round(mae, 1)))
print(pd.DataFrame(rows, columns=["기계", "점수판", "정답률(장날 80)", "썩은 과일 놓침/8", "무게 틀림 g"]).to_string(index=False))
