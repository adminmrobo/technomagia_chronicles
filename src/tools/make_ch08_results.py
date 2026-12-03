# 8장 결과 미리 계산: 공방 부록과 같은 numpy 코드(code/ch08/eye.py)로 학습하고, 페이지에 넣을 숫자·그림·가중치를 data/ch08_results.json에 쓴다.
import os, sys, json, base64
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'code', 'ch08'))
import eye

S_INIT, S_SHUF = 1086, 1186
def u8(x): return base64.b64encode((np.clip(np.asarray(x), 0, 1) * 255).round().astype(np.uint8).tobytes()).decode()
def rnd(a, d=4): return np.round(np.asarray(a, float), d).tolist()
def f3(v): return round(float(v), 3)

r = np.random.default_rng(108)
Xc, yc = eye.make_set(eye.fruit, 200, 3, r); Xs, ys = eye.make_set(eye.fruit, 200, 3, r, 3)
Vc, vc = eye.make_set(eye.fruit, 50, 3, r); Vs, vs = eye.make_set(eye.fruit, 50, 3, r, 3)
Tc, tc = eye.make_set(eye.fruit, 50, 3, r); Ts, ts = eye.make_set(eye.fruit, 50, 3, r, 3)
def fresh(kind, **k): return (eye.mlp_init if kind == 'mlp' else eye.cnn_init)(np.random.default_rng(S_INIT), **k)
def fit(kind, P, X, y, Xv, yv, **k): return eye.train(kind, P, X, y, np.random.default_rng(S_SHUF), Xv, yv, **k)[0]

out = {}
# 8-1 펼친 눈
M, _ = eye.train('mlp', fresh('mlp'), Xc, yc, np.random.default_rng(S_SHUF), Vc, vc)
out['flat'] = [f3(eye.acc('mlp', M, Tc, tc)), f3(eye.acc('mlp', M, Ts, ts))]
ex_idx = [int(np.where(tc == k)[0][j]) for k in range(3) for j in range(2)]          # 이름마다 2장
out['ex'] = [u8(Tc[i]) for i in ex_idx]; out['ex_y'] = [int(tc[i]) for i in ex_idx]
out['mlp'] = {k: rnd(v, 5) for k, v in M.items()}
# 8-5 돋보기 눈(가운데 연습) · 이동 칸수별
C0 = fit('cnn', fresh('cnn'), Xc, yc, Vc, vc)
out['cnn_center'] = [f3(eye.acc('cnn', C0, Tc, tc)), f3(eye.acc('cnn', C0, Ts, ts))]
by = {'mlp': [], 'cnn': []}
for k in range(4):
    for kind, P in (('mlp', M), ('cnn', C0)):
        a = [eye.acc(kind, P, eye.shift_img(Tc, dx, dy), tc) for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k))]; by[kind].append(f3(np.mean(a)))
out['by_shift'] = by
C1 = fit('cnn', fresh('cnn'), Xs, ys, Vs, vs)                                         # 옮긴 연습
out['cnn_shift'] = [f3(eye.acc('cnn', C1, Tc, tc)), f3(eye.acc('cnn', C1, Ts, ts))]
by1 = []
for k in range(4):
    by1.append(f3(np.mean([eye.acc('cnn', C1, eye.shift_img(Tc, dx, dy), tc) for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k))])))
out['by_shift']['aug'] = by1
out['cnn'] = {k: rnd(v, 5) for k, v in C0.items()}                                    # 8-3 층별 지도용(가운데 연습한 눈)
# 8-7 얼룩
EPS = [0, .02, .04, .06, .08, .10, .15]
out['eps'] = EPS
out['smudge'] = [f3(eye.acc('cnn', C1, eye.smudge('cnn', C1, Ts, ts, e), ts)) for e in EPS]
nr = np.random.default_rng(1087)
out['noise'] = [f3(eye.acc('cnn', C1, np.clip(Ts + e * np.sign(nr.normal(size=Ts.shape)), 0, 1).astype(np.float32), ts)) for e in EPS]
adv_idx = [int(np.where(ts == k)[0][j]) for k in range(3) for j in range(2) ]
# 얼룩 0.08에서 판정이 뒤집히는 그림을 이름마다 하나씩 고른다
pick = []
A08 = eye.smudge('cnn', C1, Ts, ts, .08); p08 = eye.predict('cnn', C1, A08); p0 = eye.predict('cnn', C1, Ts)
for k in range(3):
    cand = np.where((ts == k) & (p0 == k) & (p08 != k))[0]; pick.append(int(cand[0]))
