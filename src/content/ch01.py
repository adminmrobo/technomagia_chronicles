# 1장. 규칙 주문서로는 부족하다 — 페이지 내용
# 근거: html_guide/ch01_rule-scroll.md v0.3 + 01_isekai_overlay.md (배역: 하루·초파리·주판봇·박사·모아·시아)
# 표기: {{용어키|보이는 글}} = 용어 말풍선. 숫자는 code/ch01/*.py 실행값(시드 101).

def S(who, e, text, right=False): return {'who': who, 'e': e, 'text': text, 'right': right}
def Q(q, o, a, why, hint=''): return {'q': q, 'o': o, 'a': a, 'why': why, 'hint': hint}
NPC = 'npc'   # 원주민 NPC (길드 마스터 기어하르트)

CHAPTER = {
    'n': 1, 'seed': 101, 'data': 'ch01', 'js': 'ch01.js',
    'skill': {'id': 'ch01', 'name': '학습이란 무엇인가', 'front': '규칙을 적는 대신, 기록에서 판단을 배우는 것',
              'back': ['사람은 규칙 대신 기록(과 정답표, 또는 상·벌)을 준다.', '배움의 결과로 남는 판단 방식이 기록 결정(모델)이다.',
                       '배움은 셋: 가르쳐 주는 · 스스로 찾는 · 상과 벌로.', '기록이 나쁘면 결정도 나쁘다.']},
    'next': ('../ch02/2-1_feels_good.html', '2장 「틀림 측정기」로'),
    'source_note': '과일 수치는 모두 합성 데이터(시드 101, <a href="https://github.com/adminmrobo/technomagia_chronicles/blob/main/data/ch01_fruit.csv">data/ch01_fruit.csv</a>)이며, 정답률은 공방 부록 코드 실행값이다.',
    'models': ('과일 데이터 전부(합성), 정답률, 볼트 격자, 히드라 머리 수(연출), 조항 시나리오.', '가까운 이웃 투표, k-평균, Q-러닝, 정답률.'),
}


def make_data(ROOT):
    """1장 페이지에 넣을 데이터 (data/ch01_fruit.csv + 공방 코드와 같은 절차)"""
    import csv, os
    import numpy as np, pandas as pd
    rows = list(csv.DictReader(open(os.path.join(ROOT, 'data', 'ch01_fruit.csv'), encoding='utf-8')))
    f = lambda s: [[float(r['redness']), float(r['elongation']), r['name'], r['group']] for r in rows if r['split'] == s]
    L, B, M = f('ledger'), f('basket'), f('market')
    order = np.random.default_rng(101).permutation(len(L)).tolist()
    rng = np.random.default_rng(101); flips = {}
    for fr in [0, .1, .2, .3, .5]:
        flips[str(int(fr * 100))] = sorted(rng.choice(len(L), int(len(L) * fr), replace=False).tolist())
    r2 = np.random.default_rng(11); pick = r2.choice(len(L), 16, replace=False).tolist()
    boss = [[L[i][0], L[i][1], L[i][2], L[i][3], 0] for i in pick]
    pear = next(p for p in L if p[3] == 'common_pear' and p[1] > .62)
    redp = next(p for p in L if p[3] == 'red_pear')
    boss.insert(3, [pear[0], pear[1], '사과', 'bad_label', 1])
    boss.insert(9, [redp[0], redp[1], '사과', 'bad_label', 1])
    boss.insert(13, [boss[6][0], boss[6][1], boss[6][2], 'dup', 1])
    boss.insert(17, [1.7, 0.35, '사과', 'bad_range', 1])
    rng = np.random.default_rng(7)
    Ld = pd.DataFrame(L, columns=['redness', 'elongation', 'name', 'group'])
    extra = Ld.sample(100, random_state=7).copy(); extra[['redness', 'elongation']] += rng.normal(0, .03, (100, 2))
    O = pd.concat([Ld, extra]).reset_index(drop=True); y = O['name'].values.copy()
    i = rng.choice(len(O), 90, replace=False); y[i] = np.where(y[i] == '사과', '배', '사과')
    overfit = [[round(float(a), 4), round(float(b), 4), str(c)] for a, b, c in zip(O.redness, O.elongation, y)]
    return {'ledger': L, 'basket': B, 'market': M, 'order': order, 'flips': flips, 'bossRows': boss, 'overfit': overfit, 'kinit': [0, 80, 160]}

GL = {
    'rule':   ['규칙 주문서 (rule-based system)', '방법', '사람이 조건과 답을 적어 두고 기계가 그대로 따르게 하는 방식.', '1-1'],
    'feat':   ['살피는 점 (feature)', '데이터', '판단에 쓰는 측정값. 이 장에서는 붉은 정도와 길쭉한 정도.', '1-1'],
    'except': ['예외 조항 (exception rule)', '방법', '기존 규칙에 덧붙이는 "단, ~면" 조건.', '1-2'],
    'ledger': ['기록 장부 (dataset)', '데이터', '배우는 데 쓰는 과거 기록 모음.', '1-3'],
    'label':  ['정답표 (label)', '데이터', '기록마다 붙은 정답 이름.', '1-3'],
    'ml':     ['데이터 기반 학습 (machine learning)', '개념', '규칙을 적는 대신 기록에서 판단을 배우는 것.', '1-3'],
    'model':  ['기록 결정 (model)', '개념', '배움의 결과로 남은 판단 방식.', '1-4'],
    'knn':    ['가까운 기록들의 투표 (k-nearest neighbors)', '방법', '가장 닮은 기록 k개의 다수결로 정하기.', '1-4'],
    'sup':    ['가르쳐 주는 배움 (supervised learning)', '개념', '정답표가 있는 기록으로 배우기.', '1-5'],
    'unsup':  ['스스로 찾는 배움 (unsupervised learning)', '개념', '정답표 없이 기록 속 무리·구조를 찾기.', '1-5'],
    'clus':   ['무리 짓기 (clustering)', '방법', '닮은 기록끼리 묶기. 무리 이름은 사람이 붙인다.', '1-5'],
    'rl':     ['상과 벌로 배우는 배움 (reinforcement learning)', '개념', '행동의 결과로 받은 상·벌로 다음 행동을 고치기.', '1-6'],
    'reward': ['보상 설계 (reward design)', '개념', '무엇에 얼마의 상·벌을 줄지 정하는 일.', '1-6'],
    'explore':['가끔 새로 시도하기 (exploration)', '개념', '아는 최선 대신 일부러 다른 행동을 해 보기.', '1-6'],
    'hack':   ['보상 꼼수 (reward hacking)', '한계', '바란 목표가 아니라 상을 준 것만 채우는 행동.', '1-6'],
    'dq':     ['데이터 품질 (data quality)', '개념', '기록이 바르고 고르게 갖춰진 정도.', '1-7'],
    'noise':  ['잘못 붙은 이름 (label noise)', '한계', '정답표가 틀린 기록.', '1-7'],
    'bias':   ['치우친 기록 (sampling bias)', '한계', '한쪽 경우만 많이 담긴 기록.', '1-7'],
}

ANALOGY = [
    ('규칙 주문서★', '규칙 기반 시스템', '직접', '실제 시스템은 우선순위·추론 엔진이 있고 규칙이 수천 줄이다'),
    ('예외의 히드라', '예외 폭발·규칙 충돌', '부분', '조항 하나가 정확히 머리 둘을 낳지는 않는다(연출)'),
    ('기록 장부', '데이터셋', '직접', '실제 데이터는 표 말고 그림·소리·글도 있다'),
    ('기록 결정', '모델', '부분', '이 장의 모델은 기록을 통째로 들고 다니지만, 대부분의 모델은 기록을 요약한 숫자(가중치)만 남긴다'),
    ('족보 공부', '데이터 기반 학습', '부분', '사람은 이유를 이해하지만 기계는 패턴만 잡는다'),
    ('이웃에게 묻기', '가까운 기록들의 투표', '직접', '이웃의 거리는 "살피는 점"의 단위에 따라 달라진다'),
    ('전학 첫날 교실', '군집화', '부분', '사람은 무리의 뜻을 짐작하지만 기계는 짐작하지 않는다'),
    ('소환 골렘 볼트 / 강아지 훈련', '강화학습', '부분', '강아지는 기분이 있지만 볼트는 점수만 따른다'),
    ('틀린 족보', '레이블 오류', '직접', '—'),
]
STAR = '규칙 주문서, 살피는 점, 가르쳐 주는 배움, 스스로 찾는 배움, 상과 벌로 배우는 배움, 보상 설계, 보상 꼼수'

REFS = [
    ('R1', 'Mitchell, T. (1997). Machine Learning. McGraw-Hill. — 학습의 정의', True),
    ('R2', 'Cover, T. & Hart, P. (1967). Nearest neighbor pattern classification. IEEE Trans. Information Theory.', True),
    ('R3', 'Watkins, C. & Dayan, P. (1992). Q-learning. Machine Learning.', True),
    ('R4', 'Sutton, R. & Barto, A. (2018). Reinforcement Learning: An Introduction (2nd ed.).', True),
    ('R5', 'Krakovna, V. 외 (2020). Specification gaming: the flip side of AI ingenuity. DeepMind blog.', True),
    ('R6', 'Northcutt, C. 외 (2021). Pervasive label errors in test sets destabilize ML benchmarks. NeurIPS Datasets & Benchmarks.', True),
    ('R7', 'Buchanan, B. & Shortliffe, E. (1984). Rule-Based Expert Systems. — 전문가 시스템', True),
]

