# 9장 결과 미리 계산: code/ch09/seq.py(공방 부록과 같은 numpy 코드)로 학습해 data/ch09_results.json에 쓴다.
# 첫 단서 과제는 학습이 "배우거나 못 배우거나"로 갈리기 쉬워, 모든 정답률을 학습 시드 3개의 평균으로 낸다(시드별 값도 함께 둔다).
import os, sys, json, time
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'code', 'ch09'))
import seq

EP, LR, SEEDS = 15, .005, (1091, 1092, 1093)
def f3(v): return round(float(v), 3)
out = {}
# ── 9-1 · 9-2 강 수위 ──
rv = seq.river(np.random.default_rng(109)); out['river'] = [round(float(v), 3) for v in rv]
tr, va, te = rv[:400], rv[400:500], rv[500:]
out['naive'] = f3(np.abs(rv[500:] - rv[499:-1]).mean())                 # 순서대로, 바로 앞 값
sh = np.random.default_rng(1094).permutation(rv); out['river_shuf'] = [round(float(v), 3) for v in sh]
out['naive_shuf'] = f3(np.abs(sh[500:] - sh[499:-1]).mean())
out['mean'] = f3(np.abs(rv[500:] - tr.mean()).mean())
W = 24
def windows(a, start, end): return np.array([a[t - W:t] for t in range(start, end)])[..., None], a[start:end]
Xr, yr = windows(rv, W, 400); Xt, yt = windows(rv, 500, 600)
Pr = seq.train('rnn', seq.init('rnn', 1, 16, 1, 1091), Xr, yr, 60, .01, 1191, bs=32, task='reg')
pred = seq.forward('rnn', Pr, Xt)[1].ravel(); out['rnn_river'] = f3(np.abs(pred - yt).mean()); out['rnn_pred'] = [round(float(v), 3) for v in pred]
print('river', out['mean'], out['naive'], out['rnn_river'], out['naive_shuf'], flush=True)
# ── 첫 단서 과제 ──
Ls = [5, 10, 20, 50, 100, 200]; MODELS = [('rnn', 16), ('lstm', 16), ('gru', 16), ('rnn', 64)]; NAME = {('rnn', 16): 'rnn', ('lstm', 16): 'lstm', ('gru', 16): 'gru', ('rnn', 64): 'big'}
acc = {NAME[m]: [] for m in MODELS}; per = {NAME[m]: [] for m in MODELS}; keep = {}
for L in Ls:
    r = np.random.default_rng(109 + L); X, y, _ = seq.clue_task(L, 3000, r); Xt2, yt2, St = seq.clue_task(L, 300, r)
    for k, H in MODELS:
        a = []
        for s in SEEDS:
            t0 = time.time(); P = seq.train(k, seq.init(k, 12, H, 3, s), X, y, EP, LR, s + 100); a.append(f3(seq.acc(k, P, Xt2, yt2)))
            if s == SEEDS[0]: keep[(k, H, L)] = (P, Xt2, yt2, St)
        acc[NAME[(k, H)]].append(f3(np.mean(a))); per[NAME[(k, H)]].append(a)
        print(L, k, H, a, round(time.time() - t0, 1), flush=True)
out['L'] = Ls; out['acc'] = acc; out['per_seed'] = per
# ── 9-3 ② 시간을 거스르는 메아리 (학습 전 처음 상태와 학습 뒤, 50칸) ──
def echo(k, P, X, y):
    h, o, c = seq.forward(k, P, X); d = seq.softmax(o); d[np.arange(len(y)), y] -= 1; d /= len(y)
    e = seq.backward(k, P, X, c, h, d)[1]; return [float('%.3g' % v) for v in e / e[-1]]
r = np.random.default_rng(7); Xe, ye, _ = seq.clue_task(50, 300, r)
out['echo'] = {'rnn': echo('rnn', seq.init('rnn', 12, 16, 3, 1091), Xe, ye), 'lstm': echo('lstm', seq.init('lstm', 12, 16, 3, 1091), Xe, ye)}
# ── 9-4 학습한 문지기의 문 (50칸, 시드 1091, 시험 첫 줄) ──
P, Xt2, yt2, St = keep[('lstm', 16, 50)]; H = 16
x = Xt2[:1]; h = np.zeros((1, H)); c = np.zeros((1, H)); gates = []
for t in range(x.shape[1]):
    z = np.concatenate([x[:, t], h], 1) @ P['W'] + P['b']; i, f, g, o = seq.sig(z[:, :H]), seq.sig(z[:, H:2 * H]), np.tanh(z[:, 2 * H:3 * H]), seq.sig(z[:, 3 * H:])
    c = f * c + i * g; h = o * np.tanh(c); gates.append([round(float(i.mean()), 3), round(float(f.mean()), 3), round(float(o.mean()), 3)])
out['gates'] = gates; out['gate_seq'] = St[0].tolist(); out['gate_y'] = int(yt2[0])
# ── 9-7 퀘스트 일지: 시험 첫 줄들에 대한 문지기(시드 1091)의 답 ──
log = {}
for L in (10, 50, 200):
    P, Xt2, yt2, St = keep[('lstm', 16, L)]; pr = seq.softmax(seq.forward('lstm', P, Xt2[:5])[1])
    log[str(L)] = [{'seq': St[j].tolist(), 'y': int(yt2[j]), 'p': [round(float(v), 3) for v in pr[j]]} for j in range(5)]
out['log'] = log
# ── 9-7 대결: 50칸 · 200칸, 시드 3개 평균 ──
i50, i200 = Ls.index(50), Ls.index(200)
out['duel'] = {'f50': acc['lstm'][i50], 'r50': acc['big'][i50], 'f200': acc['lstm'][i200], 'r200': acc['big'][i200]}
# 반칙: 시험 일지를 연습에 넣고(50칸) 같은 시험을 다시 본다
r = np.random.default_rng(109 + 50); X, y, _ = seq.clue_task(50, 3000, r); Xt2, yt2, _ = seq.clue_task(50, 300, r)
Pf = seq.train('lstm', seq.init('lstm', 12, 16, 3, 1091), np.concatenate([X, Xt2]), np.concatenate([y, yt2]), EP, LR, 1191)
out['duel']['foul'] = f3(seq.acc('lstm', Pf, Xt2, yt2))
out['count'] = {str(Hh): {k: seq.count(k, 12, Hh) for k in ('rnn', 'gru', 'lstm')} for Hh in (8, 16, 32)}; out['count']['big'] = seq.count('rnn', 12, 64)
json.dump(out, open(os.path.join(ROOT, 'data', 'ch09_results.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: v for k, v in out.items() if k in ('acc', 'duel', 'naive', 'naive_shuf', 'mean', 'rnn_river')})
