# 테크노마기아 4-6 일찍 멈추기 · 코드 1: 참을성 1 / 10 / 50
# 하는 일: 큰 회로를 돌리며 실전 점수가 참을성 바퀴만큼 나아지지 않으면 멈추고, 가장 좋았던 바퀴로 되돌린다.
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
tr, va = laps(circuit((128,)))
for p in [1, 10, 50]:
    best, be, wait = -1, 0, 0
    for e, v in enumerate(va, 1):
        if v > best: best, be, wait = v, e, 0
        else:
            wait += 1
            if wait >= p: break
    print(f"참을성 {p:2d}: {e}바퀴에 멈춤 → {be}바퀴로 되돌림, 실전 {best:.3f}")
print("끝까지(400바퀴) 돌리면 실전", round(va[-1], 3))
