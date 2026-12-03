# 테크노마기아 3-6 가짜 바닥 · 코드 1: 출발점 20개, 관성 없이 경사하강
# %%
import numpy as np
import math
# 두 골짜기 산 (설명용 함수): 얕은 골짜기(가짜 바닥)와 깊은 골짜기(진짜 바닥)
T = dict(A1=.5, s1=.25, x1=-1.4, y1=.2, A2=1.1, s2=1.2, x2=.6, y2=-.3, q=.1, C=1.1594)
def H(x, y):
    return (T["C"] - T["A1"] * math.exp(-((x - T["x1"]) ** 2 + (y - T["y1"]) ** 2) / T["s1"])
            - T["A2"] * math.exp(-((x - T["x2"]) ** 2 + (y - T["y2"]) ** 2) / T["s2"]) + T["q"] * (x * x + y * y))
def G(x, y):
    g1 = T["A1"] * math.exp(-((x - T["x1"]) ** 2 + (y - T["y1"]) ** 2) / T["s1"])
    g2 = T["A2"] * math.exp(-((x - T["x2"]) ** 2 + (y - T["y2"]) ** 2) / T["s2"])
    return (g1 * 2 * (x - T["x1"]) / T["s1"] + g2 * 2 * (x - T["x2"]) / T["s2"] + 2 * T["q"] * x,
            g1 * 2 * (y - T["y1"]) / T["s1"] + g2 * 2 * (y - T["y2"]) / T["s2"] + 2 * T["q"] * y)
def walk(x, y, lr, mu, steps, noise=0.0, rnd=None):
    vx = vy = 0.0
    for _ in range(steps):
        gx, gy = G(x, y)
        if noise:
            gx += noise * normal(rnd); gy += noise * normal(rnd)
        vx = mu * vx - lr * gx; vy = mu * vy - lr * gy
        x = max(-2.5, min(2.5, x + vx)); y = max(-2.5, min(2.5, y + vy))
    return x, y, H(x, y)
def normal(r): return 0.0
STARTS = [(round(a, 3), round(b, 3)) for a, b in np.random.default_rng(103).uniform(-2, 2, (20, 2))]
res = [walk(a, b, 0.1, 0.0, 200) for a, b in STARTS]
trap = sum(h > 0.5 for _, _, h in res)
print("진짜 바닥", 20 - trap, "· 가짜 바닥", trap)
print("바닥 높이: 진짜", round(H(0.555, -0.272), 2), "· 가짜", round(min(h for _, _, h in res if h > .5), 2))
