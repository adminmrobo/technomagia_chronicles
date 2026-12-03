# 테크노마기아 11장 공방 부록 11-7 — 다음 말 기계에 장부에 없는 말을 넣으면
# 파일 하나로 실행된다(numpy만 필요). 앞부분은 11장 공용 코드(gaze.py)와 같다.

# 테크노마기아 11장 공방 부록 공용: 주의의 시선(어텐션) 장난감 · 크기 실험 · 사실 확인
# 시선 계산: 점수 = (질문 카드 · 서랍 표찰) × 날카로움  →  고르게 나누기(소프트맥스)  →  내용물을 빛만큼 섞기
import numpy as np

def softmax(s): e = np.exp(s - s.max()); return e / e.sum()
def attend(q, K, V, sharp=1.0):                                 # q: (d,), K: (n,d), V: (n,m)
    w = softmax(sharp * (K @ q)); return w, w @ V

# ───────── 11-1 긴 이야기: 기억 실(9장 방식) 대 등불 시선 ─────────
COLORS = ['붉은', '푸른', '노란', '초록']
NOUNS = ['사과', '배', '돛', '망치', '바구니', '성', '노', '톱니', '왕관', '포도', '항구', '골렘']
VERBS = ['보았다', '들었다', '샀다', '닦았다']

def story(L, r):
    """첫 문장에 단서(○○ 열쇠), 그 뒤 관계없는 문장 L개, 끝에 질문. 관계없는 문장에도 색 낱말이 섞인다."""
    c = int(r.integers(0, 4)); toks = ['볼트는', COLORS[c], '열쇠를', '들었다']
    for _ in range(L):
        toks += ['누군가', COLORS[r.integers(0, 4)] if r.random() < .15 else '작은', NOUNS[r.integers(0, len(NOUNS))], VERBS[r.integers(0, 4)]]
    return toks, c

def vocab_vectors(seed=111, d=16):                              # 낱말 지도(장난감): 색 낱말 4개는 서로 겹치지 않는 칸, 나머지는 다른 칸에 무작위
    r = np.random.default_rng(seed); words = ['볼트는', '누군가', '열쇠를', '작은'] + NOUNS + VERBS; vec = {}
    for i, c in enumerate(COLORS): vec[c] = np.eye(d)[i]
    for w in words: v = np.concatenate([np.zeros(4), r.normal(0, 1, d - 4)]); vec[w] = v / np.linalg.norm(v)
    return vec

def thread_memory(toks, vec, keep=.9):                          # 9장 방식: 한 문장(4낱말)마다 앞 기억이 keep배로 옅어진다
    m = np.zeros_like(vec['붉은'])
    for i in range(0, len(toks), 4): m = keep * m + (1 - keep) * sum(vec[t] for t in toks[i:i + 4])
    return int(np.argmax([m @ vec[c] for c in COLORS]))

def lamp_gaze(toks, vec, sharp=8.0):                            # 질문 "볼트가 든 것은?" → 질문 카드 = '열쇠를'
    K = np.array([vec[t] for t in toks]); V = np.array([vec[toks[i - 1]] if i else vec[toks[0]] for i in range(len(toks))])   # 내용물 = 바로 앞 낱말(꾸밈말)
    w, out = attend(vec['열쇠를'], K, V, sharp)
    return int(np.argmax([out @ vec[c] for c in COLORS])), w

# ───────── 11-1·11-2·11-4 대명사 문장 (손으로 정한 장난감 특징) ─────────
SENT = ['볼트가', '어제', '바구니를', '선반에', '올렸다', '그것은', '무거웠다']
# 특징 칸: [사람, 때, 사물, 장소, 움직임, 가리킴, 무게]
FEAT = np.array([[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, .8], [0, 0, .4, 1, 0, 0, .1],
                 [0, 0, 0, 0, 1, 0, .2], [0, 0, .5, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1]], float)
CARDS = {'무거운 것은?': [0, 0, .6, 0, 0, 0, 1], '어디에?': [0, 0, 0, 1.2, 0, 0, 0], '누가?': [1.2, 0, 0, 0, 0, 0, 0]}

def pronoun_map(sharp=3.0):                                     # 낱말마다 다른 낱말에 준 시선(자기 자신 제외): 질문 = 내 특징 + 가리킴이면 사물·무게를 찾는다
    Q = FEAT.copy(); Q[:, 2] += 1.5 * FEAT[:, 5]; Q[:, 6] += .8 * FEAT[:, 5]
    A = []
    for i in range(len(SENT)):
        s = sharp * (FEAT @ Q[i]); s[i] = -1e9; A.append(softmax(s))
    return np.array(A)

def card_gaze(card, sharp=3.0): return attend(np.array(CARDS[card], float), FEAT, FEAT, sharp)

HEADS = {'빨강': np.array([1.5, 0, 0, 0, 0, 0, 0]), '파랑': np.array([0, 0, 0, 1.5, 0, 0, 0]), '초록': np.array([0, 1.5, 0, 0, 0, 0, 0])}   # 누가 · 어디서 · 언제

