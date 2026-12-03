# 테크노마기아 8장 공방 부록 8-2 — 작은 돋보기로 훑기 · 숫자 개수 세기
# 파일 하나로 실행된다(numpy만 필요). 앞부분은 8장 공용 코드(eye.py)와 같다.

# 테크노마기아 8장 공방 부록 공용: 12×12 도형 그림 만들기 + numpy로 짠 펼친 눈·돋보기 눈
# 그림: 0(검정)~1(흰색) 회색조. 사과·배·톱니(1장 물레방아 소재), 공구 3종, 대서고 도형 8종.
# 돋보기 눈: 3×3 돋보기 F1개 → 꺾인 문턱 → 2×2 요약 → 3×3 돋보기 F2개 → 꺾인 문턱 → 2×2 요약 → 마지막 요약(3×3→1칸) → 판정 3
import numpy as np

SS = 4                                                          # 한 칸을 4×4로 쪼개 가장자리를 부드럽게 칠한다
_g = (np.arange(12 * SS) + .5) / SS
GX, GY = np.meshgrid(_g, _g)                                    # GY는 아래로 갈수록 커진다

def _img(mask, r, noise=.08):
    v = mask.reshape(12, SS, 12, SS).mean((1, 3))
    return np.clip(v + r.normal(0, noise, (12, 12)), 0, 1)

def disc(cx, cy, rad): return (GX - cx) ** 2 + (GY - cy) ** 2 <= rad ** 2
def box(x0, x1, y0, y1): return (GX >= x0) & (GX <= x1) & (GY >= y0) & (GY <= y1)

def fruit(kind, r, dx=0, dy=0):
    s = r.uniform(.85, 1.1); cx, cy = 6 + dx, 6 + dy
    if kind == 0:                                               # 사과: 원 + 위쪽 꼭지
        rad = r.uniform(3, 4) * s; m = disc(cx, cy + .6, rad) | box(cx - .5, cx + .5, cy + .6 - rad - 2, cy + .6 - rad + .3)
    elif kind == 1:                                             # 배: 위 작은 원 + 아래 큰 원
        r2 = r.uniform(2.5, 3.5) * s; r1 = r.uniform(1.5, 2) * s; yb = cy + 1.4
        m = disc(cx, yb, r2) | disc(cx, yb - r2 - r1 + 1.3, r1) | box(cx - r1 * .8, cx + r1 * .8, yb - r2 - .2, yb - r2 + 1)
    else:                                                       # 톱니: 원 + 바깥 돌기 6~8개 + 가운데 구멍
        rad = r.uniform(2.6, 3) * s; k = r.integers(6, 9); ph = r.uniform(0, 2 * np.pi)
        m = disc(cx, cy, rad)
        for i in range(k):
            a = ph + 2 * np.pi * i / k; m |= disc(cx + (rad + .6) * np.cos(a), cy + (rad + .6) * np.sin(a), .85)
        m &= ~disc(cx, cy, 1.1 * s)
    return _img(m, r)

def tool(kind, r, dx=0, dy=0, noise=.08):
    s = r.uniform(.85, 1.1); cx, cy = 6 + dx, 6 + dy
    if kind == 0:                                               # 망치: 세로 손잡이 + 위쪽 가로 머리
        m = box(cx - .6, cx + .6, cy - 2 * s, cy + 4.5 * s) | box(cx - 3.5 * s, cx + 2.5 * s, cy - 4 * s, cy - 2 * s)
    elif kind == 1:                                             # 렌치: 비스듬한 손잡이 + 위쪽 입 벌린 고리
        t = np.linspace(-4, 2, 40) * s; m = np.zeros_like(GX, bool)
        for u in t: m |= disc(cx - u * .6, cy - u * .8, .75)
        hx, hy = cx + 1.2 * s * 2.2, cy - 1.6 * s * 2.2
        m |= disc(hx, hy, 2.2 * s); m &= ~(disc(hx + .9, hy - .9, 1.2 * s))
    else:                                                       # 나사: 위쪽 둥근 머리 + 톱니 무늬 몸통
        m = disc(cx, cy - 3 * s, 2.2 * s) & (GY <= cy - 2.4 * s)
        for i in range(6):
            y = cy - 2.2 * s + i * 1.1 * s; m |= box(cx - (1.3 if i % 2 else .7), cx + (1.3 if i % 2 else .7), y, y + .9)
    return _img(m, r, noise)

