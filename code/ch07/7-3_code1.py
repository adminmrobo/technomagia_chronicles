# 테크노마기아 7-3 꾸중의 메아리 · 코드 1: 작은 망(2-2-1)을 메아리로 2000걸음 학습 (연쇄법칙은 backward 함수 안에서만)
# %%
import warnings; warnings.filterwarnings("ignore")
# 테크노마기아 7장 공방 부록 공용: numpy로 짠 깊은 망 (앞으로 한 번 · 꾸중의 메아리 뒤로 한 번)
# 입력 2 → 숨은 층 L개(층마다 마디 8) → 출구 1. 문턱 모양: sigmoid(부드러운 언덕) / relu(꺾인 문턱). res=True면 층마다 지름길 통로.
import numpy as np

def init(L, width=8, seed=107, act="sigmoid", res=False):
    r = np.random.default_rng(seed); W = []
    sizes = [2] + [width] * L + [1]
    for k, (a, b) in enumerate(zip(sizes[:-1], sizes[1:])):
        scale = np.sqrt(2 / a) if act == "relu" else np.sqrt(1 / a)
        if res and 1 <= k < L: scale /= np.sqrt(L)             # 지름길이 있는 층은 곁가지를 작게 시작한다
        W.append([r.normal(0, scale, (a, b)), np.zeros(b)])
    return W

def f(z, act): return np.maximum(z, 0) if act == "relu" else 1 / (1 + np.exp(-z))
def df(z, act):
    if act == "relu": return (z > 0).astype(float)
    s = 1 / (1 + np.exp(-z)); return s * (1 - s)            # 부드러운 언덕의 기울기는 많아야 0.25

def forward(W, X, act, res):
    hs, zs = [X], []
    for i, (w, b) in enumerate(W[:-1]):
        z = hs[-1] @ w + b; zs.append(z)
        hs.append(hs[-1] + f(z, act) if (res and i >= 1) else f(z, act))     # 지름길: 앞 층 신호를 그대로 더한다
    out = 1 / (1 + np.exp(-(hs[-1] @ W[-1][0] + W[-1][1])))
    return hs, zs, out

def backward(W, hs, zs, out, y, act, res):
    n = len(y); g = [None] * len(W)
    d = (out - y.reshape(-1, 1)) / n                           # 출구의 꾸중
    g[-1] = [hs[-1].T @ d, d.sum(0)]
    dh = d @ W[-1][0].T; echo = []
    for i in range(len(W) - 2, -1, -1):
        echo.append(float(np.abs(dh).mean()))                  # 이 층에 닿은 메아리 세기
        dz = dh * df(zs[i], act)
        g[i] = [hs[i].T @ dz, dz.sum(0)]
        dh = dz @ W[i][0].T + (dh if (res and i >= 1) else 0)  # 지름길로는 메아리가 깎이지 않고 그대로
    return g, echo[::-1]                                       # echo[0] = 첫 층, echo[-1] = 출구 바로 앞 층

def loss(out, y):
    p = np.clip(out.ravel(), 1e-12, 1 - 1e-12); return float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean())

def train(W, X, y, act, res, epochs, lr):
    for _ in range(epochs):
        hs, zs, out = forward(W, X, act, res); g, _ = backward(W, hs, zs, out, y, act, res)
        for (w, b), (gw, gb) in zip(W, g): w -= lr * gw; b -= lr * gb
    return W

def acc(W, X, y, act, res): return float(((forward(W, X, act, res)[2].ravel() >= .5) == (y == 1)).mean())
# %%
r = np.random.default_rng(106); P = r.integers(0, 4, 200); X4 = np.array([(0, 0), (1, 1), (0, 1), (1, 0)])   # 6장과 같은 흔들리는 엇갈림 200점
X = (X4[P] + r.normal(0, .12, (200, 2))).round(3); y = (np.array([-1, -1, 1, 1])[P] > 0).astype(float); Xc = X - .5
tr, va = slice(0, 150), slice(150, 200)                                                                  # 연습장 150 / 모의고사 50
Xx = X4 - .5; yx = np.array([0, 0, 1, 1.]); W = init(1, width=2, seed=107)
for s in range(2001):
    hs, zs, out = forward(W, Xx, "sigmoid", False)
    if s in (0, 100, 500, 1000, 2000): print(f"{s:4d}걸음: 틀림 측정기 {loss(out, yx):.4f}")
    if s == 2000: break
    g, _ = backward(W, hs, zs, out, yx, "sigmoid", False)
    for (w, b), (gw, gb) in zip(W, g): w -= 1.0 * gw; b -= 1.0 * gb
print("엇갈림", int(acc(W, Xx, yx, "sigmoid", False) * 4), "/ 4")
