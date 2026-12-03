# 테크노마기아 2-5 두 실수의 저울 · 코드 2: 손해 비율에 따라 가장 좋은 문턱이 움직인다
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
def best(miss_cost, fa_cost=1):
    out = []
    for k in range(2, 17):
        t = k * 5 / 100; c = L.spot >= t
        out.append((int(((~c) & (L.rotten == 1)).sum()) * miss_cost + int((c & (L.rotten == 0)).sum()) * fa_cost, t))
    return min(out)
for r in [1, 5, 10]:
    cost, t = best(r); print(f"놓침:헛경보 = {r}:1 → 가장 좋은 문턱 {t:.2f}, 손해 {cost}")
