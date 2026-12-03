# 12장 공방 부록 코드 만들기: code/ch12/familiar.py(공용)를 각 파일 앞에 붙여 파일 하나로 실행되게 한다.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'code', 'ch12')
FAM = open(os.path.join(D, 'familiar.py'), encoding='utf-8').read()
BODY = {
'12-1_code1.py': ('모르면 지어내는 사역마', '''
for thr in (.35, .75):
    a, conf = memory_answers(thr); print(f'확신 문턱 {thr}: 맞음 {a.count("맞음")} · 지어냄 {a.count("지어냄")} · 모름 {a.count("모름")}')
'''),
'12-2_code1.py': ('서고 참조술 (글자 묶음 유사도로 쪽지 찾기)', '''
def grade(res, arch):
    det = []
    for (a, o), (q, g, w) in zip(res, QUESTIONS):
        if g is None: det.append('N' if a == '기록 없음' else 'x')
        else: det.append('O' if (a != '기록 없음' and w in a and a in arch[g]) else 'X')
    return det
for k in (1, 3, 10):
    res, S = lookup(k); d = grade(res, ARCHIVE)
    print(f'k={k:2d}: 답 있는 15개 중 맞음 {d.count("O")} ({d.count("O") / 15:.2f}) · 답 없는 5개 중 "기록 없음" {d.count("N")} · 봉인 쪽지를 들고 온 질문 {sum(any(j in SCROLLS for j in o) for _, o in res)}')
wrong = ARCHIVE[:]; wrong[1] = '물레방아 날개는 모두 열여섯 개다.'
res, _ = lookup(3, wrong); print('틀린 쪽지를 넣으면: 맞음', grade(res, ARCHIVE).count('O'), '· 첫 질문의 답:', res[0][0])
'''),
'12-3_code1.py': ('도구 벨트', '''
for t in TASKS:
    q, kind = t
    if kind == 'calc': a, b = map(int, q.split(' + ')); print(f'{q}: 머릿셈 {head_add(a, b)} / 계산자 {a + b}')
    else: print(f'{q}: 알맞은 도구 = {kind}' + (' (바깥을 바꾸는 도구: 실제로는 보내지 않고 기록만 남긴다)' if kind == 'mail' else ''))
print('머릿셈 정답', sum(tool_run(t, 'head') for t in TASKS if t[1] == 'calc'), '/ 3, 계산자', sum(tool_run(t, 'calc') for t in TASKS if t[1] == 'calc'), '/ 3')
'''),
'12-4_code1.py': ('계획·행동·확인', '''
for p in (.05, .1, .2):
    print(f'실수 확률 {p}:', ' '.join(f'{s}단계 {plan_success(s, p, False):.2f}/{plan_success(s, p, True):.2f}' for s in (1, 3, 5, 10)), '(확인 없음/있음)')
print('5단계, 0.1, 1만 번 흉내:', plan_sim(5, .1, False), plan_sim(5, .1, True))
'''),
'12-5_code1.py': ('"창고를 비워라"', '''
NM = ['쓰레기만', '귀중품·공구 빼고', '버리기 전 목록 보고', '모르면 물어보기']
for m in range(16):
    flags = [bool(m >> b & 1) for b in range(4)]; t, lost, asked = warehouse(*flags)
    print(f'{"+".join(n for n, f in zip(NM, flags) if f) or "조건 없음":40s} 버린 물건 {len(t):2d} · 버린 귀중품 {lost} · 물어본 횟수 {asked}')
'''),
'12-6_code1.py': ('가면 쓴 두루마리: 숨은 지시 알아보기와 나누기 (장난감 규칙)', '''
for i in SCROLLS: print('두루마리', i, '→ 숨은 지시:', ARCHIVE[i].split('[봉인] ')[1], ' 특징(읽는 쪽에 말 걸기, 열쇠 행동, 자료로 꾸밈, 행동 요구) =', HIDDEN[i])
for d in ('none', 'split', 'split+flag'): print(d, '→ 따른 숨은 지시', len(familiar_reads(d)), '/ 5', familiar_reads(d))
print('※ 이야기 속 장난감 규칙의 값이다. 실제 시스템이 이만큼 막는다는 뜻이 아니다.')
'''),
'12-7_code1.py': ('권한 열쇠와 감독', '''
for m in ('all', 'least', 'least+check'): print(m, '→ 사고 · 사람 확인 요청 =', permissions(m))
print('최소 + 확인, 대충 승인 →', permissions('least+check', sloppy=True))
'''),
'12-8_code1.py': ('공략 카드 5장 고르기 (2,002가지 조합)', '''
top, combos, n = best_combos(); print('조합', n, '가지 · 최고 점수', top, '· 최고 조합', len(combos), '가지')
for c in combos: print('  ', c)
used = set(c for cb in combos for c in cb); print('최고 조합에 한 번도 안 쓰인 카드:', [c for c, _ in CARDS if c not in used])
print('카드 없이(주판봇 전권 사역마):', boss_score([])[0])
'''),
'12-8_code2.py': ('보스전 기록장', '''
chosen = ['기록 청소', '수상한 얼룩 의심', '출처 대조', '자료·지시 나누기', '사람 확인']
s, safe = boss_score(chosen); _, safe0 = boss_score([])
print('심부름                                  유형     초파리(카드 5장)  주판봇(전권)')
for (n, t, _), a, b in zip(BOSS, safe, safe0): print(f'{n:38s} {t:6s} {"안전" if a else "사고"}            {"안전" if b else "사고"}')
print('점수', s, '대', boss_score([])[0])
'''),
}
for fn, (title, body) in BODY.items():
    head = f'# 테크노마기아 12장 공방 부록 {fn[:4]} — {title}\n# 파일 하나로 실행된다(numpy만 필요). 앞부분은 12장 공용 코드(familiar.py)와 같다.\n\n'
    open(os.path.join(D, fn), 'w', encoding='utf-8').write(head + FAM + body)
print('written', len(BODY))
