# 테크노마기아 4-8 보스전 · 코드 2: 장비 16가지 조합(알맞은 크기 · 일찍 멈추기 · 규율 중 · 다시 잰 기록)의 실전 점수
# %%
import warnings; warnings.filterwarnings("ignore")
import numpy as np, pandas as pd
from sklearn.neural_network import MLPClassifier
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch04_fruit.csv"
try:
    d = pd.read_csv("data/ch04_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
TR, VA, BIG = (d[d.split == s].reset_index(drop=True) for s in ("train", "val", "big"))   # 연습장 44 · 실전 시험장 60 · 더 많은 기록
F = lambda t: (t[["redness", "elongation"]].values - .5) * 4
Y = lambda t: (t.name == "사과").astype(int).values
def circuit(hidden, alpha=0.0):                     # 톱니 회로 = 작은 신경망 (한 줌 11)
    return MLPClassifier(hidden, solver="adam", batch_size=11, learning_rate_init=.01, alpha=alpha, random_state=104)
def laps(m, data=TR, n=400):                        # 바퀴마다 연습장 점수와 실전 점수
    tr, va = [], []
    for _ in range(n):
        m.partial_fit(F(data), Y(data), classes=[0, 1])
        tr.append(m.score(F(TR), Y(TR))); va.append(m.score(F(VA), Y(VA)))
    return tr, va
import itertools
def aug(t, k, seed=104):
    if not k: return t
    r = np.random.default_rng(seed); out = [t]
    for _ in range(k):
        c = t.copy(); c[["redness", "elongation"]] = c[["redness", "elongation"]].values + r.normal(0, .03, (len(t), 2)); out.append(c)
    return pd.concat(out).reset_index(drop=True)
def run(c):
    m = circuit((16,) if c[0] else (128,), alpha=.03 if c[2] else 0.); data = aug(TR, 4) if c[3] else TR
    best, wait = -1, 0
    for _ in range(400):
        m.partial_fit(F(data), Y(data), classes=[0, 1]); v = m.score(F(VA), Y(VA))
        if c[1]:
            if v > best: best, wait = v, 0
            else:
                wait += 1
                if wait >= 10: return best
    return v
for c in itertools.product([0, 1], repeat=4):
    print("장비", c, "→ 실전", round(run(c), 3))
print("암기 골렘(큰 회로 400바퀴, 장비 없음) =", round(run((0, 0, 0, 0)), 3))
m = circuit((128,)); both = pd.concat([TR, VA])
for _ in range(400): m.partial_fit(F(both), Y(both), classes=[0, 1])
print("반칙(실전 과일을 연습장에 섞음) 실전", round(m.score(F(VA), Y(VA)), 3))
