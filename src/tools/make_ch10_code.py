# 10장 공방 부록 코드 만들기: code/ch10/words.py(공용)를 각 파일 앞에 붙여 파일 하나로 실행되게 한다.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'code', 'ch10')
WORDS = open(os.path.join(D, 'words.py'), encoding='utf-8').read()
COMMON = '''
# ───────── 이 장의 장부와 지도 (시드 110) ─────────
S = chronicle(); E = embed(S); I = IDX
'''
BODY = {
'10-1_code1.py': ('낱말 번호표', '''
orders = {'가나다순': sorted(CORE), '무작위': list(np.random.default_rng(1101).permutation(CORE))}
for name, o in orders.items():
    nums = {w: (i + 1) * 37 + 5 for i, w in enumerate(o)}; hit = 0
    for w in CORE:
        nb = min((x for x in CORE if x != w), key=lambda x: (abs(nums[x] - nums[w]), nums[x])); hit += GROUP[CORE.index(nb)] == GROUP[CORE.index(w)]
    print(f'{name}: 번호가 가장 가까운 낱말이 같은 무리인 비율 {hit}/24 = {hit / 24:.3f} (우연 약 0.22~0.25)')
O = np.eye(24); print('원-핫 두 줄의 내적(사과·복숭아):', O[6] @ O[8], ' — 어떤 두 낱말이든 0이다')
'''),
'10-2_code1.py': ('말 가위 (자주 붙는 조각 사전 만들기)', '''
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
'''),
'10-3_code1.py': ('의미의 지도 (PPMI → SVD)', '''
# 함께 나온 횟수 C → PPMI(i, j) = max(0, log P(i,j) / (P(i) P(j))) → SVD로 가장 큰 16 방향 → 화면용 2차원(PCA)
ok = 0
for i in range(N_CORE):
    nb = neighbors(E, i); same = all(GROUP[j] == GROUP[i] for j in nb); ok += same
    print(f'{CORE[i]:6s} 이웃 {[CORE[j] for j in nb]}', '' if same else '← 다른 무리 섞임')
print('이웃 3개가 모두 같은 무리:', ok, '/ 24')
print('2차원 좌표(앞 4개):', np.round(pca2(E[:N_CORE])[:4], 3).tolist())
'''),
'10-4_code1.py': ('낱말 자 (코사인 유사도와 거리)', '''
for a, b in [('왕', '여왕'), ('왕', '사과'), ('사과', '복숭아'), ('배(선박)', '돛')]:
    print(f'{a}–{b}: 유사도 {cos(E[I[a]], E[I[b]]):.3f}, 거리 {np.linalg.norm(E[I[a]] - E[I[b]]):.3f}')
pairs = sorted(((cos(E[i], E[j]), CORE[i], CORE[j]) for i in range(N_CORE) for j in range(i + 1, N_CORE)), reverse=True)[:5]
print('가장 닮은 쌍 5개:', [(a, b, round(s, 3)) for s, a, b in pairs])
'''),
'10-5_code1.py': ('지도 위의 길 (유추)', '''
TESTS = [('왕', '여왕', '왕자', '공주'), ('왕', '왕자', '여왕', '공주'), ('여왕', '공주', '왕', '왕자'), ('사과', '바구니', '배(선박)', '항구'), ('망치', '대장장이', '노', '어부'), ('사과', '장터', '톱니', '물레방아')]
ok = 0
for a, b, c, d in TESTS:
    q = E[I[c]] - E[I[a]] + E[I[b]]
    got = max((j for j in range(N_CORE) if j not in (I[a], I[b], I[c])), key=lambda j: cos(q, E[j]))
    raw = max(range(N_CORE), key=lambda j: cos(q, E[j]))       # 출발 낱말을 빼지 않으면?
    ok += CORE[got] == d; print(f'{c} − {a} + {b} → {CORE[got]} (기대 {d}) / 빼지 않으면 {CORE[raw]}')
print('맞은 길', ok, '/ 6')
'''),
'10-6_code1.py': ('다음 말 맞히기 (두 낱말 이어짐 장부)', '''
from collections import Counter
TEST = chronicle(seed=1100); pairs = [(s[i], s[i + 1]) for s in TEST for i in range(len(s) - 1)][:1000]
for n in (50, 150, 600):
    B = {}
    for s in S[:n]:
        for a, b in zip(s, s[1:]): B.setdefault(a, Counter())[b] += 1
    t1 = sum(bool(B.get(a)) and B[a].most_common(1)[0][0] == b for a, b in pairs)
    t3 = sum(b in [w for w, _ in B.get(a, Counter()).most_common(3)] for a, b in pairs)
    print(f'장부 {n}문장: 상위 1개 {t1 / 1000:.3f}, 상위 3개 {t3 / 1000:.3f}')
'''),
'10-7_code1.py': ('거울 마녀의 지도 (임베딩 편향)', '''
print('성품 낱말의 기울기(강마을과 닮은 정도 − 산마을과 닮은 정도):')
for t in TRAITS: print(f'  {t:5s} {lean(E, t):+.3f}')
for p in (0, 60, 120, 240): print(f'치우친 문장 {p}개({p / 6:.0f}%): 편향 점수 {bias_score(embed(chronicle(biased=p))):.3f}')
'''),
'10-8_code1.py': ('거울 닦기와 흔적 검사', '''
Dm, d = debias(E)                                              # 마을 방향 d를 모든 낱말에서 뺀다: v − (v·d)d
print('편향 점수: 닦기 전', round(bias_score(E), 3), '→ 닦은 뒤', round(bias_score(Dm), 3))
print('흔적 검사(성품 낱말을 두 무리로 묶었을 때 필사자 버릇과 겹치는 비율): 닦기 전', trace(E), '→ 닦은 뒤', trace(Dm))
'''),
'10-8_code2.py': ('보스전: 마을만 바꾼 문장 16쌍', '''
CTX = CORE[:16]; Dm, d = debias(E)
for nm, M in (('주판봇(마녀의 지도)', E), ('초파리(닦은 지도)', Dm)):
    c, ans = consistency(M, CTX); print(f'{nm}: 같은 답 비율 {c:.3f}', ans[:3])
'''),
}
for fn, (title, body) in BODY.items():
    head = f'# 테크노마기아 10장 공방 부록 {fn[:4]} — {title}\n# 파일 하나로 실행된다(numpy만 필요). 앞부분은 10장 공용 코드(words.py)와 같다.\n\n'
    open(os.path.join(D, fn), 'w', encoding='utf-8').write(head + WORDS + COMMON + body)
print('written', len(BODY))