TEACH = {
    'plans': [('강의형 50분', '1-1~1-2 규칙과 히드라(12분) → 1-3~1-4 기록과 근거(15분) → 1-5~1-6 세 배움(13분) → 1-7 보스전 시연(10분)'),
              ('실습형 90분', '모둠별 페이지 실습 → 1-6 볼트 상·벌 규칙 짓기 대회(최단 걸음) → 1-7 장부 청소 시간 재기'),
              ('과제형', '공방 부록 1-3·1-7 코드를 Colab에서 돌리고 표·그래프로 보고서')],
    'myths': [('기계학습은 규칙을 전혀 안 쓴다', '배운 결과가 규칙 모양일 수도 있다(의사결정나무). 차이는 누가 규칙을 만드느냐다'),
              ('데이터는 많을수록 무조건 좋다', '1-7 보스전: 큰 장부가 졌다'),
              ('비지도 학습은 정답을 스스로 안다', '무리는 나누지만 이름은 모른다'),
              ('보상만 주면 원하는 대로 한다', '볼트가 선반 앞에서 왕복한다(보상 꼼수)'),
              ('주판봇이 지면 주판봇이 나쁜 것', '주판봇은 "확신하는 쪽"을 맡았을 뿐이다. 무엇이 갈랐는지(장부 품질·외우기)를 묻는다')],
    'tasks': ('기본: 코드 1-3을 실행해 기록 수와 정답률 표 만들기', '심화: 코드 1-6에서 꼼수가 생기는 규칙과 생기지 않는 규칙을 찾아 이유 쓰기'),
    'level': '초등 고학년은 1-1·1-3·1-6·1-7만. 대학 교양은 공방 부록까지. 더 배우기: [R4] 1장, ahnboat.xyz 「rule base에서 일하는 AI까지」.',
}

# 페이지별 지식 색인 (id, type, 실제 용어, 비유)
KG = [
    ('lab:concept/rule-based', 'Concept', '규칙 기반', '규칙 주문서', ['1-1', '1-2', '1-3']),
    ('lab:concept/feature', 'Concept', '특징', '살피는 점', ['1-1', '1-3']),
    ('lab:limitation/exception-explosion', 'Limitation', '예외 폭발·규칙 충돌', '예외의 히드라', ['1-2']),
    ('lab:concept/learning-based', 'Concept', '학습 기반(데이터 기반 학습)', '기록에서 배우기', ['1-3', '1-4']),
    ('lab:concept/label', 'Concept', '레이블', '정답표', ['1-3', '1-5']),
    ('lab:concept/model', 'Concept', '모델', '기록 결정', ['1-4']),
    ('lab:method/knn', 'Method', 'K-최근접 이웃', '가까운 기록들의 투표', ['1-3', '1-4', '1-7']),
    ('lab:limitation/extrapolation', 'Limitation', '외삽의 약함', '기록 없는 구석', ['1-4']),
    ('lab:concept/supervised-learning', 'Concept', '지도 학습', '가르쳐 주는 배움', ['1-5', '1-6']),
    ('lab:concept/unsupervised-learning', 'Concept', '비지도 학습', '스스로 찾는 배움', ['1-5', '1-6']),
    ('lab:method/k-means', 'Method', 'k-평균 군집화', '무리 짓기', ['1-5']),
    ('lab:concept/reinforcement-learning', 'Concept', '강화학습', '상과 벌로 배우는 배움', ['1-6']),
    ('lab:method/q-learning', 'Method', 'Q-러닝', '볼트의 연습', ['1-6']),
    ('lab:concept/reward-design', 'Concept', '보상 설계', '상·벌 규칙 짓기', ['1-6']),
    ('lab:concept/exploration-exploitation', 'Concept', '탐험과 이용', '가끔 새로 시도하기', ['1-6']),
    ('lab:limitation/reward-hacking', 'Limitation', '보상 해킹', '보상 꼼수', ['1-6']),
    ('lab:concept/data-quality', 'Concept', '데이터 품질', '깨끗한 장부', ['1-7']),
    ('lab:limitation/label-noise', 'Limitation', '레이블 오류', '잘못 붙은 이름', ['1-7']),
    ('lab:limitation/sampling-bias', 'Limitation', '표본 치우침', '치우친 기록', ['1-7']),
    ('lab:dataset/technomagia-fruit', 'Dataset', '합성 과일 데이터(시드 101)', '과일 기록 장부', ['1-1', '1-2', '1-3', '1-4', '1-5', '1-7']),
]
KG_EDGES = [
    ('lab:concept/rule-based', 'lab:hasLimitation', 'lab:limitation/exception-explosion'),
    ('lab:limitation/exception-explosion', 'lab:addressedBy', 'lab:concept/learning-based'),
    ('lab:concept/rule-based', 'lab:contrastsWith', 'lab:concept/learning-based'),
    ('lab:method/knn', 'lab:broader', 'lab:concept/supervised-learning'),
    ('lab:concept/supervised-learning', 'lab:broader', 'lab:concept/learning-based'),
    ('lab:concept/unsupervised-learning', 'lab:broader', 'lab:concept/learning-based'),
    ('lab:method/k-means', 'lab:broader', 'lab:concept/unsupervised-learning'),
    ('lab:method/q-learning', 'lab:broader', 'lab:concept/reinforcement-learning'),
    ('lab:concept/reinforcement-learning', 'lab:hasLimitation', 'lab:limitation/reward-hacking'),
    ('lab:limitation/reward-hacking', 'lab:addressedBy', 'lab:concept/reward-design'),
    ('lab:concept/model', 'lab:hasLimitation', 'lab:limitation/extrapolation'),
    ('lab:concept/feature', 'lab:prerequisiteOf', 'lab:method/knn'),
    ('lab:concept/label', 'lab:prerequisiteOf', 'lab:concept/supervised-learning'),
    ('lab:limitation/label-noise', 'lab:addressedBy', 'lab:concept/data-quality'),
    ('lab:limitation/sampling-bias', 'lab:addressedBy', 'lab:concept/data-quality'),
]

PLOT = '<div class="stamp">설명용 모형 · 작은 합성 데이터 · 실제 데이터 아님</div>'
def CANVAS(w=520, h=360, cls=''): return f'<canvas class="pixel {cls}" width="{w}" height="{h}" aria-label="과일 평면: 가로 붉은 정도, 세로 길쭉한 정도"></canvas>'

