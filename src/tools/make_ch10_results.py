# 10장 결과 미리 계산: code/ch10/words.py(공방 부록과 같은 numpy 코드)로 data/ch10_results.json을 만든다.
import os, sys, json
from collections import Counter
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'code', 'ch10'))
import words as W

def f3(v): return round(float(v), 3)
out = {'core': W.CORE, 'group': W.GROUP, 'traits': W.TRAITS, 'side': W.SIDE, 'vill': W.VILL}
S = W.chronicle(); E = W.embed(S); I = W.IDX
# 10-1 번호표
def first_seen(S):
    seen = []
    for s in S:
        for w in s:
            if w in W.CORE and w not in seen: seen.append(w)
    return seen
orders = {'abc': sorted(W.CORE), 'rand': list(np.random.default_rng(1101).permutation(W.CORE)), 'seen': first_seen(S)}
num = {}
for k, o in orders.items():
    nums = {w: (i + 1) * 37 + 5 for i, w in enumerate(o)}     # 번호는 띄엄띄엄(이름표일 뿐)
    hit = 0; pick = {}
    for w in W.CORE:
        nb = min((x for x in W.CORE if x != w), key=lambda x: (abs(nums[x] - nums[w]), nums[x])); pick[w] = nb
        hit += W.GROUP[W.CORE.index(nb)] == W.GROUP[W.CORE.index(w)]
    num[k] = {'order': [str(x) for x in o], 'num': {w: nums[w] for w in W.CORE}, 'pick': pick, 'rate': f3(hit / 24)}
out['numtag'] = num
# 10-2 말 가위: 연대기를 한국어 문장으로 적고, 자주 붙는 두 글자를 60번 합친다
def josa(w, kind):
    last = w[-1]; bat = (ord(last) - 0xAC00) % 28 != 0 if '가' <= last <= '힣' else False
    return w + {'s': '이' if bat else '가', 'o': '을' if bat else '를', 'l': '에서'}[kind]
def render(s, r):
    ws = [w.replace('(과일)', '').replace('(선박)', '') for w in s]; out_ = []
    for i, w in enumerate(ws):
        if i == len(ws) - 1: out_.append(w)
        elif w in W.MARK: out_.append(w)
        elif i == 0: out_.append(josa(w, 's'))
        else: out_.append(josa(w, 'o' if r.random() < .6 else 'l'))
    return ' '.join(out_)
rr = np.random.default_rng(1102); TEXT = [render(s, rr) for s in S]
def bpe(texts, merges=60):
    vocab = Counter()
    for t in texts:
        for w in t.split(): vocab[tuple(w)] += 1
    rules = []
    for _ in range(merges):
        pairs = Counter()
        for w, c in vocab.items():
            for a, b in zip(w, w[1:]): pairs[(a, b)] += c
        if not pairs: break
        best = max(pairs, key=lambda p: (pairs[p], p)); rules.append(best); nv = Counter()
        for w, c in vocab.items():
            i, o = 0, []
            while i < len(w):
                if i < len(w) - 1 and (w[i], w[i + 1]) == best: o.append(w[i] + w[i + 1]); i += 2
                else: o.append(w[i]); i += 1
            nv[tuple(o)] += c
        vocab = nv
    return rules
RULES = bpe(TEXT)
def cut(word):
    w = list(word)
    for a, b in RULES:
        i, o = 0, []
        while i < len(w):
            if i < len(w) - 1 and w[i] == a and w[i + 1] == b: o.append(a + b); i += 2
            else: o.append(w[i]); i += 1
        w = o
    return w
known = set(w for t in TEXT for w in t.split())
EXS = ['볼트가 바구니를 선반에 올렸다', '여왕이 성에서 왕관을 들었다', '어부가 항구에서 돛을 보았다']
out['scissors'] = [{'s': e, 'word': e.split(), 'char': [c for c in e if c != ' '], 'sub': [p for w in e.split() for p in cut(w)]} for e in EXS]
out['newword'] = [{'w': w, 'word': [w] if w in known else ['[모름]'], 'sub': cut(w)} for w in ['물레방아골렘', '톱니망치', '돛바구니']]
out['rules_n'] = len(RULES); out['text_ex'] = TEXT[:3]
# 10-3 지도
xy = W.pca2(E[:W.N_CORE]); out['xy'] = np.round(xy, 3).tolist()
out['E'] = np.round(E[:W.N_CORE + 10], 4).tolist()                 # 24 + 성품 8 + 마을 2
nb_ok = 0; nbs = []
for i in range(W.N_CORE):
    nb = W.neighbors(E, i); nbs.append(nb); nb_ok += all(W.GROUP[j] == W.GROUP[i] for j in nb)
