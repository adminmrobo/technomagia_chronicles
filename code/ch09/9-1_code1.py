# 테크노마기아 9장 공방 부록 9-1 — 순서가 있는 기록 · 섞은 수위 기록
# 파일 하나로 실행된다(numpy만 필요). 앞부분은 9장 공용 코드(seq.py)와 같다.

# 테크노마기아 9장 공방 부록 공용: numpy로 짠 기억 구슬(RNN) · 기억의 문지기(LSTM) · 가벼운 문지기(GRU)
# 한 칸씩 걸으며 기억을 넘기고(앞으로), 끝에서 꾸중을 시간을 거슬러 돌려보낸다(뒤로: 시간을 거스르는 메아리).
import numpy as np

GATES = {'rnn': 1, 'gru': 3, 'lstm': 4}                          # 기억 구슬 몇 벌을 쓰는가
def sig(z): return 1 / (1 + np.exp(-z))

def init(kind, I, H, O, seed):
    r = np.random.default_rng(seed); G = GATES[kind]; a = 1 / np.sqrt(H)                # 손잡이 처음 값: ±1/√H 안에서 고르게 (PyTorch 기본과 같은 방식)
    P = {'W': r.uniform(-a, a, (I + H, G * H)), 'b': np.zeros(G * H), 'Wo': r.uniform(-a, a, (H, O)), 'bo': np.zeros(O)}
    if kind in ('lstm', 'gru'): P['b'][H:2 * H] = 3.0           # 간직 문(LSTM 망각 게이트, GRU 섞기 문)을 처음부터 거의 열어 둔다(흔한 요령)
    return P

def count(kind, I, H):                                          # 이 장의 단순 셈법: 기억 구슬 한 벌 = H × (H + I) + H
    return GATES[kind] * (H * (H + I) + H)

def forward(kind, P, X):                                        # X: (N, T, I) → 칸마다의 기억, 끝의 출력
    N, T, I = X.shape; H = P['Wo'].shape[0]; h = np.zeros((N, H)); c = np.zeros((N, H)); cache = []
    for t in range(T):
        x = X[:, t]; xh = np.concatenate([x, h], 1)
        if kind == 'rnn':
            hn = np.tanh(xh @ P['W'] + P['b']); cache.append((xh, hn)); h = hn
        elif kind == 'lstm':
            z = xh @ P['W'] + P['b']; i, f, g, o = sig(z[:, :H]), sig(z[:, H:2 * H]), np.tanh(z[:, 2 * H:3 * H]), sig(z[:, 3 * H:])
            cn = f * c + i * g; tc = np.tanh(cn); hn = o * tc; cache.append((xh, c, i, f, g, o, tc)); c, h = cn, hn
        else:                                                   # gru: 섞기 문 u, 되돌아보기 문 r
            Wx, Wh = P['W'][:I], P['W'][I:]; zr = xh @ P['W'][:, :2 * H] + P['b'][:2 * H]; r, u = sig(zr[:, :H]), sig(zr[:, H:])
            n = np.tanh(x @ Wx[:, 2 * H:] + (r * h) @ Wh[:, 2 * H:] + P['b'][2 * H:]); hn = (1 - u) * n + u * h
            cache.append((xh, h, r, u, n)); h = hn
    return h, h @ P['Wo'] + P['bo'], cache

def backward(kind, P, X, cache, h, dout):                       # dout: 끝 출력의 꾸중 → 손잡이마다의 몫, 칸마다 메아리 세기
    N, T, I = X.shape; H = h.shape[1]; g = {k: np.zeros_like(v) for k, v in P.items()}
    g['Wo'] = h.T @ dout; g['bo'] = dout.sum(0); dh = dout @ P['Wo'].T; dc = np.zeros((N, H)); echo = np.zeros(T)
    for t in range(T - 1, -1, -1):
        echo[t] = np.abs(dh).mean()                             # 이 칸의 기억에 닿은 메아리 세기
        if kind == 'rnn':
            xh, hn = cache[t]; dz = dh * (1 - hn ** 2); g['W'] += xh.T @ dz; g['b'] += dz.sum(0); dh = (dz @ P['W'].T)[:, I:]
        elif kind == 'lstm':
            xh, c, i, f, gg, o, tc = cache[t]; do = dh * tc; dcn = dc + dh * o * (1 - tc ** 2)
            di, df, dg = dcn * gg, dcn * c, dcn * i; dc = dcn * f
            dz = np.concatenate([di * i * (1 - i), df * f * (1 - f), dg * (1 - gg ** 2), do * o * (1 - o)], 1)
            g['W'] += xh.T @ dz; g['b'] += dz.sum(0); dh = (dz @ P['W'].T)[:, I:]
        else:
            xh, hp, r, u, n = cache[t]; x = xh[:, :I]; Wh = P['W'][I:]
            dn = dh * (1 - u); du = dh * (hp - n); dhp = dh * u
            dzn = dn * (1 - n ** 2); g['W'][:I, 2 * H:] += x.T @ dzn; g['W'][I:, 2 * H:] += (r * hp).T @ dzn; g['b'][2 * H:] += dzn.sum(0)
            drh = dzn @ Wh[:, 2 * H:].T; dr = drh * hp; dhp += drh * r
            dzr = np.concatenate([dr * r * (1 - r), du * u * (1 - u)], 1); g['W'][:, :2 * H] += xh.T @ dzr; g['b'][:2 * H] += dzr.sum(0)
            dh = dhp + (dzr @ P['W'][:, :2 * H].T)[:, I:]
    return g, echo