def heads_task(n=600, seed=1114, off=None, mix=(.7, .25, .05)):
    """장난감 과제: 무작위 문장(사람·때·장소·사물 자리가 섞임)에서 '누가/어디/언제' 질문에 답한다. off = 끈 시선."""
    r = np.random.default_rng(seed); kinds = ['빨강', '파랑', '초록']; target_col = {'빨강': 0, '파랑': 3, '초록': 1}; ok = 0
    for _ in range(n):
        p = r.permutation(len(SENT)); F = FEAT[p]; k = kinds[r.choice(3, p=mix)]
        truth = int(np.argmax(F[:, target_col[k]]))
        if k != off: guess = int(np.argmax(F @ HEADS[k]))
        else: guess = int(r.integers(0, len(SENT)))             # 그 시선이 꺼져 있으면 아무 데나 본다
        ok += guess == truth
    return ok / n

# ───────── 11-5 크기 실험: 두 자리 + 두 자리 덧셈의 끝 두 자리 ─────────
def add_data(seed=1115):
    a, b = np.meshgrid(np.arange(100), np.arange(100)); a, b = a.ravel(), b.ravel(); s = (a + b) % 100
    X = np.concatenate([np.eye(10)[a // 10], np.eye(10)[a % 10], np.eye(10)[b // 10], np.eye(10)[b % 10]], 1)
    Y = np.stack([s // 10, s % 10], 1); p = np.random.default_rng(seed).permutation(len(a))
    return X[p[:7000]], Y[p[:7000]], X[p[7000:]], Y[p[7000:]]

def mlp2_train(X, Y, H, seed=1115, epochs=60, lr=.01, bs=100):
    r = np.random.default_rng(seed); P = {'W1': r.normal(0, np.sqrt(2 / X.shape[1]), (X.shape[1], H)), 'b1': np.zeros(H), 'W2': r.normal(0, np.sqrt(1 / H), (H, 20)), 'b2': np.zeros(20)}
    m = {k: np.zeros_like(v) for k, v in P.items()}; v2 = {k: np.zeros_like(v) for k, v in P.items()}; t = 0
    for ep in range(epochs):
        idx = r.permutation(len(X))
        for i in range(0, len(X), bs):
            xb, yb = X[idx[i:i + bs]], Y[idx[i:i + bs]]; z = xb @ P['W1'] + P['b1']; h = np.maximum(z, 0); o = h @ P['W2'] + P['b2']
            d = np.zeros_like(o)
            for j in range(2):
                pj = np.exp(o[:, 10 * j:10 * j + 10] - o[:, 10 * j:10 * j + 10].max(1, keepdims=True)); pj /= pj.sum(1, keepdims=True)
                pj[np.arange(len(yb)), yb[:, j]] -= 1; d[:, 10 * j:10 * j + 10] = pj / len(yb)
            g = {'W2': h.T @ d, 'b2': d.sum(0)}; dh = d @ P['W2'].T * (z > 0); g['W1'] = xb.T @ dh; g['b1'] = dh.sum(0); t += 1
            for k in P:
                m[k] = .9 * m[k] + .1 * g[k]; v2[k] = .999 * v2[k] + .001 * g[k] ** 2; P[k] -= lr * (m[k] / (1 - .9 ** t)) / (np.sqrt(v2[k] / (1 - .999 ** t)) + 1e-8)
    return P

def mlp2_eval(P, X, Y):
    o = np.maximum(X @ P['W1'] + P['b1'], 0) @ P['W2'] + P['b2']; loss = 0; hit = []
    for j in range(2):
        oj = o[:, 10 * j:10 * j + 10]; pj = np.exp(oj - oj.max(1, keepdims=True)); pj /= pj.sum(1, keepdims=True)
        loss += -np.log(pj[np.arange(len(Y)), Y[:, j]] + 1e-12).mean(); hit.append(oj.argmax(1) == Y[:, j])
    hit = np.stack(hit, 1); return float(loss / 2), float(hit.all(1).mean()), float(hit.mean())   # 틀림 측정기, 다 맞아야 1점, 자리마다 부분 점수

# ───────── 11-7·11-8 드래곤의 답과 대서고 기록 카드 (모두 이야기 속 가상 사실) ─────────
CARDS_REC = [
    '물레방아 마을은 강가 언덕 아래에 있다.', '마을의 첫 물레방아는 대장장이 하몬이 세웠다.', '첫 물레방아는 떡갈나무로 만들었다.',
    '물레방아 날개는 모두 열두 개다.', '마을 장터는 닷새마다 열린다.', '장터에서는 사과와 배를 가장 많이 판다.',
    '큰 홍수 때 물레방아 하나가 떠내려갔다.', '홍수 뒤 마을 사람들은 둑을 쌓았다.', '둑은 돌로 쌓았고 길이는 삼백 걸음이다.',
    '마을에는 물레방아가 세 개 있다.', '기름은 열흘마다 한 번 붓는다.', '대서고에는 마을 연대기 세 권이 있다.',
    '연대기의 첫 권은 필사자 미라가 적었다.', '마을 축제는 첫 수확 날에 열린다.', '축제 날에는 물레방아를 꽃으로 꾸민다.',
    '강 건너에는 산마을이 있다.', '두 마을은 나룻배로 오간다.', '나룻배 사공은 어부 토린이다.',
    '골렘 볼트는 하루가 만들었다.', '물레방아가 멈추면 장터 종을 울린다.']
DRAGON = [  # (문장, 사실 여부, 지어냄 유형)
    ('물레방아 마을은 강가 언덕 아래에 있습니다.', True, ''),
    ('첫 물레방아는 대장장이 하몬이 떡갈나무로 세웠습니다.', True, ''),
    ('그 해는 마을력 812년이었습니다.', False, '없는 연도'),
    ('물레방아 날개는 모두 열여섯 개입니다.', False, '기록과 다른 숫자'),
    ('장터는 닷새마다 열리고, 사과와 배가 가장 많이 팔립니다.', True, ''),
    ('큰 홍수 때 물레방아 하나가 떠내려갔습니다.', True, ''),
    ('큰 홍수는 마을에 둑이 없었기 때문에 일어났습니다.', False, '기록에 없는 인과'),
    ('홍수 뒤 사람들은 돌로 삼백 걸음 길이의 둑을 쌓았습니다.', True, ''),
    ('대서고의 「강가 연대기 대전」 일곱 권에 모두 적혀 있습니다.', False, '없는 책 이름'),
    ('연대기 첫 권은 필사자 미라가 적었습니다.', True, ''),
    ('필사자 미라의 스승은 현자 오르벤입니다.', False, '없는 인물'),
    ('축제 날에는 물레방아를 꽃으로 꾸밉니다.', True, ''),
]

def bigrams(s):
    s = s.replace(' ', '').rstrip('.다니습'); return [s[i:i + 2] for i in range(len(s) - 1)]

def tfidf_match(sents, cards):                                  # 글자 두 개 묶음으로 문장과 카드의 닮음을 잰다
    docs = [bigrams(c) for c in cards]; vocab = sorted(set(b for d in docs for b in d)); idx = {b: i for i, b in enumerate(vocab)}
    df = np.zeros(len(vocab))
    for d in docs:
        for b in set(d): df[idx[b]] += 1
    idf = np.log((1 + len(docs)) / (1 + df)) + 1
    def vec(bs):
        v = np.zeros(len(vocab))
        for b in bs:
            if b in idx: v[idx[b]] += 1
        v *= idf; n = np.linalg.norm(v); return v / n if n else v
    C = np.array([vec(d) for d in docs]); return np.array([[float(vec(bigrams(s)) @ c) for c in C] for s in sents])

NUMWORDS = ['세', '열두', '열여섯', '닷새', '열흘', '삼백', '일곱', '812']
NAMES = ['하몬', '미라', '토린', '오르벤', '볼트', '하루']

def check(sent, found):
    """사실 확인 3단계의 둘째: 찾은 카드들과 맞대 본다. 숫자가 어긋나면 '지어냄', 카드에 없는 이름·연도·책이면 '기록 없음'."""
    text = ' '.join(found)
    nums = [w for w in NUMWORDS if w in sent]; cnums = [w for w in NUMWORDS if w in text]
    if nums and cnums and not set(nums) & set(cnums): return '지어냄', nums
    miss = [w for w in nums + [n for n in NAMES if n in sent] if w not in text]
    if '「' in sent: miss.append('책 이름')
    if miss: return '기록 없음', miss
    return '사실', []

def judge(sent, sims, cards, thr=.25, top=3):
    order = list(np.argsort(-sims)[:top])
    if sims[order[0]] < thr: return '기록 없음', order, []
    v, why = check(sent, [cards[j] for j in order]); return v, order, why

# ───────── 10장 연대기 장부(words.py) ─────────
# 테크노마기아 10장 공방 부록 공용: 합성 연대기 장부 만들기 → 함께 나온 횟수 → PPMI → SVD(의미의 지도)
# 낱말은 언어와 무관한 ID로 다루고, 화면 이름만 언어별로 바꾼다.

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

from collections import Counter
S = chronicle(); B = {}; U = Counter()
for s in S:
    U.update(s)
    for a, b in zip(s, s[1:]): B.setdefault(a, Counter())[b] += 1
def gen(start, n=5):
    cur = start
    for _ in range(n):
        if cur in B: nxt, c = B[cur].most_common(1)[0]; p = c / sum(B[cur].values()); note = '장부에 있는 이어짐'
        else: nxt, c = U.most_common(1)[0]; p = c / sum(U.values()); note = '장부에 없음 → 가장 흔한 말로'
        print(f'  {cur} → {nxt}  ({p:.3f}, {note})'); cur = nxt
print('"촌장"으로 시작:'); gen('촌장')
