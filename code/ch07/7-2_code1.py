# 테크노마기아 7-2 누구 탓인가 · 코드 1: 손잡이를 하나씩 흔들어 기울기 어림하기 (틀림 측정기 계산 횟수 세기)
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
calls = 0
def L_():
    global calls; calls += 1; return loss(forward(W, Xx, "sigmoid", False)[2], yx)
num = []
for w, b in W:
    for arr in (w, b):
        for idx in np.ndindex(arr.shape):
            old = arr[idx]; arr[idx] = old + 1e-4; up = L_(); arr[idx] = old - 1e-4; dn = L_(); arr[idx] = old; num.append((up - dn) / 2e-4)
print("손잡이", len(num), "개 → 틀림 측정기 계산", calls, "번")
hs, zs, out = forward(W, Xx, "sigmoid", False); g, _ = backward(W, hs, zs, out, yx, "sigmoid", False)
mem = np.concatenate([np.r_[gw.ravel(), gb.ravel()] for gw, gb in g])
print("메아리(앞으로 1번 + 뒤로 1번)와 하나씩 흔들기의 차이(최대):", float(np.abs(np.sort(mem) - np.sort(num)).max()))
for n in [9, 1000, 1000000]: print(f"손잡이 {n:,}개 → 하나씩 흔들기 {2 * n:,}번, 메아리 2번")
