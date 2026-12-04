#!/usr/bin/env python3
"""테크노마기아 연대기 — 사이트 빌드
src/content/*.py(내용) + src/tm.css·tm.js·js/*.js(공통) + src/assets/chars(표정) + art/gen(생성 그림)
→ index.html, chNN/*.html (모두 단일 HTML: 그림·스크립트를 한 파일에 넣는다. 외부 요청은 글꼴뿐)
사용: python src/build.py
"""
import base64, csv, glob, html, importlib.util, json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'src')
sys.path.insert(0, os.path.join(SRC, 'content'))
from tm_site import SITE, CAST, CAST_ORDER, PARTS, CHAPTERS, AHNBOAT  # noqa: E402
sys.path.insert(0, os.path.join(SRC, 'content'))
from scenes import FINISH, TITLES  # noqa: E402
import spellbook as SPB  # noqa: E402
import comics as CMX  # noqa: E402
SPK = {'gear': ('기어하르트', 'npc'), 'selene': ('셀레네', 'npc'), 'logos': ('로고스', 'npc')}


def comic_block(pid):
    cm = CMX.C.get(pid)
    if not cm:
        return ''
    cells = ''
    for k, (_, ws, lines) in enumerate(cm['panels'], 1):
        img = art(f'cm_{pid}_{k}')
        bubs = ''.join(f'<p class="bub who-{SPK[w][1] if w in SPK else w}{" r" if i % 2 else ""}"><b>{SPK[w][0] if w in SPK else CAST[w]["name"]}</b>{esc(t)}</p>' for i, (w, t) in enumerate(lines))
        pic = f'<img src="{img}" alt="{esc(cm["title"])} {k}컷" loading="lazy">' if img else f'<div class="cm-ph" aria-hidden="true">{k}컷 · 그림 준비 중</div>'
        cells += f'<figure class="cm-p"><span class="cm-n">{k}</span>{pic}<div class="bubs">{bubs}</div></figure>'
    return f'<section class="win comic" id="comic"><span class="tag">4컷 만화 · {esc(cm["title"])}</span><div class="cm-grid">{cells}</div></section>'


def bonus_block(n, pid):
    items = CMX.B.get(n, [])
    figs = ''.join(f'<figure class="bn-f" data-i="{k}"><img src="{art(f"bonus_ch{n:02d}_{k}")}" alt="{esc(t)}" loading="lazy"><figcaption>{esc(t)}</figcaption></figure>'
                   for k, (t, _, _) in enumerate(items, 1) if art(f'bonus_ch{n:02d}_{k}'))
    if not figs:
        return ''
    return (f'<section class="win bonus locked" id="bonus" data-ch="{n}"><span class="tag">보너스 특전 · {n}장 일러스트</span>'
            '<p class="bn-lock">🔒 보스를 쓰러뜨리면 열린다. 수고한 견습생을 위한 그림 선물.</p>'
            f'<p class="bn-open small">수고했다, 견습생! 이번 장에서 벌어진 일을 그림으로 모았다. 눌러서 크게 보기.</p><div class="bn-grid">{figs}</div></section>')
PAGEINFO = {}

FONTS = ('<link rel="preconnect" href="https://cdn.jsdelivr.net">'
         '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/galmuri.css">'
         '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap">')
LANGS = ['en', 'zh', 'ja', 'uz', 'ru', 'vi']
CSS = open(os.path.join(SRC, 'tm.css'), encoding='utf-8').read()
TMJS = open(os.path.join(SRC, 'tm.js'), encoding='utf-8').read()
DUEL_FACES = {'fruitfly': ['E01', 'E18', 'E10', 'E02', 'E24', 'E09'], 'jupanbot': ['E18', 'E16', 'E02', 'E20', 'E09', 'E15'], 'doctor': ['E10', 'E09']}
NPC_NAME = {1: '기어하르트', 2: '셀레네', 3: '로고스'}
esc = html.escape


def load(name):
    p = os.path.join(SRC, 'content', name + '.py')
    spec = importlib.util.spec_from_file_location(name, p)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def b64(path, mime):
    with open(path, 'rb') as f:
        return 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode())


def char_img(who, code):
    p = os.path.join(SRC, 'assets', 'chars', f'{who}_{code}.webp')
    if not os.path.exists(p):
        p = os.path.join(SRC, 'assets', 'chars', f'{who}_E13.webp')
    return b64(p, 'image/webp') if os.path.exists(p) else None


ART_PREFIX = ['../']


def art(key):
    """GPT로 만든 그림(art/gen/{key}.webp|png)이 있으면 그 파일의 상대 주소, 없으면 None.
    그림은 페이지 안에 넣지 않고 주소로 불러온다 → 브라우저가 한 번 받은 그림을 다른 방에서도 다시 쓴다."""
    for ext in ('webp', 'png', 'jpg'):
        if os.path.exists(os.path.join(ROOT, 'art', 'gen', f'{key}.{ext}')):
            return f'{ART_PREFIX[0]}art/gen/{key}.{ext}'
    return None


def boss_svg(key, color='#c94f6d'):
    """그림이 없을 때 쓰는 픽셀 실루엣 (보스마다 모양이 조금씩 다르다)"""
    import random
    rnd = random.Random(key); n = 16; cells = []
    for y in range(3, 15):
        half = rnd.randint(2, 6) if y > 4 else rnd.randint(1, 3)
        for x in range(8 - half, 8):
            if rnd.random() < .85:
                cells.append((x, y)); cells.append((15 - x, y))
    rects = ''.join(f'<rect x="{x}" y="{y}" width="1" height="1"/>' for x, y in set(cells))
    eyes = '<rect x="5" y="7" width="2" height="2" fill="#ffd166"/><rect x="9" y="7" width="2" height="2" fill="#ffd166"/>'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><rect width="16" height="16" fill="#12060c"/><g fill="{color}">{rects}</g>{eyes}</svg>'
    return 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode()


