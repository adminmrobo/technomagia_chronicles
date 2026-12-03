# 9장 공방 부록 코드 만들기: code/ch09/seq.py(공용)를 각 파일 앞에 붙여, 파일 하나만으로 실행되게 한다.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'code', 'ch09')
SEQ = open(os.path.join(D, 'seq.py'), encoding='utf-8').read()
COMMON = '''
# ───────── 이 장의 실험 조건 ─────────
EP, LR, SEEDS = 15, .005, (1091, 1092, 1093)                   # 같은 에포크·학습률, 학습 시드 3개의 평균으로 잰다
def clue_acc(kind, H, L, seeds=SEEDS):
    r = np.random.default_rng(109 + L); X, y, _ = clue_task(L, 3000, r); Xt, yt, _ = clue_task(L, 300, r)
    a = [acc(kind, train(kind, init(kind, 12, H, 3, s), X, y, EP, LR, s + 100), Xt, yt) for s in seeds]
    return float(np.mean(a)), a
'''
BODY = {
'9-1_code1.py': ('순서가 있는 기록 · 섞은 수위 기록', '''
from itertools import permutations
rv = river(np.random.default_rng(109))                         # 수위 = 0.5 + 0.3·sin(2πt/24) + 0.1·sin(2πt/97) + 잡음(σ 0.03)
print('바로 앞 값으로 맞히기(시험 100칸) 평균 절대 오차, 순서대로:', round(np.abs(rv[500:] - rv[499:-1]).mean(), 3))
sh = np.random.default_rng(1094).permutation(rv)
print('같은 값을 섞은 기록에서:', round(np.abs(sh[500:] - sh[499:-1]).mean(), 3))
print('과제(2칸 앞 값):', round(np.abs(rv[500:] - rv[498:-2]).mean(), 3))
CARDS = ['멈추기', '기름 붓기', '뚜껑 닫기', '다시 돌리기']
def result(order):
    pos = {c: i for i, c in enumerate(order)}
    if pos[0] != 0 or pos[3] != 3: return '기름이 튄다'        # 돌아가는 바퀴에 손을 대면 기름이 튄다
    if pos[2] < pos[1]: return '기름을 못 붓는다'
    return '멀쩡하다'
res = [result(p) for p in permutations(range(4))]
print('줄 세우는 방법', len(res), '가지 →', {k: res.count(k) for k in set(res)})
'''),
'9-2_code1.py': ('기억 구슬로 다음 수위 맞히기', '''
rv = river(np.random.default_rng(109)); W = 24
def windows(a, s, e): return np.array([a[t - W:t] for t in range(s, e)])[..., None], a[s:e]
X, y = windows(rv, W, 400); Xt, yt = windows(rv, 500, 600)   # 시간 순서대로: 연습 0~399, 시험 500~599
P = train('rnn', init('rnn', 1, 16, 1, 1091), X, y, 60, .01, 1191, bs=32, task='reg')
print('시험 100칸 평균 절대 오차')
print('  평균값 하나로', round(np.abs(yt - rv[:400].mean()).mean(), 3))
print('  바로 앞 값   ', round(np.abs(yt - rv[499:599]).mean(), 3))
print('  기억 구슬(16)', round(np.abs(forward('rnn', P, Xt)[1].ravel() - yt).mean(), 3))
# 기억 구슬 갱신: h_t = tanh([x_t, h_(t-1)] · W + b)
'''),
'9-3_code1.py': ('첫 단서 거리 늘리기 (기억 구슬)', '''
for L in (5, 10, 20, 50, 100, 200):
    m, a = clue_acc('rnn', 16, L); print(f'거리 {L:3d}: 평균 {m:.3f}  시드별 {[round(v, 3) for v in a]}  (우연 0.333)')
'''),
'9-3_code2.py': ('시간을 거스르는 메아리 세기', '''
X, y, _ = clue_task(50, 300, np.random.default_rng(7))
for kind in ('rnn', 'lstm'):
    P = init(kind, 12, 16, 3, 1091); h, o, c = forward(kind, P, X); d = softmax(o); d[np.arange(len(y)), y] -= 1; d /= len(y)
    e = backward(kind, P, X, c, h, d)[1]; e = e / e[-1]
    print(kind, '마지막 칸 = 1 기준, 10칸 앞', '%.3g' % e[-11], ' 20칸 앞', '%.3g' % e[-21], ' 첫 칸', '%.3g' % e[0])
'''),
'9-4_code1.py': ('기억의 문지기 대 기억 구슬', '''
for L in (5, 10, 20, 50, 100, 200):
    a = clue_acc('rnn', 16, L)[0]; b = clue_acc('lstm', 16, L)[0]; print(f'거리 {L:3d}: 기억 구슬 {a:.3f}  문지기 {b:.3f}')
r = np.random.default_rng(159); X, y, _ = clue_task(50, 3000, r); Xt, yt, St = clue_task(50, 300, r)
P = train('lstm', init('lstm', 12, 16, 3, 1091), X, y, EP, LR, 1191); H = 16
h = np.zeros((1, H)); c = np.zeros((1, H))
for t in range(Xt.shape[1]):                                    # 칸마다 문 세 개가 평균 얼마나 열렸나
    z = np.concatenate([Xt[:1, t], h], 1) @ P['W'] + P['b']; i, f, g, o = sig(z[:, :H]), sig(z[:, H:2 * H]), np.tanh(z[:, 2 * H:3 * H]), sig(z[:, 3 * H:])
    c = f * c + i * g; h = o * np.tanh(c)
    if t < 3 or t > 49: print(f'칸 {t:2d} 기호 {St[0, t]:2d}: 들이기 {i.mean():.2f} 간직 {f.mean():.2f} 내보내기 {o.mean():.2f}')
'''),
'9-5_code1.py': ('가벼운 문지기 · 값 개수', '''
for H in (8, 16, 32): print(f'기억 {H}: 구슬 {count("rnn", 12, H):,} / 가벼운 문지기 {count("gru", 12, H):,} / 문지기 {count("lstm", 12, H):,}')
print('PyTorch는 문턱 값을 두 벌(b_ih, b_hh) 두어 구슬 한 벌마다 H개가 더 많다: 기억 16 → 구슬 480, GRU 1,440, LSTM 1,920')
for L in (20, 50, 100):
    print(f'거리 {L:3d}: 구슬 {clue_acc("rnn", 16, L)[0]:.3f}  가벼운 문지기 {clue_acc("gru", 16, L)[0]:.3f}  문지기 {clue_acc("lstm", 16, L)[0]:.3f}')
'''),
'9-6_code1.py': ('한 칸씩 걷기 · 아주 긴 실', '''
import time
P = init('lstm', 12, 16, 3, 1091)
for L in (10, 50, 200, 1000):
    X, y, _ = clue_task(L, 64, np.random.default_rng(1)); t0 = time.perf_counter(); forward('lstm', P, X)
    print(f'실 {L + 2}칸: 걸음 {X.shape[1]}, 앞으로 계산 {1000 * (time.perf_counter() - t0):.1f} ms')
for kind in ('rnn', 'lstm', 'gru'): print('거리 200', kind, round(clue_acc(kind, 16, 200)[0], 3))
'''),
'9-7_code1.py': ('보스전 재현: 문지기(16) 대 큰 기억 구슬(64)', '''
for L in (50, 200):
    f, fa = clue_acc('lstm', 16, L); r_, ra = clue_acc('rnn', 64, L)
    print(f'{L}칸: 초파리(문지기 16) {f:.3f} {[round(v, 3) for v in fa]} / 주판봇(큰 구슬 64) {r_:.3f} {[round(v, 3) for v in ra]}  우연 0.333')
'''),
}
for fn, (title, body) in BODY.items():
    head = f'# 테크노마기아 9장 공방 부록 {fn[:3]} — {title}\n# 파일 하나로 실행된다(numpy만 필요). 앞부분은 9장 공용 코드(seq.py)와 같다.\n\n'
    open(os.path.join(D, fn), 'w', encoding='utf-8').write(head + SEQ + COMMON + body)
print('written', len(BODY))