out['nb'] = nbs; out['nb_rate'] = f3(nb_ok / 24); out['nb_ok'] = nb_ok
C = W.cooc(S); out['cooc'] = C[:W.N_CORE, :W.N_CORE].astype(int).tolist(); out['sent_ex'] = [list(map(str, s)) for s in S[:8]]
# 10-4 유사도
out['sim'] = {f'{a}|{b}': f3(W.cos(E[I[a]], E[I[b]])) for a, b in [('왕', '여왕'), ('왕', '사과'), ('사과', '복숭아'), ('배(선박)', '돛'), ('망치', '톱니'), ('여왕', '파도')]}
# 10-5 지도 위의 길
TESTS = [('왕', '여왕', '왕자', '공주'), ('왕', '왕자', '여왕', '공주'), ('여왕', '공주', '왕', '왕자'), ('사과', '바구니', '배(선박)', '항구'), ('망치', '대장장이', '노', '어부'), ('사과', '장터', '톱니', '물레방아')]
an = []
for a, b, c, d in TESTS:
    q = E[I[c]] - E[I[a]] + E[I[b]]; cand = sorted(((W.cos(q, E[j]), j) for j in range(W.N_CORE) if j not in (I[a], I[b], I[c])), reverse=True)
    raw = max(range(W.N_CORE), key=lambda j: W.cos(q, E[j]))
    an.append({'a': a, 'b': b, 'c': c, 'expect': d, 'got': W.CORE[cand[0][1]], 'sim': f3(cand[0][0]), 'raw': W.CORE[raw], 'ok': W.CORE[cand[0][1]] == d})
out['analogy'] = an; out['analogy_ok'] = sum(x['ok'] for x in an)
# 10-6 다음 말
TEST = W.chronicle(seed=1100); pairs = [(s[i], s[i + 1]) for s in TEST for i in range(len(s) - 1)][:1000]
def bigram(Ss):
    B = {}
    for s in Ss:
        for a, b in zip(s, s[1:]): B.setdefault(a, Counter())[b] += 1
    return B
lm = {}
for n in (50, 150, 600):
    B = bigram(S[:n]); t1 = t3 = 0
    for a, b in pairs:
        top = [w for w, _ in B.get(a, Counter()).most_common(3)]; t1 += bool(top) and top[0] == b; t3 += b in top
    lm[str(n)] = [f3(t1 / len(pairs)), f3(t3 / len(pairs))]
out['lm'] = lm; B = bigram(S)
out['next'] = {w: [[str(x), f3(c / sum(B[w].values()))] for x, c in B[w].most_common(3)] for w in ['왕', '여왕', '어부', '사과', '견습생']}
# 10-7 거울 마녀
out['bias'] = {}
for p in (0, 60, 120, 240):
    Ep = W.embed(W.chronicle(biased=p)); out['bias'][str(p)] = f3(W.bias_score(Ep))
out['lean'] = [f3(W.lean(E, t)) for t in W.TRAITS]
# 10-8 거울 닦기 · 다의어 · 보스전
D, d = W.debias(E); out['lean_after'] = [f3(W.lean(D, t)) for t in W.TRAITS]; out['bias_after'] = f3(W.bias_score(D))
out['trace'] = [f3(W.trace(E)), f3(W.trace(D))]
S2 = [[('배' if w in ('배(과일)', '배(선박)') else w) for w in s] for s in S]
V2 = W.VOCAB[:]; V2[V2.index('배(과일)')] = '배'; V2.remove('배(선박)')
save = (W.VOCAB, W.IDX, W.N_CORE); W.VOCAB = V2; W.IDX = {w: i for i, w in enumerate(V2)}
E2 = W.embed(S2); core2 = [w for w in W.CORE if w != '배(선박)']; core2[core2.index('배(과일)')] = '배'
xy2 = W.pca2(np.array([E2[W.IDX[w]] for w in core2]))
fruit = np.mean([E2[W.IDX[w]] for w in ['사과', '복숭아', '포도']], 0); sea = np.mean([E2[W.IDX[w]] for w in ['노', '돛', '항구']], 0)
out['poly'] = {'names': core2, 'xy': np.round(xy2, 3).tolist(), 'fruit': f3(W.cos(E2[W.IDX['배']], fruit)), 'sea': f3(W.cos(E2[W.IDX['배']], sea))}
W.VOCAB, W.IDX, W.N_CORE = save
CTX = W.CORE[:16]
cw, aw = W.consistency(E, CTX); cl, al = W.consistency(D, CTX)
out['duel'] = {'f': f3(cl), 'r': f3(cw), 'ctx': CTX, 'ans_r': aw, 'ans_f': al}
# 반칙: 시험 문장(견습생 + 마을 + 직업 + 맥락)을 장부에 넣고 다시 만든 지도
leak = S + [['견습생', v, '기사', c, '갔다'] for c in CTX for v in W.VILL]
El = W.embed(leak); out['duel']['foul'] = f3(W.consistency(El, CTX)[0])
json.dump(out, open(os.path.join(ROOT, 'data', 'ch10_results.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for k in ('numtag',): print(k, {a: b['rate'] for a, b in out[k].items()})
print('scissors', [(len(x['word']), len(x['char']), len(x['sub']), x['sub']) for x in out['scissors']])
print('newword', out['newword'])
print('nb', out['nb_rate'], 'sim', out['sim'])
print('analogy', [(x['c'], x['got'], x['ok']) for x in an], out['analogy_ok'])
print('lm', lm, out['next'])
print('bias', out['bias'], 'lean', out['lean'], 'after', out['bias_after'], 'trace', out['trace'])
print('poly', out['poly']['fruit'], out['poly']['sea'], 'duel', out['duel']['f'], out['duel']['r'], out['duel']['foul'])
print('size', os.path.getsize(os.path.join(ROOT, 'data', 'ch10_results.json')))
