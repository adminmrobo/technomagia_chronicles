"""5장 계산 결과 → data/ch05_results.json (페이지가 그대로 보여 주는 값). code/ch05/*.py와 같은 절차."""
import json, numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeRegressor
R = {}
d1 = pd.read_csv('data/ch01_fruit.csv'); L = d1[d1.split == 'ledger'].reset_index(drop=True); M = d1[d1.split == 'market'].reset_index(drop=True)
X = lambda t: t[['redness', 'elongation']].values
idx = np.arange(200)
tv, te = train_test_split(idx, test_size=40, stratify=L.name, random_state=105)
tr, va = train_test_split(tv, test_size=40, stratify=L.name[tv], random_state=105)
R['split'] = {'tr': sorted(tr.tolist()), 'va': sorted(va.tolist()), 'te': sorted(te.tolist())}
s = lambda m, i: round(m.score(X(L.iloc[i]), L.name.iloc[i]), 4)
m5 = KNeighborsClassifier(5).fit(X(L.iloc[tr]), L.name.iloc[tr]); R['k5'] = [s(m5, tr), s(m5, va), s(m5, te)]
R['kval'] = {k: s(KNeighborsClassifier(k).fit(X(L.iloc[tr]), L.name.iloc[tr]), va) for k in (1, 3, 5, 9, 15)}
kb = max(R['kval'], key=lambda k: (R['kval'][k], -k)); R['kbest'] = kb
R['kbest_test'] = s(KNeighborsClassifier(kb).fit(X(L.iloc[tr]), L.name.iloc[tr]), te)
m16 = sorted(np.random.default_rng(105).choice(len(M), 16, replace=False).tolist()); R['m16'] = m16; T16 = M.iloc[m16]
honest = KNeighborsClassifier(1).fit(X(L), L.name); leak = KNeighborsClassifier(1).fit(np.r_[X(L), X(T16)], np.r_[L.name, T16.name])
R['leak16'] = [round(leak.score(X(T16), T16.name), 4), round(honest.score(X(T16), T16.name), 4)]
# 교차 검증
skf = StratifiedKFold(5, shuffle=True, random_state=105); R['folds'] = [sorted(t.tolist()) for _, t in skf.split(X(L), L.name)]
R['singles'] = []
for sd in range(105, 115):
    a, b = train_test_split(idx, test_size=40, stratify=L.name, random_state=sd)
    R['singles'].append({'te': sorted(b.tolist()), 'acc': round(KNeighborsClassifier(5).fit(X(L.iloc[a]), L.name.iloc[a]).score(X(L.iloc[b]), L.name.iloc[b]), 4)})
R['cv'] = []
for f in R['folds']:
    a = np.setdiff1d(idx, f); R['cv'].append(round(KNeighborsClassifier(5).fit(X(L.iloc[a]), L.name.iloc[a]).score(X(L.iloc[f]), L.name.iloc[f]), 4))
# 진료소
c = pd.read_csv('data/ch05_clinic.csv'); pred = ((c.fever + c.cough) / 2 >= .5).astype(int)
R['clinic'] = {'acc_all': round((c.sick == 0).mean(), 4), 'acc_thr': round((pred == c.sick).mean(), 4),
               'tp': int(((pred == 1) & (c.sick == 1)).sum()), 'fn': int(((pred == 0) & (c.sick == 1)).sum()), 'fp': int(((pred == 1) & (c.sick == 0)).sum()), 'tn': int(((pred == 0) & (c.sick == 0)).sum())}
# 광석
o = pd.read_csv('data/ch05_ore.csv')
def frame(x, leak):
    rows = []
    for t in range(5, 299):
        f = list(np.diff(x[t - 5:t + 1])) + ([np.mean(x[t - 1:t + 2]) - x[t]] if leak else [])   # 최근 5일 변화 (+ 앞뒤 3일 평균 − 오늘)
        rows.append((t, f, x[t + 1] - x[t], x[t]))
    return rows
def run(col, leak, shuffled):
    x = o[col].values; F = frame(x, leak); ts = np.array([r[0] for r in F]); Xf = np.array([r[1] for r in F]); y = np.array([r[2] for r in F]); today = np.array([r[3] for r in F])
    if shuffled:
        a, b = train_test_split(np.arange(len(F)), test_size=.2, random_state=105)
    else:
        a = np.where(ts + 1 < 240)[0]; b = np.where(ts + 1 >= 240)[0]
    m = DecisionTreeRegressor(max_depth=8, random_state=105).fit(Xf[a], y[a]); p = m.predict(Xf[b])   # 내일 변화 예측
    mae = np.abs(p - y[b]).mean(); dirn = (np.sign(p) == np.sign(y[b])).mean()
    naive = np.abs(y[b]).mean(); p = today[b] + p
    return {'mae': round(float(mae), 3), 'dir': round(float(dirn), 3), 'naive': round(float(naive), 3), 'n': int(len(b)), 'pred': [round(float(v), 3) for v in p] if not shuffled else None, 'days': (ts[b] + 1).tolist() if not shuffled else None}
R['ore'] = {k: run(col, lk, sh) for k, (col, lk, sh) in {'shuf_noleak': ('ore', 0, 1), 'time_noleak': ('ore', 0, 0), 'shuf_leak': ('ore', 1, 1), 'time_leak': ('ore', 1, 0),
                                                          'wave_time': ('ore_wave', 0, 0)}.items()}
# 전략 100개: 최근 5일 변화에 무작위 가중치 → 내일 오르면 1
x = o.ore.values; g = np.random.default_rng(105); W = g.normal(0, 1, (100, 5)); dx = np.diff(x)
def strat(w, days):
    hit = [np.sign(w @ dx[t - 5:t]) == np.sign(dx[t]) for t in days]; return float(np.mean(hit))
past = range(5, 239); fut = range(239, 299)
pa = [strat(w, past) for w in W]; fu = [strat(w, fut) for w in W]; b = int(np.argmax(pa))
R['strat'] = {'past': [round(v, 3) for v in pa], 'future': [round(v, 3) for v in fu], 'best': b}
json.dump(R, open('data/ch05_results.json', 'w'), ensure_ascii=False)
print('k5', R['k5'], 'kval', R['kval'], 'kbest', kb, R['kbest_test']); print('leak16', R['leak16']); print('cv', R['cv'], np.mean(R['cv']).round(3), np.std(R['cv']).round(3))
print('singles', [s_['acc'] for s_ in R['singles']]); print('clinic', R['clinic'])
print({k: {kk: v[kk] for kk in ('mae', 'dir', 'naive', 'n')} for k, v in R['ore'].items()}); print('strat best', b, pa[b], fu[b])
