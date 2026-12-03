# 8장 공방 부록 코드 만들기: code/ch08/eye.py(공용)를 각 파일 앞에 그대로 붙여, 파일 하나만으로 실행되게 한다.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'code', 'ch08')
EYE = open(os.path.join(D, 'eye.py'), encoding='utf-8').read()

DATA = '''
# ───────── 이 장의 그림 묶음 (시드 108, 페이지와 같은 순서로 만든다) ─────────
S_INIT, S_SHUF = 1086, 1186
r = np.random.default_rng(108)
Xc, yc = make_set(fruit, 200, 3, r); Xs, ys = make_set(fruit, 200, 3, r, 3)       # 가운데 연습 600 / 옮긴 연습 600 (±3칸)
Vc, vc = make_set(fruit, 50, 3, r); Vs, vs = make_set(fruit, 50, 3, r, 3)         # 검증(조기 종료용)
Tc, tc = make_set(fruit, 50, 3, r); Ts, ts = make_set(fruit, 50, 3, r, 3)         # 가운데 시험 150 / 옮긴 시험 150
def fresh(kind, **k): return (mlp_init if kind == 'mlp' else cnn_init)(np.random.default_rng(S_INIT), **k)
def fit(kind, P, X, y, Xv, yv, **k): return train(kind, P, X, y, np.random.default_rng(S_SHUF), Xv, yv, **k)[0]
NAMES = ['사과', '배', '톱니']
'''

