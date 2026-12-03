# 테크노마기아 4-8 더 많은 기록 · 코드 1: 다시 잰 기록(사본 0/2/4)과 더 많은 기록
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
def aug(t, k, seed=104):                            # 살피는 점에 작은 흔들림(표준편차 0.03)을 더한 사본 k개
    if not k: return t
    r = np.random.default_rng(seed); out = [t]
    for _ in range(k):
        c = t.copy(); c[["redness", "elongation"]] = c[["redness", "elongation"]].values + r.normal(0, .03, (len(t), 2)); out.append(c)
    return pd.concat(out).reset_index(drop=True)
for k in [0, 2, 4]:
    tr, va = laps(circuit((128,)), data=aug(TR, k)); print(f"다시 잰 사본 {k}: 기록 {len(aug(TR, k))} → 실전 {va[-1]:.3f}")
tr, va = laps(circuit((128,)), data=pd.concat([TR, BIG])); print(f"더 많은 기록: {len(TR) + len(BIG)} → 실전 {va[-1]:.3f}")