def library(kind, r, dx=0, dy=0, noise=.08):
    s = r.uniform(.85, 1.1); cx, cy = 6 + dx, 6 + dy; R = 3.6 * s
    ang = np.arctan2(GY - cy, GX - cx); rr = np.hypot(GX - cx, GY - cy)
    if kind == 0: m = rr <= R * (.62 + .38 * np.cos(5 * (ang + np.pi / 2)))          # 별
    elif kind == 1: m = box(cx - 1, cx + 1, cy - R, cy + R) | box(cx - R, cx + R, cy - 1, cy + 1)   # 십자
    elif kind == 2: m = (GY <= cy + R * .8) & (np.abs(GX - cx) <= (GY - (cy - R)) * .6)   # 세모
    elif kind == 3: m = box(cx - R * .8, cx + R * .8, cy - R * .8, cy + R * .8) & ~box(cx - R * .35, cx + R * .35, cy - R * .35, cy + R * .35)  # 네모(속 빈)
    elif kind == 4: m = disc(cx, cy, R) & ~disc(cx + 1.6 * s, cy - .8, R * .85)          # 달
    elif kind == 5: m = disc(cx - 1.5 * s, cy - 1, 1.9 * s) | disc(cx + 1.5 * s, cy - 1, 1.9 * s) | ((GY >= cy - 1) & (np.abs(GX - cx) <= (cy + R - GY) * .9))  # 하트
    elif kind == 6: m = np.abs(GY - cy - 1.6 * np.sin((GX - cx) * 1.2)) <= .9 * s                     # 물결
    else: m = box(cx - R, cx + .5, cy - .7, cy + .7) | ((GX >= cx) & (GX <= cx + R) & (np.abs(GY - cy) <= (cx + R - GX) * .9))  # 화살표
    return _img(m, r, noise)

def make_set(maker, n_per, kinds, r, shift=0, **kw):
    X, y = [], []
    for k in range(kinds):
        for _ in range(n_per):
            dx, dy = (r.integers(-shift, shift + 1, 2) if shift else (0, 0)); X.append(maker(k, r, dx, dy, **kw)); y.append(k)
    X = np.array(X, np.float32); y = np.array(y); p = r.permutation(len(y)); return X[p], y[p]

def shift_img(x, dx, dy):                                      # 그림을 칸 단위로 옮기고 빈 칸은 0
    out = np.zeros_like(x); H = x.shape[-1]
    ys, yd = (slice(0, H - dy), slice(dy, H)) if dy >= 0 else (slice(-dy, H), slice(0, H + dy))
    xs, xd = (slice(0, H - dx), slice(dx, H)) if dx >= 0 else (slice(-dx, H), slice(0, H + dx))
    out[..., yd, xd] = x[..., ys, xs]; return out

# ───────── 펼친 눈 (144 → 32 → 3) ─────────
def mlp_init(r, hid=32, out=3):
    return {'W1': r.normal(0, np.sqrt(2 / 144), (144, hid)), 'b1': np.zeros(hid), 'W2': r.normal(0, np.sqrt(2 / hid), (hid, out)), 'b2': np.zeros(out)}

def mlp_forward(P, X):
    a = X.reshape(len(X), -1); z = a @ P['W1'] + P['b1']; h = np.maximum(z, 0); return {'a': a, 'z': z, 'h': h, 'o': h @ P['W2'] + P['b2']}

def mlp_backward(P, c, d):
    g = {'W2': c['h'].T @ d, 'b2': d.sum(0)}; dh = d @ P['W2'].T * (c['z'] > 0)
    g['W1'] = c['a'].T @ dh; g['b1'] = dh.sum(0); return g, (dh @ P['W1'].T)

# ───────── 돋보기 눈 ─────────
def im2col(X):                                                  # X (N,H,W,C) → (N,H,W,9C), 테두리 1칸 채움
    N, H, W, C = X.shape; Xp = np.pad(X, ((0, 0), (1, 1), (1, 1), (0, 0)))
    return np.concatenate([Xp[:, i:i + H, j:j + W, :] for i in range(3) for j in range(3)], axis=3)

def col2im(dcol, C):
    N, H, W, _ = dcol.shape; dXp = np.zeros((N, H + 2, W + 2, C))
    k = 0
    for i in range(3):
        for j in range(3):
            dXp[:, i:i + H, j:j + W, :] += dcol[..., k * C:(k + 1) * C]; k += 1
    return dXp[:, 1:-1, 1:-1, :]

