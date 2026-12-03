# 테크노마기아 3-8 보스전 · 코드 2: 두 골짜기 산, 측정기 사용 200번 예산
# 초파리: 알맞은 보폭(0.1)·관성 0.9·한 줌(걸음 10배, 흔들림 0.3)·다시 출발(4곳) 중 고른 장비 / 주판봇: 보폭 1.5·관성 0.99, 출발 한 번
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
S0 = (-1.7, 0.7); ST = [S0, (1.8, 1.6), (-0.6, -1.8), (-1.9, -1.2)]
def fly(stride, mom, hand, restart):
    lr = 0.1 if stride else 0.02; mu = 0.9 if mom else 0.0; starts = ST if restart else [S0]
    steps = (2000 if hand else 200) // len(starts); rnd = mulberry(103)
    return min(walk(a, b, lr, mu, steps, 0.3 if hand else 0.0, rnd)[2] for a, b in starts)
bot = walk(*S0, 1.5, 0.99, 200)[2]
print("주판봇", round(bot, 2))
import itertools
for c in itertools.product([0, 1], repeat=4):
    print("초파리 장비(보폭·관성·한 줌·다시 출발)", c, "→", round(fly(*c), 2))