class Mark:
    """{{키|글}} → 용어 말풍선(페이지에서 처음 나올 때만 밑줄)"""
    def __init__(self, gl): self.gl, self.seen = gl, set()

    def __call__(self, s):
        if s is None: return ''
        def rep(m):
            k, t = m.group(1), m.group(2)
            if k in self.gl and k not in self.seen:
                self.seen.add(k); return f'<dfn class="tm-term" data-term="{k}">{t}</dfn>'
            return t
        return re.sub(r'\{\{(\w+)\|([^}]+)\}\}', rep, s)


def plain(s):
    return re.sub(r'\{\{\w+\|([^}]+)\}\}', r'\1', re.sub(r'<[^>]+>', '', s or ''))


# ───────────────────────── 장 데이터 ─────────────────────────



# ───────────────────────── 조각 ─────────────────────────
def pf(who, code, extra=''):
    return f'<div class="pf pf-{who}-{code} {extra}" aria-hidden="true"></div>'


def say(s, part, mk):
    who = s['who']
    if who == 'npc':
        name = s.get('name') or NPC_NAME[part]
        return (f'<div class="say who-npc{" r" if s["right"] else ""}"><div class="pf npc" aria-hidden="true">{esc(s["e"])}</div>'
                f'<div class="box"><span class="nm">{name} · 길드 마스터</span><p>{mk(s["text"])}</p></div></div>')
    c = CAST[who]
    return (f'<div class="say who-{who}{" r" if s["right"] else ""}">{pf(who, s["e"])}'
            f'<div class="box"><span class="nm">{c["name"]} · {c["cls"]}</span><p>{mk(s["text"])}</p></div></div>')


def quiz(q, qid, mk):
    keys = '①②③④'
    opts = ''.join(f'<button type="button" data-k="{i}">{keys[i]} {mk(o)}</button>' for i, o in enumerate(q['o']))
    hint = f'<details class="hint"><summary>힌트</summary>{mk(q["hint"])}</details>' if q.get('hint') else ''
    return (f'<div class="tm-q" id="{qid}" data-answer="{q["a"]}"><div class="q">Q{qid[1:]}. {mk(q["q"])}</div>'
            f'<div class="opts">{opts}</div>{hint}<div class="fb">{mk(q["why"])}</div></div>')


def kpis(items):
    return '<div class="kpis">' + ''.join(
        f'<div class="kpi"><b class="num">{esc(v)}</b><span>{esc(l)}</span>{f" <em>({esc(s)})</em>" if s else ""}</div>' for v, l, s in items) + '</div>'


def dungeon(ch, cur_id):
    pages = ch['pages']; n = len(pages); W = 120 * n + 40
    pts = [(40 + i * 120 + 50, 60 + (30 if i % 2 else -10)) for i in range(n)]
    path = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    rooms = ''
    for i, ((slug, short), (x, y)) in enumerate(zip(pages, pts)):
        pid = slug.split('_')[0]; cur = ' cur' if pid == cur_id else ''
        boss = i == n - 1
        rooms += (f'<a class="room{cur}" href="{slug}.html" data-pid="{ch["dir"]}/{pid}" aria-label="{pid} {short}">'
                  f'<rect x="{x - 48}" y="{y - 26}" width="96" height="52" rx="2"/>'
                  f'<text x="{x}" y="{y - 4}" text-anchor="middle">{pid}</text><text x="{x}" y="{y + 15}" text-anchor="middle">{"☠ " if boss else ""}{esc(short)}</text></a>')
    return (f'<div class="win thin dmap"><span class="tag">던전 지도 · {ch["n"]}장</span>'
            f'<svg viewBox="0 0 {W} 130" role="img" aria-label="{ch["n"]}장 던전 지도"><rect class="bgtile" width="{W}" height="130"/><path class="path" d="{path}"/><path class="path2" d="{path}"/>{rooms}</svg></div>')


def series(ch, cur_id):
    out = ''
    for slug, short in ch['pages']:
        pid = slug.split('_')[0]
        out += f'<a href="{slug}.html" data-pid="{ch["dir"]}/{pid}"{" class=\"on\" aria-current=\"page\"" if pid == cur_id else ""}>{pid} {esc(short)}</a>'
    return f'<nav id="series" aria-label="{ch["n"]}장 페이지">{out}</nav>'


def procon(pc):
    pro, con = pc
    return ('<div class="pair"><div style="border-color:var(--ok)"><b style="color:var(--ok)">강점</b><ul>' + ''.join(f'<li>{esc(x)}</li>' for x in pro) +
            '</ul></div><div style="border-color:var(--bad)"><b style="color:var(--bad)">한계</b><ul>' + ''.join(f'<li>{esc(x)}</li>' for x in con) + '</ul></div></div>')


def boss_card(b, img, down=None):
    heads = '<p class="px">남은 머리 <b class="heads" style="color:var(--bad)">4</b></p>' if b.get('heads') else ''
    return (f'<div class="boss" role="note"><div class="bimg{' art' if not img.startswith('data:image/svg') else ''}" style="background-image:url({img}){f';--down:url({down})' if down else ''}" aria-hidden="true"></div>'
            f'<div><span class="px small" style="color:var(--bad)">BOSS</span><h3>{esc(b["name"])}</h3><p>{esc(b["look"])}</p>'
            f'<p class="line">{esc(b["line"])}</p><p class="weak">{esc(b["weak"])}</p>{heads}</div></div>')