def pool(X):
    N, H, W, C = X.shape; v = X.reshape(N, H // 2, 2, W // 2, 2, C); m = v.max((2, 4)); return m, v

def unpool(dm, v, m):
    mask = (v == m[:, :, None, :, None, :]); mask = mask / mask.sum((2, 4), keepdims=True)
    return (mask * dm[:, :, None, :, None, :]).reshape(v.shape[0], v.shape[1] * 2, v.shape[3] * 2, v.shape[5])

def cnn_init(r, f1=4, f2=8, out=3):
    return {'K1': r.normal(0, np.sqrt(2 / 9), (9, f1)), 'c1': np.zeros(f1), 'K2': r.normal(0, np.sqrt(2 / (9 * f1)), (9 * f1, f2)), 'c2': np.zeros(f2),
            'W': r.normal(0, np.sqrt(1 / f2), (f2, out)), 'b': np.zeros(out)}

def cnn_forward(P, X):
    c = {}; c['x'] = X[..., None]                               # (N,12,12,1)
    c['col1'] = im2col(c['x']); c['z1'] = c['col1'] @ P['K1'] + P['c1']; c['h1'] = np.maximum(c['z1'], 0)
    c['p1'], c['v1'] = pool(c['h1'])                            # 6×6
    c['col2'] = im2col(c['p1']); c['z2'] = c['col2'] @ P['K2'] + P['c2']; c['h2'] = np.maximum(c['z2'], 0)
    c['p2'], c['v2'] = pool(c['h2'])                            # 3×3
    c['f'] = c['p2'].max((1, 2))                                # 마지막 요약: 3×3 지도를 한 칸으로(가장 밝은 값)
    c['o'] = c['f'] @ P['W'] + P['b']; return c

def cnn_backward(P, c, d, need_x=False):
    g = {'W': c['f'].T @ d, 'b': d.sum(0)}
    mk = (c['p2'] == c['f'][:, None, None, :]); mk = mk / mk.sum((1, 2), keepdims=True)
    dp2 = mk * (d @ P['W'].T)[:, None, None, :]; dh2 = unpool(dp2, c['v2'], c['p2']); dz2 = dh2 * (c['z2'] > 0)
    g['K2'] = c['col2'].reshape(-1, c['col2'].shape[-1]).T @ dz2.reshape(-1, dz2.shape[-1]); g['c2'] = dz2.sum((0, 1, 2))
    dp1 = col2im(dz2 @ P['K2'].T, c['p1'].shape[-1]); dh1 = unpool(dp1, c['v1'], c['p1']); dz1 = dh1 * (c['z1'] > 0)
    g['K1'] = c['col1'].reshape(-1, 9).T @ dz1.reshape(-1, dz1.shape[-1]); g['c1'] = dz1.sum((0, 1, 2))
    dx = col2im(dz1 @ P['K1'].T, 1)[..., 0] if need_x else None
    return g, dx

# ───────── 공용: 틀림 측정기·학습·정답률·얼룩 ─────────
def softmax(o): e = np.exp(o - o.max(1, keepdims=True)); return e / e.sum(1, keepdims=True)
FWD = {'mlp': (mlp_forward, mlp_backward), 'cnn': (cnn_forward, cnn_backward)}

def predict(kind, P, X, bs=500):
    f = FWD[kind][0]; return np.concatenate([f(P, X[i:i + bs])['o'].argmax(1) for i in range(0, len(X), bs)])

def acc(kind, P, X, y): return float((predict(kind, P, X) == y).mean())

def grad_x(kind, P, X, y):                                      # 그림 칸마다 "틀림이 커지는 방향"
    f, b = FWD[kind]; c = f(P, X); d = softmax(c['o']); d[np.arange(len(y)), y] -= 1
    if kind == 'cnn': return b(P, c, d / len(y), need_x=True)[1]
    return b(P, c, d / len(y))[1].reshape(X.shape)

def smudge(kind, P, X, y, eps):                                 # 카멜레온의 얼룩: 그 방향 부호로 eps만큼
    if eps == 0: return X.copy()
    return np.clip(X + eps * np.sign(grad_x(kind, P, X, y)), 0, 1).astype(np.float32)

def smudge_steps(kind, P, X, y, eps, steps=10):               # 새 붓: 얼룩을 여러 번 나눠 찍는다(연습에 없던 방식)
    A = X.copy()
    for _ in range(steps):
        A = np.clip(np.clip(A + eps / 4 * np.sign(grad_x(kind, P, A, y)), X - eps, X + eps), 0, 1).astype(np.float32)
    return A

def train(kind, P, X, y, r, Xv=None, yv=None, epochs=20, lr=.01, bs=32, adv=0.0, freeze=()):
    f, b = FWD[kind]; m = {k: np.zeros_like(v) for k, v in P.items()}; s = {k: np.zeros_like(v) for k, v in P.items()}; t = 0
    best = (-1, None); hist = []
    for ep in range(epochs):
        p = r.permutation(len(y))
        for i in range(0, len(y), bs):
            xb, yb = X[p[i:i + bs]], y[p[i:i + bs]]
            if adv: xb = np.concatenate([xb, smudge(kind, P, xb, yb, adv)]); yb = np.concatenate([yb, yb])   # 얼룩 연습: 얼룩 그림을 섞는다
            c = f(P, xb); d = softmax(c['o']); d[np.arange(len(yb)), yb] -= 1; g, _ = b(P, c, d / len(yb)); t += 1
            for k in P:
                if k in freeze: continue
                m[k] = .9 * m[k] + .1 * g[k]; s[k] = .999 * s[k] + .001 * g[k] ** 2
                P[k] -= lr * (m[k] / (1 - .9 ** t)) / (np.sqrt(s[k] / (1 - .999 ** t)) + 1e-8)
        if Xv is not None:
            a = acc(kind, P, Xv, yv); hist.append(a)
            if a > best[0]: best = (a, {k: v.copy() for k, v in P.items()})   # 조기 종료: 검증이 가장 좋던 때를 남긴다
    if best[1] is not None: P.update(best[1])
    return P, hist

# ───────── 이 장의 그림 묶음 (시드 108, 페이지와 같은 순서로 만든다) ─────────
S_INIT, S_SHUF = 1086, 1186
r = np.random.default_rng(108)
Xc, yc = make_set(fruit, 200, 3, r); Xs, ys = make_set(fruit, 200, 3, r, 3)       # 가운데 연습 600 / 옮긴 연습 600 (±3칸)
Vc, vc = make_set(fruit, 50, 3, r); Vs, vs = make_set(fruit, 50, 3, r, 3)         # 검증(조기 종료용)
Tc, tc = make_set(fruit, 50, 3, r); Ts, ts = make_set(fruit, 50, 3, r, 3)         # 가운데 시험 150 / 옮긴 시험 150
def fresh(kind, **k): return (mlp_init if kind == 'mlp' else cnn_init)(np.random.default_rng(S_INIT), **k)
def fit(kind, P, X, y, Xv, yv, **k): return train(kind, P, X, y, np.random.default_rng(S_SHUF), Xv, yv, **k)[0]
NAMES = ['사과', '배', '톱니']

def conv_loop(img, k):                                        # 이중 for 문으로 직접 훑기 (테두리 1칸 채움)
    p = np.pad(img, 1); out = np.zeros_like(img)
    for i in range(img.shape[0]):
        for j in range(img.shape[1]): out[i, j] = (p[i:i + 3, j:j + 3] * k).sum()   # 돋보기 9칸 × 그림 9칸을 곱해 더한다
    return out
KERNELS = {'세로선': [[-1, 1, -1]] * 3, '가로선': [[-1, -1, -1], [1, 1, 1], [-1, -1, -1]], '대각선': [[1, -1, -1], [-1, 1, -1], [-1, -1, 1]], '점': [[-1, -1, -1], [-1, 1, -1], [-1, -1, -1]]}
img = Tc[np.where(tc == 2)[0][0]]
for nm, k in KERNELS.items():
    m = conv_loop(img, np.array(k, float)); m2 = (im2col(img[None, :, :, None]) @ np.array(k, float).reshape(9, 1))[0, :, :, 0]
    print(nm, '가장 밝은 칸', np.unravel_index(m.argmax(), m.shape), ' 두 계산의 차이', float(np.abs(m - m2).max()))
def count_flat(side, hid=32): return side * side * hid + hid
def count_conv(nf, k=3, ch=1): return k * k * ch * nf + nf
for side in (12, 24, 48): print(f'그림 {side}×{side}: 펼친 눈 첫 층 {count_flat(side):,} / 돋보기 4개 {count_conv(4)} / 8개 {count_conv(8)}')
