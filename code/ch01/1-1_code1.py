# 테크노마기아 1-1 규칙 주문서 · 코드 1: 규칙 한 줄로 과일 나누기
# 하는 일: "붉은 정도 ≥ 기준값이면 사과, 아니면 배" 규칙으로 첫 장바구니 12개와 장날 과일 80개를 판정한다
# 데이터: 합성 과일(시드 101) · 실행: Colab 또는 저장소 루트에서 python code/ch01/1-1_code1.py
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch01_fruit.csv"
try:
    d = pd.read_csv("data/ch01_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
X = lambda t: t[["redness", "elongation"]].values

def rule(r, e, t=0.5):
    return "사과" if r >= t else "배"

# %%
for name, part in [("첫 장바구니", B), ("장날 과일", M)]:
    pred = [rule(r, e) for r, e in X(part)]
    print(name, "정답률:", round(np.mean(np.array(pred) == part.name.values), 3))

# %% 과제: 기준값을 0.1~0.9로 바꿔 보며 첫 장바구니를 모두 맞히는 구간 찾기
for t in np.arange(0.1, 1.0, 0.1):
    pred = [rule(r, e, t) for r, e in X(B)]
    print(f"기준값 {t:.1f} → 첫 장바구니", int((np.array(pred) == B.name.values).sum()), "/ 12")
