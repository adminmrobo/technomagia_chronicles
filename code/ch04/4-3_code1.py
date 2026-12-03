# 테크노마기아 4-3 갈라지는 두 점수 · 코드 1: 큰 회로(은닉 128) 400바퀴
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
for e in [1, 10, 30, 60, 100, 200, 400]:
    print(f"{e:3d}바퀴: 연습장 {tr[e - 1]:.3f}  실전 {va[e - 1]:.3f}")
print("실전 점수가 가장 높았던 바퀴:", int(np.argmax(va)) + 1, round(max(va), 3))
import matplotlib.pyplot as plt
plt.plot(tr, label="연습장 점수"); plt.plot(va, "--", label="실전 점수"); plt.xlabel("바퀴"); plt.legend(); plt.show()
