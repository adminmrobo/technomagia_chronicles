# 테크노마기아 2-5 두 실수의 저울 · 코드 1: 문턱별 놓침·헛경보·손해
# 하는 일: 얼룩 정도가 문턱 이상이면 "썩음"으로 거른다. 장부 200개(썩은 과일 20)에서 문턱마다 놓침·헛경보와 손해 합계(놓침 10, 헛경보 1)를 센다.
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
rows = []
for k in range(2, 17):
    t = k * 5 / 100
    caught = L.spot >= t
    miss = int(((~caught) & (L.rotten == 1)).sum()); fa = int((caught & (L.rotten == 0)).sum())
    rows.append((t, miss, fa, miss * 10 + fa))
print(pd.DataFrame(rows, columns=["문턱", "놓침", "헛경보", "손해(10:1)"]).to_string(index=False))
