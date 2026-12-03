# 테크노마기아 6-5 엇갈림 수수께끼(XOR) · 코드 1: 선 하나의 최대, 퍼셉트론 100바퀴, 흔들리는 엇갈림 200점
# %%
import numpy as np, math
def perceptron(X, y, order, epochs, lr=0.1, val=None, stop=True):
    """틀린 예에서만 선을 옮기는 퍼셉트론 (브라우저 실습과 같은 순서·같은 계산)"""
    w0 = w1 = b = 0.0; moves = 0; hist = []; trace = []
    for ep in range(epochs):
        changed = 0
        for i in order:
            s = w0 * X[i][0] + w1 * X[i][1] + b
            out = 1 if s >= 0 else -1
            if out != y[i]:
                w0 += lr * y[i] * X[i][0]; w1 += lr * y[i] * X[i][1]; b += lr * y[i]; moves += 1; changed += 1
            trace.append(sum((1 if w0 * a[0] + w1 * a[1] + b >= 0 else -1) == t for a, t in zip(X, y)) / len(y))   # 한 걸음마다 정답률
        acc = lambda XX, yy: sum((1 if w0 * a[0] + w1 * a[1] + b >= 0 else -1) == t for a, t in zip(XX, yy)) / len(yy)
        hist.append((acc(X, y), acc(*val) if val else None))
        if stop and changed == 0: break
    perceptron.trace = trace
    return (w0, w1, b), moves, hist
X4 = [(0, 0), (1, 1), (0, 1), (1, 0)]; y4 = [-1, -1, 1, 1]          # 어두움(−1) 둘, 밝음(+1) 둘
best = 0
for k in range(360):                                                  # 선을 1도씩 돌리고, 위치를 0.01씩 옮기며 전부 시험
    a = math.radians(k); n0, n1 = math.cos(a), math.sin(a)
    for c in np.arange(-1.5, 1.5, 0.01):
        best = max(best, sum((1 if n0 * p[0] + n1 * p[1] - c >= 0 else -1) == t for p, t in zip(X4, y4)))
print("선 하나로 맞힐 수 있는 최대:", best, "/ 4")
w, moves, h = perceptron(X4, y4, [2, 0, 1, 3], 100, stop=False)
T = perceptron.trace; print("퍼셉트론 100바퀴(400걸음): 선을 옮길 때마다 정답률(처음 12번)", T[:12], " 나온 값", sorted(set(T)), " 선 옮김", moves, "번")
# %% 흔들리는 엇갈림 200점
r = np.random.default_rng(106); P = r.integers(0, 4, 200); pts = np.array(X4)[P] + r.normal(0, .12, (200, 2)); lab = np.array(y4)[P]
Xn = pts.round(3).tolist(); yn = lab.tolist(); order = list(range(150))
w, moves, h = perceptron(Xn, yn, order, 20, val=(Xn[150:], yn[150:]), stop=False)
print("흔들리는 엇갈림: 20바퀴 모의고사", round(h[-1][1], 3), " 지나온 최고", round(max(v for _, v in h), 3))
