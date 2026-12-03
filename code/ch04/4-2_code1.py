# 테크노마기아 4-2 외우기와 이해하기 · 코드 1: 암기 기계(이웃 1)와 볼트(60바퀴)의 본 문제·새 문제 점수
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
from sklearn.neighbors import KNeighborsClassifier
mem = KNeighborsClassifier(n_neighbors=1).fit(F(TR), Y(TR))
print("암기 골렘  본 문제", round(mem.score(F(TR), Y(TR)), 3), " 새 문제", round(mem.score(F(VA), Y(VA)), 3), f"({int(mem.score(F(VA), Y(VA)) * 60)}/60)")
tr, va = laps(circuit((16,)), n=60)
print("볼트 60바퀴 본 문제", round(tr[-1], 3), " 새 문제", round(va[-1], 3))
print("잘못 붙은 이름", int(TR.noisy.sum()), "개")
