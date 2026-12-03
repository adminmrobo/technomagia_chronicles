# 테크노마기아 6-4 퍼셉트론 · 코드 1: 흔한 사과·배(선 하나로 나뉨)와 장부 전체(예외형 포함)
# 갱신 규칙: 틀린 예를 만나면 귀 기울임 += 보폭 × 정답(+1/−1) × 입력, 문턱 += 보폭 × 정답
# %%
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
def read(name):
    try: return pd.read_csv(f"data/{name}")
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)
d = read("ch01_fruit.csv"); L = d[d.split == "ledger"].reset_index(drop=True)
def perceptron(X, y, order, epochs, lr=0.1, val=None, stop=True):
    """틀린 예에서만 선을 옮기는 퍼셉트론 (브라우저 실습과 같은 순서·같은 계산)"""
    w0 = w1 = b = 0.0; moves = 0; hist = []
    for ep in range(epochs):
        changed = 0
        for i in order:
            s = w0 * X[i][0] + w1 * X[i][1] + b
            out = 1 if s >= 0 else -1
            if out != y[i]:
                w0 += lr * y[i] * X[i][0]; w1 += lr * y[i] * X[i][1]; b += lr * y[i]; moves += 1; changed += 1
        acc = lambda XX, yy: sum((1 if w0 * a[0] + w1 * a[1] + b >= 0 else -1) == t for a, t in zip(XX, yy)) / len(yy)
        hist.append((acc(X, y), acc(*val) if val else None))
        if stop and changed == 0: break
    return (w0, w1, b), moves, hist
def run(data, epochs):
    X = data[["redness", "elongation"]].values.tolist(); y = [1 if n == "사과" else -1 for n in data.name]
    tr, va = train_test_split(np.arange(len(X)), test_size=0.25, stratify=y, random_state=106)
    order = [int(i) for i in np.random.default_rng(106).permutation(tr)]
    return perceptron(X, y, order, epochs, val=([X[i] for i in va], [y[i] for i in va]))
common = L[L.group.isin(["common_apple", "common_pear"])].reset_index(drop=True)
w, moves, h = run(common, 100); print("흔한 사과·배 160: 선 옮김", moves, "번,", len(h), "바퀴, 모의고사", round(h[-1][1], 3))
w, moves, h = run(L, 20); print("장부 전체 200: 20바퀴 동안 선 옮김", moves, "번, 마지막 모의고사", round(h[-1][1], 3), " 바퀴별 모의고사", [round(v, 2) for _, v in h])
# %% scikit-learn의 Perceptron과 비교
from sklearn.linear_model import Perceptron
p = Perceptron(random_state=106).fit(common[["redness", "elongation"]], common.name); print("sklearn Perceptron(흔한 사과·배) 정답률", p.score(common[["redness", "elongation"]], common.name))