def duel_block(d):
    return (f'<div id="duel" class="duel win guild"><span class="tag">보스전 · 대결</span><p>{d["q"]}</p>'
            f'<div class="ctrl"><button class="btn leak" type="button" aria-pressed="false">{esc(d["foul"])}</button></div>'
            f'<div class="score"><div class="side f">{pf("fruitfly", "E10")}<b class="px" style="color:var(--c-fruitfly)">초파리 · 의심하는 쪽</b><div class="small">{esc(d["f"])}</div><div class="v num">?</div></div>'
            f'<div class="vs">VS</div>'
            f'<div class="side r">{pf("jupanbot", "E16")}<b class="px" style="color:var(--c-jupanbot)">주판봇 · 확신하는 쪽</b><div class="small">{esc(d["r"])}</div><div class="v num">?</div></div></div>'
            f'<p class="small" style="text-align:center">기준: {esc(d["metric"])} (높을수록 좋음 · 차이 0.01 이하는 무승부)</p>'
            f'<div style="text-align:center"><button class="btn gold run" type="button">결과 보기</button></div>'
            f'<div class="say who-jupanbot"><div class="pf pf-jupanbot-E09" aria-hidden="true"></div><div class="box"><span class="nm">주판봇 · 숫자 보고</span><p class="announce">결과를 보기 전에는 아무도 몰라요.</p></div></div>'
            f'<div class="say who-doctor judge"><div class="pf pf-doctor-E09" aria-hidden="true"></div><div class="box"><span class="nm">박사 · 심판</span><div class="verdict"></div></div></div></div>')


def skill_block(sk, n=0):
    back = ''.join(f'<li>{esc(x)}</li>' for x in sk['back'])
    sa = art(f'skill_ch{n:02d}')
    return (f'<section id="skill" class="win guild"><span class="tag">스킬 카드</span><div class="skill" data-skill="{sk["id"]}">'
            f'<div class="card"><div class="face front">' + (f'<img class="art" src="{sa}" alt="">' if sa else '') + '<span class="px small" style="color:var(--gold)">SKILL CARD</span><h3>「{esc(sk["name"])}」</h3><p>{esc(sk["front"])}</p></div>'
            f'<div class="face back"><h3>「{esc(sk["name"])}」</h3><ol>{back}</ol></div></div>'
            f'<p style="text-align:center"><button class="btn gold" type="button">카드 획득하기</button></p></div></section>')


