# 허브 페이지: 에필로그 · 교육자용 정답 · 용어 사전 · 교사용 집계 (build.py가 불러 쓴다)
import json, os, html as _h


def esc(s):
    return _h.escape(str(s), quote=True)


def hub_nav(crumb, links):
    return ('<div id="readbar"></div><nav class="top" aria-label="메뉴"><div class="in"><a class="brand" href="index.html"><span class="gem"></span>테크노마기아 연대기</a>'
            f'<span class="crumb">{esc(crumb)}</span><div class="links">' + ''.join(f'<a href="{h}">{esc(t)}</a>' for h, t in links) +
            '<a href="index.html#map">세계지도</a><a href="journal.html">모험 일지</a></div><div class="hud"><span id="langSw"></span></div></div></nav>')


def foot(SITE):
    return (f'<footer><div class="wrap"><p><b>{SITE["title"]}</b> · 글 {SITE["author"]} ({SITE["org"]})</p>'
            '<p>글·코드 CC BY-NC 4.0. 캐릭터(박사·하루·초파리 연구원·주판봇·시아·모아·X1~X3)의 이름·설정·그림은 저작권자 허락 없이 사용할 수 없다.</p>'
            '<p><a href="answers.html">교육자용 정답</a> · <a href="appendix_glossary.html">용어 사전</a> · <a href="teacher.html">교사용 집계</a> · <a href="epilogue.html">에필로그</a> · <a href="https://adminmrobo.github.io/Automate_prompt_lab/" target="_blank" rel="noopener">LLM의 마법 주문서</a> · <a href="https://adminmrobo.github.io/ahn_boat_lab_town/">🛗 AHNBOAT 랩타운</a></p></div></footer>')


# ───────────── 에필로그 ─────────────
EPI = [
    ('scene', '대서고 꼭대기, 귀환의 문. 열두 개의 봉인 자리가 동그랗게 문을 둘러싸고 있다. 세 길드의 마스터가 처음으로 한자리에 모였다.'),
    ('npc', '기어하르트', 'E', '물레방아 마을에서 규칙 두루마리를 들고 헤매던 견습생이, 여기까지 왔구먼.'),
    ('npc', '셀레네', 'E', '숲에서는 신경 하나에서 시작했지요. 메아리를 거슬러 오르고, 눈을 만들고, 기억을 이었어요.'),
    ('npc', '로고스', 'E', '그리고 말의 지도와 시선, 사역마까지. 이제 마지막 질문에 답할 차례다.'),
    ('moa', 'E04', '그래서… 기계는 생각하는 거예요?', True),
    ('doctor', 'E07', '먼저 우리가 무엇을 만들었는지 보자. 열두 개의 봉인이 곧 열두 가지 마법이다.', False),
    ('seals', ),
    ('doctor', 'E10', '규칙을 다 적는 대신 기록에서 배우게 했다(1장). 틀린 정도를 재고(2장), 안개 속에서 한 걸음씩 내려갔다(3장). 외운 것과 아는 것을 가르고(4장), 정직하게 시험했다(5장).', False),
    ('doctor', 'E10', '신경을 엮고(6장), 꾸중을 거꾸로 전했다(7장). 돋보기 눈으로 보고(8장), 실로 기억하고(9장), 말을 지도에 놓고(10장), 필요한 곳을 비췄다(11장). 그리고 맡기되 책임은 놓지 않았다(12장).', False),
    ('jupanbot', 'E18', '보고합니다. 우리가 만든 기계는 기록에서 규칙을 찾고, 틀림을 줄이는 쪽으로 자신을 고칩니다. 그것이 전부입니다. 보고 끝.', True),
    ('fruitfly', 'E02', '정말 그럴까? 그게 "생각"이랑 같은 걸까?', False),
    ('doctor', 'E07', '좋은 질문이다. 이 기계는 놀랄 만큼 많은 일을 해냈다. 그런데 오늘 우리가 확인한 것은 "무엇을 해냈는가"다. 그 안에서 무슨 일이 일어나는지, 그것을 생각이라고 부를지는 학자들도 아직 의견이 갈린다.', False),
    ('haru', 'E05', '그래서 우리가 할 수 있는 건… 숫자로 재 보고, 정직하게 시험하고, 모르면 모른다고 하는 거네요.', True),
    ('npc', '로고스', 'E', '바로 그것이 견습생을 마법사로 만든다. 기계를 믿는 자가 아니라, 기계를 시험할 줄 아는 자가 마법사다.'),
    ('gate', ),
    ('scene', '문이 열리자 익숙한 연구실 냄새가 흘러들었다. 형광등, 커피, 낡은 서버의 웅웅거림 — 랩타운 지하 1층 서버실이다. 볼트가 마지막으로 하루의 발목에 몸을 비볐다.'),
    ('sia', 'E01', '지도는 여기서 끝나요. 하지만 지도 밖에도 길은 있어요.', False),
    ('moa', 'E01', '쉽게 말하면, 기계에게 맡겨도 되는 건 "일"이고, 맡기면 안 되는 건 "의심"이에요!', True),
    ('scene', '문이 닫히기 직전, 서고 그림자 속에 낯선 세 사람의 실루엣이 잠깐 비쳤다가 사라졌다. 아무도 그들을 보지 못했다. 초파리만 빼고.'),
    ('fruitfly', 'E24', '…정말 그럴까?', False),
]


