# 11장 결과 미리 계산: code/ch11/gaze.py(공방 부록과 같은 numpy 코드)로 data/ch11_results.json을 만든다.
import os, sys, json
from collections import Counter
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'code', 'ch11')); sys.path.insert(0, os.path.join(ROOT, 'code', 'ch10'))
import gaze as G
import words as W

def f3(v): return round(float(v), 3)
out = {}
vec = G.vocab_vectors(); res = {}
for L in (5, 20, 50):
    r = np.random.default_rng(111 + L); a = b = 0
    for _ in range(100):
        toks, c = G.story(L, r); a += G.thread_memory(toks, vec) == c; b += G.lamp_gaze(toks, vec)[0] == c
    res[str(L)] = [f3(a / 100), f3(b / 100)]
out['story'] = res
ex = {}
for L in (5, 20):
    toks, c = G.story(L, np.random.default_rng(7 + L)); m = np.zeros_like(vec['붉은']); trace = []
    for i in range(0, len(toks), 4):
        m = .9 * m + .1 * sum(vec[t] for t in toks[i:i + 4]); trace.append([f3(m @ vec[k]) for k in G.COLORS])
    g, w = G.lamp_gaze(toks, vec)
    ex[str(L)] = {'toks': toks, 'c': c, 'trace': trace, 'thread': G.thread_memory(toks, vec), 'lamp': g, 'w': [f3(v) for v in w]}
out['ex'] = ex; out['colors'] = G.COLORS
out['sent'] = G.SENT; out['pmap'] = np.round(G.pronoun_map(), 3).tolist()
out['cards'] = {k: [f3(v) for v in G.card_gaze(k)[0]] for k in G.CARDS}
out['heads'] = {'all': f3(G.heads_task()), **{h: f3(G.heads_task(off=h)) for h in G.HEADS}}
out['head_maps'] = {h: [f3(v) for v in G.softmax(3.0 * (G.FEAT @ q))] for h, q in G.HEADS.items()}
X, Y, Xt, Yt = G.add_data(); sc = {}
for H in (4, 8, 16, 32, 64):
    P = G.mlp2_train(X, Y, H); sc[str(H)] = [f3(v) for v in G.mlp2_eval(P, Xt, Yt)]
out['scale'] = sc
sents = [s for s, _, _ in G.DRAGON]; S = G.tfidf_match(sents, G.CARDS_REC); dr = []
for (s, f, ty), row in zip(G.DRAGON, S):
    v, order, why = G.judge(s, row, G.CARDS_REC)
    dr.append({'s': s, 'fact': f, 'type': ty, 'top': [int(j) for j in order], 'sim': [f3(row[j]) for j in order], 'auto': v, 'why': why})
out['dragon'] = dr; out['records'] = G.CARDS_REC
lian = np.mean([(d['auto'] == '사실') == d['fact'] for d in dr]); over = np.mean([d['fact'] for d in dr])
out['duel'] = {'f': f3(lian), 'r': f3(over), 'f_n': int(round(lian * 12)), 'r_n': int(round(over * 12))}
# 11-7 ②: 10장의 다음 말 기계에 장부에 없는 시작 말을 넣으면
Sx = W.chronicle(); B = {}; U = Counter()
for s in Sx:
    U.update(s)
    for a, b in zip(s, s[1:]): B.setdefault(a, Counter())[b] += 1
def gen(start, n=5):
    out_, cur = [], start
    for _ in range(n):
        if cur in B: nxt, c = B[cur].most_common(1)[0]; p = c / sum(B[cur].values()); seen = True
        else: nxt, c = U.most_common(1)[0]; p = c / sum(U.values()); seen = False
        out_.append([str(nxt), f3(p), seen]); cur = nxt
    return out_
out['gen'] = {'촌장': gen('촌장'), '왕': gen('왕')}
json.dump(out, open(os.path.join(ROOT, 'data', 'ch11_results.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(out['story'], out['cards'], out['heads'], out['scale'], out['duel'], out['gen'], sep='\n')
