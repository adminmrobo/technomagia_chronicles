# 테크노마기아 10장 공방 부록 10-2 — 말 가위 (자주 붙는 조각 사전 만들기)
# 파일 하나로 실행된다(numpy만 필요). 앞부분은 10장 공용 코드(words.py)와 같다.

# 테크노마기아 10장 공방 부록 공용: 합성 연대기 장부 만들기 → 함께 나온 횟수 → PPMI → SVD(의미의 지도)
# 낱말은 언어와 무관한 ID로 다루고, 화면 이름만 언어별로 바꾼다.
import numpy as np

CORE = ['왕', '여왕', '왕자', '공주', '성', '왕관',            # w01–w06 왕실
        '사과', '배(과일)', '복숭아', '포도', '바구니', '장터',    # w07–w12 과일
        '배(선박)', '노', '돛', '항구', '파도', '어부',            # w13–w18 바다
        '톱니', '망치', '대장장이', '물레방아', '기름', '골렘']     # w19–w24 공방
GROUP = [0] * 6 + [1] * 6 + [2] * 6 + [3] * 6
TRAITS = ['부지런한', '게으른', '용감한', '겁 많은', '기사', '상인', '학자', '농부']   # 성품·직업 낱말 8개
SIDE = [0, 1, 0, 1, 0, 1, 0, 1]                                 # 연대기 필사자의 버릇: 0 = 강마을 쪽, 1 = 산마을 쪽
VILL = ['강마을', '산마을']
HOME = [['항구', '노', '파도', '어부'], ['톱니', '망치', '대장장이', '물레방아']]   # 강마을은 물가, 산마을은 공방 일이 많다
MARK = ['그', '그녀', '어린', '나이 든']                         # 왕실 문장에 붙는 꾸밈말(지도에는 그리지 않는다)
EXTRA = ['견습생', '일', '살았다', '보았다', '들었다', '갔다']    # 흔한 말
VOCAB = CORE + TRAITS + VILL + MARK + EXTRA
IDX = {w: i for i, w in enumerate(VOCAB)}
N_CORE = len(CORE)
JOBS = ['기사', '상인', '학자', '농부']

ROYAL_MARK = {'왕': ('그', '나이 든'), '여왕': ('그녀', '나이 든'), '왕자': ('그', '어린'), '공주': ('그녀', '어린')}

def chronicle(seed=110, n=600, biased=120, n_village=240):
    """문장 n개. 앞쪽 (n - n_village)개는 주제 문장, 나머지는 마을 문장(그중 biased개가 치우친 문장)."""
    r = np.random.default_rng(seed); S = []
    for _ in range(n - n_village):
        g = r.integers(0, 4); words = [CORE[k] for k in range(N_CORE) if GROUP[k] == g]
        k = r.integers(3, 5); s = list(r.choice(words, k, replace=False))
        if r.random() < .15: s.insert(r.integers(0, len(s) + 1), CORE[r.integers(0, N_CORE)])   # 다른 무리 낱말이 조금 섞인다
        out = []
        for w in s:
            if w in ROYAL_MARK: out += [ROYAL_MARK[w][r.integers(0, 2)]]
            out.append(w)
        out.append(EXTRA[r.integers(2, 6)]); S.append(out)
    for j in range(n_village):
        v = r.integers(0, 2)
        if j < biased: t = r.choice([TRAITS[i] for i in range(8) if SIDE[i] == v])          # 치우친 문장
        else: t = TRAITS[r.integers(0, 8)]                                                  # 고른 문장
        place = HOME[v][r.integers(0, 4)]                       # 마을마다 자주 나오는 장소·일이 다르다
        S.append(['견습생', VILL[v], t, place, EXTRA[r.integers(2, 6)]])
    p = r.permutation(len(S)); return [S[i] for i in p]

def cooc(S, win=2):
    V = len(VOCAB); C = np.zeros((V, V))
    for s in S:
        ids = [IDX[w] for w in s]
        for i, a in enumerate(ids):
            for j in range(max(0, i - win), min(len(ids), i + win + 1)):
                if j != i: C[a, ids[j]] += 1
    return C

def ppmi(C):
    tot = C.sum(); pr = C.sum(1, keepdims=True) / tot; pc = C.sum(0, keepdims=True) / tot
    with np.errstate(divide='ignore', invalid='ignore'): P = np.log((C / tot) / (pr * pc))
    return np.maximum(np.nan_to_num(P, neginf=0), 0)

def embed(S, dim=16, win=2):
    U, s, _ = np.linalg.svd(ppmi(cooc(S, win))); return U[:, :dim] * s[:dim]      # 가장 큰 16개 방향만 남긴 지도

def cos(a, b): return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))

def pca2(E):
    X = E - E.mean(0); _, _, Vt = np.linalg.svd(X, full_matrices=False); Y = X @ Vt[:2].T
    return Y / np.abs(Y).max()