def build_epilogue(SITE, CHAPTERS, FINISH, say, art, wrap_html, TMJS):
    rows = []
    for e in EPI:
        k = e[0]
        if k == 'scene':
            rows.append(f'<p class="lead" style="margin:18px 0">{esc(e[1])}</p>')
        elif k == 'npc':
            rows.append(say({'who': 'npc', 'name': e[1], 'e': e[1][0], 'text': esc(e[3]), 'right': False}, 1 if e[1] == '기어하르트' else 2 if e[1] == '셀레네' else 3, lambda t: t))
        elif k == 'seals':
            seals = ''.join(f'<li data-n="{c["n"]}"><span class="sn">{c["n"]}</span><b>{esc(FINISH[c["n"]][0])}</b><small>{esc(c["title"])}</small></li>' for c in CHAPTERS)
            rows.append(f'<div class="win guild" id="seals"><span class="tag">귀환의 문 · 열두 봉인</span><ol class="seals">{seals}</ol>'
                        '<p class="small" id="sealmsg">보스를 쓰러뜨린 장의 봉인이 빛난다. 기록은 모험 일지와 같다.</p></div>')
        elif k == 'gate':
            rows.append('<div class="win" id="gate"><span class="tag">귀환의 문</span><div class="gatebox"><div class="door l"></div><div class="door r"></div><div class="glow"></div></div>'
                        '<div class="ctrl" style="justify-content:center"><button class="btn gold" type="button" id="opengate">문 열기</button></div>'
                        '<p class="small" id="gatemsg" style="text-align:center">봉인이 모두 빛나지 않아도 문은 열 수 있다. 다만 다 모으면 마지막 칭호가 기다린다.</p></div>')
        else:
            who, ex, text, right = e
            rows.append(say({'who': who, 'e': ex, 'text': esc(text), 'right': right}, 3, lambda t: t))
    cov = art('cover_index'); r5 = art('rank_5')
    body = (hub_nav('에필로그', [('#seals', '열두 봉인'), ('#gate', '귀환의 문')]) +
            (f'<header class="cover"><div class="art" style="background-image:url({cov});background-size:cover;background-position:center"></div></header>' if cov else '') +
            '<main class="wrap part3"><header class="hero"><div class="kicker">EPILOGUE</div><h1>견습생에서 마법사로</h1>'
            '<p class="lead">열두 보스를 지나 귀환의 문 앞에 섰다. 모아의 마지막 질문 — "기계는 생각하는 걸까?" — 에 함께 답한다.</p></header>'
            '<section class="win guild"><span class="tag">마지막 장면</span>' + ''.join(rows) + '</section>' +
            (f'<section class="win" id="final" hidden><span class="tag">FINAL</span><div class="finbox"><img src="{r5}" alt="테크노마기아의 마법사 하루"><div><div class="jlv">테크노마기아의 마법사</div>'
             '<p>기계를 믿는 자가 아니라, 기계를 시험할 줄 아는 자.</p><p class="small">이 칭호는 모험 일지의 레벨과 따로, 이 문을 연 사람에게 주는 이야기 속 칭호다.</p>'
             '<p>문 밖에서 쓸 첫 주문서: <a href="https://adminmrobo.github.io/Automate_prompt_lab/" target="_blank" rel="noopener">「LLM의 마법 주문서 — Automate Anything」</a> — 목표를 먼저 묻고, 판단 기준을 세우고, 승인 전에는 멈추는 주문서.</p>'
             '<div class="navbtns"><a class="btn gold" href="https://adminmrobo.github.io/ahn_boat_lab_town/">🛗 랩타운 연구실로 돌아가기</a><a class="btn" href="journal.html">모험 일지 보기</a><a class="btn" href="index.html#map">세계지도로</a></div></div></div></section>' if r5 else '') +
            '</main>' + foot(SITE))
    data = {'chapters': [{'n': c['n'], 'dir': c['dir']} for c in CHAPTERS]}
    js = TMJS + '\n' + EPI_JS
    return wrap_html(f'에필로그 견습생에서 마법사로 — {SITE["title"]}', '열두 봉인과 귀환의 문, 그리고 "기계는 생각하는가"라는 마지막 질문', SITE['base'] + 'epilogue.html',
                     body, f'<script type="application/json" id="epi-data">{json.dumps(data)}</script>', js, 3, 'epilogue', '', 'epilogue', root='')


