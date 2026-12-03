# 테크노마기아 6-7 다른 갈래 · 코드 1: 퍼지 소속, 카오스 두 수열(로지스틱 사상), 예고 대결
# %%
import math
def warm(t): return max(0.0, min(1.0, (t - 10) / 10, (35 - t) / 10))   # "따뜻함" 소속 정도: 10~20도에서 오르고 25~35도에서 내린다
for t in [5, 15, 22, 28, 38]: print(f"{t}도: 따뜻함 {warm(t):.2f}")
# %% 카오스: x ← 3.9 × x × (1 − x)
a, b = 0.5, 0.501; gap = []
for n in range(40): a, b = 3.9 * a * (1 - a), 3.9 * b * (1 - b); gap.append(abs(a - b))
print("두 수열의 차이: 5걸음", round(gap[4], 4), " 20걸음", round(gap[19], 4), " 40걸음", round(gap[39], 4))
# %% 예고 대결: 엇갈림 네 점, 100바퀴 대 1000바퀴 (지나온 최고 정답률)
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
X4 = [(0, 0), (1, 1), (0, 1), (1, 0)]; y4 = [-1, -1, 1, 1]
for n in (100, 1000):
    w, m, h = perceptron(X4, y4, [2, 0, 1, 3], n, stop=False); print(n, "바퀴 → 지나온 최고", max(perceptron.trace))
X4b = [(0, 0), (1, 1), (0, 1), (1.6, 1.6)]; w, m, h = perceptron(X4b, y4, [2, 0, 1, 3], 100); print("반칙(구슬 하나 옮김) →", max(perceptron.trace))
