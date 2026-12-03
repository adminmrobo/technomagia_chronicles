# 테크노마기아 4-4 덜 배운 기계 · 코드 1: 바퀴 1 볼트, 붉은 정도만 보는 직선 기계, 60바퀴 볼트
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
from sklearn.linear_model import LogisticRegression
tr, va = laps(circuit((16,)), n=60)
one = LogisticRegression().fit((TR[["redness"]].values - .5) * 4, Y(TR))
s = lambda t: one.score((t[["redness"]].values - .5) * 4, Y(t))
print("바퀴 1 볼트       연습장", round(tr[0], 3), " 실전", round(va[0], 3))
print("붉은 정도만 보는 기계 연습장", round(s(TR), 3), " 실전", round(s(VA), 3))
print("60바퀴 볼트       연습장", round(tr[-1], 3), " 실전", round(va[-1], 3))