EPI_JS = r'''
(function(){
function init(){
  var s = TM.xp(), lit = 0;
  TM.$$('.seals li').forEach(function(li){
    var n = +li.getAttribute('data-n'), on = Object.keys(s.boss).some(function(k){ return k.indexOf('ch' + (n < 10 ? '0' : '') + n + '/') === 0 && s.boss[k] === 'F'; });
    if(on){ li.classList.add('on'); lit++; }
  });
  TM.$('#sealmsg').textContent = '빛나는 봉인 ' + lit + ' / 12. ' + (lit === 12 ? '모든 봉인이 빛난다!' : '보스를 쓰러뜨린 장의 봉인이 빛난다(모험 일지와 같은 기록).');
  var b = TM.$('#opengate'); b.addEventListener('click', function(){
    TM.$('#gate').classList.add('open'); b.disabled = true;
    TM.$('#gatemsg').textContent = lit === 12 ? '열두 봉인이 모두 빛나며 문이 활짝 열렸다.' : '봉인 ' + lit + '개의 빛으로 문이 조금 열렸다. 나머지 봉인은 세계지도에서 다시 도전할 수 있다.';
    var f = TM.$('#final'); if(f){ f.hidden = false; setTimeout(function(){ f.scrollIntoView({behavior:'smooth', block:'center'}); }, 600); }
    TM.gain('epi:gate', lit === 12 ? 300 : 100, lit === 12 ? '귀환의 문 (열두 봉인)' : '귀환의 문');
  });
}
window.TM_INIT = (window.TM_INIT || []).concat([init]);
})();
'''


# ───────────── 교육자용 정답 ─────────────
def build_answers(SITE, CHAPTERS, load, PAGEINFO, wrap_html, TMJS, plain):
    keys = '①②③④'
    out = []
    toc = []
    for c in CHAPTERS:
        if c['n'] not in PAGEINFO:
            continue
        mod = load(c['dir']); T = mod.TEACH
        toc.append(f'<a href="#ch{c["n"]:02d}">{c["n"]}장</a>')
        sec = [f'<section class="win" id="ch{c["n"]:02d}"><span class="tag">{c["n"]}장 · {esc(c["title"])}</span>'
               '<h3>수업 운영안</h3><ul>' + ''.join(f'<li><b>{esc(a)}</b>: {esc(b)}</li>' for a, b in T['plans']) + '</ul>']
        for pg in mod.PAGES:
            slug = pg['slug']
            qs = [(l['title'], q) for l in pg['labs'] for q in l['quiz']] + [('보스전', q) for q in pg.get('boss_quiz', [])]
            rows = ''.join(f'<tr><td>{esc(plain(t))}</td><td>{esc(plain(q["q"]))}</td><td>{" ".join(f"{keys[i]} {esc(plain(o))}" for i, o in enumerate(q["o"]))}</td>'
                           f'<td><b>{keys[q["a"]]}</b></td><td>{esc(plain(q.get("why", "")))}</td></tr>' for t, q in qs)
            sec.append(f'<h3><a href="{c["dir"]}/{slug}.html">{pg["id"]} {esc(pg["title"])}</a></h3>'
                       f'<div class="tblwrap"><table class="tbl"><tr><th>실습</th><th>문항</th><th>보기</th><th>정답</th><th>이유</th></tr>{rows}</table></div>')
            if pg.get('duel'):
                d = pg['duel']
                sec.append('<div class="explain"><b>보스전 해설</b><ul>' + ''.join(f'<li><b>{k}</b>: {esc(plain(d[v]))}</li>' for k, v in (('대결', 'q'), ('초파리(F)', 'f'), ('주판봇(R)', 'r'), ('잣대', 'metric'), ('실격 조건', 'foul')) if d.get(v)) + '</ul>'
                           + (f'<p>{esc(plain(pg["after_boss"]))}</p>' if pg.get('after_boss') else '') + '</div>')
        sec.append('<p class="small">채점: 문항당 2점(정답+이유 2점, 정답만 1점, 오답이어도 핵심 이유를 쓰면 1점).</p></section>')
        out.append(''.join(sec))
    body = (hub_nav('교육자용 정답', []) + '<main class="wrap"><header class="hero"><div class="kicker">FOR TEACHERS</div><h1>교육자용 정답과 해설</h1>'
            '<p class="lead">모든 방의 퀴즈 정답·이유, 보스전 해설, 장별 수업 운영안. 학생에게는 퀴즈를 먼저 풀게 한 뒤 보여 주세요.</p>'
            f'<div id="series">{"".join(toc)}</div></header>' + ''.join(out) + '</main>' + foot(SITE))
    return wrap_html(f'교육자용 정답 — {SITE["title"]}', '퀴즈 정답과 이유, 보스전 해설, 수업 운영안', SITE['base'] + 'answers.html', body, '', TMJS, 1, 'answers', '', 'answers', root='')


