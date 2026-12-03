# 11장 공방 부록 코드 만들기: code/ch11/gaze.py(공용)를 각 파일 앞에 붙여 파일 하나로 실행되게 한다(11-7은 10장 words.py도 붙인다).
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'code', 'ch11')
GAZE = open(os.path.join(D, 'gaze.py'), encoding='utf-8').read()
WORDS = open(os.path.join(ROOT, 'code', 'ch10', 'words.py'), encoding='utf-8').read().replace('import numpy as np\n', '', 1)
BODY = {
'11-1_code1.py': ('긴 이야기: 기억 실 대 등불 시선', '''
vec = vocab_vectors()
for L in (5, 20, 50):
    r = np.random.default_rng(111 + L); a = b = 0
    for _ in range(100):
        toks, c = story(L, r); a += thread_memory(toks, vec) == c; b += lamp_gaze(toks, vec)[0] == c
    print(f'이야기 길이 {L:2d}: 기억 실 {a / 100:.2f}  등불 시선 {b / 100:.2f}  (우연 0.25)')
# 시선: 점수 s_i = 날카로움 × (질문 · 표찰_i), 빛 w = softmax(s), 꺼낸 것 = Σ w_i × 내용물_i
toks, c = story(20, np.random.default_rng(27)); w = lamp_gaze(toks, vec)[1]
print('빛이 가장 센 곳:', toks[int(np.argmax(w))], round(float(w.max()), 3), '→ 내용물(바로 앞 낱말):', toks[int(np.argmax(w)) - 1])
''', False),
'11-2_code1.py': ('묻고, 찾고, 꺼내기', '''
print('낱말:', SENT)
for card in CARDS:
    w, mix = card_gaze(card)
    print(f'카드 "{card}": 서랍 빛', dict(zip(SENT, np.round(w, 3))), ' 가장 밝은 서랍:', SENT[int(np.argmax(w))])
A = pronoun_map(); print('"그것은"이 준 시선:', dict(zip(SENT, np.round(A[5], 3))))
''', False),
'11-3_code1.py': ('한 칸씩 대 한꺼번에 · 늘어나는 쌍', '''
for n in (8, 16, 32, 64, 128): print(f'낱말 {n:3d}: 차례로 {n} 걸음 / 한꺼번에 1 걸음, 서로 보는 쌍 {n * n:,}')
r = np.random.default_rng(113); X = r.normal(0, 1, (8, 16)); Wq, Wk, Wv = (r.normal(0, .25, (16, 16)) for _ in range(3))
Q, K, Vv = X @ Wq, X @ Wk, X @ Wv; S = Q @ K.T / 4; A = np.exp(S - S.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
print('셀프 어텐션 한 층: 빛 격자', A.shape, '줄마다 합', np.round(A.sum(1), 3), ' 결과', (A @ Vv).shape)
''', False),
'11-4_code1.py': ('여러 개의 시선과 빼 보기', '''
for h, q in HEADS.items(): print(f'{h} 렌즈가 가장 많이 본 곳: {SENT[int(np.argmax(softmax(3 * (FEAT @ q))))]}')
print('세 렌즈 모두:', heads_task())
for h in HEADS: print(f'{h} 렌즈를 빼면: {heads_task(off=h):.3f}')
''', False),
'11-5_code1.py': ('크기와 두 가지 채점', '''
X, Y, Xt, Yt = add_data()
for H in (4, 8, 16, 32, 64):
    loss, exact, part = mlp2_eval(mlp2_train(X, Y, H), Xt, Yt)
    print(f'크기 {H:2d}: 틀림 측정기 {loss:.3f}  (a) 다 맞아야 1점 {exact:.3f}  (b) 자리마다 부분 점수 {part:.3f}')
''', False),
'11-7_code1.py': ('다음 말 기계에 장부에 없는 말을 넣으면', '''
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
''', True),
'11-8_code1.py': ('사실 확인: 기록 카드 찾기 → 맞대 보기 → 표시', '''
S = tfidf_match([s for s, _, _ in DRAGON], CARDS_REC); ok = 0
for (s, fact, kind), row in zip(DRAGON, S):
    v, order, why = judge(s, row, CARDS_REC); good = (v == '사실') == fact; ok += good
    print(f'{"✓" if good else "✕"} {v:5s} {why} | {s}  ← {CARDS_REC[order[0]]} ({row[order[0]]:.2f})')
print('초파리(대조) 정확도', ok, '/ 12 =', round(ok / 12, 3), ' 주판봇(모두 사실)', sum(f for _, f, _ in DRAGON), '/ 12')
''', False),
}
for fn, (title, body, words) in BODY.items():
    head = f'# 테크노마기아 11장 공방 부록 {fn[:4]} — {title}\n# 파일 하나로 실행된다(numpy만 필요). 앞부분은 11장 공용 코드(gaze.py)와 같다.\n\n'
    open(os.path.join(D, fn), 'w', encoding='utf-8').write(head + GAZE + ('\n# ───────── 10장 연대기 장부(words.py) ─────────\n' + WORDS if words else '') + body)
print('written', len(BODY))