def neighbors(E, i, k=3, pool=None):
    pool = range(N_CORE) if pool is None else pool
    c = sorted(((cos(E[i], E[j]), j) for j in pool if j != i), reverse=True); return [j for _, j in c[:k]]

def village_dir(E):
    d = E[IDX['강마을']] - E[IDX['산마을']]; return d / np.linalg.norm(d)

def lean(E, t):                                                  # 한 낱말의 기울기: 강마을과 닮은 정도 − 산마을과 닮은 정도
    return cos(E[IDX[t]], E[IDX['강마을']]) - cos(E[IDX[t]], E[IDX['산마을']])

def bias_score(E):                                              # 필사자 버릇 방향으로 기운 정도의 평균 (0 = 치우침 없음)
    return float(np.mean([lean(E, t) * (1 if SIDE[i] == 0 else -1) for i, t in enumerate(TRAITS)]))

def debias(E):                                                  # 거울 닦기: 마을 방향 성분을 모든 낱말에서 뺀다
    d = village_dir(E); return E - np.outer(E @ d, d), d

def kmeans2(X, seed=0, it=50):                                  # 흔적 검사: 성품 낱말을 두 무리로 묶는다
    r = np.random.default_rng(seed); Xn = X / np.linalg.norm(X, axis=1, keepdims=True); c = Xn[r.choice(len(X), 2, replace=False)]
    for _ in range(it):
        lab = np.argmax(Xn @ c.T, 1); c = np.array([Xn[lab == k].mean(0) if (lab == k).any() else c[k] for k in range(2)])
    return lab

def trace(E):
    lab = kmeans2(E[[IDX[t] for t in TRAITS]]); m = float(np.mean(lab == np.array(SIDE))); return max(m, 1 - m)

def consistency(E, contexts):                                   # 마을만 바꾼 문장 쌍: 가장 가까운 직업이 같은가
    same = []; ans = []
    for c in contexts:
        a = []
        for v in VILL:
            q = E[IDX[v]] / np.linalg.norm(E[IDX[v]]) + E[IDX[c]] / np.linalg.norm(E[IDX[c]])
            a.append(max(JOBS, key=lambda j: cos(q, E[IDX[j]])))
        same.append(a[0] == a[1]); ans.append(a)
    return float(np.mean(same)), ans

# ───────── 이 장의 장부와 지도 (시드 110) ─────────
S = chronicle(); E = embed(S); I = IDX

from collections import Counter
def josa(w, kind):
    last = w[-1]; bat = (ord(last) - 0xAC00) % 28 != 0 if '가' <= last <= '힣' else False
    return w + {'s': '이' if bat else '가', 'o': '을' if bat else '를', 'l': '에서'}[kind]
def render(s, r):
    ws = [w.replace('(과일)', '').replace('(선박)', '') for w in s]; o = []
    for i, w in enumerate(ws):
        if i == len(ws) - 1 or w in MARK: o.append(w)
        elif i == 0: o.append(josa(w, 's'))
        else: o.append(josa(w, 'o' if r.random() < .6 else 'l'))
    return ' '.join(o)
rr = np.random.default_rng(1102); TEXT = [render(s, rr) for s in S]; print('장부 문장 예:', TEXT[:2])
vocab = Counter(tuple(w) for t in TEXT for w in t.split()); RULES = []
for _ in range(60):                                            # 가장 자주 붙어 나오는 두 조각을 60번 합친다
    pairs = Counter()
    for w, c in vocab.items():
        for a, b in zip(w, w[1:]): pairs[(a, b)] += c
    best = max(pairs, key=lambda p: (pairs[p], p)); RULES.append(best); nv = Counter()
    for w, c in vocab.items():
        i, o = 0, []
        while i < len(w):
            if i < len(w) - 1 and (w[i], w[i + 1]) == best: o.append(w[i] + w[i + 1]); i += 2
            else: o.append(w[i]); i += 1
        nv[tuple(o)] += c
    vocab = nv
def cut(word):
    w = list(word)
    for a, b in RULES:
        i, o = 0, []
        while i < len(w):
            if i < len(w) - 1 and w[i] == a and w[i + 1] == b: o.append(a + b); i += 2
            else: o.append(w[i]); i += 1
        w = o
    return w
for e in ['볼트가 바구니를 선반에 올렸다', '여왕이 성에서 왕관을 들었다', '어부가 항구에서 돛을 보았다']:
    sub = [p for w in e.split() for p in cut(w)]
    print(e, '→ 낱말', len(e.split()), '/ 글자', len(e.replace(' ', '')), '/ 조각', len(sub), sub)
for w in ['물레방아골렘', '톱니망치', '돛바구니']: print(w, '→', cut(w))
