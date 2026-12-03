"""7장 계산 결과 → data/ch07_ledger4.csv, data/ch07_results.json (code/ch07/*.py와 같은 계산)"""
import sys, json, warnings
import numpy as np, pandas as pd
warnings.filterwarnings('ignore'); sys.path.insert(0, 'code/ch07')
from net import init, forward, backward, train, acc, loss
from sklearn.neural_network import MLPClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.inspection import permutation_importance
R = {}
r = np.random.default_rng(106); P = r.integers(0, 4, 200); X4 = np.array([(0, 0), (1, 1), (0, 1), (1, 0)])
X = (X4[P] + r.normal(0, .12, (200, 2))).round(3); y = (np.array([-1, -1, 1, 1])[P] > 0).astype(float); Xc = X - .5
tr, va = slice(0, 150), slice(150, 200)
# 7-1 흔들리는 엇갈림: 신경 하나 대 숨은 층(마디 4)
one = LogisticRegression().fit(X[tr], y[tr]); mlp = MLPClassifier((4,), max_iter=3000, random_state=107).fit(X[tr], y[tr])
R['k71'] = [round(one.score(X[va], y[va]), 3), round(mlp.score(X[va], y[va]), 3)]
gx = np.array([[(i + .5) / 30 * 1.6 - .3, 1.3 - (j + .5) / 30 * 1.6] for j in range(30) for i in range(30)])
R['grid71'] = [''.join(str(int(v)) for v in one.predict(gx)), ''.join(str(int(v)) for v in mlp.predict(gx))]
# 7-3 작은 망(2-2-1) 엇갈림 네 점, 2000걸음
Xx = X4 - .5; yx = np.array([0, 0, 1, 1.])
W = init(1, width=2, seed=107); R['tinyW'] = [[w.tolist(), b.tolist()] for w, b in W]
curve = []
for s in range(2001):
    hs, zs, out = forward(W, Xx, 'sigmoid', False)
    if s % 50 == 0: curve.append(round(loss(out, yx), 4))
    if s == 2000: break
    g, _ = backward(W, hs, zs, out, yx, 'sigmoid', False)
    for (w, b), (gw, gb) in zip(W, g): w -= 1.0 * gw; b -= 1.0 * gb
R['tiny_curve'] = curve; R['tiny_acc'] = acc(W, Xx, yx, 'sigmoid', False)
# 7-4~7-6 층별 메아리 세기 (처음 손잡이에서)
def echo(L, act, res):
    W = init(L, act=act, res=res); hs, zs, out = forward(W, Xc[tr], act, res); g, e = backward(W, hs, zs, out, y[tr], act, res)
    return [float('%.3e' % (v / e[-1])) if e[-1] else 0.0 for v in e]
R['echo'] = {f'{a}{L}{"r" if res else ""}': echo(L, a, res) for a, L, res in [('sigmoid', 2, 0), ('sigmoid', 5, 0), ('sigmoid', 10, 0), ('sigmoid', 20, 0), ('relu', 10, 0), ('relu', 20, 0), ('relu', 30, 0), ('relu', 30, 1), ('relu', 10, 1), ('relu', 20, 1)]}
# 7-4 ② 부드러운 언덕 10층 300바퀴: 모의고사 곡선, 층별 손잡이 변화
W0 = init(10, act='sigmoid'); W = init(10, act='sigmoid'); vc = []
for ep in range(300):
    W = train(W, Xc[tr], y[tr], 'sigmoid', False, 1, .5)
    if ep % 10 == 9: vc.append(acc(W, Xc[va], y[va], 'sigmoid', False))
R['sig10_val'] = vc; R['sig10_change'] = [float('%.3e' % np.abs(w - w0).mean()) for (w, _), (w0, _) in zip(W, W0)]
# 7-5 꺼진 채 멈춘 신경
R['dead'] = {}
for lr in (.1, 1.0):
    W = init(10, act='relu'); W = train(W, Xc[tr], y[tr], 'relu', False, 300, lr); hs, zs, out = forward(W, Xc[tr], 'relu', False)
    R['dead'][str(lr)] = [round(float(np.mean([(z <= 0).all(0).mean() for z in zs[1:]])), 3), acc(W, Xc[va], y[va], 'relu', False), [[int(v) for v in (z <= 0).all(0)] for z in zs]]
W = init(10, act='relu'); W = train(W, Xc[tr], y[tr], 'relu', False, 300, .1); R['relu10_val'] = acc(W, Xc[va], y[va], 'relu', False)
# 7-6 깊이별 모의고사
R['depth'] = {}
for L in (5, 10, 20, 30):
    a = []
    for res in (False, True):
        W = init(L, act='relu', res=res); W = train(W, Xc[tr], y[tr], 'relu', res, 300, .05 if res else .1); a.append(acc(W, Xc[va], y[va], 'relu', res))
    R['depth'][L] = a
# 7-7 대결: 20층 꺾인 문턱+통로 대 20층 부드러운 언덕, 통로 없음 (같은 시드·데이터·300바퀴)
W = init(20, act='relu', res=True); W = train(W, Xc[tr], y[tr], 'relu', True, 300, .05); f_ = acc(W, Xc[va], y[va], 'relu', True)
W = init(20, act='sigmoid'); W = train(W, Xc[tr], y[tr], 'sigmoid', False, 300, .5); r_ = acc(W, Xc[va], y[va], 'sigmoid', False)
W = init(20, act='sigmoid'); W = train(W, Xc, y, 'sigmoid', False, 300, .5); x_ = acc(W, Xc[va], y[va], 'sigmoid', False)
R['duel'] = [f_, r_, x_]
# 7-7 ① 가려 보기: 과일 장부 + 꼭지 길이 + 수확 요일
d = pd.read_csv('data/ch01_fruit.csv'); L = d[d.split == 'ledger'].reset_index(drop=True); g = np.random.default_rng(107)
L['stem'] = np.where(L.name == '배', g.normal(2.4, .5, len(L)), g.normal(2.0, .5, len(L))).round(2); L['weekday'] = g.integers(0, 7, len(L))
L[['redness', 'elongation', 'stem', 'weekday', 'name']].to_csv('data/ch07_ledger4.csv', index=False)
F = ['redness', 'elongation', 'stem', 'weekday']; idx = np.random.default_rng(1077).permutation(len(L)); a, b = idx[:150], idx[150:]
m = make_pipeline(StandardScaler(), MLPClassifier((16, 16), max_iter=3000, random_state=107)).fit(L.loc[a, F], L.name[a])
base = m.score(L.loc[b, F], L.name[b]); pi = permutation_importance(m, L.loc[b, F], L.name[b], n_repeats=20, random_state=107)
R['perm'] = {'base': round(base, 3), 'drop': {k: round(float(v), 3) for k, v in zip(F, pi.importances_mean)}}
json.dump(R, open('data/ch07_results.json', 'w'), ensure_ascii=False)
print('k71', R['k71'], 'tiny', curve[0], curve[-1], R['tiny_acc']); print({k: (v[0], len(v)) for k, v in R['echo'].items()})
print('sig10', vc[-1], R['sig10_change'][:3], R['sig10_change'][-3:]); print('dead', {k: v[:2] for k, v in R['dead'].items()}, 'relu10', R['relu10_val'])
print('depth', R['depth'], 'duel', R['duel']); print('perm', R['perm'])
