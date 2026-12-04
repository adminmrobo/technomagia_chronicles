# 허브 첫 화면 — 표지 · 프롤로그(전이) · 파티 소개 · 세계지도 · 읽는 법
import json, html
esc = html.escape

EXPR_BTNS = [('E13', '기본'), ('E01', '기쁨'), ('E09', '생각'), ('E04', '놀람'), ('E24', '충격'), ('E16', '뿌듯')]

PROLOGUE = [
    ('sia', 'E04', '…박사님, 실험실 창밖이 이상해요. 해가 두 개예요.'),
    ('doctor', 'E16', '하하하! 차원 공명 실험이 조금, 아주 조금 과하게 성공했군!'),
    ('fruitfly', 'E10', '정말 그럴까? "조금"이 아닌 것 같은데. 손목에 이상한 창이 떠 있어.'),
    ('jupanbot', 'E19', '상태창이에요! 직업: 계산 골렘! 레벨 1! 데이터가 그렇게 말하고 있어요!'),
    ('haru', 'E15', '견습 마도기공사…? 돌아가는 방법은요?'),
    ('moa', 'E19', '그러니까, 쉽게 말하면 우리 게임 속으로 들어온 거예요?'),
]


def index_body(SITE, CAST, ORDER, PARTS, CHAPTERS, built, art, boss_svg, pf):
    cov = art('cover_index')
    hero_img = (f'<img src="{cov}" alt="테크노마기아 연대기 표지">' if cov else
                '<canvas class="pixel" width="320" height="180" data-cover="0" aria-label="표지(대체 그림)"></canvas><span class="ph">표지 그림 준비 중 · art/gen/cover_index.webp</span>')
    nav = ('<div id="readbar"></div><nav class="top" aria-label="메뉴"><div class="in"><a class="brand" href="index.html"><span class="gem"></span>테크노마기아 연대기</a>'
           '<div class="links"><a href="#prologue">프롤로그</a><a href="#party">파티</a><a href="#map">세계지도</a><a href="#quests">퀘스트 목록</a><a href="#how">읽는 법</a><a href="epilogue.html">에필로그</a><a href="journal.html">모험 일지</a><a href="https://adminmrobo.github.io/ahn_boat_lab_town/">랩타운</a><a href="answers.html">교육자</a></div>'
           '<div class="hud"><span>CLEAR <b id="clearCount">0</b>/12</span><span id="langSw"></span></div></div></nav>')
    cover = f'<header class="cover"><div class="art">{hero_img}</div></header>'
    first = next((c for c in CHAPTERS if c['n'] in built), None)
    start = f'{first["dir"]}/{built[first["n"]][0]}.html' if first else '#map'
    hero = (f'<header class="hero"><div class="kicker">연구실 식구들의 이세계 인공지능 모험 · 12장 91개 방</div>'
            f'<h1>{SITE["title"]}</h1><p class="lead">{esc(SITE["tagline"])} 수식 한 줄 없이, 퀘스트와 보스전으로 머신러닝·딥러닝·언어모델의 원리를 배운다.</p>'
            f'<p class="byline">글 · {SITE["author"]} ({SITE["org"]}) · 이론 원전 <a href="{SITE["home"]}">ahnboat.xyz</a></p>'
            f'<div class="kpis"><div class="kpi"><b>3</b><span>길드 (지역)</span></div><div class="kpi"><b>12</b><span>퀘스트 (장)</span></div><div class="kpi"><b>12</b><span>보스</span></div><div class="kpi"><b>7</b><span>전이한 파티</span></div></div>'
            f'<p><a class="btn gold" href="{start}">모험 시작 ▶</a> <a class="btn" href="#map">세계지도 보기</a></p>'
            f'<aside class="prereq">🌀 <b>여기로 오는 길</b> — 사고가 난 곳은 <a href="https://adminmrobo.github.io/ahn_boat_lab_town/">AHNBOAT 랩타운</a> 지하 1층 서버실 안쪽의 차원 게이트다(엘리베이터 B4로도 온다). 에필로그의 귀환의 문을 열면 다시 랩타운 연구실로 돌아간다.</aside></header>')
    pro = ''.join(
        f'<div class="say who-{w}{" r" if i % 2 else ""}">{pf(w, e)}<div class="box"><span class="nm">{CAST[w]["name"]}</span><p>{esc(t)}</p></div></div>'
        for i, (w, e, t) in enumerate(PROLOGUE))
    prologue = ('<section id="prologue" class="win guild"><span class="tag">프롤로그 — 전이</span>'
                '<div class="scene"><p>그날 밤, 「초파리 연구실」의 차원 공명 실험 장치가 보라색으로 빛났다. 박사의 불꽃, 주판봇의 화면, 초파리 연구원의 케이블이 동시에 번쩍였고, 다음 순간 연구실 식구 일곱은 물레방아가 도는 낯선 강가에 서 있었다.</p>'
                '<p>이 세계의 이름은 <b>테크노마기아</b>. 기계와 마법이 함께 돌아가고, 모든 일은 게임처럼 퀘스트와 레벨로 움직인다. 마을 길드의 노인은 말했다. "돌아가는 문은 <b>스스로 배우는 마법 기계</b>를 완성한 자에게만 열린다."</p></div>'
                + pro +
                '<div class="say who-npc"><div class="pf npc" aria-hidden="true">기</div><div class="box"><span class="nm">기어하르트 · 기계공방 길드 마스터</span><p>세 길드를 돌아라. 톱니 산맥, 신경 숲, 대서고 도시. 길드마다 너희가 쓰러뜨려야 할 것이 기다린다.</p></div></div></section>')
    cards = ''
    for w in ORDER:
        c = CAST[w]
        btns = ''.join(f'<button type="button" data-who="{w}" data-e="{e}" aria-label="{c["name"]} {lab}" data-face="pf-{w}-{e}">{lab}</button>' for e, lab in EXPR_BTNS) if w != 'x1' else ''
        cards += (f'<div class="c who-{w}">{pf(w, c["e"])}<b>{c["full"]}</b><span class="cls">{c["cls"]}</span><p>{esc(c["role"])}</p>'
                  f'<p><i>“{esc(c["line"])}”</i></p><div class="ex">{btns}</div></div>')
    party = (f'<section id="party" class="win"><span class="tag">파티 소개 — 전이한 연구실 식구</span><div class="cast">{cards}</div>'
             '<p class="small">원주민 NPC: 기어하르트(기계공방 길드), 셀레네(생명마법 학파), 로고스(언어주문사 협회) — 퀘스트를 준다. 수업과 판정은 박사가, 숫자 발표는 주판봇이 맡는다. 보스전은 언제나 <b style="color:var(--c-fruitfly)">초파리(의심하는 쪽)</b> 대 <b style="color:var(--c-jupanbot)">주판봇(확신하는 쪽)</b>, 심판은 박사다.</p>'
             '<p class="small">표지·보스·지도 그림은 연구실 공통 픽셀 화풍으로 GPT 이미지 API에서 만들었다(art/pack/jobs.jsonl). 대화창 얼굴은 「초파리 연구실」 표정 세트를 쓴다.</p></section>')
    mapdata = {'chapters': [], 'landmarks': []}
    for c in CHAPTERS:
        url = f'{c["dir"]}/{built[c["n"]][0]}.html' if c['n'] in built else None
        mapdata['chapters'].append({'n': c['n'], 'dir': c['dir'], 'title': c['title'], 'boss': c['boss'], 'star': c['star'], 'x': c['map'][0], 'y': c['map'][1], 'url': url,
                                    'part': c['part'], 'pages': c['pages'], 'q': c['q'], 'spot': c['spot'], 'guild': PARTS[c['part']]['guild']})
        lm = art(f'landmark_ch{c["n"]:02d}')
        if lm:
            mapdata['landmarks'].append({'n': c['n'], 'src': lm})
    world = ('<section id="map" class="win"><span class="tag">세계지도 — 테크노마기아</span>'
             '<div class="mapbar"><span id="mapcrumbs" class="crumbs">세계지도 — 테크노마기아</span><span style="flex:1"></span>'
             '<button class="btn" type="button" data-goto="0">세계</button><button class="btn" type="button" data-goto="1">⛰ 톱니 산맥</button>'
             '<button class="btn" type="button" data-goto="2">🌲 신경 숲</button><button class="btn" type="button" data-goto="3">🏛 대서고 도시</button></div>'
             '<div class="pair" style="grid-template-columns:2fr 1fr;align-items:start"><div style="border:none;padding:0;background:none"><div id="world" class="world">'
             '<canvas width="960" height="600" aria-label="테크노마기아 세계지도: 북서 톱니 산맥, 동쪽 신경 숲, 남쪽 대서고 도시, 한가운데 귀환의 문"></canvas>'
             '<span id="region-1" class="anchor"></span><span id="region-2" class="anchor"></span><span id="region-3" class="anchor"></span></div>'
             '<div class="legend"><span><i style="background:#fff"></i>퀘스트 지점</span><span><i style="background:#dff3e8;border-color:var(--ok)"></i>클리어</span>'
             '<span><i style="background:#e7e9f1"></i>안개 속(앞 지역을 먼저)</span><span><i style="background:#5b3a8c"></i>귀환의 문 · 12장 클리어 후 열림</span></div>'
             '<p class="small">지역 이름표를 누르면 그 지역으로 들어가 랜드마크 이름이 보인다. 지점을 누르면 오른쪽에 퀘스트가 열리고 파티가 그곳으로 움직인다. 지도가 불편하면 아래 퀘스트 목록을 쓰면 된다.</p></div>'
             '<div id="qpanel" class="qpanel" style="border-color:var(--frame)"></div></div></section>')
    rows = ''
    for c in CHAPTERS:
        st = '<b style="color:var(--ok)">열림</b>' if c['n'] in built else '<span class="small">준비 중</span>'
        link = f'<a href="{c["dir"]}/{built[c["n"]][0]}.html">{c["n"]}장 {esc(c["title"])}</a>' if c['n'] in built else f'{c["n"]}장 {esc(c["title"])}'
        rows += f'<tr><td>{PARTS[c["part"]]["guild"]}</td><td>{link}</td><td>{esc(c["boss"])}</td><td>{len(c["pages"])}</td><td>{"★" * c["star"]}</td><td>{st}</td></tr>'
    quests = f'<section id="quests" class="win"><span class="tag">퀘스트 목록</span><div class="tblwrap"><table class="tbl"><tr><th>길드</th><th>장</th><th>보스</th><th>방</th><th>난이도</th><th>상태</th></tr>{rows}</table></div></section>'
    how = ('<section id="how" class="win"><span class="tag">읽는 법 — 방마다 들어 있는 것</span><ul>'
           '<li><b>퀘스트 지령</b> — 시아가 지령을 읽고, 장면이 이어진다.</li><li><b>실습 2~3개</b> — 손으로 바꾸면 그림과 숫자가 바로 바뀐다. 실습마다 확인 퀴즈 2개.</li>'
           '<li><b>보스전</b> — 장의 마지막 방. 초파리(의심) 대 주판봇(확신), 심판 박사. 결과는 페이지가 직접 계산한다.</li>'
           '<li><b>A 공방 부록</b> — 직접 돌려 보는 파이썬 코드(Colab). 본문에는 수식·코드가 없다.</li><li><b>B AI와 함께</b> — 복습·응용·수업 준비·코드 바꾸기 프롬프트 4종.</li>'
           '<li><b>C 용어 · D 비유 · E 레퍼런스 · F 교육자 TIP</b> — 비유가 틀리는 지점과 원전(ahnboat.xyz)까지.</li></ul>'
           '<p class="small">진행 상황은 이 브라우저에만 저장된다. 다른 기기에서는 처음부터 시작한다.</p></section>')
    footer = (f'<footer><div class="wrap"><p><b>{SITE["title"]}</b> · 글 {SITE["author"]} ({SITE["org"]}) · <a href="{SITE["home"]}">ahnboat.xyz</a> · <a href="{SITE["repo"]}">GitHub</a> · <a href="https://adminmrobo.github.io/ahn_boat_lab_town/">🛗 AHNBOAT 랩타운으로</a></p>'
              '<p>글·코드 <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. 캐릭터(박사·하루·초파리 연구원·주판봇·시아·모아·X1~X3)의 이름·설정·그림은 저작권자 허락 없이 사용할 수 없다.</p></div></footer>')
    body = nav + cover + f'<main class="wrap">{hero}{prologue}{party}{world}{quests}{how}</main>' + footer
    datas = (f'<script type="application/json" id="map-data">{json.dumps(mapdata, ensure_ascii=False)}</script>'
             '<script type="application/json" id="tm-i18n">{}</script><script type="application/json" id="tm-glossary">{}</script>'
             f'<script type="application/json" id="page-meta">{json.dumps({"title": SITE["title"], "series": SITE["title"], "author": SITE["author"], "license": SITE["license"], "url": SITE["base"]}, ensure_ascii=False)}</script>')
    return body, datas
