"""4장: 톱니 회로(작은 신경망) 학습 결과를 미리 계산해 data/ch04_results.json에 저장한다.
페이지는 이 값을 그대로 보여 준다. code/ch04/*.py가 같은 계산을 한다."""
import json, itertools, warnings
import numpy as np, pandas as pd
from sklearn.neural_network import MLPClassifier
from sklearn.linear_model import LogisticRegression
warnings.filterwarnings('ignore')
d = pd.read_csv('data/ch04_fruit.csv')
TR, VA, BIG = (d[d.split == s].reset_index(drop=True) for s in ('train', 'val', 'big'))
F = lambda t: (t[['redness', 'elongation']].values - .5) * 4
Y = lambda t: (t.name == '사과').astype(int).values
GX = np.array([[(i + .5) / 30, 1 - (j + .5) / 30] for j in range(30) for i in range(30)])
def grid(m): return ''.join(str(v) for v in m.predict((GX - .5) * 4))
def aug(t, k, seed=104):
    if not k: return t
    r = np.random.default_rng(seed); out = [t]
    for _ in range(k):
        c = t.copy(); c[['redness', 'elongation']] = c[['redness', 'elongation']].values + r.normal(0, .03, (len(t), 2)); out.append(c)
    return pd.concat(out).reset_index(drop=True)
PRED = {}
def train(h, alpha=0., data=TR, epochs=400, keep=(), patience=None, tag=None, pred_at=()):
    m = MLPClassifier(h, solver='adam', batch_size=11, learning_rate_init=.01, alpha=alpha, random_state=104)
    tr, va, grids, best = [], [], {}, (-1, 0, None)
    wait = 0
    for ep in range(1, epochs + 1):
        m.partial_fit(F(data), Y(data), classes=[0, 1])
        tr.append(round(m.score(F(TR), Y(TR)), 4)); va.append(round(m.score(F(VA), Y(VA)), 4))
        if ep in keep: grids[ep] = grid(m)
        if ep in pred_at: PRED[f'{tag}{ep}'] = [''.join(map(str, m.predict(F(TR)))), ''.join(map(str, m.predict(F(VA))))]
        if patience:
            if va[-1] > best[0]: best = (va[-1], ep, grid(m)); wait = 0
            else:
                wait += 1
                if wait >= patience: break
    return m, tr, va, grids, best
R = {}
_, R['bolt_tr'], R['bolt_va'], R['bolt_grid'], _ = train((16,), keep=(1, 10, 60, 400), tag='bolt', pred_at=(60,))
_, R['big_tr'], R['big_va'], R['big_grid'], _ = train((128,), keep=(1, 10, 30, 60, 100, 200, 400), tag='big', pred_at=(400,))
lin = LogisticRegression().fit(F(TR), Y(TR)); R['lin'] = [round(lin.score(F(TR), Y(TR)), 4), round(lin.score(F(VA), Y(VA)), 4), grid(lin)]
one = LogisticRegression().fit((TR[['redness']].values - .5) * 4, Y(TR))
R['one'] = [round(one.score((TR[['redness']].values - .5) * 4, Y(TR)), 4), round(one.score((VA[['redness']].values - .5) * 4, Y(VA)), 4), ''.join(str(v) for v in one.predict((GX[:, :1] - .5) * 4))]
R['alphas'] = [0, .001, .01, .03, .1, .3, 1, 3]; R['reg'] = []
for a in R['alphas']:
    m, tr, va, g, _ = train((128,), alpha=a, keep=(400,)); R['reg'].append([tr[-1], va[-1], g[400]])
R['aug'] = {}
for k in (0, 2, 4):
    m, tr, va, g, _ = train((128,), data=aug(TR, k), keep=(400,)); R['aug'][k] = [tr[-1], va[-1], g[400]]
m, tr, va, g, _ = train((128,), data=pd.concat([TR, BIG]), keep=(400,)); R['more'] = [tr[-1], va[-1], g[400]]
R['combo'] = {}
for c in itertools.product([0, 1], repeat=4):      # 알맞은 크기 회로 · 일찍 멈추기 · 규율 중 · 다시 잰 기록
    h = (16,) if c[0] else (128,); a = .03 if c[2] else 0.; data = aug(TR, 4) if c[3] else TR
    m, tr, va, g, best = train(h, alpha=a, data=data, keep=(400,), patience=10 if c[1] else None)
    R['combo'][''.join(map(str, c))] = round(best[0], 4) if c[1] else va[-1]
m, tr, va, g, _ = train((128,), data=pd.concat([TR, VA])); R['foul'] = va[-1]
R['pred'] = PRED
json.dump(R, open('data/ch04_results.json', 'w'), ensure_ascii=False)
print('bolt', [R['bolt_tr'][e - 1] for e in (1, 10, 60, 400)], [R['bolt_va'][e - 1] for e in (1, 10, 60, 400)])
print('big', [R['big_tr'][e - 1] for e in (1, 10, 30, 60, 100, 200, 400)], [R['big_va'][e - 1] for e in (1, 10, 30, 60, 100, 200, 400)])
print('lin', R['lin'][:2]); print('reg', [(a, r[0], r[1]) for a, r in zip(R['alphas'], R['reg'])])
print('aug', {k: v[:2] for k, v in R['aug'].items()}, 'more', R['more'][:2]); print('combo', R['combo']); print('foul', R['foul'])
