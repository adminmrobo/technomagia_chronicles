# 테크노마기아 3-8 한 줌씩 · 코드 1: 같은 예산(기록 보기 2,000번), 다른 한 줌
# 하는 일: 그릇 산에서 한 줌 1 / 20 / 200(전체)으로 걷는다. 한 줌은 장부에서 무작위로 고른다(브라우저와 같은 난수).
# %%
import math
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L = d[d.split == "ledger"].reset_index(drop=True)
x, w = L.size_cm.values - 7, L.weight_g.values      # 지름(7 cm 기준), 정답 무게
def height(a, b):                                   # 높이 = 제곱 저울 값 ÷ 100
    return ((a * x + b - w) ** 2).mean() / 100
def slope(a, b):                                    # 발밑의 기울기 (손잡이 a, b 방향)
    e = a * x + b - w
    return 2 * (e * x).mean() / 100, 2 * e.mean() / 100
def mulberry(seed):                 # 브라우저 실습과 같은 난수(mulberry32)
    s = [seed & 0xFFFFFFFF]
    def r():
        s[0] = (s[0] + 0x6D2B79F5) & 0xFFFFFFFF; t = s[0]
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t = (t ^ ((t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return r
def normal(rnd):
    u1 = max(rnd(), 1e-12); u2 = rnd()
    return math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
for k in [1, 20, 200]:
    rnd = mulberry(103); a, b = 0.0, 100.0; lr = 0.2 if k > 1 else 0.02
    for _ in range(2000 // k):
        idx = [int(rnd() * 200) for _ in range(k)] if k < 200 else range(200)
        e = np.array([a * x[i] + b - w[i] for i in idx]); xs = np.array([x[i] for i in idx])
        a -= lr * 2 * (e * xs).mean(); b -= lr * 2 * e.mean()
    print(f"한 줌 {k:3d}: {2000 // k:4d}걸음 → 높이 {height(a, b):.2f}")