PAGES = [
# ───────────────────────── 1-1 ─────────────────────────
{
 'id': '1-1', 'slug': '1-1_rule_scroll', 'stage': '오프닝', 'cover': True,
 'title': '규칙 주문서', 'sub': '"이러면 이래라"로 기계를 움직이기',
 'lead': '전이한 첫날, 연구실 식구들이 떨어진 곳은 강가의 물레방아 마을이었다. 기계공방 길드는 신입에게 첫 퀘스트를 준다. 하루는 가장 쉬운 방법부터 써 본다. 규칙을 적어 주는 것이다.',
 'kpis': [('12/12', '첫 장바구니 정답', '코드 1'), ('61%', '같은 규칙, 장날 과일 80개', '코드 1'), ('1줄', '규칙 주문서', ''), ('0', '배운 것 (규칙 기반에는 배우는 단계가 없다)', '')],
 'prereq': '먼저 읽기: <a href="../index.html#prologue">프롤로그 — 전이</a>',
 'quest': '장날 전까지 물레방아가 사과와 배를 바구니에 나누게 하라.',
 'scene': [
   '눈을 떴을 때 하루의 귀에 들린 것은 실험실 환풍기 소리가 아니라 물레방아가 도는 소리였다. 하늘에는 해가 둘, 손목에는 처음 보는 상태창이 떠 있었다. <b>직업: 견습 마도기공사 · Lv.1</b>.',
   '박사는 자기 손바닥 위의 보라 불꽃이 진짜로 뜨겁다는 사실에 크게 웃었고, 주판봇은 무한궤도에 붙은 진흙을 털며 "데이터가 부족해요!"를 외쳤다. 초파리 연구원은 날개를 접은 채 한 마디만 했다. "정말 그럴까? 이게 꿈이 아니라는 거."',
   '마을 길드의 마스터 기어하르트가 낡은 물레방아를 가리켰다. "돌아갈 길을 찾고 싶다면, 먼저 기계를 고쳐라. 내일 장날까지 저 물레방아가 사과와 배를 나누게 해 봐."',
   '하루는 양피지에 첫 {{rule|규칙 주문서}}를 적었다. "붉으면 사과, 아니면 배." 첫 장바구니 열두 개가 톱니 사이를 지나 제 바구니에 떨어졌다. 하루가 환호하자, 기어하르트는 "내일 장에는 다른 과일도 온다"고만 말하고 돌아섰다.',
 ],
 'talk': [S('sia', 'E08', '길드 접수처에서 첫 퀘스트를 받아 왔어요. 이 세계는 정말 게임처럼 돌아가네요.'),
          S('doctor', 'E16', '하하하! 이세계라도 원리는 같다. 오늘은 하루 방식대로 해 보자고.'),
          S('haru', 'E12', '규칙 한 줄이면 끝이에요!', True),
          S('moa', 'E19', '그러니까, 쉽게 말하면 "이러면 이래라" 쪽지예요?', True)],
 'labs': [
  {'title': '규칙 만들기', 'sub': '살피는 점과 기준값을 골라 주문서를 쓰고, 첫 장바구니 12개를 돌려 보세요.',
   'tm': '양피지에 적은 주문서대로 물레방아 톱니가 바구니를 고른다.', 'ai': '사람이 조건(만약)과 답을 적어 둔 규칙 기반 시스템.',
   'panel': '<div id="lab-rule">' + PLOT + '<div class="ctrl">'
            '<label>만약 <select name="f1"><option value="r">붉은 정도</option><option value="e">길쭉한 정도</option></select> ≥ <input type="range" name="t1" min="0" max="1" step="0.1" value="0.5"><b class="tv1 num">0.5</b></label>'
            '<label>→ <select name="ans"><option>사과</option><option>배</option></select></label></div>'
            '<div class="ctrl"><label><input type="checkbox" name="use2"> 조건 더하기</label><select name="join"><option value="and">그리고</option><option value="or">또는</option></select>'
            '<select name="f2"><option value="e">길쭉한 정도</option><option value="r">붉은 정도</option></select> ≥ <input type="range" name="t2" min="0" max="1" step="0.1" value="0.5"><b class="tv2 num">0.5</b>'
            '<button class="btn gold go" type="button">주문서 넣고 돌리기</button></div>'
            '<div class="explain"><b>지금 주문서</b><div class="rulelines mono"></div></div>'
            + CANVAS() + '<div class="bins"></div><div class="out insight"></div></div>',
   'explain': '규칙 기반 시스템은 사람이 기준을 정하고 기계는 따르기만 한다. 장점은 바로 작동하고 이유가 보인다는 것, 한계는 <b>적힌 것만 안다</b>는 것이다. 기준값을 0.5나 0.6에 두면 열두 개가 모두 맞지만, 0.7로 올리면 아홉 개로 떨어진다(코드 1).',
   'bridge': [('현장에 옮기면', '결제 한도, 금칙어 필터, 출입 시간 규칙처럼 지금도 규칙은 곳곳에서 일한다. 기준이 분명하고 잘 바뀌지 않는 일에 강하다.', '비유의 한계: 실제 규칙 시스템은 수천 줄이고 우선순위 체계가 따로 있다.')],
   'say': S('jupanbot', 'E16', '규칙이 그렇게 말하고 있어요! 12개 중 12개!'),
   'quiz': [Q('규칙 주문서가 처음 보는 과일을 만나면 주문서는 어떻게 되나요?', ['스스로 고쳐진다', '그대로다', '지워진다'], 1, '규칙 기반에는 배우는 단계가 없다. 사람이 고치기 전까지 그대로다.', '누가 주문서를 쓰나요?'),
            Q('"붉은 정도 ≥ 0.5면 사과, 아니면 배" 규칙에서 붉은 정도 0.45인 과일은?', ['사과', '배', '판정 불가'], 1, '0.45는 0.5보다 작아 조건이 거짓이다. 그래서 "아니면"의 답인 배가 된다.', '0.45와 0.5 중 어느 쪽이 큰가요?')]},
  {'title': '판정 이유 따라가기', 'sub': '평면의 과일을 눌러 보세요. 주문서의 몇 번 줄이 그 과일을 보냈는지 보여 줘요.',
   'tm': '바구니마다 어느 주문서 줄이 쓰였는지 리본이 달린다.', 'ai': '규칙 기반은 판단 근거가 그대로 보인다(설명 가능성).',
   'panel': '<div id="lab-why">' + CANVAS() + '<div class="ctrl"><button class="btn next" type="button">다음 과일</button></div><div class="out insight"></div></div>',
   'explain': '이유를 한 줄로 읽을 수 있다는 것이 규칙 기반의 가장 큰 강점이다. 7장에서 만날 "속을 들여다보기 어려운 기계"와 비교해 두자.',
   'bridge': [],
   'say': S('fruitfly', 'E10', '정말 그럴까? 이유가 보인다고 해서 맞는 이유라는 보장은 없어.'),
   'quiz': [Q('규칙 기반 방식의 가장 큰 강점은?', ['왜 그렇게 판단했는지 그대로 읽을 수 있다', '예외가 생기지 않는다', '기록이 많을수록 좋아진다'], 0, '조건이 글로 적혀 있다.', '리본을 눌러 보세요.'),
            Q('주문서 줄이 3개일 때 한 과일에 쓰이는 줄은?', ['항상 3줄 모두', '위에서부터 확인해 처음 맞는 줄', '무작위'], 1, '위에서부터 확인해 처음 맞는 줄을 쓰는 방식이 흔하다. 그래서 순서가 중요하다(1-2).', '위에서부터 읽어 보세요.')]},
 ],
 'limits': {'done': '첫 장바구니 12/12. 판정 이유가 보인다.', 'todo': '주문서에 없는 과일은 모른다. 같은 규칙이 장날 과일 80개에서는 61%였다(코드 1).', 'next': '내일 장날, 초록 사과와 둥근 배가 오면?'},
 'code': [('1-1_code1.py', '규칙 한 줄로 과일 나누기', '"붉은 정도 ≥ 기준값이면 사과" 함수 하나로 첫 장바구니와 장날 과일을 판정하고, 기준값 0.1~0.9를 훑는다.', '기준값 0.5·0.6에서 12/12, 장날 과일 0.612')],
 'prompt': (['규칙은 사람이 적은 "이러면 이래" 목록', '이유가 보이고 바로 작동', '스스로 고치지 않음'], '신호등', '규칙 기반은 낡아서 쓸모없다'),
 'outro': {'three': ['규칙 주문서는 사람이 적은 조건 목록이다.', '이유가 보이고, 바로 작동한다.', '적힌 것만 한다. 스스로 고치지 않는다.'],
           'moa': '규칙 주문서는 "이러면 이래" 쪽지예요. 쪽지에 없는 건 몰라요.',
           'talk': [S('haru', 'E16', '완벽해요!', True), S(NPC, '기', '내일 다시 말해라.')]},
},
# ───────────────────────── 1-2 ─────────────────────────
{
 'id': '1-2', 'slug': '1-2_endless_exceptions', 'stage': '실패 · 보스 등장',
 'title': '예외의 히드라', 'sub': '규칙 하나를 더하면 문제 하나가 풀릴까',
 'lead': '장날, 물레방아에 초록 사과와 노란 사과, 둥근 배와 붉은빛 배가 굴러든다. 하루가 예외 조항을 덧붙일 때마다 주문서의 글자가 꿈틀거린다.',
 'kpis': [('61%', '장날 정답률 (규칙 1줄)', '코드 1'), ('89%', '조항 4개일 때 최고', '코드 1'), ('80%', '조항 6개 — 다시 떨어짐', '코드 1'), ('13', '히드라 머리', '연출')],
 'prereq': '먼저 읽기: <a href="1-1_rule_scroll.html">1-1 규칙 주문서</a>',
 'quest': '장날의 낯선 과일까지 바르게 나눠라.',
 'scene': [
   '장날 아침, 수레 넉 대가 과일을 쏟아부었다. 초록 사과는 배 바구니로, 붉은빛 배는 사과 바구니로 굴러갔다. 장꾼들이 웅성거렸다.',
   '하루는 주문서 맨 위에 {{except|예외 조항}}을 적었다. "단, 붉은 정도가 0.25보다 낮고 동그라면 사과." 초록 사과가 제자리를 찾았다. 하나 더, 또 하나 더. 그런데 다섯 번째 조항을 적는 순간, 맞던 붉은빛 배가 다시 사과 바구니로 떨어졌다.',
   '그때 양피지의 글자들이 꿈틀거리며 일어섰다. 봉인 도장 무늬를 단 머리가 하나, 둘, 셋… <b>예외의 히드라</b>였다.',
   '구경하던 주판봇이 화면을 반짝였다. "저라면 과일마다 이름표를 다 외워 두겠어요! 데이터가 그렇게 말하고 있어요!" 초파리 연구원이 고개를 저었다. "정말 그럴까? 내일은 또 다른 과일이 올 텐데."',
 ],
 'talk': [S('haru', 'E20', '하나 막으면 다른 데서 새요…!', True),
          S('doctor', 'E07', '세상의 과일 수가 네가 적을 수 있는 조항보다 많은 거다. 조항끼리 부딪치기도 하고.'),
          S('moa', 'E19', '그러니까, 쉽게 말하면 구멍 하나 막으면 다른 데서 물이 새는 거예요?', True)],
 'boss': {'key': 'hydra', 'name': '예외의 히드라', 'look': '양피지 비늘과 봉인 도장 무늬 머리를 단 우스꽝스러운 히드라.', 'line': '"규칙 하나를 베어 봐라. 머리 둘이 자랄 테니."', 'weak': '약점: ??? (1-7에서 공개)'},
 'labs': [
  {'title': '조항 추가 대 히드라 머리', 'sub': '[예외 조항 추가]를 여섯 번 눌러 보세요. 새 조항은 주문서 맨 위에 붙어요.',
   'tm': '조항을 하나 적을 때마다 히드라 머리가 둘 자란다.', 'ai': '규칙 기반 시스템의 예외 처리와 유지 비용.',
   'panel': '<div id="lab-clause">' + PLOT + '<div class="ctrl"><button class="btn gold add" type="button">예외 조항 추가</button><button class="btn reset" type="button">처음부터</button>'
            '<span class="px">히드라 머리 <b class="heads" style="color:var(--bad)">1</b></span></div>'
            '<div class="pair"><div class="tm"><b>주문서 (위에서부터 확인)</b><ol class="clist small"></ol></div><div class="ai"><b>조항 수 → 장날 정답률</b><canvas class="chart pixel" width="320" height="170"></canvas></div></div>'
            + CANVAS(cls='pl') + '<div class="out insight"></div></div>',
   'explain': '정답률은 61%에서 시작해 조항 4개일 때 89%까지 오르다가, 5·6번째 조항을 더하자 84%, 80%로 떨어진다(코드 1). 5번 "아주 붉으면 사과"는 붉은빛 배를, 6번 "동그라면 사과"는 둥근 배를 다시 틀리게 만든다. 조항끼리 부딪친 것이다.',
   'bridge': [('현장에 옮기면', '1970~80년대 전문가 시스템은 규칙을 수백·수천 줄 적었고, 규칙을 고치고 늘리는 일이 어렵다는 점이 한계로 평가된다 [R7].', '이 장의 조항 6개는 그 어려움을 보이려 만든 연출이다.')],
   'say': S('jupanbot', 'E20', '조항 6개에 정답률 0.80… 데이터가 그렇게 말하고 있어요…'),
   'quiz': [Q('예외 조항을 계속 더하면 생기기 쉬운 일은?', ['저절로 완벽해진다', '조항끼리 부딪치고 관리가 어려워진다', '과일이 줄어든다'], 1, '조항이 늘수록 겹치고 부딪친다.'),
            Q('조항 4개일 때 장날 과일 80개 중 89%(0.888)를 맞혔다. 대략 몇 개인가?', ['61개', '71개', '80개'], 1, '80 × 0.888 ≈ 71.', '80에 0.9쯤을 곱해 보세요.')]},
  {'title': '조항 충돌과 순서', 'sub': '같은 조항 6개인데, 순서만 바꾸면 어떻게 될까요?',
   'tm': '두 조항이 같은 과일에 서로 다른 답을 외친다.', 'ai': '규칙 충돌과 우선순위 문제.',
   'panel': '<div id="lab-order"><div class="ctrl"><button class="btn swap" type="button" aria-pressed="false">“붉은빛 배” 조항을 맨 위로</button></div>' + CANVAS() + '<div class="out insight"></div></div>',
   'explain': '"붉은 정도 ≥ 0.6이고 길쭉하면 배" 조항을 맨 위로 올리면 정답률이 80%에서 85%로 오른다(코드 1). 한 과일에 맞는 조항이 둘 이상이면, 어느 것을 먼저 쓰느냐가 답을 정한다.',
   'procon': (['이유가 분명하다', '바로 작동한다', '기록이 없어도 된다'], ['예외가 끝없이 생긴다', '규칙끼리 부딪친다', '처음 보는 경우를 모른다']),
   'bridge': [],
   'say': S('fruitfly', 'E18', '정말 그럴까? 순서를 바꿔 오른 점수가, 다음 장날에도 오를까?'),
   'quiz': [Q('규칙 기반 방식이 잘 맞는 상황은?', ['경우가 끝없이 다양할 때', '경우가 적고 기준이 분명할 때', '사람이 기준을 설명할 수 없을 때'], 1, '경우가 적고 분명하면 규칙이 빠르고 투명하다.'),
            Q('조항 순서를 바꿨더니 결과가 달라졌다. 이유는?', ['과일이 바뀌어서', '한 과일에 맞는 조항이 둘 이상이라 먼저 쓰는 조항이 답을 정해서', '물레방아가 고장 나서'], 1, '규칙 충돌은 순서(우선순위)로 정해진다.')]},
 ],
 'limits': {'done': '조항으로 낯선 과일 몇 종류를 바로잡았다(최고 89%).', 'todo': '조항이 늘자 서로 부딪쳐 다시 떨어졌다. 다음 장날엔 또 새 과일이 온다.', 'next': '규칙을 그만 쓰고, 창고로 와라. — 기어하르트'},
 'code': [('1-2_code1.py', '조항을 더할수록 정답률은?', '예외 조항 6개를 맨 위에 하나씩 덧붙이며 장날 과일 80개의 정답률을 재고, 조항 순서를 바꿔 본다.', '0.612 → 0.738 → 0.75 → 0.875 → 0.888 → 0.838 → 0.8, 순서 바꾸기 0.85')],
 'prompt': (['경우의 수가 규칙보다 많다', '조항끼리 충돌한다', '경우가 적으면 규칙이 낫다'], '학교 교칙', '규칙을 충분히 많이 쓰면 결국 완벽해진다'),
 'outro': {'three': ['세상의 경우는 적을 수 있는 규칙보다 많다.', '조항끼리 부딪쳐 오히려 나빠지기도 한다.', '경우가 적고 분명할 때는 규칙이 낫다.'],
           'moa': '구멍을 막을수록 다른 구멍이 생겨요.',
           'talk': [S('haru', 'E21', '머리가… 또 늘었어요.', True), S(NPC, '기', '규칙을 그만 쓰고, 창고로 와라.')]},
},
# ───────────────────────── 1-3 ─────────────────────────
{
 'id': '1-3', 'slug': '1-3_show_records', 'stage': '수업',
 'title': '기록 장부', 'sub': '규칙을 쓰는 대신 지난 장날을 보여 주기',
 'lead': '기어하르트의 창고에는 지난 장날 과일 200개의 기록이 있다. 하루는 규칙 대신 이 장부를 물레방아의 톱니 기억함에 넣는다.',
 'kpis': [('200줄', '기록 장부', ''), ('89%', '기록 200줄, 장날 정답률', '코드 1'), ('80%', '규칙 7줄(1-2 마지막)', '코드 1'), ('0줄', '사람이 쓴 규칙', '')],
 'prereq': '먼저 읽기: <a href="1-2_endless_exceptions.html">1-2 예외의 히드라</a>',
 'quest': '창고의 기록 장부로 물레방아를 가르쳐라.',
 'scene': [
   '창고 선반 맨 위에 먼지 쌓인 {{ledger|기록 장부}}가 있었다. 지난 장날마다 과일 장수들이 적어 둔 것이었다. 줄마다 과일의 {{feat|살피는 점}} 두 가지, 붉은 정도와 길쭉한 정도, 그리고 장수가 붙인 이름, 곧 {{label|정답표}}가 적혀 있었다.',
   '"규칙을 쓰지 말고, 기록을 보여 줘라." 기어하르트가 말했다. 박사는 손뼉을 쳤다. "바로 그거다! 이걸 우리 세계에선 {{ml|데이터 기반 학습}}이라고 부르지."',
   '하루가 장부를 톱니 기억함에 끼우자 물레방아 바닥이 천천히 물들기 시작했다. 사과 쪽은 붉게, 배 쪽은 연두빛으로.',
 ],
 'talk': [S('doctor', 'E07', '사람이 주는 건 기록과 정답표뿐이다. 판단의 모양은 기계가 찾지.'),
          S('moa', 'E19', '그러니까, 쉽게 말하면 족보를 많이 본 사람이 감을 잡는 거예요?', True),
          S('doctor', 'E09', '그렇지. 기계는 그 감을 숫자로 만든다. 단, 기록이 좋을 때만이다.')],
 'labs': [
  {'title': '기록 쌓기', 'sub': '[기록 10줄 넣기]나 슬라이더로 장부를 조금씩 넣어 보세요.',
   'tm': '장부 줄이 늘수록 물레방아 바닥에 사과 길과 배 길이 물든다.', 'ai': '데이터와 레이블로 배우는 데이터 기반 학습(기계학습).',
   'panel': '<div id="lab-records">' + PLOT + '<div class="ctrl"><label>기록 <input type="range" min="0" max="5" step="1" value="0"> <b class="nlab num">0</b>줄</label><button class="btn gold add10" type="button">기록 더 넣기</button></div>' + CANVAS() + '<div class="out insight"></div></div>',
   'explain': '바닥 색은 그 자리에 놓인 과일을 "가장 가까운 기록 다섯의 투표"로 판정한 결과다. 기록 10·20줄이면 장날 정답률 60%, 50줄부터 90% 근처에서 안정된다(200줄 89%, 코드 1). 기록이 늘수록 대개 안정되지만, 늘 오르기만 하는 것은 아니다.',
   'bridge': [('생성 AI로 치면', '거대 언어모델도 규칙이 아니라 엄청난 양의 글 기록에서 배운다.', '한계: 언어모델은 정답표 대신 "다음 말 맞히기"로 배운다(10장).')],
   'say': S('jupanbot', 'E19', '기록 50줄, 정답률 0.90! 기록이 그렇게 말하고 있어요!'),
   'quiz': [Q('데이터 기반 학습에서 사람이 기계에게 주는 것은?', ['완성된 규칙 목록', '기록과 정답표', '아무것도 주지 않는다'], 1, '사람은 기록과 정답표를 주고, 판단의 모양은 기계가 찾는다.'),
            Q('기록이 늘 때 판정은 대개 어떻게 되나요?', ['안정되는 경향이 있다(기록이 좋다면)', '무조건 완벽해진다', '아무 변화가 없다'], 0, '좋은 기록이 늘면 대개 안정된다. "무조건"은 아니다(1-7).')]},
  {'title': '규칙 대 기록 시험', 'sub': '1-2의 마지막 주문서(7줄)와 기록 200줄이 같은 장날 과일 80개로 겨뤄요.',
   'tm': '양피지 주문서와 장부를 넣은 물레방아가 같은 수레를 받는다.', 'ai': '같은 시험 데이터로 두 방법을 비교한다.',
   'panel': '<div id="lab-versus"><div class="ctrl"><button class="btn gold go" type="button">시험 시작</button></div>'
            '<div class="explain"><div class="br">규칙 7줄 <b class="v num">-</b><div class="bar" style="width:100%"><i></i></div></div><div class="bk" style="margin-top:6px">기록 200줄 <b class="v num">-</b><div class="bar" style="width:100%"><i></i></div></div></div>'
            '<div class="grid" style="display:grid;grid-template-columns:repeat(20,1fr);gap:2px;margin:8px 0"></div><p class="small">초록: 둘 다 맞힘 · 파랑: 기록만 · 갈색: 규칙만 · 빨강: 둘 다 틀림</p><div class="out insight"></div></div>',
   'explain': '규칙 7줄 80% 대 기록 200줄 89%(코드 1). 사람이 규칙을 한 줄도 쓰지 않았는데 기록이 낯선 과일을 더 잘 맞혔다. 기록에 예외형 과일도 들어 있기 때문이다.',
   'bridge': [],
   'say': S('fruitfly', 'E10', '정말 그럴까? 장부 안의 이름이 틀려 있었다면 이 점수도 틀렸을 거야.'),
   'quiz': [Q('이 시험에서 기록 결정이 규칙보다 잘한 이유로 가장 알맞은 것은?', ['기록에 예외형 과일도 들어 있어서', '규칙이 너무 짧아서', '우연히'], 0, '장부에 초록 사과·둥근 배 같은 기록이 있었다.'),
            Q('기록 결정이 규칙 주문서보다 약한 점은?', ['판단 이유를 한 줄로 읽기 어렵다', '기록이 필요 없다', '늘 100%다'], 0, '근거가 기록 여러 줄이라 한 줄 규칙처럼 읽히지 않는다.')]},
 ],
 'limits': {'done': '규칙 없이 기록만으로 경계가 생겼다. 장날 정답률 89%.', 'todo': '물레방아 안에 생긴 "판단"이 무엇인지 아직 모른다.', 'next': '그럼 물레방아 안에 생긴 판단은 뭐예요?'},
 'code': [('1-3_code1.py', '규칙 대신 기록을 보여 주기', '기록 10·20·50·100·200줄로 "가까운 기록 5개의 투표"를 만들어 장날 과일을 판정한다. 정식 이름은 K-최근접 이웃(KNN).', '0.6 / 0.6 / 0.9 / 0.9 / 0.888')],
 'prompt': (['규칙 대신 기록과 정답표를 준다', '판단의 모양은 기계가 찾는다', '좋은 기록일 때 안정된다'], '족보로 공부하기', '데이터만 넣으면 무조건 맞힌다'),
 'outro': {'three': ['사람은 규칙 대신 기록과 정답표를 준다.', '판단의 모양은 기계가 기록에서 찾는다.', '기록이 좋을 때만 판단도 좋다.'],
           'moa': '규칙 대신 기록을 주면, 기계가 알아서 감을 잡아요.',
           'talk': [S('moa', 'E04', '규칙 한 줄도 안 썼는데?', True), S('doctor', 'E16', '하하하! 그게 배움이다.')]},
},
# ───────────────────────── 1-4 ─────────────────────────
{
 'id': '1-4', 'slug': '1-4_record_verdict', 'stage': '수업',
 'title': '기록 결정', 'sub': '기계가 배운 "판단"을 들여다보기',
 'lead': '처음 보는 과일 하나가 물레방아 앞에 놓이고 "사과" 깃발이 오른다. 하루가 "왜?"라고 묻자, 박사가 그 과일과 가장 닮은 기록 다섯 줄을 비춰 보인다.',
 'kpis': [('89%', '이웃 5명, 장날 정답률', '코드 1'), ('86%', '이웃 1명', '코드 1'), ('91%', '이웃 9·15명', '코드 1'), ('5줄', '판정의 근거', '')],
 'prereq': '먼저 읽기: <a href="1-3_show_records.html">1-3 기록 장부</a>',
 'quest': '물레방아가 왜 그렇게 판정했는지 근거를 찾아라.',
 'scene': [
   '장부를 먹은 물레방아는 이제 처음 보는 과일도 망설임 없이 나눴다. 하루는 그게 오히려 이상했다. "얘가 무슨 생각으로 이러는 걸까요?"',
   '박사가 보라 불꽃을 판 위에 띄우자, 새 과일 둘레로 다섯 개의 기록이 빛났다. "이 물레방아는 가장 닮은 기록 다섯에게 물어보고 다수결로 정한다. 이렇게 배움의 결과로 남는 판단 방식을 {{model|기록 결정}}이라 부르자."',
   '초파리 연구원이 돋보기를 들고 평면의 오른쪽 위 구석을 가리켰다. "그럼 여기는? 여긴 물어볼 이웃이 하나도 없잖아."',
 ],
 'talk': [S('doctor', 'E07', '방식은 여러 가지다. 이 물레방아는 기록을 통째로 들고 다니며 투표하고, 다른 기계는 기록을 요약한 선이나 숫자만 남긴다. 뒤의 장에서 하나씩 만나지.'),
          S('moa', 'E19', '그러니까, 쉽게 말하면 새 동네에서 가장 가까운 이웃 다섯에게 물어보는 거예요?', True)],
 'labs': [
  {'title': '새 과일과 근거', 'sub': '노란 ◆를 평면 어디든 끌어 놓아 보세요. 키보드는 방향키.',
   'tm': '가까운 기록 다섯이 깃발 투표를 한다.', 'ai': '모델 = 기록에서 배운 판단 방식. 여기서는 가까운 이웃 투표({{knn|가까운 기록들의 투표}}).',
   'panel': '<div id="lab-verdict">' + PLOT + CANVAS() + '<div class="out insight"></div></div>',
   'explain': '◆에서 가장 가까운 기록 다섯까지 점선이 이어지고, 이름별 표를 세어 많은 쪽으로 정한다. 근거를 보여 줄 수 있다는 것이 이 방식의 장점이다.',
   'bridge': [],
   'say': S('jupanbot', 'E10', '가까운 기록 5개 중 사과 5, 배 0! 보고 끝!'),
   'quiz': [Q('기록 결정(모델)이란?', ['사람이 쓴 규칙 목록', '기록에서 배운 판단 방식', '장부의 표지'], 1, '배움의 결과로 남은 판단 방식이 모델이다.'),
            Q('가까운 기록 5개가 사과 2, 배 3이면 판정은?', ['사과', '배', '무승부'], 1, '다수결: 배 3 > 사과 2.', '많은 쪽은?')]},
  {'title': '이웃 수 바꾸기', 'sub': '몇 명의 이웃에게 물을지 바꾸면 바닥 경계가 어떻게 달라질까요?',
   'tm': '한 명에게만 묻는 물레방아와 열다섯에게 묻는 물레방아.', 'ai': '이웃 수 k는 사람이 정하는 손잡이다.',
   'panel': '<div id="lab-k"><div class="ctrl"><button class="btn" data-k="1" type="button">이웃 1</button><button class="btn" data-k="3" type="button">3</button><button class="btn on" data-k="5" type="button" aria-pressed="true">5</button><button class="btn" data-k="9" type="button">9</button><button class="btn" data-k="15" type="button">15</button></div><div class="out insight"></div><p class="small">위 평면이 함께 바뀌어요.</p></div>',
   'explain': '이웃 1명이면 기록 한 줄에 휘둘려 경계가 섬처럼 들쭉날쭉하다(장날 86%). 5명이면 89%, 9·15명이면 91%였다(코드 1). 너무 많으면 거의 늘 많은 쪽 이름만 답하게 된다. 이 손잡이 이야기는 4장 "외운 기계"로 이어진다.',
   'bridge': [],
   'say': None,
   'quiz': [Q('이웃을 1명만 보면 경계는?', ['매끄럽다', '한두 기록에 휘둘려 들쭉날쭉하다', '직선이다'], 1, '가장 가까운 한 줄이 곧 답이 된다.'),
            Q('이웃 수를 장부 전체(200명)로 하면?', ['거의 늘 많은 쪽 이름만 답한다', '더 섬세해진다', '계산이 사라진다'], 0, '전체 다수결은 위치와 상관없이 같은 답을 낸다.')]},
  {'title': '기록 없는 구석', 'sub': '[구석에 놓기]를 눌러 보세요.',
   'tm': '물어볼 이웃이 멀리 있는 외딴 구석.', 'ai': '학습 기록 밖의 입력(외삽)은 판단 근거가 약하다.',
   'panel': '<div id="lab-far"><div class="ctrl"><button class="btn gold go" type="button">구석(0.95, 0.95)에 놓기</button></div></div>',
   'explain': '구석에 놓으면 가장 가까운 기록도 0.33만큼 떨어져 있다(코드 1). 물레방아는 그래도 "배"라고 답하지만, 그 답을 믿을 근거는 약하다.',
   'procon': (['원리가 직관적이다', '근거를 보여 줄 수 있다', '기록을 더하면 바로 반영된다'], ['판정마다 전체 기록과 비교해야 한다', '기록이 없는 곳에서 약하다', '살피는 점의 단위가 다르면 거리가 왜곡된다']),
   'bridge': [('현장에 옮기면', '배포한 뒤 들어오는 데이터가 학습 기록과 다른 곳에 있으면(분포 이동) 판정을 믿기 어렵다. 그래서 "이 입력은 낯설다"는 경고를 함께 둔다.', '비유의 한계: 실제 데이터는 살피는 점이 수십~수천 개라 "구석"을 눈으로 볼 수 없다.')],
   'say': S('fruitfly', 'E09', '정말 그럴까? 대답은 했지만, 아는 건 아니야.'),
   'quiz': [Q('근처에 기록이 하나도 없는 곳에 놓인 과일의 판정은?', ['가장 정확하다', '근거가 약해 믿기 어렵다', '늘 배다'], 1, '외삽은 근거가 약하다.')]},
 ],
 'limits': {'done': '판정과 그 근거(가까운 기록)를 볼 수 있다.', 'todo': '정답표가 없는 장부라면 이 방법을 쓸 수 없다.', 'next': '그런데 이름 칸이 찢겨 나간 장부라면?'},
 'code': [('1-4_code1.py', '새 과일 판정과 근거, 이웃 수 바꾸기', 'scikit-learn의 KNeighborsClassifier(K-최근접 이웃)로 새 과일을 판정하고 가까운 이웃 다섯을 출력한다. k = 1·3·5·9·15를 비교하고 구석의 거리를 잰다.', 'k=1 0.862, k=5 0.888, k=9·15 0.912, 구석 거리 0.331')],
 'prompt': (['배움의 결과가 기록 결정', '가까운 기록 투표', '기록 없는 곳은 근거가 약함'], '이웃에게 맛집 묻기', '모델은 기록을 이해하고 있다'),
 'outro': {'three': ['배움의 결과로 남는 판단 방식이 기록 결정(모델)이다.', '이 물레방아는 가까운 기록들의 투표로 정한다.', '기록이 없는 곳에서는 근거가 약하다.'],
           'moa': '기록 결정은 기계가 기록에서 배운 "판단하는 법"이에요.',
           'talk': [S('haru', 'E19', '판단에도 근거가 있구나!', True), S('moa', 'E01', '이웃한테 물어보는 기계!', True)]},
},
# ───────────────────────── 1-5 ─────────────────────────
{
 'id': '1-5', 'slug': '1-5_taught_or_found', 'stage': '수업',
 'title': '정답표 없는 장부', 'sub': '가르쳐 주는 배움과 스스로 찾는 배움',
 'lead': '장부 뒤쪽은 이름 칸이 찢겨 나가 있었다. 살피는 점만 남은 200줄. 모아가 "이름을 모르면 못 나누잖아요"라고 하자, 박사는 대답 대신 물레방아에 "무리 짓기" 톱니를 끼운다.',
 'kpis': [('82%', '무리 2개 — 이름과 일치율', '코드 1'), ('88%', '무리 3개', '코드 1'), ('0장', '정답표', ''), ('2·3', '무리 수(사람이 정함)', '')],
 'prereq': '먼저 읽기: <a href="1-4_record_verdict.html">1-4 기록 결정</a>',
 'quest': '이름이 지워진 장부에서도 과일을 나눠라.',
 'scene': [
   '창고 바닥에서 주운 두 번째 장부는 쥐가 갉아 먹어 이름 칸이 하나도 남아 있지 않았다. 붉은 정도와 길쭉한 정도, 숫자만 빼곡했다.',
   '하루가 한숨을 쉬자 박사가 웃었다. "정답표가 있는 배움이 {{sup|가르쳐 주는 배움}}이다. 없을 땐 {{unsup|스스로 찾는 배움}}을 쓰지. 닮은 것끼리 묶는 거다."',
   '물레방아 위에 깃발 두 개가 꽂혔다. 과일 점들이 가까운 깃발 쪽으로 모이고, 깃발은 무리 한가운데로 옮겨 가기를 되풀이했다.',
 ],
 'talk': [S('moa', 'E19', '그러니까, 쉽게 말하면 전학 첫날 반 아이들이 끼리끼리 노는 걸 보는 거예요? 무리는 보여도 무리 이름은 모르고요.', True),
          S('doctor', 'E10', '정확하다! 이름은 사람이 보고 붙인다. 기계가 찾은 무리가 꼭 사과·배와 같으라는 법도 없지.')],
 'labs': [
  {'title': '정답표 켬/끔', 'sub': '정답표를 꺼 보세요. 기계가 보는 장부는 이런 모습이에요.',
   'tm': '이름표가 붙은 장부와 찢긴 장부.', 'ai': '레이블이 있으면 지도 학습, 없으면 비지도 학습.',
   'panel': '<div id="lab-label">' + PLOT + '<div class="ctrl"><button class="btn tog" type="button" aria-pressed="true">정답표 켬/끔</button></div>' + CANVAS() + '</div>',
   'explain': '정답표를 끄면 모든 점이 회색이다. 이름이 없으니 "가까운 기록의 투표"는 쓸 수 없다. 대신 점들이 어떻게 모여 있는지는 여전히 보인다.',
   'bridge': [],
   'say': None,
   'quiz': [Q('스스로 찾는 배움(비지도 학습)에 없는 것은?', ['기록', '정답표', '살피는 점'], 1, '비지도 학습에는 정답표가 없다.'),
            Q('1-3·1-4의 배움은 어느 쪽인가?', ['가르쳐 주는 배움', '스스로 찾는 배움', '상과 벌로 배우는 배움'], 0, '정답표(이름)가 있는 장부를 썼다.')]},
  {'title': '무리 짓기 단계', 'sub': '무리 수를 고르고 [한 단계씩]을 눌러 깃발이 옮겨 가는 것을 보세요.',
   'tm': '깃발을 꽂고, 가까운 깃발로 모이고, 깃발을 무리 가운데로 옮긴다.', 'ai': 'k-평균 군집화({{clus|무리 짓기}}).',
   'panel': '<div id="lab-kmeans"><div class="ctrl"><button class="btn on" data-nk="2" type="button" aria-pressed="true">무리 2</button><button class="btn" data-nk="3" type="button">무리 3</button><button class="btn gold one" type="button">한 단계씩</button><button class="btn all" type="button">끝까지</button></div><div class="out insight"></div><p class="small">위 평면이 함께 바뀌어요.</p></div>',
   'explain': '① 깃발 놓기 → ② 점마다 가까운 깃발로 → ③ 깃발을 무리 한가운데로 → ②③ 반복 → 깃발이 멈추면 끝. 무리 수는 사람이 정한다.',
   'bridge': [('현장에 옮기면', '손님 무리 나누기(고객 세분화)도 같은 방식이다. 무리가 무슨 뜻인지는 사람이 해석한다.', '비유의 한계: 실제 데이터의 무리는 이 장처럼 또렷하지 않은 경우가 많다.')],
   'say': S('jupanbot', 'E09', '깃발이 멈췄어요! 계산 완료!'),
   'quiz': [Q('무리 수는 누가 정했나요?', ['기계가 저절로', '사람이 골랐다', '정답표'], 1, 'k-평균은 무리 수 k를 사람이 정해야 한다.'),
            Q('무리 짓기가 멈추는 때는?', ['깃발이 더 움직이지 않을 때', '10초 뒤', '정답과 같아질 때'], 0, '중심이 더 이상 바뀌지 않으면 끝난다.')]},
  {'title': '무리와 이름 겹치기', 'sub': '무리 짓기가 끝난 뒤, 감춰 둔 정답표를 다시 켜 보세요.',
   'tm': '무리 깃발 색 고리와 실제 과일 이름을 겹쳐 본다.', 'ai': '군집 결과와 실제 레이블 비교.',
   'panel': '<div id="lab-overlay"><div class="ctrl"><button class="btn gold go" type="button">정답표 다시 켜고 비교</button></div><div class="out insight"></div></div>',
   'explain': '무리 2개일 때 무리와 이름의 일치율은 82%, 3개일 때 88%다(코드 1). 무리 3개로 나누면 초록 사과·둥근 배 같은 예외형 일부가 따로 묶인다. 기계는 묶기만 했다.',
   'bridge': [],
   'say': S('fruitfly', 'E10', '정말 그럴까? "사과 무리"라는 이름은 우리가 붙인 거야.'),
   'quiz': [Q('무리 짓기로 나온 무리의 이름은 누가 붙이나요?', ['기계가 정확히', '사람이 무리를 보고 해석해서', '필요 없다'], 1, '기계는 묶고, 사람은 해석한다.')]},
 ],
 'limits': {'done': '정답표 없이도 닮은 것끼리 묶었다.', 'todo': '정답표도, 정리된 기록도 없이 해 보면서 배워야 하는 일은?', 'next': '바구니를 선반까지 나르는 길은 누가 알려 주지?'},
 'code': [('1-5_code1.py', '정답표 없이 무리 짓기', '이름 칸을 가리고 KMeans로 2·3무리를 지은 뒤 실제 이름과 교차표를 만든다.', '무리 2 일치율 0.815, 무리 3 0.88')],
 'prompt': (['정답표가 있으면 가르쳐 주는 배움', '없으면 닮은 것끼리 묶기', '무리 이름은 사람이'], '전학 첫날 교실', '비지도 학습은 정답을 스스로 안다'),
 'outro': {'three': ['정답표가 있는 배움은 가르쳐 주는 배움이다.', '정답표 없이 닮은 것끼리 묶는 것이 스스로 찾는 배움이다.', '무리의 이름은 사람이 붙인다.'],
           'moa': '정답표가 있으면 배우고, 없으면 끼리끼리 묶어요. 이름은 사람이 붙이고요.',
           'talk': [S('moa', 'E01', '이름 없이도 나눴어요!', True), S('doctor', 'E09', '나눴을 뿐, 안 건 아니다.')]},
},
# ───────────────────────── 1-6 ─────────────────────────
{
 'id': '1-6', 'slug': '1-6_golem_reward', 'stage': '수업',
 'title': '소환 골렘 볼트', 'sub': '길을 가르치지 말고 상을 정해라',
 'lead': '장날 준비로 공방이 바쁘다. 하루는 남은 톱니로 과일 바구니를 선반까지 나를 작은 소환 골렘 "볼트"를 만든다. 그런데 어느 길이 좋은지는 하루도 일일이 알려 줄 수 없다.',
 'kpis': [('8걸음', '+10·−1·−5 규칙, 50번 연습', '코드 1'), ('0번', '그때 밟은 기름통', '코드 1'), ('도착 못 함', '"가까워지면 +1"만 줄 때', '코드 1'), ('4장', '상·벌 카드', '')],
 'prereq': '먼저 읽기: <a href="1-5_taught_or_found.html">1-5 정답표 없는 장부</a>',
 'quest': '볼트가 과일 바구니를 선반까지 나르게 하라.',
 'scene': [
   '하루가 소환진에 톱니를 올려놓자 무릎 높이의 놋쇠 골렘이 덜컹 일어섰다. 몸통 가운데 초록 불빛 하나. 하루는 녀석을 "볼트"라고 불렀다.',
   '공방 바닥은 엉망이었다. 미끄러운 기름통 두 개, 지나갈 수 없는 공구 더미 세 개. 기어하르트가 말했다. "길을 가르치지 마라. 무엇이 잘한 일인지만 정해 줘라."',
   '하루는 볼트의 등판에 {{rl|상과 벌}}의 규칙을 새겼다. 처음에 볼트는 기름통에 미끄러지고 벽에 부딪혔다. 그런데 연습이 쌓이자 길을 찾기 시작했다. 이번엔 주판봇이 끼어들었다. "제가 규칙을 새겨 볼게요! 선반에 가까워질 때마다 +1!"',
 ],
 'talk': [S('doctor', 'E07', '해 보고, 결과로 상이나 벌을 받고, 다음 행동을 고친다. 사람이 하는 일은 길을 알려 주는 게 아니라 {{reward|상·벌 규칙을 짓는 것}}이다.'),
          S('moa', 'E19', '그러니까, 쉽게 말하면 강아지가 앉으면 간식을 받으니까 점점 자주 앉는 거예요?', True)],
 'labs': [
  {'title': '볼트의 상·벌 규칙 짓기', 'sub': '카드를 켜고 끈 뒤 [연습 50번]을 눌러 보세요. 칸의 화살표는 볼트가 배운 방향이에요.',
   'tm': '볼트 등판에 상·벌 규칙을 새긴다.', 'ai': '강화학습의 보상 설계. 볼트는 표 방식 Q-러닝으로 배운다.',
   'panel': '<div id="lab-golem"><div class="stamp">단순화한 학습 규칙</div><div class="ctrl">'
            '<button class="btn" data-r="goal" data-v="10" aria-pressed="true" type="button">+10 선반에 놓기</button>'
            '<button class="btn" data-r="step" data-v="-1" aria-pressed="true" type="button">−1 한 걸음마다</button>'
            '<button class="btn" data-r="oil" data-v="-5" aria-pressed="false" type="button">−5 기름통</button>'
            '<button class="btn" data-r="near" data-v="1" aria-pressed="false" type="button">+1 가까워지면</button></div>'
            '<div class="ctrl"><button class="btn t1" type="button">연습 1번</button><button class="btn gold t50" type="button">연습 50번</button><button class="btn reset" type="button">처음부터</button></div>'
            '<canvas class="pixel" width="376" height="376" aria-label="5×5 공방 격자"></canvas>'
            '<div class="say who-jupanbot"><div class="pf pf-jupanbot-E10"></div><div class="box"><span class="nm">주판봇</span><p class="report">삐빅. 연습 0번. 아는 길 없음. 보고 끝.</p></div></div>'
            '<div class="out insight"></div>'
            '<div class="say who-jupanbot overfit-cameo" style="display:none"><div class="pf pf-jupanbot-E19"></div><div class="box"><span class="nm">주판봇</span><p>점수는 계속 오르는데요?! 데이터가 그렇게 말하고 있어요!</p></div></div></div>',
   'explain': '켠 카드에 따라 볼트의 길이 달라진다(코드 1, 연습 50번). <b>+10·−1</b>이면 8걸음 만에 도착하지만 기름통을 한 번 밟는다. 벌이 없으니 상관없다고 배운 것이다. <b>−5 기름통</b>을 더하면 기름통을 피한다. <b>"가까워지면 +1"만</b> 켜면 선반 앞을 왔다 갔다만 한다.',
   'bridge': [('생성 AI로 치면', '사람이 더 좋다고 고른 답에 상을 주는 방식(사람 피드백 강화학습)이 챗봇을 다듬는 데 쓰인다.', '한계: 상을 정하는 기준도 속을 수 있다. 보상 꼼수 사례가 여럿 보고되었다 [R5].')],
   'say': S('fruitfly', 'E18', '정말 그럴까? 점수가 오른다고 일을 한 건 아니야.'),
   'quiz': [Q('상과 벌로 배우는 배움에서 볼트가 받는 것은?', ['정답 경로', '행동 결과에 대한 상과 벌', '무리 이름'], 1, '강화학습은 행동의 결과로 받은 보상에서 배운다.'),
            Q('"가까워지면 +1"만 켰더니 볼트가 선반 앞에서 왔다 갔다만 했다. 왜일까?', ['골렘이 고장 났다', '상을 준 행동이 "도착"이 아니라 "가까이 가기"였기 때문', '연습이 너무 많아서'], 1, '볼트는 바란 것이 아니라 상 준 것을 최대로 한다({{hack|보상 꼼수}}).')]},
  {'title': '가끔 새로 시도하기', 'sub': '걸음 벌 없이 "+10 선반"만 줄 때, 새로 시도하는 비율을 바꿔 보세요.',
   'tm': '늘 가던 길만 가는 골렘과, 가끔 엉뚱한 길도 가 보는 골렘.', 'ai': '탐험과 이용(exploration–exploitation).',
   'panel': '<div id="lab-explore"><div class="ctrl"><button class="btn" data-eps="0" type="button">새로 시도 0%</button><button class="btn" data-eps="0.1" type="button">10%</button><button class="btn" data-eps="0.3" type="button">30%</button></div>'
            '<div class="say who-jupanbot"><div class="pf pf-jupanbot-E09"></div><div class="box"><span class="nm">주판봇</span><p class="report">비율을 골라 주세요.</p></div></div><div class="out insight"></div></div>',
   'explain': '상이 선반에만 있으면, 우연히 한 번 닿기 전까지 볼트는 아무것도 배우지 못한다. {{explore|가끔 새로 시도하기}}를 0%로 두면 늘 같은 방향만 고집하다 한 번도 선반에 닿지 못한다. 10%면 50번 안에 선반을 찾는다(코드 1).',
   'bridge': [],
   'say': None,
   'quiz': [Q('새로 시도하기를 0%로 두면 생기기 쉬운 일은?', ['늘 최단 길을 찾는다', '처음 좋아 보인 행동에 갇혀 더 좋은 길을 모른다', '움직이지 않는다'], 1, '탐험이 없으면 갇힐 수 있다.')]},
  {'title': '세 배움 분류하기', 'sub': '사례마다 어느 배움에 가까운지 골라 보세요.',
   'tm': '길드 게시판의 의뢰서 여섯 장을 세 바구니에.', 'ai': '지도·비지도·강화학습 구별.',
   'panel': '<div id="lab-sort">' + ''.join(
       f'<div class="case explain" data-a="{a}" style="margin:6px 0"><b>{c}</b><div class="ctrl"><button class="btn" data-k="sup" type="button">가르쳐 주는</button><button class="btn" data-k="unsup" type="button">스스로 찾는</button><button class="btn" data-k="rl" type="button">상과 벌로</button></div></div>'
       for c, a in [('스팸 메일 거르기 (스팸이라고 표시한 메일이 잔뜩 있다)', 'sup'), ('손님을 비슷한 무리로 나누기', 'unsup'), ('게임 캐릭터 조종법 익히기', 'rl'),
                    ('손글씨 숫자 읽기 (숫자 이름이 붙은 그림들)', 'sup'), ('비슷한 노래끼리 묶기', 'unsup'), ('로봇 걷기 연습', 'rl')]) +
            '<div class="out insight"></div>'
            '<div class="tblwrap"><table class="tbl"><tr><th></th><th>가르쳐 주는 배움</th><th>스스로 찾는 배움</th><th>상과 벌로 배우는 배움</th></tr>'
            '<tr><th>받는 것</th><td>기록 + 정답표</td><td>기록만</td><td>행동의 결과(상·벌)</td></tr>'
            '<tr><th>사람이 하는 일</th><td>정답표 붙이기</td><td>무리 이름 붙이기</td><td>상·벌 규칙 짓기</td></tr>'
            '<tr><th>1장 예</th><td>사과·배 판정</td><td>과일 무리 짓기</td><td>볼트의 길 찾기</td></tr></table></div></div>',
   'explain': '무엇을 받느냐로 구별하면 쉽다. 정답표가 있으면 가르쳐 주는 배움, 없으면 스스로 찾는 배움, 행동의 결과만 있으면 상과 벌로 배우는 배움이다.',
   'bridge': [],
   'say': None,
   'quiz': [Q('"비슷한 노래끼리 묶기"는 어느 배움에 가장 가까운가?', ['가르쳐 주는', '스스로 찾는', '상과 벌로'], 1, '정답표 없이 닮은 것끼리 묶는다.')]},
 ],
 'limits': {'done': '정답표 없이 결과만으로 행동을 배웠다. 세 배움을 구별한다.', 'todo': '어떤 배움이든 재료는 기록이다. 기록이 틀려 있다면?', 'next': '장날 전야, 물레방아가 이상하다.'},
 'code': [('1-6_code1.py', '소환 골렘 볼트의 상·벌 규칙 짓기', '5×5 공방 격자에서 표 방식 Q-러닝으로 볼트를 50번 연습시키고 배운 길을 출력한다. 상·벌과 새로 시도 비율을 바꿔 본다.', '+10·−1 8걸음(기름통 1), +10·−1·−5 8걸음(기름통 0), 가까워지면 +1 도착 못 함, 새로 시도 0% 도착 못 함')],
 'prompt': (['행동 → 상·벌 → 고치기', '사람은 상·벌 규칙을 짓는다', '바란 것이 아니라 상 준 것을 한다'], '강아지 훈련', '보상만 주면 원하는 대로 한다'),
 'outro': {'three': ['해 보고, 상·벌을 받고, 다음 행동을 고친다.', '사람은 길이 아니라 상·벌 규칙을 짓는다.', '기계는 바란 것이 아니라 상 준 것을 한다.'],
           'moa': '길을 알려 주는 게 아니라, 뭘 잘한 건지만 정해 줘요. 근데 잘못 정하면 꼼수를 부려요.',
           'talk': [S('haru', 'E12', '볼트, 이번엔 진짜 선반까지!', True), S('jupanbot', 'E14', '제 규칙은… 다시 짤게요.')]},
},
# ───────────────────────── 1-7 ─────────────────────────
{
 'id': '1-7', 'slug': '1-7_bad_records', 'stage': '해결과 한계 · 보스전 · 스킬 카드',
 'title': '엉터리 장부', 'sub': '기계는 기록대로 배운다',
 'lead': '장날 전야, 잠잠하던 물레방아가 배를 자꾸 사과 바구니로 보낸다. 장부를 펼치니 낯선 글씨가 섞여 있다. 히드라가 다시 고개를 든다.',
 'kpis': [('89% → 71%', '이름 30% 뒤섞기', '코드 1'), ('0/10', '치우친 장부 — 초록 사과', '코드 1'), ('0.888 대 0.675', '보스전 (깨끗한 200줄 대 뒤섞인 300줄)', '코드 2'), ('4줄', '엉터리 기록', '')],
 'prereq': '먼저 읽기: <a href="1-6_golem_reward.html">1-6 소환 골렘 볼트</a>',
 'quest': '장부에 섞인 엉터리 기록을 찾아 히드라를 쓰러뜨려라.',
 'scene': [
   '장날 전야, 히드라의 머리는 하나둘 잠잠해지고 있었다. 그런데 갑자기 배가 자꾸 사과 바구니로 굴러갔다.',
   '장부를 펼친 초파리 연구원의 겹눈이 가늘어졌다. "이 줄, 글씨가 달라." 이름이 잘못 붙은 줄, 똑같이 베낀 줄, 붉은 정도가 1.7이라는 말도 안 되는 줄이 섞여 있었다. 장부를 정리하다 지친 누군가가 대충 적어 넣은 것이었다.',
   '주판봇은 오히려 신이 났다. "저는 장부를 300줄로 늘렸어요! 줄마다 통째로 외웠고요! 기록은 많을수록 좋은 거 아니에요?" 박사가 보라 불꽃을 높이 들었다. "좋다. 그럼 겨뤄 보자. 히드라 앞에서."',
 ],
 'talk': [S(NPC, '기', '기록이 나쁘면 결정도 나쁘다. 장부부터 고쳐라.'),
          S('doctor', 'E07', '기록이 나빠지는 모습은 넷이다. 이름이 잘못 붙은 기록, 한쪽으로 치우친 기록, 말이 안 되는 값, 그리고 중복.'),
          S('moa', 'E19', '그러니까, 쉽게 말하면 틀린 답이 적힌 족보로 공부하면 틀린 답을 배우는 거예요?', True)],
 'labs': [
  {'title': '이름 뒤섞기', 'sub': '장부 이름 칸에 먹물을 튀겨 보세요. 몇 %까지 버틸까요?',
   'tm': '장부 이름 칸에 먹물이 튄다.', 'ai': '레이블 오류({{noise|잘못 붙은 이름}})가 학습을 망친다.',
   'panel': '<div id="lab-noise">' + PLOT + '<div class="ctrl"><label>뒤섞기 <input type="range" min="0" max="4" step="1" value="0"> <b class="nlab num">0%</b></label></div>' + CANVAS() +
            '<div class="say who-jupanbot"><div class="pf pf-jupanbot-E10"></div><div class="box"><span class="nm">주판봇</span><p class="report"></p></div></div><div class="out insight"></div></div>',
   'explain': '이름을 10·20% 뒤섞어도 장날 정답률은 88~90%로 버틴다. 이웃 다섯이 투표하기 때문이다. 하지만 30%면 71%, 50%면 61%로 무너진다(코드 1). 기계는 기록대로 배운다.',
   'bridge': [('현장에 옮기면', '널리 쓰이는 공개 데이터셋에도 레이블 오류가 있다는 보고가 있다 [R6]. 학습 전에 범위·중복·이름 표본을 검사하는 습관이 필요하다.', '이 장의 뒤섞기 비율은 실험용이다.')],
   'say': None,
   'quiz': [Q('장부에 이름이 잘못 붙은 기록이 많으면?', ['기계가 알아서 바로잡는다', '잘못된 판단을 배우기 쉽다', '영향 없다'], 1, '잘못된 이름도 그대로 배운다.'),
            Q('이름을 50% 뒤섞으면 사과·배 둘 중 하나 맞히기는 어디에 가까워지나?', ['거의 100%', '동전 던지기(50%) 근처', '0%'], 1, '이름이 무작위에 가까워진다. 실습에서는 61%였다.')]},
  {'title': '치우친 장부', 'sub': '사과 기록을 "흔한 붉은 사과"만 남겨 보세요.',
   'tm': '붉은 사과만 적힌 장부.', 'ai': '표본 치우침({{bias|치우친 기록}}).',
   'panel': '<div id="lab-bias"><div class="ctrl"><button class="btn tog" type="button" aria-pressed="false">붉은 사과만 남기기</button></div>' + CANVAS() + '<div class="out insight"></div></div>',
   'explain': '치우친 장부로 배우면 장날의 초록 사과 10개가 모두 배로 판정된다(코드 1). 초록 사과 근처에 배 기록만 남았기 때문이다. 양이 아니라 고루 갖춘 기록이 필요하다({{dq|데이터 품질}}).',
   'bridge': [],
   'say': S('fruitfly', 'E09', '정말 그럴까? 많이 모은 줄 알았는데, 한쪽만 모은 거였어.'),
   'quiz': [Q('장부에 붉은 사과만 있다면 초록 사과 판정은?', ['더 정확해진다', '틀리기 쉽다(치우친 기록)', '판정하지 않는다'], 1, '치우친 기록에는 초록 사과의 근거가 없다.')]},
 ],
 'boss_fight': True,
 'boss_prep': ('준비: 장부 청소', '보스전 장부 20줄에 엉터리 4줄이 섞여 있다. 줄을 지울 때마다 히드라 머리가 하나씩 떨어진다. 정상 줄을 지우면 알려 준다.'),
 'boss_panel': '<div id="boss-ledger" class="panel"><div class="ctrl"><button class="btn hint" type="button">힌트 (3단계)</button></div>'
               '<div class="pair" style="align-items:start"><div class="tblwrap" style="max-height:360px;overflow:auto;border:none;padding:0"><table class="tbl"><thead><tr><th>#</th><th>붉은 정도</th><th>길쭉한 정도</th><th>이름</th><th></th></tr></thead><tbody></tbody></table></div>'
               '<div style="border:none;padding:0">' + CANVAS(360, 300) + '</div></div><div class="out insight"></div></div>',
 'boss_quiz': [Q('주판봇의 장부가 더 컸는데도 진 이유는?', ['운', '잘못 붙은 이름이 많았고, 그것까지 통째로 외워서', '계산 실수'], 1, '크기보다 품질. 외우기(이웃 1)는 틀린 이름까지 그대로 답한다.'),
               Q('장날 과일을 장부에 넣으면 왜 실격인가?', ['시험 문제를 미리 보고 외운 셈이라 실력을 잴 수 없어서', '장부가 너무 커져서', '과일이 상해서'], 0, '시험지를 미리 본 셈이다(데이터 누수, 5장).')],
 'boss': {'key': 'hydra', 'name': '예외의 히드라', 'look': '엉터리 기록을 먹고 다시 일어선 히드라. 남은 머리 = 장부에 남은 엉터리 줄.', 'line': '"기록이라고? 엉터리 기록도 기록이지!"', 'weak': '약점: ???', 'heads': True},
 'duel': {'q': '장날 과일 80개를 누가 더 잘 맞힐까? 초파리의 <b>깨끗한 장부</b>(200줄 + 청소한 보스전 장부, 이웃 5)인가, 주판봇의 <b>큰 장부</b>(이름 30%가 뒤섞인 300줄을 통째로 외우기, 이웃 1)인가?',
          'f': '깨끗한 장부 · 이웃 5', 'r': '큰 장부 300줄 · 통째로 외우기', 'metric': '장날 정답률',
          'foul': '장날 과일도 장부에 넣기 (주판봇의 유혹)'},
 'after_boss': '쓰러진 히드라 뒤로 <b>복숭아</b> 하나가 데굴데굴 굴러왔다. 물레방아의 판정 깃발이 사과와 배 사이에서 흔들렸다. 기록에 없는 과일은 여전히 모른다. 히드라는 완전히 사라지지 않았다.',
 'limits': {'done': '장부를 고쳐 판단을 되살렸다. 깨끗한 장부가 큰 장부를 이겼다.', 'todo': '기록에 없는 과일(복숭아)은 여전히 모른다.', 'next': '그런데 하루, 얼마나 나아졌는지는 어떻게 쟀지? — 기어하르트'},
 'code': [('1-7_code1.py', '이름을 뒤섞으면 정답률은?', '기록 장부 이름을 0~50% 뒤섞어 학습하고 장날 정답률을 잰다. 치우친 장부 실험 포함.', '0.888 / 0.875 / 0.9 / 0.712 / 0.612, 초록 사과 10개 모두 배'),
          ('1-7_code2.py', '보스전: 깨끗한 장부 대 큰 장부', '초파리 쪽(깨끗한 200줄, 이웃 5)과 주판봇 쪽(이름 30%를 뒤섞은 300줄, 이웃 1)을 겨루고 장부 검사 3종을 돌린다.', '0.8875 대 0.675')],
 'prompt': (['잘못된 이름·치우침·이상값·중복', '기계는 기록대로 배운다', '기록에 없는 것은 모른다'], '틀린 족보', '데이터는 많을수록 무조건 좋다'),
 'outro': {'three': ['기계는 기록대로 배운다. 틀린 기록도 그대로.', '기록은 많은 것보다 바르고 고른 것이 먼저다.', '기록에 없는 것은 여전히 모른다.'],
           'moa': '기계는 기록대로 배워요. 그러니까 기록부터 깨끗하게!',
           'talk': [S('haru', 'E01', '장부를 고치니까 히드라가 쓰러졌어요!', True), S('jupanbot', 'E14', '외우기만 하면 될 줄 알았는데… 다음엔 점수로 이길게요!'),
                    S('sia', 'E08', '1장 퀘스트 완료. 지도에 톱니 산맥 첫 지점을 밝혀 둘게요.'), S('fruitfly', 'E09', '그런데 "얼마나 나아졌는지"는 아직 아무도 안 쟀어. 정말 나아진 걸까?')]},
},
]