# ───────────── 용어 사전 ─────────────
def build_glossary(SITE, CHAPTERS, load, PAGEINFO, wrap_html, TMJS):
    rows = []
    for c in CHAPTERS:
        if c['n'] not in PAGEINFO:
            continue
        mod = load(c['dir']); slug = {p['id']: p['slug'] for p in PAGEINFO[c['n']]}
        for k, (term, cat, mean, first) in mod.GL.items():
            link = f'<a href="{c["dir"]}/{slug.get(first, PAGEINFO[c["n"]][0]["slug"])}.html">{esc(first)}</a>'
            rows.append(f'<tr data-s="{esc((term + " " + mean + " " + cat).lower())}"><td><b>{esc(term)}</b></td><td>{esc(cat)}</td><td>{esc(mean)}</td><td>{link}</td></tr>')
    body = (hub_nav('용어 사전', []) + '<main class="wrap"><header class="hero"><div class="kicker">GLOSSARY</div><h1>용어 사전</h1>'
            f'<p class="lead">12장에 나온 용어 {len(rows)}개. 이세계 이름(비유)과 실제 용어를 함께 적었다.</p>'
            '<p><input id="gq" type="search" placeholder="찾을 말 (예: 과적합, 시선, 누수)" style="width:100%;max-width:420px;font:17px var(--tx);padding:8px 10px;background:var(--win2);color:var(--ink);border:2px solid var(--frame)"></p></header>'
            f'<section class="win"><span class="tag">전체 용어</span><div class="tblwrap"><table class="tbl" id="gt"><tr><th>용어</th><th>분류</th><th>뜻</th><th>처음 나온 방</th></tr>{"".join(rows)}</table></div></section></main>' + foot(SITE))
    js = TMJS + r'''
(function(){ window.TM_INIT = (window.TM_INIT || []).concat([function(){ var q = TM.$('#gq'); q.addEventListener('input', function(){ var v = q.value.trim().toLowerCase(); TM.$$('#gt tr[data-s]').forEach(function(r){ r.style.display = !v || r.getAttribute('data-s').indexOf(v) >= 0 ? '' : 'none'; }); }); }]); })();'''
    return wrap_html(f'용어 사전 — {SITE["title"]}', '12장 전체 용어와 비유', SITE['base'] + 'appendix_glossary.html', body, '', js, 1, 'glossary', '', 'glossary', root='')


# ───────────── 교사용 집계 ─────────────
def build_teacher(SITE, site_json, wrap_html, TMJS, ROOT):
    body = (hub_nav('교사용 집계', []) + '<main class="wrap"><header class="hero"><div class="kicker">CLASS BOARD</div><h1>교사용 집계</h1>'
            '<p class="lead">학생들이 모험 일지에서 [기록 내보내기]로 받은 파일(technomagia_save.json)을 한꺼번에 올리면 반 전체 진도를 표로 본다.</p>'
            '<aside class="prereq">파일은 이 브라우저 안에서만 읽는다. 어디에도 올라가지 않는다. 학생 이름은 파일 이름에서 가져오므로 「홍길동.json」처럼 바꿔 받게 하자.</aside></header>'
            '<section class="win"><span class="tag">파일 올리기</span><div class="ctrl"><label class="btn gold" style="cursor:pointer">학생 기록 파일 고르기 (여러 개)<input type="file" id="tf" multiple accept=".json,application/json" hidden></label>'
            '<button class="btn" type="button" id="tcsv" disabled>표를 CSV로 받기</button><span class="small" id="tmsg"></span></div></section>'
            '<section class="win"><span class="tag">반 전체 현황</span><div class="tblwrap"><table class="qboard" id="tt"><tr><td class="small">아직 올린 파일이 없다.</td></tr></table></div>'
            '<p class="small">보스 칸: ● 격파 · ◐ 무승부/조건부 · ○ 패배·실격 · · 도전 전. 정답률 = 처음 답한 퀴즈 기준.</p></section></main>' + foot(SITE))
    js = TMJS + '\n' + open(os.path.join(ROOT, 'src', 'js', 'teacher.js'), encoding='utf-8').read()
    return wrap_html(f'교사용 집계 — {SITE["title"]}', '학생 모험 일지 기록을 모아 반 전체 진도 보기', SITE['base'] + 'teacher.html', body,
                     f'<script type="application/json" id="tm-site">{json.dumps(site_json, ensure_ascii=False)}</script>', js, 1, 'teacher', '', 'teacher', root='')