BODY = {
'8-1_code1.py': ('그림은 숫자 격자다 · 펼친 눈 시험', '''
print('그림 한 장의 숫자 개수:', Tc[0].size, '(12 × 12)')
print('사과 한 장(소수 첫째 자리):'); print(np.round(Tc[np.where(tc == 0)[0][0]], 1))
M = fit('mlp', fresh('mlp'), Xc, yc, Vc, vc)
print('펼친 눈(144→32→3) 가운데 시험', round(acc('mlp', M, Tc, tc), 3), '/ 옮긴 시험(±3칸)', round(acc('mlp', M, Ts, ts), 3))
print('한 방향으로 k칸 옮긴 가운데 시험:')
for k in range(4):
    a = np.mean([acc('mlp', M, shift_img(Tc, dx, dy), tc) for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k))]); print(' ', k, '칸', round(a, 3))
# 과제: make_set(..., shift=1) · shift=2로 옮긴 시험을 만들어 정답률 표를 채워 보세요.
'''),
'8-2_code1.py': ('작은 돋보기로 훑기 · 숫자 개수 세기', '''
def conv_loop(img, k):                                        # 이중 for 문으로 직접 훑기 (테두리 1칸 채움)
    p = np.pad(img, 1); out = np.zeros_like(img)
    for i in range(img.shape[0]):
        for j in range(img.shape[1]): out[i, j] = (p[i:i + 3, j:j + 3] * k).sum()   # 돋보기 9칸 × 그림 9칸을 곱해 더한다
    return out
KERNELS = {'세로선': [[-1, 1, -1]] * 3, '가로선': [[-1, -1, -1], [1, 1, 1], [-1, -1, -1]], '대각선': [[1, -1, -1], [-1, 1, -1], [-1, -1, 1]], '점': [[-1, -1, -1], [-1, 1, -1], [-1, -1, -1]]}
img = Tc[np.where(tc == 2)[0][0]]
for nm, k in KERNELS.items():
    m = conv_loop(img, np.array(k, float)); m2 = (im2col(img[None, :, :, None]) @ np.array(k, float).reshape(9, 1))[0, :, :, 0]
    print(nm, '가장 밝은 칸', np.unravel_index(m.argmax(), m.shape), ' 두 계산의 차이', float(np.abs(m - m2).max()))
def count_flat(side, hid=32): return side * side * hid + hid
def count_conv(nf, k=3, ch=1): return k * k * ch * nf + nf
for side in (12, 24, 48): print(f'그림 {side}×{side}: 펼친 눈 첫 층 {count_flat(side):,} / 돋보기 4개 {count_conv(4)} / 8개 {count_conv(8)}')
'''),
'8-3_code1.py': ('선에서 모양, 모양에서 사물 · 보는 범위', '''
C = fit('cnn', fresh('cnn'), Xc, yc, Vc, vc)
c = cnn_forward(C, Tc[:1])
print('1층 지도', c['h1'].shape[1:], '→ 요약', c['p1'].shape[1:], '→ 2층 지도', c['h2'].shape[1:], '→ 요약', c['p2'].shape[1:], '→ 마지막 요약', c['f'].shape[1:])
def field(layers):                                            # 보는 범위: (돋보기 크기, 걸음) 목록을 차례로
    rf, jump = 1, 1
    for k, s in layers: rf += (k - 1) * jump; jump *= s
    return rf
print('1층 한 칸:', field([(3, 1)]), '칸 넓이')
print('1층 → 요약 → 2층 한 칸:', field([(3, 1), (2, 2), (3, 1)]), '칸 넓이')
print('요약 없이 3×3을 두 번:', field([(3, 1), (3, 1)]), '칸 넓이')
'''),
'8-4_code1.py': ('요약해서 줄이기 · 한 칸 옮겨도 같은 요약', '''
k = np.array([[-1, 1, -1]] * 3, float).reshape(9, 1)
def fmap(img): return np.maximum((im2col(img[None, :, :, None]) @ k)[0, :, :, 0], 0)
def maxpool(m): return m.reshape(m.shape[0] // 2, 2, m.shape[1] // 2, 2).max((1, 3))
def avgpool(m): return m.reshape(m.shape[0] // 2, 2, m.shape[1] // 2, 2).mean((1, 3))
img = Tc[np.where(tc == 0)[0][0]]; m = fmap(img)
print('지도 크기', m.size, '→', maxpool(m).size, '→', maxpool(maxpool(m)).size)
print('평균 요약 6×6:'); print(np.round(avgpool(m), 2))
for s in (1, 2):
    a = maxpool(fmap(img)); b = maxpool(fmap(shift_img(img, s, 0)))
    same = (np.abs(np.roll(a, s // 2, axis=1) - b) < .15).mean() if s % 2 == 0 else (np.abs(a - b) < .15).mean()
    print(f'{s}칸 옮김: 요약 지도에서 거의 같은 칸 비율 {same:.2f}' + (' (2칸이면 요약 지도가 통째로 1칸 옮겨진다)' if s == 2 else ''))
'''),
'8-5_code1.py': ('펼친 눈 대 돋보기 눈 · 옮긴 시험', '''
M = fit('mlp', fresh('mlp'), Xc, yc, Vc, vc); C = fit('cnn', fresh('cnn'), Xc, yc, Vc, vc)
print('가운데 연습만. 가운데 시험 / 옮긴 시험(±3칸)')
print('  펼친 눈 ', round(acc('mlp', M, Tc, tc), 3), round(acc('mlp', M, Ts, ts), 3))
print('  돋보기 눈', round(acc('cnn', C, Tc, tc), 3), round(acc('cnn', C, Ts, ts), 3))
print('한 방향 k칸 옮김: 펼친 눈 / 돋보기 눈')
for k in range(4):
    a = [np.mean([acc(kind, P, shift_img(Tc, dx, dy), tc) for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k))]) for kind, P in (('mlp', M), ('cnn', C))]
    print(' ', k, '칸', round(a[0], 3), round(a[1], 3))
'''),
'8-5_code2.py': ('옮긴 그림으로 연습 더하기 (데이터 증강)', '''
C0 = fit('cnn', fresh('cnn'), Xc, yc, Vc, vc); C1 = fit('cnn', fresh('cnn'), Xs, ys, Vs, vs)
print('옮긴 시험: 가운데 연습', round(acc('cnn', C0, Ts, ts), 3), '/ 옮긴 연습', round(acc('cnn', C1, Ts, ts), 3))
print('가운데 시험: 가운데 연습', round(acc('cnn', C0, Tc, tc), 3), '/ 옮긴 연습', round(acc('cnn', C1, Tc, tc), 3))
# 주의: 시험 그림(Ts)은 연습에 절대 넣지 않는다(5장 정직한 시험장).
'''),
'8-6_code1.py': ('그림이 많아지면 (데이터 양의 효과)', '''
rr = np.random.default_rng(1086)
for n in (100, 1000, 10000):                                  # 이름마다 n장 → 합계 300 · 3,000 · 30,000
    X, y = make_set(fruit, n, 3, rr, 3)
    P = fit('cnn', fresh('cnn'), X, y, Vs, vs, epochs=5)
    print(f'옮긴 연습 {3 * n:,}장(5바퀴) → 옮긴 시험 {acc("cnn", P, Ts, ts):.3f}')
'''),
'8-7_code1.py': ('카멜레온의 얼룩 (빠른 기울기 부호 공격)', '''
C1 = fit('cnn', fresh('cnn'), Xs, ys, Vs, vs)                 # 옮긴 연습을 마친 돋보기 눈
# 얼룩 = 그림 + ε × sign(틀림 측정기를 그림으로 미분한 값)   (빠른 기울기 부호 공격, FGSM)
nr = np.random.default_rng(1087)
print('ε     얼룩 정답률   같은 세기 무작위 점')
for e in [0, .02, .04, .06, .08, .10, .15]:
    a = acc('cnn', C1, smudge('cnn', C1, Ts, ts, e), ts)
    b = acc('cnn', C1, np.clip(Ts + e * np.sign(nr.normal(size=Ts.shape)), 0, 1).astype(np.float32), ts)
    print(f'{e:.2f}   {a:.3f}        {b:.3f}')
'''),
'8-8_code1.py': ('남이 배운 눈 빌려 쓰기 (전이 학습)', '''
rl = np.random.default_rng(1089)
Lx, Ly = make_set(library, 300, 8, rl, 3); LVx, LVy = make_set(library, 30, 8, rl, 3)   # 대서고 도형 8종 2,400장
Lib = fit('cnn', fresh('cnn', out=8), Lx, Ly, LVx, LVy); print('대서고 눈 검증', round(acc('cnn', Lib, LVx, LVy), 3))
rt = np.random.default_rng(1090)
Px, Py = make_set(tool, 30, 3, rt, 3); Qx, Qy = make_set(tool, 30, 3, rt, 3)              # 망치·렌치·나사
for n in (1, 3, 10):
    idx = np.concatenate([np.where(Py == k)[0][:n] for k in range(3)])
    S0 = train('cnn', fresh('cnn'), Px[idx], Py[idx], np.random.default_rng(S_SHUF), epochs=300)[0]
    B = {k: v.copy() for k, v in Lib.items()}; B['W'] = np.zeros((8, 3)); B['b'] = np.zeros(3)      # 판정 층만 새로
    B = train('cnn', B, Px[idx], Py[idx], np.random.default_rng(S_SHUF), epochs=300, lr=.05, freeze=('K1', 'c1', 'K2', 'c2'))[0]
    print(f'공구 연습 {3 * n}장: 처음부터 {acc("cnn", S0, Qx, Qy):.3f} / 빌린 눈 {acc("cnn", B, Qx, Qy):.3f}')
'''),
'8-8_code2.py': ('얼룩 연습 · 보스전 300장 재현', '''
C1 = fit('cnn', fresh('cnn'), Xs, ys, Vs, vs)
def clean_adv(P, e=.08): return acc('cnn', P, Ts, ts), acc('cnn', P, smudge('cnn', P, Ts, ts, e), ts)
print('얼룩 연습 끔   깨끗한 %.3f · 얼룩 %.3f' % clean_adv(C1))
for e in (.04, .08):
    A = fit('cnn', fresh('cnn'), Xs, ys, Vs, vs, adv=e); print('얼룩 연습 %.2f 깨끗한 %.3f · 얼룩 %.3f' % ((e,) + clean_adv(A)))
Lian = A                                                       # 초파리 쪽: 옮긴 연습 + 얼룩 연습 0.08
Big = fit('cnn', fresh('cnn', f1=16, f2=32), Xs, ys, Vs, vs, epochs=30)   # 주판봇 쪽: 돋보기 4배, 깨끗한 연습만, 더 오래
for nm, P in (('초파리', Lian), ('주판봇', Big)):
    c, a = clean_adv(P); print(f'{nm}: 깨끗한 {c:.3f}, 얼룩 {a:.3f}, 섞은 300장 {(c + a) / 2:.3f}   (얼룩은 각 눈에 맞춰 새로 찍음)')
print('새 붓(0.15를 10번 나눠 찍기)에 초파리 눈:', round(acc('cnn', Lian, smudge_steps('cnn', Lian, Ts, ts, .15), ts), 3))
'''),
}

for fn, (title, body) in BODY.items():
    head = f'# 테크노마기아 8장 공방 부록 {fn[:3]} — {title}\n# 파일 하나로 실행된다(numpy만 필요). 앞부분은 8장 공용 코드(eye.py)와 같다.\n\n'
    open(os.path.join(D, fn), 'w', encoding='utf-8').write(head + EYE + DATA + body)
print('written', len(BODY))