def ipynb(src):
    cells = re.split(r'\n(?=# %%)', src)
    return json.dumps({'nbformat': 4, 'nbformat_minor': 5, 'metadata': {'kernelspec': {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'}, 'language_info': {'name': 'python'}},
                       'cells': [{'cell_type': 'code', 'metadata': {}, 'execution_count': None, 'outputs': [], 'source': c.splitlines(True)} for c in cells]}, ensure_ascii=False, indent=1)


# ───────────────────────── 페이지 ─────────────────────────
def fold(sec):
    """부록 칸(<section id class><span class=tag>)을 기본으로 접힌 <details>로 바꾼다."""
    m = re.match(r'<section id="([^"]+)" class="([^"]*)"><span class="tag">(.*?)</span>', sec, re.S)
    if not m:
        return sec
    inner = sec[m.end():-len('</section>')]
    return f'<details id="{m.group(1)}" class="appx {m.group(2).replace("win", "").strip()}"><summary>{m.group(3)}</summary><div class="in">{inner}</div></details>'


def page_html(ch, mod, pg, idx):
    ART_PREFIX[0] = '../'
    C = mod.CHAPTER; part = ch['part']; P = PARTS[part]; mk = Mark(mod.GL)
    pid = pg['id']; base = SITE['base'] + ch['dir'] + '/'
    pages = ch['pages']; prev = pages[idx - 1][0] + '.html' if idx > 0 else None
    nxt = pages[idx + 1][0] + '.html' if idx < len(pages) - 1 else C['next'][0]
    nxt_label = pages[idx + 1][1] if idx < len(pages) - 1 else C['next'][1]
    qn = [0]

    def Qz(q):
        qn[0] += 1; return quiz(q, f'q{qn[0]}', mk)

    # 표지
    cov_key = f'cover_ch{ch["n"]:02d}'; cov = art(cov_key)
    cover = (f'<header class="cover{"" if pg.get("cover") else " strip"}"><div class="art">'
             + (f'<img src="{cov}" alt="{ch["n"]}장 표지 그림">' if cov else f'<canvas class="pixel" width="320" height="{180 if pg.get("cover") else 100}" data-cover="{ch["n"]}" aria-label="{ch["n"]}장 표지(대체 그림)"></canvas><span class="ph">표지 그림 준비 중 · art/gen/{cov_key}.webp</span>')
             + '</div></header>')
    # 히어로
    hero = (f'<header class="hero"><div class="kicker">{P["guild"]} · {pid} · {esc(pg["stage"])}</div>'
            f'<h1>{esc(pg["title"])} — {esc(pg["sub"])}</h1><p class="lead">{mk(pg["lead"])}</p>'
            f'<p class="byline">글 · {SITE["author"]} ({SITE["org"]}) · 「{SITE["title"]}」 {ch["n"]}장 「{esc(ch["title"])}」</p>'
            f'{series(ch, pid)}{kpis(pg["kpis"])}<aside class="prereq">{pg["prereq"]}</aside></header>')
    # 지령
    boss_appear = ''; scimg = art(f'sc_{pid}')
    if pg.get('boss') and not pg.get('boss_fight'):
        b = pg['boss']; boss_appear = boss_card(b, art(f'boss_{b["key"]}_appear') or boss_svg(b['key']))
    brief = (f'<section id="brief" class="win guild"><span class="tag">퀘스트 지령</span>'
             f'{say({"who": "sia", "e": "E08", "text": "<span class=quest>" + esc(pg["quest"]) + "</span>", "right": False}, part, mk)}'
             f'<div class="scene">' + ''.join(f'<p>{mk(p)}</p>' for p in pg['scene']) + '</div>'
             + (f'<figure class="sc"><img src="{scimg}" alt="{esc(pg["title"])} 장면 그림" loading="lazy"></figure>' if scimg else '') + boss_appear +
             ''.join(say(s, part, mk) for s in pg['talk']) + '</section>')
    # 실습
    labs = ''
    for i, lb in enumerate(pg['labs'], 1):
        br = ''
        if lb.get('bridge'):
            br = '<div class="bridge">' + ''.join(f'<div><b>{esc(k)}</b> {mk(t)}<span class="lim">{esc(l)}</span></div>' for k, t, l in lb['bridge']) + '</div>'
        labs += (f'<section id="lab{i}" class="lab"><div class="lvhead"><div class="hex">{i}</div><div><h2>{esc(lb["title"])}</h2><p class="sub">{mk(lb["sub"])}</p></div></div>'
                 f'<div class="pair"><div class="tm"><b>테크노마기아에서는</b>{mk(lb["tm"])}</div><div class="ai"><b>인공지능에서는</b>{mk(lb["ai"])}</div></div>'
                 f'<div class="panel">{lb["panel"]}</div>'
                 f'<div class="explain"><b>풀이</b><p>{mk(lb["explain"])}</p></div>'
                 + (procon(lb['procon']) if lb.get('procon') else '') + br +
                 (say(lb['say'], part, mk) if lb.get('say') else '') +
                 ''.join(Qz(q) for q in lb['quiz']) + '</section>')
    lim = pg['limits']
    limits = (f'<section id="limits" class="win"><span class="tag">한계와 다음 퀘스트</span><div class="pair">'
              f'<div style="border-color:var(--ok)"><b style="color:var(--ok)">이번에 된 것</b>{mk(lim["done"])}</div>'
              f'<div style="border-color:var(--bad)"><b style="color:var(--bad)">아직 안 되는 것</b>{mk(lim["todo"])}</div></div>'
              f'<p class="quest" style="color:var(--quiz);border-color:var(--quiz)">{mk(lim["next"])}</p></section>')
    # 보스전
    bossfight = ''
    if pg.get('boss_fight'):
        b = pg['boss']
        bossfight = (f'<section id="boss" class="win bosswin"><span class="tag">BOSS · {esc(b["name"])}</span>'
                     + boss_card(b, art(f'boss_{b["key"]}_weak') or boss_svg(b['key']), art(f'boss_{b["key"]}_down'))
                     + (f'<h3>{esc(pg["boss_prep"][0])}</h3><p class="small">{mk(pg["boss_prep"][1])}</p>' if pg.get('boss_prep') else '')
                     + pg.get('boss_panel', '')
                     + duel_block(pg['duel']) +
                     f'<div id="after-boss" class="explain" style="display:none"><b>{esc(pg.get("after_title", "쓰러짐 — 그리고"))}</b><p>{mk(pg["after_boss"])}</p></div>'
                     + ''.join(Qz(q) for q in pg.get('boss_quiz', [])) +
                     '</section>')
    skill = skill_block(C['skill'], ch['n']) if pg.get('boss_fight') else ''
    # A 공방 부록
    codes = ''
    for j, (fn, title, desc, result) in enumerate(pg['code'], 1):
        src = open(os.path.join(ROOT, 'code', ch['dir'], fn), encoding='utf-8').read()
        colab = f'https://colab.research.google.com/github/adminmrobo/technomagia_chronicles/blob/main/code/{ch["dir"]}/{fn.replace(".py", ".ipynb")}'
        codes += (f'<h3>코드 {j} · {esc(title)}</h3><p class="codenote">{esc(desc)}</p>'
                  f'<script type="text/plain" id="src-code{j}">{src.replace("</", "<\\/")}</script><pre class="mono" data-i18n-skip>{esc(src)}</pre>'
                  f'<div class="ctrl"><button class="btn" type="button" data-copy="src-code{j}">복사</button><button class="btn" type="button" data-dl="src-code{j}" data-name="{fn}">.py 내려받기</button>'
                  f'<button class="btn" type="button" data-dl="src-code{j}" data-name="{fn.replace(".py", ".ipynb")}">노트북(.ipynb)</button><a class="btn" href="{colab}" target="_blank" rel="noopener">Colab에서 열기</a></div>'
                  f'<figure class="runshot explain"><b>실행 결과 (시드 {C["seed"]})</b><p class="mono">{esc(result)}</p><figcaption class="small">Python 3 · numpy · pandas · scikit-learn. 브라우저 실습은 같은 데이터로 계산하며, 소수 셋째 자리에서 조금 다를 수 있다.</figcaption></figure>')
    secA = f'<section id="code" class="win secA"><span class="tag">A 공방 부록 — 코드로 열어 보기 (선택)</span><p class="small">본문에는 수식과 코드가 없다. 이 칸은 직접 돌려 보고 싶은 사람을 위한 것이다.</p>{codes}</section>'
    # B AI 카드
    core, hint, myth = pg['prompt']; m = CAST
    cards = [
        ('① 박사에게 검사받기', '다 읽은 뒤 복습', f'# 역할\n너는 이세계 테크노마기아로 전이한 연구실의 박사(대현자)다. 견습생인 나에게 인공지능 원리를 가르친다.\n수식과 코드는 쓰지 말고, 비유를 먼저 들고 실제 용어는 괄호에 넣어라.\n\n# 내가 방금 배운 것\n- 주제: {pg["title"]} ({pg["sub"]})\n- 핵심: ' + ' / '.join(core) + f'\n\n# 해 줄 일\n1. 내가 이 주제를 내 말로 설명하면 맞은 점과 빠진 점을 짚어 줘. (내 설명: [여기에 적기])\n2. 일상 예시 두 가지로 다시 설명해 줘. 하나는 "{hint}".\n3. 3지선다 문제 3개를 내고, 내가 답하면 채점해 줘.\n4. 흔한 오해 하나를 바로잡아 줘: "{myth}"\n5. 모르는 것은 모른다고 말하고, 불확실한 사실에는 확인이 필요하다고 표시해 줘.'),
        ('② 내 생활에서 찾기', '개념을 일상으로', f'"{pg["title"]}"에 담긴 개념({", ".join(core)})이 들어 있는 생활 속 장면 5개를 찾아 줘. 그중 비유가 맞지 않는(틀리는) 곳도 1개 골라 이유를 말해 줘.'),
        ('③ 수업·발표 준비', '교사·강사', f'「테크노마기아 연대기」 {pid} "{pg["title"]}" 페이지로 20분 수업안을 짜 줘. 도입 질문 1개, 실습 순서, 확인 질문 3개, 흔한 오해("{myth}") 바로잡기 1분을 넣어 줘. 수식은 쓰지 말 것.'),
        ('④ 공방 코드 바꾸기', '공방 부록 코드를 내 데이터로', '# 역할\n너는 파이썬 머신러닝을 가르치는 조교다.\n\n# 배경\n아래 코드는 「테크노마기아 연대기」 공방 부록 코드다(합성 과일 데이터, 시드 고정).\n\n# 하고 싶은 일\n- 내 데이터: [어떤 표인지, 열 이름]\n- 바꾸고 싶은 것: [예: 살피는 점을 3개로, 이웃 수를 바꿔 비교]\n\n# 반드시 지킬 것\n1. 연습용과 시험용 데이터를 나누고, 시험용으로는 학습하지 않는다(누수 금지).\n2. 시드를 고정한다.\n3. 가장 단순한 기준(예: 많은 쪽 이름으로 다 찍기)과 비교한다.\n4. 결과 숫자를 과장하지 말고 한계를 한 줄 적는다.\n\n# 답변 형식\n바뀐 코드 전체 → 바꾼 점 목록 → 실행 결과를 읽는 법 3줄'),
    ]
    cardhtml = ''
    for j, (t, w, body) in enumerate(cards, 1):
        app = ' data-append="src-code1"' if j == 4 else ''
        cardhtml += (f'<div class="prompt-card"><b class="px">{t}</b> <span class="small">— {w}</span><pre id="pr{j}">{esc(body)}</pre>'
                     f'<div class="ctrl"><button class="btn" type="button" data-copy="pr{j}"{app}>복사{" (코드 1 포함)" if j == 4 else ""}</button><button class="btn" type="button" data-dl="pr{j}" data-name="prompt_{pid}_{j}.txt">.txt 받기</button></div></div>')
    secB = f'<section id="prompt" class="win"><span class="tag">B AI와 함께</span>{cardhtml}<p class="small">AI의 답은 출발점이다. 수치와 문헌은 원문으로 확인하자. 일을 통째로 맡기는 긴 주문서는 <a href="{SPB.BASE}#scroll" target="_blank" rel="noopener">「{SPB.TITLE}」</a>에 있다(목표 먼저 → 판단 기준 → 승인 전 멈춤).</p></section>'
    # C 용어
    used = [k for k in mod.GL if k in mk.seen] or [k for k, v in mod.GL.items() if v[3] == pid]
    rows = ''.join(f'<tr><td><b>{esc(mod.GL[k][0])}</b></td><td>{esc(mod.GL[k][1])}</td><td>{esc(mod.GL[k][2])}</td><td>{mod.GL[k][3]}</td></tr>' for k in used)
    secC = f'<section id="terms" class="win"><span class="tag">C 용어 사전</span><div class="tblwrap"><table class="tbl"><tr><th>용어</th><th>분류</th><th>뜻</th><th>처음</th></tr>{rows}</table></div><p class="small">12장 전체 용어는 <a href="../appendix_glossary.html">부록 · 용어 사전</a>.</p></section>'
    # D 비유
    arows = ''.join(f'<tr><td>{esc(a)}</td><td>{esc(b)}</td><td>{esc(c)}</td><td>{esc(d)}</td></tr>' for a, b, c, d in mod.ANALOGY)
    secD = f'<section id="analogy" class="win"><span class="tag">D 비유 모음</span><div class="tblwrap"><table class="tbl"><tr><th>비유</th><th>실제 개념</th><th>강도</th><th>비유가 틀리는 지점</th></tr>{arows}</table></div><p class="chk">★ 비유 사전 승인 대기: {esc(mod.STAR)}</p></section>'
    # E 레퍼런스
    ah = ''.join(f'<li><a href="{u}" target="_blank" rel="noopener">{esc(t)}</a></li>' for t, u in AHNBOAT.get(ch['n'], []))
    rf = ''.join(f'<li>[{k}] {esc(t)}{" <span class=chk>[확인]</span>" if c else ""}</li>' for k, t, c in mod.REFS)
    secE = (f'<section id="refs" class="win"><span class="tag">E 저자와 레퍼런스</span>'
            f'<h3>E-1 저자</h3><p>{SITE["author"]} · {SITE["org"]} · <a href="{SITE["home"]}" target="_blank" rel="noopener">ahnboat.xyz</a></p>'
            f'<h3>E-2 더 깊이 — 연구실 원전 (ahnboat.xyz)</h3><ul class="refs">{ah}</ul>'
            f'<h3>E-3 학술 레퍼런스</h3><ul class="refs">{rf}</ul><p class="chk">[확인] = 출간 전 원문으로 서지·연도를 확인할 항목.</p>'
            f'<h3>E-4 그림과 숫자의 출처</h3><p class="small">{C["source_note"]} 캐릭터 그림: 「초파리 연구실」 표정 세트(fruitfly-lab-expressions).</p></section>')
    # F 교육자
    T = mod.TEACH
    plans = ''.join(f'<li><b>{esc(a)}</b>: {esc(b)}</li>' for a, b in T['plans'])
    myths = ''.join(f'<tr><td>{esc(a)}</td><td>{esc(b)}</td></tr>' for a, b in T['myths'])
    secF = (f'<section id="teach" class="win"><span class="tag">F 교육자를 위한 TIP</span><h3>운영안</h3><ul>{plans}</ul>'
            f'<h3>흔한 오해 Top 5</h3><div class="tblwrap"><table class="tbl"><tr><th>오해</th><th>바로잡기</th></tr>{myths}</table></div>'
            f'<h3>공방 과제</h3><ul><li>{esc(T["tasks"][0])}</li><li>{esc(T["tasks"][1])}</li></ul><p>{esc(T["level"])}</p>'
            f'<p>정답·채점 기준·보스전 해설: <a href="../answers.html#ch{ch["n"]:02d}">교육자용 정답</a> · 반 전체 진도 모으기: <a href="../teacher.html">교사용 집계</a> · 문항당 2점(정답+이유 2점, 정답만 1점, 오답이어도 핵심 이유 1점).</p></section>')
    # 아웃트로
    O = pg['outro']
    outro = (f'<section class="outro win guild"><span class="tag">퀘스트 {pid} 완료</span><div class="clear">QUEST {pid} CLEAR!</div>'
             f'{say({"who": "doctor", "e": "E07", "text": "<b>박사의 핵심 3줄</b><br>" + "<br>".join(f"{i}. {t}" for i, t in enumerate(O["three"], 1)), "right": False}, part, mk)}'
             f'{say({"who": "moa", "e": "E01", "text": "<b>모아의 한 줄</b> — " + O["moa"], "right": True}, part, mk)}'
             + ''.join(say(s, part, mk) for s in O['talk']) +
             f'<div class="navbtns">{f"<a class=btn href={prev}>◀ 이전</a>" if prev else "<span></span>"}<a class="btn" href="../index.html#map">세계지도</a><a class="btn gold" href="{nxt}">다음: {esc(nxt_label)} ▶</a></div></section>')
    # 지식 색인
    nodes = [k for k in mod.KG if pid in k[4]]; ids = {k[0] for k in nodes}
    edges = [e for e in mod.KG_EDGES if e[0] in ids and e[2] in ids]
    kgl = ''.join(f'<li>{esc(lab)} <span class="small">({esc(alt)})</span> <code>{nid}</code></li>' for nid, typ, lab, alt, _ in nodes)
    kg_raw = {'page': f'{ch["dir"]}/{pg["slug"]}.html', 'nodes': [{'id': n[0], 'type': n[1], 'label': {'ko': n[2]}, 'altLabel': {'ko': n[3]}, 'domain': ['ai']} for n in nodes],
              'edges': [{'s': s, 'p': p, 'o': o, 'confidence': 'high'} for s, p, o in edges]}
    secKG = f'<section id="kg" class="win"><span class="tag">지식 색인</span><p class="small">이 페이지가 다루는 개념(실제 용어 · 비유 · ID)</p><ul class="kg-list">{kgl}</ul></section>'
    url = base + pg['slug'] + '.html'
    meta = {'title': f'{pg["title"]} — {pg["sub"]}', 'series': SITE['title'], 'chapter': ch['n'], 'page': pid, 'author': SITE['author'], 'license': SITE['license'], 'url': url,
            'suggestedCitation': f'{SITE["author"]} (2026). {SITE["title"]} {pid} {pg["title"]}. {url}'}
    ld = {'@context': 'https://schema.org', '@type': 'LearningResource', 'name': meta['title'], 'url': url, 'inLanguage': 'ko', 'author': {'@type': 'Person', 'name': SITE['author']},
          'license': 'https://creativecommons.org/licenses/by-nc/4.0/', 'isPartOf': {'@type': 'CreativeWorkSeries', 'name': SITE['title']},
          'about': [{'@type': 'DefinedTerm', '@id': n[0], 'name': n[2], 'alternateName': n[3]} for n in nodes]}
    csl = [{'id': k, 'type': 'article', 'title': t, 'note': '[확인]' if c else ''} for k, t, c in mod.REFS]
    secEx = (f'<section id="export" class="win"><span class="tag">온톨로지·서지 꾸러미</span><p class="small">이 페이지의 지식 색인(JSON-LD)과 레퍼런스(CSL-JSON)를 내려받을 수 있다.</p>'
             f'<div class="ctrl"><button class="btn" type="button" data-dl="kg-ld" data-name="{pg["slug"]}.jsonld">JSON-LD</button><button class="btn" type="button" data-dl="kg-raw" data-name="{pg["slug"]}.kg.json">지식 색인 JSON</button><button class="btn" type="button" data-dl="refs-csl" data-name="{pg["slug"]}.csl.json">CSL-JSON</button></div>'
             f'<p class="small">인용: {esc(meta["suggestedCitation"])}</p></section>')
    footer = (f'<footer><div class="wrap"><p><b>{SITE["title"]}</b> · 글 {SITE["author"]} ({SITE["org"]}) · <a href="{SITE["home"]}">ahnboat.xyz</a> · <a href="https://adminmrobo.github.io/ahn_boat_lab_town/">🛗 AHNBOAT 랩타운</a></p>'
              f'<p><b>설명용 모형인 것</b>: {C["models"][0]} <b>실제 계산</b>: {C["models"][1]}</p>'
              f'<p>글·코드 <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a> — 표기 예: “{SITE["author"]}, 「{SITE["title"]}」, CC BY-NC 4.0”. '
              f'캐릭터(박사·하루·초파리 연구원·주판봇·시아·모아·X1~X3)의 이름·설정·그림은 저작권자 허락 없이 사용할 수 없다.</p></div></footer>')
    # 데이터 블록
    GL = {k: v for k, v in mod.GL.items()}
    i18n = {'ok': '정답!', 'no': '아쉬워요.', 'copied': '복사됨 ✓', 'got': '획득 완료! 세계지도에 표시됨'}
    datas = (f'<script type="application/json" id="tm-glossary">{json.dumps(GL, ensure_ascii=False)}</script>'
             f'<script type="application/json" id="tm-i18n">{json.dumps(i18n, ensure_ascii=False)}</script>'
             f'<script type="application/json" id="ch-data">{json.dumps(CHDATA[ch["dir"]], ensure_ascii=False, separators=(",", ":"))}</script>'
             f'<script type="application/json" id="kg-raw">{json.dumps(kg_raw, ensure_ascii=False)}</script>'
             f'<script type="application/ld+json" id="kg-ld">{json.dumps(ld, ensure_ascii=False)}</script>'
             f'<script type="application/json" id="refs-csl">{json.dumps(csl, ensure_ascii=False)}</script>'
             f'<script type="application/json" id="page-meta">{json.dumps(meta, ensure_ascii=False)}</script>')
    if pg.get('boss_fight'):
        fin = {'name': FINISH[ch['n']][0], 'img': art('finish_ch%02d' % ch['n'])}
        datas += f'<script type="application/json" id="tm-finish">{json.dumps(fin, ensure_ascii=False)}</script>'
    PAGEINFO.setdefault(ch['n'], []).append({'id': pid, 'slug': pg['slug'], 'title': pg['title'], 'q': qn[0], 'l': len(pg['labs']), 'three': O['three'], 'moa': O['moa']})
    nav = (f'<div id="readbar"></div><nav class="top" aria-label="메뉴"><div class="in"><a class="brand" href="../index.html"><span class="gem"></span>테크노마기아</a><a class="crumb" href="../index.html#region-{part}">{P["region"]}</a><span class="crumb">{ch["n"]}장 · {pid}</span>'
           f'<div class="links"><a href="#brief">지령</a>' + ''.join(f'<a href="#lab{i}">실습{i}</a>' for i in range(1, len(pg['labs']) + 1)) +
           ('<a href="#boss">보스전</a>' if pg.get('boss_fight') else '') + '<a href="#code">A 공방</a><a href="#prompt">B AI</a><a href="#terms">C 용어</a><a href="#teach">F 교육자</a></div>'
           f'<div class="hud"><span>읽음 <b id="hudPct">0%</b></span><span class="bar"><i id="hudBar"></i></span><span>퀴즈 <b id="hudQuiz">0/0</b></span><span id="langSw"></span></div></div></nav>')
    spell = ''
    if pid in SPB.LINKS:
        stp, tail, why = SPB.LINKS[pid]
        spell = (f'<aside class="spellbook"><div class="sb-ic" aria-hidden="true">📜</div><div><span class="px small">마법 주문서와 잇기 · {esc(stp)}</span>'
                 f'<p>{esc(why)}</p><a class="btn gold" href="{SPB.BASE}{tail}" target="_blank" rel="noopener">「{SPB.TITLE}」 펼치기 ↗</a></div></aside>')
    appx = '<p class="appx-head">더 알아보기 — 부록 (눌러서 펼치기)</p>' + ''.join(fold(x) for x in (secA, secB, secC, secD, secE, secF, secKG, secEx))
    body = (nav + cover + f'<main class="wrap">{hero}{dungeon(ch, pid)}{brief}{comic_block(pid)}{labs}{spell}{limits}{bossfight}{skill}{bonus_block(ch['n'], pid) if pg.get('boss_fight') else ''}{outro}{appx}</main>' + footer)
    js = TMJS + '\n' + COVERJS + '\n' + open(os.path.join(SRC, 'js', C['js']), encoding='utf-8').read()
    title = f'{pg["title"]} — {pg["sub"]} · 테크노마기아 {pid}'
    return wrap_html(title, f'{SITE["title"]} {pid}: {plain(pg["lead"])[:140]}', url, body, datas, js, part, pg['slug'], ch['dir'], f'{ch["dir"]}/{pid}', extra_faces=DUEL_FACES if pg.get('duel') else None)


def wrap_html(title, desc, url, body, datas, js, part, slug, d, pageid, extra_faces=None, root='../'):
    faces = set(re.findall(r'pf-([a-z0-9]+)-(E\d\d)', body))
    for who, codes in (extra_faces or {}).items():
        for c in codes: faces.add((who, c))
    pcss = ''.join(f'.pf.pf-{w}-{c}{{background-image:url({char_img(w, c)})}}' for w, c in sorted(faces) if char_img(w, c))
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{url.replace(".html", f".{l}.html")}">' for l in LANGS)
    return (f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}">'
            f'<link rel="alternate" hreflang="ko" href="{url}">{alt}<link rel="alternate" hreflang="x-default" href="{url}">'
            f'<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="article">'
            f'<meta name="theme-color" content="#0b0f1e">{FONTS}<style>{CSS}{pcss}</style></head>'
            f'<body class="{PARTS[part]["cls"]}" data-page="{pageid}" data-root="{root}">{body}{datas}<script>{js}</script></body></html>')


COVERJS = open(os.path.join(SRC, 'js', 'cover.js'), encoding='utf-8').read()
CHDATA = {}


def build_index(built):
    ART_PREFIX[0] = ''
    from index_content import index_body
    body, datas = index_body(SITE, CAST, CAST_ORDER, PARTS, CHAPTERS, built, art, boss_svg, pf)
    js = TMJS + '\n' + COVERJS + '\n' + open(os.path.join(SRC, 'js', 'map.js'), encoding='utf-8').read()
    return wrap_html(f'{SITE["title"]} — 연구실 식구들의 이세계 인공지능 모험', SITE['tagline'], SITE['base'] + 'index.html', body, datas, js, 1, 'index', '', 'index', root='')


def site_json():
    site = {'chapters': [], 'titles': TITLES}
    for c in CHAPTERS:
        if c['n'] not in PAGEINFO:
            continue
        mod = load(c['dir'])
        site['chapters'].append({'n': c['n'], 'dir': c['dir'], 'title': c['title'], 'boss': c['boss'], 'bkey': c['bkey'], 'part': c['part'], 'spot': c['spot'],
                                 'pages': PAGEINFO[c['n']], 'skill': {'id': mod.CHAPTER['skill']['id'], 'name': mod.CHAPTER['skill']['name'], 'front': mod.CHAPTER['skill']['front']},
                                 'finish': FINISH[c['n']][0], 'bonus': [t for t, _, _ in CMX.B.get(c['n'], [])],
                                 'bonusImg': [bool(art('bonus_ch%02d_%d' % (c['n'], k))) for k in range(1, len(CMX.B.get(c['n'], [])) + 1)]})
    return site


def build_journal():
    ART_PREFIX[0] = ''
    site = site_json()
    nav = ('<div id="readbar"></div><nav class="top" aria-label="메뉴"><div class="in"><a class="brand" href="index.html"><span class="gem"></span>테크노마기아 연대기</a><span class="crumb">모험 일지</span>'
           '<div class="links"><a href="#profile">상태</a><a href="#board">퀘스트 현황</a><a href="#cards">스킬 카드</a><a href="#gallery">특전 갤러리</a><a href="#notes">핵심 노트</a><a href="#log">최근 기록</a><a href="index.html#map">세계지도</a></div>'
           '<div class="hud"><span id="langSw"></span></div></div></nav>')
    body = (nav + '<main class="wrap">'
            '<header class="hero"><div class="kicker">ADVENTURE LOG</div><h1>모험 일지</h1><p class="lead">읽은 방, 해 본 실습, 맞힌 퀴즈, 쓰러뜨린 보스가 경험치가 된다. 레벨이 오를 때마다 하루의 칭호가 바뀐다.</p>'
            '<aside class="prereq">기록은 이 브라우저에만 저장된다. 다른 기기로 옮기려면 아래 [기록 내보내기] → 새 기기에서 [불러오기].</aside></header>'
            '<section id="profile" class="win"><span class="tag">상태창</span><div class="jprof"><div class="por" id="jpor"></div><div>'
            '<div class="jlv" id="jlv">Lv.1</div><div class="px" id="jttl" style="color:var(--ink);font-size:18px">견습생</div>'
            '<div class="jbar"><i id="jbar"></i></div><p class="small" id="jnext"></p><div class="stats" id="jstats"></div></div></div></section>'
            '<section id="board" class="win"><span class="tag">능력치와 퀘스트 현황</span><div class="jgrid"><div><canvas id="jradar" width="340" height="320" aria-label="능력치 그래프"></canvas>'
            '<p class="small">탐험=읽은 방 · 실습=해 본 실습 · 지식=맞힌 퀴즈 · 정확=처음 답한 퀴즈의 정답률 · 전투=쓰러뜨린 보스 · 수집=스킬 카드</p></div>'
            '<div class="tblwrap"><table class="qboard" id="jboard"></table></div></div></section>'
            '<section id="cards" class="win guild"><span class="tag">스킬 카드 수집</span><div class="cards" id="jcards"></div></section>'
            '<section id="gallery" class="win guild"><span class="tag">특전 갤러리</span><p class="small">보스를 쓰러뜨린 장의 보너스 일러스트가 여기에 모인다. 눌러서 크게 보기.</p><div class="bn-grid" id="jgal"></div></section>'
            '<section id="notes" class="win"><span class="tag">핵심 노트 — 장마다 5분 복습</span><p class="small">방마다 박사의 핵심 3줄과 모아의 한 줄을 모았다. 장을 눌러 펼친다.</p><div id="jnotes"></div></section>'
            '<section id="log" class="win"><span class="tag">최근 기록</span><ul class="jlog" id="jlog"></ul>'
            '<div class="ctrl" style="margin-top:12px"><button class="btn" type="button" id="jexp">기록 내보내기</button><label class="btn" style="cursor:pointer">불러오기<input type="file" id="jimp" accept=".json,application/json" hidden></label>'
            '<button class="btn" type="button" id="jreset">기록 지우기</button><span class="small" id="jmsg"></span></div></section></main>'
            f'<footer><div class="wrap"><p><b>{SITE["title"]}</b> · 글 {SITE["author"]} ({SITE["org"]})</p></div></footer>')
    faces = 'pf-haru-E01 pf-haru-E13'
    body += f'<div hidden class="pf {faces}"></div>'
    datas = f'<script type="application/json" id="tm-site">{json.dumps(site, ensure_ascii=False)}</script>'
    js = TMJS + '\n' + open(os.path.join(SRC, 'js', 'journal.js'), encoding='utf-8').read()
    return wrap_html(f'모험 일지 — {SITE["title"]}', '레벨, 경험치, 스킬 카드와 보스 전적', SITE['base'] + 'journal.html', body, datas, js, 1, 'journal', '', 'journal', root='')


def main():
    built = {}
    for ch in CHAPTERS:
        name = ch['dir']
        if not os.path.exists(os.path.join(SRC, 'content', name + '.py')):
            continue
        mod = load(name)
        CHDATA[name] = mod.make_data(ROOT) if hasattr(mod, 'make_data') else {}
        os.makedirs(os.path.join(ROOT, name), exist_ok=True)
        for i, pg in enumerate(mod.PAGES):
            out = page_html(ch, mod, pg, i)
            p = os.path.join(ROOT, name, pg['slug'] + '.html')
            open(p, 'w', encoding='utf-8').write(out)
            print(f'{p}  {len(out) // 1024} KB')
        built[ch['n']] = [pg['slug'] for pg in mod.PAGES]
        for f in glob.glob(os.path.join(ROOT, 'code', name, '*.py')):
            open(f.replace('.py', '.ipynb'), 'w', encoding='utf-8').write(ipynb(open(f, encoding='utf-8').read()))
    open(os.path.join(ROOT, 'journal.html'), 'w', encoding='utf-8').write(build_journal())
    import hub_pages as H
    ART_PREFIX[0] = ''
    for fn, html in (('epilogue.html', H.build_epilogue(SITE, [c for c in CHAPTERS if c['n'] in PAGEINFO], FINISH, say, art, wrap_html, TMJS)),
                     ('answers.html', H.build_answers(SITE, CHAPTERS, load, PAGEINFO, wrap_html, TMJS, plain)),
                     ('appendix_glossary.html', H.build_glossary(SITE, CHAPTERS, load, PAGEINFO, wrap_html, TMJS)),
                     ('teacher.html', H.build_teacher(SITE, site_json(), wrap_html, TMJS, ROOT))):
        open(os.path.join(ROOT, fn), 'w', encoding='utf-8').write(html); print(fn, len(html) // 1024, 'KB')
    idx = build_index(built)
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(idx)
    print('index.html', len(idx) // 1024, 'KB')
    from manifest import write_manifest
    write_manifest(ROOT, SITE, CHAPTERS, built, art)


if __name__ == '__main__':
    main()