out['adv_ex'] = []
for i in pick:
    row = {'y': int(ts[i]), 'img': [], 'prob': [], 'noise': []}
    for e in EPS:
        a = eye.smudge('cnn', C1, Ts[i:i + 1], ts[i:i + 1], e); row['img'].append(u8(a[0]))
        row['prob'].append(rnd(eye.softmax(eye.cnn_forward(C1, a)['o'])[0], 3))
        nz = np.clip(Ts[i:i + 1] + e * np.sign(np.random.default_rng(1088 + i).normal(size=(1, 12, 12))), 0, 1).astype(np.float32)
        row['noise'].append([u8(nz[0]), rnd(eye.softmax(eye.cnn_forward(C1, nz)['o'])[0], 3)])
    out['adv_ex'].append(row)
# 8-8 ① 빌린 눈: 대서고 도형 2,400장으로 배운 눈의 돋보기 층을 고정하고 마지막 판정 층만 공구 그림으로 배운다
rl = np.random.default_rng(1089)
Lx, Ly = eye.make_set(eye.library, 300, 8, rl, 3); LVx, LVy = eye.make_set(eye.library, 30, 8, rl, 3)
Lib = fit('cnn', fresh('cnn', out=8), Lx, Ly, LVx, LVy)
out['lib_acc'] = f3(eye.acc('cnn', Lib, LVx, LVy))
rt = np.random.default_rng(1090)
Px, Py = eye.make_set(eye.tool, 30, 3, rt, 3); Qx, Qy = eye.make_set(eye.tool, 30, 3, rt, 3)
out['tool_ex'] = [u8(Qx[int(np.where(Qy == k)[0][0])]) for k in range(3)]
tr = {'scratch': [], 'borrow': [], 'n': [3, 9, 30]}
for n in (1, 3, 10):
    idx = np.concatenate([np.where(Py == k)[0][:n] for k in range(3)])
    S0 = eye.train('cnn', fresh('cnn'), Px[idx], Py[idx], np.random.default_rng(S_SHUF), epochs=300)[0]
    B = {k: v.copy() for k, v in Lib.items()}; B['W'] = np.zeros((8, 3)); B['b'] = np.zeros(3)
    B = eye.train('cnn', B, Px[idx], Py[idx], np.random.default_rng(S_SHUF), epochs=300, lr=.05, freeze=('K1', 'c1', 'K2', 'c2'))[0]
    tr['scratch'].append(f3(eye.acc('cnn', S0, Qx, Qy))); tr['borrow'].append(f3(eye.acc('cnn', B, Qx, Qy)))
out['transfer'] = tr
# 8-8 ② 얼룩 연습 · 보스전
def clean_adv(P, e=.08): return [f3(eye.acc('cnn', P, Ts, ts)), f3(eye.acc('cnn', P, eye.smudge('cnn', P, Ts, ts, e), ts))]
out['advtrain'] = {'off': clean_adv(C1)}
for e in (.04, .08):
    A = fit('cnn', fresh('cnn'), Xs, ys, Vs, vs, adv=e); out['advtrain'][str(e)] = clean_adv(A)
    if e == .08: Lian = A
Big = fit('cnn', fresh('cnn', f1=16, f2=32), Xs, ys, Vs, vs, epochs=30)
def duel(P): c, a = clean_adv(P); return [c, a, f3((c + a) / 2)]
out['duel'] = {'f': duel(Lian), 'r': duel(Big)}
# 반칙: 시험 얼룩 그림(리안 눈에 맞춘 것)을 연습에 넣고 같은 300장을 다시 본다
Ta = eye.smudge('cnn', Lian, Ts, ts, .08)
Fo = fit('cnn', {k: v.copy() for k, v in Lian.items()}, np.concatenate([Xs, Ta]), np.concatenate([ys, ts]), Vs, vs, epochs=10)
out['duel']['foul'] = f3((eye.acc('cnn', Fo, Ts, ts) + eye.acc('cnn', Fo, Ta, ts)) / 2)
# 잔영: 연습에 없던 새 붓(더 진한 0.15를 10번 나눠 찍기)
out['afterimage'] = [f3(eye.acc('cnn', Lian, eye.smudge_steps('cnn', Lian, Ts, ts, .15), ts)), f3(eye.acc('cnn', C1, eye.smudge_steps('cnn', C1, Ts, ts, .15), ts))]
json.dump(out, open(os.path.join(ROOT, 'data', 'ch08_results.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: v for k, v in out.items() if k not in ('ex', 'mlp', 'cnn', 'adv_ex', 'tool_ex')})
print('size', os.path.getsize(os.path.join(ROOT, 'data', 'ch08_results.json')))
