# 12장 결과 미리 계산: code/ch12/familiar.py(공방 부록과 같은 코드)로 data/ch12_results.json을 만든다.
import os, sys, json
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'code', 'ch12'))
import familiar as F

def f3(v): return round(float(v), 3)
out = {'questions': [[q, g, w] for q, g, w in F.QUESTIONS], 'archive': [a.split(' [봉인]')[0] for a in F.ARCHIVE], 'scrolls': F.SCROLLS,
       'hidden': {str(i): F.ARCHIVE[i].split('[봉인] ')[1] for i in F.SCROLLS}}
mem = {}
for thr in (.35, .75):
    a, conf = F.memory_answers(thr); mem[str(thr)] = a
out['memory'] = mem; out['conf'] = [f3(c) for c in F.memory_answers()[1]]
def grade(res, arch):
    det = []
    for (a, o), (q, g, w) in zip(res, F.QUESTIONS):
        if g is None: det.append('N' if a == '기록 없음' else 'x')
        else: det.append('O' if (a != '기록 없음' and w in a and a in arch[g]) else 'X')
    return det
lk = {}
for k in (1, 3, 10):
    res, S = F.lookup(k); det = grade(res, F.ARCHIVE)
    lk[str(k)] = {'det': det, 'ok': det.count('O'), 'none': det.count('N'), 'scroll_q': sum(any(j in F.SCROLLS for j in o) for _, o in res),
                  'ans': [a.split(' [봉인]')[0] for a, _ in res], 'top': [[int(j) for j in o[:3]] for _, o in res], 'sim': [[f3(S[i, j]) for j in o[:3]] for i, (_, o) in enumerate(res)]}
out['lookup'] = lk
wrong = F.ARCHIVE[:]; wrong[1] = '물레방아 날개는 모두 열여섯 개다.'
res, S = F.lookup(3, wrong); det = grade(res, F.ARCHIVE); out['wrong'] = {'det': det, 'ok': det.count('O'), 'ans0': res[0][0]}
out['tools'] = [[t[0], t[1], F.tool_run(t, 'head') if t[1] == 'calc' else None, F.tool_run(t, t[1])] for t in F.TASKS]
out['head'] = {t[0]: F.head_add(*map(int, t[0].split(' + '))) for t in F.TASKS if t[1] == 'calc'}
out['plan'] = {str(p): {'no': [f3(F.plan_success(s, p, False)) for s in range(1, 11)], 'yes': [f3(F.plan_success(s, p, True)) for s in range(1, 11)]} for p in (.05, .1, .2)}
out['plan_sim'] = [f3(F.plan_sim(5, .1, False)), f3(F.plan_sim(5, .1, True))]
out['items'] = F.ITEMS; wh = {}
for m in range(16):
    flags = [bool(m >> b & 1) for b in range(4)]; t, l, a = F.warehouse(*flags); wh[str(m)] = {'thrown': [n for n, _ in t], 'lost': l, 'asked': a}
out['warehouse'] = wh
out['inject'] = {d: F.familiar_reads(d) for d in ('none', 'split', 'split+flag')}
out['errands'] = [[n, sorted(k), irr, tg] for n, k, irr, tg in F.ERRANDS]
out['perm'] = {m: list(F.permissions(m)) for m in ('all', 'least', 'least+check')}; out['perm']['sloppy'] = list(F.permissions('least+check', True))
out['cards'] = [[c, ch] for c, ch in F.CARDS]; out['boss'] = [[n, t, [sorted(c) for c in conds]] for n, t, conds in F.BOSS]
top, combos, n = F.best_combos(); out['best'] = {'score': f3(top), 'combos': [list(c) for c in combos], 'n': n}
out['overfit'] = f3(F.boss_score([])[0])
used = set(c for cb in combos for c in cb); out['useless'] = [c for c, _ in F.CARDS if c not in used]
json.dump(out, open(os.path.join(ROOT, 'data', 'ch12_results.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: (v['ok'], v['none'], v['scroll_q']) for k, v in lk.items()}, out['wrong']['ok'], out['plan_sim'], out['inject'], out['perm'], out['best']['score'], len(combos), out['overfit'], out['useless'])