def softmax(o): e = np.exp(o - o.max(1, keepdims=True)); return e / e.sum(1, keepdims=True)
def onehot(S, K=12): return np.eye(K, dtype=float)[S]

def train(kind, P, X, y, epochs, lr, seed, bs=64, task='cls', clip=5.0):
    r = np.random.default_rng(seed); m = {k: np.zeros_like(v) for k, v in P.items()}; s = {k: np.zeros_like(v) for k, v in P.items()}; t = 0
    for ep in range(epochs):
        p = r.permutation(len(y))
        for a in range(0, len(y), bs):
            xb, yb = X[p[a:a + bs]], y[p[a:a + bs]]; h, o, cache = forward(kind, P, xb)
            if task == 'cls': d = softmax(o); d[np.arange(len(yb)), yb] -= 1; d /= len(yb)
            else: d = 2 * (o - yb.reshape(-1, 1)) / len(yb)
            g, _ = backward(kind, P, xb, cache, h, d); t += 1
            nrm = np.sqrt(sum((v ** 2).sum() for v in g.values()))
            if nrm > clip: g = {k: v * clip / nrm for k, v in g.items()}   # 메아리가 폭주하지 않게 묶어 둔다
            for k in P:
                m[k] = .9 * m[k] + .1 * g[k]; s[k] = .999 * s[k] + .001 * g[k] ** 2
                P[k] -= lr * (m[k] / (1 - .9 ** t)) / (np.sqrt(s[k] / (1 - .999 ** t)) + 1e-8)
    return P

def acc(kind, P, X, y): return float((forward(kind, P, X)[1].argmax(1) == y).mean())

# ───────── 이 장의 데이터 ─────────
def clue_task(L, n, r):                                         # [단서 색] + [방해 L칸] + [물음표]. 정답은 맨 처음 색
    y = r.integers(0, 3, n); D = r.integers(0, 11, (n, L))      # 방해 칸에는 아이콘 8종과 색 구슬 3종이 섞인다(나중 색에 속지 말 것)
    S = np.concatenate([y[:, None], D, np.full((n, 1), 11)], 1)
    return onehot(S), y, S

def river(r, n=600):                                            # 하루 주기(24칸)와 긴 주기(97칸)가 겹친 합성 수위
    t = np.arange(n); v = .5 + .3 * np.sin(2 * np.pi * t / 24) + .1 * np.sin(2 * np.pi * t / 97) + r.normal(0, .03, n)
    return np.clip(v, 0, 1)

# ───────── 이 장의 실험 조건 ─────────
EP, LR, SEEDS = 15, .005, (1091, 1092, 1093)                   # 같은 에포크·학습률, 학습 시드 3개의 평균으로 잰다
def clue_acc(kind, H, L, seeds=SEEDS):
    r = np.random.default_rng(109 + L); X, y, _ = clue_task(L, 3000, r); Xt, yt, _ = clue_task(L, 300, r)
    a = [acc(kind, train(kind, init(kind, 12, H, 3, s), X, y, EP, LR, s + 100), Xt, yt) for s in seeds]
    return float(np.mean(a)), a

from itertools import permutations
rv = river(np.random.default_rng(109))                         # 수위 = 0.5 + 0.3·sin(2πt/24) + 0.1·sin(2πt/97) + 잡음(σ 0.03)
print('바로 앞 값으로 맞히기(시험 100칸) 평균 절대 오차, 순서대로:', round(np.abs(rv[500:] - rv[499:-1]).mean(), 3))
sh = np.random.default_rng(1094).permutation(rv)
print('같은 값을 섞은 기록에서:', round(np.abs(sh[500:] - sh[499:-1]).mean(), 3))
print('과제(2칸 앞 값):', round(np.abs(rv[500:] - rv[498:-2]).mean(), 3))
CARDS = ['멈추기', '기름 붓기', '뚜껑 닫기', '다시 돌리기']
def result(order):
    pos = {c: i for i, c in enumerate(order)}
    if pos[0] != 0 or pos[3] != 3: return '기름이 튄다'        # 돌아가는 바퀴에 손을 대면 기름이 튄다
    if pos[2] < pos[1]: return '기름을 못 붓는다'
    return '멀쩡하다'
res = [result(p) for p in permutations(range(4))]
print('줄 세우는 방법', len(res), '가지 →', {k: res.count(k) for k in set(res)})
