/* 테크노마기아 연대기 — 공통 런타임 (build.py가 각 HTML에 인라인으로 넣는다) */
(function(){
'use strict';
var TM = window.TM = window.TM || {};
var I18N = {};
try{ I18N = JSON.parse(document.getElementById('tm-i18n').textContent); }catch(e){}
TM.t = function(k, d){ return (I18N[k] != null) ? I18N[k] : d; };
TM.$ = function(s, r){ return (r||document).querySelector(s); };
TM.$$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
TM.el = function(tag, attrs, kids){
  var e = document.createElement(tag);
  if(attrs) for(var k in attrs){ if(k==='text') e.textContent = attrs[k]; else if(k==='html') e.innerHTML = attrs[k]; else if(k.slice(0,2)==='on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
  (kids||[]).forEach(function(c){ if(c!=null) e.appendChild(typeof c==='string' ? document.createTextNode(c) : c); });
  return e;
};
/* 시드 고정 난수 */
TM.rng = function(seed){ var a = seed>>>0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a>>>15, 1|a); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; };
TM.fmt = function(x, d){ return (Math.round(x*Math.pow(10,d==null?2:d))/Math.pow(10,d==null?2:d)).toFixed(d==null?2:d); };
TM.pct = function(x){ return Math.round(x*100) + '%'; };

/* 저장 (실패해도 페이지는 정상 동작) */
TM.store = {
  get: function(k, d){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set: function(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
TM.progress = function(){ return TM.store.get('tm-progress', {pages:{}, chapters:{}}); };
TM.markPage = function(id){ var p = TM.progress(); p.pages[id] = 1; TM.store.set('tm-progress', p); };
TM.markChapter = function(id){ var p = TM.progress(); p.chapters[id] = 1; TM.store.set('tm-progress', p); };

/* 표정 바꾸기: <div class="pf pf-haru-E13" data-who="haru"> */
TM.face = function(node, who, code){
  if(!node) return;
  node.className = node.className.replace(/\bpf-[a-z0-9]+-E\d\d\b/g, '').trim() + ' pf-' + who + '-' + code;
};

/* 대화 말풍선을 스크립트로 만들 때 */
TM.say = function(who, code, name, text, right){
  var pf = TM.el('div', {'class':'pf pf-'+who+'-'+code, 'aria-hidden':'true'});
  var box = TM.el('div', {'class':'box'}, [TM.el('span', {'class':'nm', text:name}), TM.el('p', {html:text})]);
  return TM.el('div', {'class':'say who-'+who+(right?' r':'')}, [pf, box]);
};


/* ── 레벨·경험치 (이 브라우저에만 저장) ── */
var LV = [0, 200, 600, 1200, 2000, 3000, 4300, 5800, 7600, 9800];
var TITLES = ['견습생', '수습 기공사', '기공사', '숙련 기공사', '마도학자', '대마도학자', '현자', '대현자', '마법사 후보', '테크노마기아의 마법사'];
TM.LV = LV; TM.TITLES = TITLES;
TM.root = function(){ return document.body.getAttribute('data-root') || ''; };
TM.xp = function(){ var s = TM.store.get('tm-xp', null) || {}; s.xp = s.xp || 0; s.got = s.got || {}; s.quiz = s.quiz || {}; s.boss = s.boss || {}; s.log = s.log || []; return s; };
TM.level = function(x){ var l = 1; for(var i = 0; i < LV.length; i++) if(x >= LV[i]) l = i + 1; return l; };
TM.levelInfo = function(x){ var l = TM.level(x), a = LV[l - 1], b = LV[l]; return {lv:l, title:TITLES[l - 1], cur:x - a, need:b ? b - a : 0, frac:b ? (x - a) / (b - a) : 1, next:b ? TITLES[l] : null, toNext:b ? b - x : 0}; };
TM.rankOf = function(l){ return Math.min(5, Math.ceil(l / 2)); };
var queue = [], busy = false;
function overlay(fn){ queue.push(fn); if(!busy) nextOverlay(); }
function nextOverlay(){ var f = queue.shift(); if(!f){ busy = false; return; } busy = true; f(nextOverlay); }
TM.overlay = overlay;
function reduced(){ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
function toast(t, cls){
  var box = TM.$('#tm-toasts'); if(!box){ box = TM.el('div', {id:'tm-toasts', 'aria-live':'polite'}); document.body.appendChild(box); }
  var e = TM.el('div', {'class':'toast ' + (cls || ''), text:t}); box.appendChild(e);
  var life = cls === 'lv' ? 7000 : 2200;
  setTimeout(function(){ e.classList.add('out'); }, life); setTimeout(function(){ e.remove(); }, life + 500);
  return e;
}
TM.toast = toast;
TM.gain = function(id, amt, label, edit){
  var s = TM.xp(); if(s.got[id]){ if(edit){ edit(s); TM.store.set('tm-xp', s); } return false; }
  var before = TM.level(s.xp); s.got[id] = 1; s.xp += amt;
  s.log.unshift({t:Date.now(), a:amt, l:label, p:document.body.getAttribute('data-page') || ''}); s.log = s.log.slice(0, 40);
  if(edit) edit(s); TM.store.set('tm-xp', s);
  toast('+' + amt + ' XP · ' + label); hudLv(true);
  var after = TM.level(s.xp);
  if(after > before){
    /* 큰 레벨업 창은 보스전·스킬 카드·에필로그에서만. 실습·퀴즈·읽기 중에는 흐름을 끊지 않게 알림으로 */
    if(/^(boss|skill|epi)/.test(id)) overlay(function(done){ levelUp(after, done); });
    else { var t = toast('LEVEL UP! Lv.' + after + ' ' + TITLES[after - 1] + ' — 눌러서 보기', 'lv'); t.addEventListener('click', function(){ t.remove(); overlay(function(done){ levelUp(after, done); }); }); }
  }
  return true;
};
function hudLv(pulse){
  var c = TM.$('#lvchip'); if(!c) return; var s = TM.xp(), I = TM.levelInfo(s.xp);
  TM.$('b', c).textContent = 'Lv.' + I.lv; TM.$('.ttl', c).textContent = I.title; TM.$('.xpbar>i', c).style.width = Math.round(I.frac * 100) + '%';
  c.title = '모험 일지 · 경험치 ' + s.xp + (I.next ? ' · 다음 칭호까지 ' + I.toNext : '');
  if(pulse){ c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse'); }
}
function initLv(){
  var hud = TM.$('nav.top .hud'); if(!hud || TM.$('#lvchip')) return;
  var chip = TM.el('a', {id:'lvchip', href:TM.root() + 'journal.html', 'class':'lvchip'}, [TM.el('b', {text:'Lv.1'}), TM.el('span', {'class':'ttl', text:'견습생'}), TM.el('span', {'class':'bar xpbar'}, [TM.el('i')])]);
  hud.insertBefore(chip, hud.firstChild); hudLv(false);
}
function levelUp(l, done){
  var I = TM.levelInfo(LV[l - 1]);
  var img = TM.el('img', {src:TM.root() + 'art/gen/rank_' + TM.rankOf(l) + '.webp', alt:'하루 — ' + I.title});
  img.onerror = function(){ img.remove(); };
  var ov = TM.el('div', {id:'tm-lvup', role:'dialog', 'aria-label':'레벨 업'}, [
    TM.el('div', {'class':'card'}, [TM.el('div', {'class':'rays'}), img, TM.el('div', {'class':'big', text:'LEVEL UP!'}),
      TM.el('div', {'class':'lvl', text:'Lv.' + l + ' · ' + I.title}),
      TM.el('p', {'class':'small', text:l < LV.length ? '다음 칭호 「' + TITLES[l] + '」까지 ' + (LV[l] - LV[l - 1]) + ' XP' : '모든 칭호를 얻었다. 귀환의 문이 빛난다.'}),
      TM.el('button', {'class':'btn gold', type:'button', text:'계속'})])]);
  document.body.appendChild(ov);
  var close = function(){ ov.remove(); done(); };
  TM.$('button', ov).addEventListener('click', close); ov.addEventListener('click', function(e){ if(e.target === ov) close(); });
  setTimeout(function(){ TM.$('button', ov).focus(); }, 50);
}
/* 필살기 컷인 (보스전 승리) */
TM.finisher = function(done){
  var F = {}; try{ F = JSON.parse(TM.$('#tm-finish').textContent); }catch(e){}
  if(reduced() || !F.name){ toast('필살기 · ' + (F.name || '승리!'), 'gold'); done(); return; }
  var kids = [TM.el('div', {'class':'lines'}), TM.el('div', {'class':'band'}, F.img ? [TM.el('img', {src:F.img, alt:''})] : []),
              TM.el('div', {'class':'name'}, [TM.el('small', {text:'필살기'}), TM.el('span', {text:F.name})]), TM.el('div', {'class':'flash'}), TM.el('p', {'class':'skip', text:'눌러서 넘기기'})];
  var ov = TM.el('div', {id:'tm-fin', role:'dialog', 'aria-label':'필살기 ' + F.name}, kids);
  document.body.appendChild(ov);
  var t, closed = false, close = function(){ if(closed) return; closed = true; clearTimeout(t); ov.classList.add('out'); setTimeout(function(){ ov.remove(); done(); }, 250); };
  ov.addEventListener('click', close); t = setTimeout(close, 2600);
};
function initLabs(){
  var pid = document.body.getAttribute('data-page'); if(!pid || pid === 'index' || pid === 'journal') return;
  TM.$$('.panel').forEach(function(p, i){
    var hit = function(){ p.removeEventListener('click', hit, true); p.removeEventListener('input', hit, true); TM.gain('lab:' + pid + ':' + i, 15, '실습 ' + (i + 1)); };
    p.addEventListener('click', hit, true); p.addEventListener('input', hit, true);
  });
}


/* ── 읽기 쉬운 캔버스 글자: 화면에서 줄어든 만큼 글자를 키운다(최대 1.45배), 최소 11px ── */
(function(){
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if(!P) return;
  var d = Object.getOwnPropertyDescriptor(P, 'font'); if(!d || !d.set) return;
  Object.defineProperty(P, 'font', {configurable:true, get:function(){ return d.get.call(this); }, set:function(v){
    try{
      var c = this.canvas, cw = c && c.clientWidth, k = cw ? Math.min(1.6, Math.max(1, c.width / cw)) : 1;
      v = String(v).replace(/(\d+(?:\.\d+)?)px/, function(_, n){ return Math.max(12, Math.round(n * k)) + "px"; });
    }catch(e){}
    d.set.call(this, v);
  }});
})();
/* ── 캔버스를 눌러 고르는 실습을 키보드로도: 방향키로 표적을 옮기고 Enter ── */
var kbCanvas = [];
(function(){
  var EP = window.HTMLCanvasElement && HTMLCanvasElement.prototype; if(!EP) return;
  var orig = EP.addEventListener;
  EP.addEventListener = function(type){
    if(type === 'click' || type === 'mousedown'){ if(kbCanvas.indexOf(this) < 0) kbCanvas.push(this); }
    if(type === 'keydown') this._ownKeys = true;
    return orig.apply(this, arguments);
  };
})();
function initKbCanvas(){
  kbCanvas.forEach(function(c){
    if(c._ownKeys) return;
    c.tabIndex = 0; c.setAttribute('aria-label', (c.getAttribute('aria-label') || '실습 그림') + ' — 방향키로 표적을 옮기고 Enter로 고르기');
    var fx = .5, fy = .5, cur = TM.el('div', {'class':'kbcur', 'aria-hidden':'true'});
    document.body.appendChild(cur);
    function place(){ var r = c.getBoundingClientRect(); cur.style.left = (r.left + window.scrollX + fx * r.width) + 'px'; cur.style.top = (r.top + window.scrollY + fy * r.height) + 'px'; }
    c.addEventListener('focus', function(){ if(c.matches(':focus-visible')){ cur.style.display = 'block'; place(); } });
    c.addEventListener('blur', function(){ cur.style.display = 'none'; });
    c.addEventListener('keydown', function(e){
      var st = e.shiftKey ? .01 : .04, m = {ArrowLeft:[-st, 0], ArrowRight:[st, 0], ArrowUp:[0, -st], ArrowDown:[0, st]}[e.key];
      if(m){ e.preventDefault(); fx = Math.max(0, Math.min(1, fx + m[0])); fy = Math.max(0, Math.min(1, fy + m[1])); cur.style.display = 'block'; place(); return; }
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault(); var r = c.getBoundingClientRect(), o = {bubbles:true, clientX:r.left + fx * r.width, clientY:r.top + fy * r.height};
        c.dispatchEvent(new MouseEvent('mousedown', o)); c.dispatchEvent(new MouseEvent('mouseup', o)); window.dispatchEvent(new MouseEvent('mouseup', o)); c.dispatchEvent(new MouseEvent('click', o));
      }
    });
  });
}
/* ── 접힌 부록: 링크로 가면 펼친다 ── */
function openTo(hash){
  if(!hash || hash.length < 2) return; var t; try{ t = document.querySelector(hash); }catch(e){ return; } if(!t) return;
  for(var n = t; n; n = n.parentElement) if(n.tagName === 'DETAILS') n.open = true;
}
function initFold(){
  openTo(location.hash);
  window.addEventListener('hashchange', function(){ openTo(location.hash); });
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href^="#"]'); if(a) openTo(a.getAttribute('href')); });
}


/* ── 보너스 특전: 그 장 보스를 쓰러뜨리면 열린다 ── */
function bonusOpen(n){
  var s = TM.xp(), pre = 'ch' + (n < 10 ? '0' : '') + n + '/';
  return Object.keys(s.boss).some(function(k){ return k.indexOf(pre) === 0 && s.boss[k] === 'F'; });
}
TM.bonusOpen = bonusOpen;
function initBonus(){
  var b = TM.$('#bonus'); if(!b) return; var n = +b.getAttribute('data-ch');
  if(bonusOpen(n)) b.classList.remove('locked');
  var figs = TM.$$('.bn-f', b);
  figs.forEach(function(f, i){ f.tabIndex = 0; var open = function(){ if(!b.classList.contains('locked')) lightbox(figs, i); };
    f.addEventListener('click', open); f.addEventListener('keydown', function(e){ if(e.key === 'Enter') open(); }); });
}
TM.unlockBonus = function(){
  var b = TM.$('#bonus'); if(!b || !b.classList.contains('locked')) return;
  b.classList.remove('locked'); b.classList.add('unlocking');
  toast('보너스 특전 일러스트 ' + TM.$$('.bn-f', b).length + '장 해금!', 'gold');
};
function lightbox(figs, i){
  var ov = TM.el('div', {id:'tm-lb', role:'dialog', 'aria-label':'특전 그림 크게 보기'}), img = TM.el('img'), cap = TM.el('p');
  var show = function(){ var f = figs[i], im = TM.$('img', f); img.src = im.src; img.alt = im.alt; cap.textContent = (i + 1) + ' / ' + figs.length + ' · ' + TM.$('figcaption', f).textContent; };
  var prev = TM.el('button', {'class':'btn', type:'button', text:'◀ 이전'}), next = TM.el('button', {'class':'btn', type:'button', text:'다음 ▶'}), close = TM.el('button', {'class':'btn gold', type:'button', text:'닫기'});
  ov.appendChild(img); ov.appendChild(cap); ov.appendChild(TM.el('div', {'class':'ctrl'}, [prev, close, next])); document.body.appendChild(ov); show(); close.focus();
  var end = function(){ ov.remove(); document.removeEventListener('keydown', key); };
  var key = function(e){ if(e.key === 'Escape') end(); if(e.key === 'ArrowLeft'){ i = (i + figs.length - 1) % figs.length; show(); } if(e.key === 'ArrowRight'){ i = (i + 1) % figs.length; show(); } };
  prev.onclick = function(){ i = (i + figs.length - 1) % figs.length; show(); }; next.onclick = function(){ i = (i + 1) % figs.length; show(); }; close.onclick = end;
  ov.addEventListener('click', function(e){ if(e.target === ov) end(); }); document.addEventListener('keydown', key);
}
TM.lightbox = lightbox;

/* 용어 말풍선 */
function initGlossary(){
  var GL = {};
  try{ GL = JSON.parse(document.getElementById('tm-glossary').textContent); }catch(e){ return; }
  var tip = TM.el('div', {id:'tm-tip', role:'tooltip'}); document.body.appendChild(tip);
  function show(e){
    var k = this.getAttribute('data-term'), g = GL[k]; if(!g) return;
    tip.innerHTML = '<b>' + g[0] + '</b><br>' + g[2];
    var r = this.getBoundingClientRect();
    tip.style.display = 'block';
    tip.style.left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - 320)) + 'px';
    tip.style.top = (window.scrollY + r.bottom + 6) + 'px';
  }
  function hide(){ tip.style.display = 'none'; }
  TM.$$('dfn.tm-term').forEach(function(d){
    d.setAttribute('tabindex', '0');
    d.addEventListener('mouseenter', show); d.addEventListener('focus', show);
    d.addEventListener('mouseleave', hide); d.addEventListener('blur', hide);
    d.addEventListener('click', function(e){ e.stopPropagation(); show.call(d, e); });
  });
  document.addEventListener('click', hide);
}

/* 퀴즈 */
var quizTotal = 0, quizDone = 0;
function initQuiz(){
  TM.$$('.tm-q').forEach(function(q){
    quizTotal++;
    var ans = q.getAttribute('data-answer');
    TM.$$('.opts button', q).forEach(function(b){
      b.addEventListener('click', function(){
        if(q.classList.contains('done')) return;
        q.classList.add('done'); quizDone++; updateHud();
        var ok = b.getAttribute('data-k') === ans, pid = document.body.getAttribute('data-page'), qk = pid + ':' + q.id;
        b.classList.add(ok ? 'ok' : 'no');
        var mark = function(s){ if(ok || s.quiz[qk] == null) s.quiz[qk] = ok ? 1 : 0; };
        if(ok) TM.gain('quiz:' + qk, 20, '퀴즈 정답', mark); else { var s0 = TM.xp(); mark(s0); TM.store.set('tm-xp', s0); }
        q.classList.add('done'); tryRead();
        if(!ok) TM.$('.opts button[data-k="'+ans+'"]', q).classList.add('ok');
        var fb = TM.$('.fb', q); if(fb) fb.insertAdjacentHTML('afterbegin', '<b style="color:var(--'+(ok?'ok':'bad')+')">' + (ok ? TM.t('ok','정답!') : TM.t('no','아쉬워요.')) + '</b> ');
      });
    });
  });
}
function updateHud(){
  var h = TM.$('#hudQuiz'); if(h) h.textContent = quizDone + '/' + quizTotal;
}

/* 읽기 진행 막대 */
var readReach = false, readStart = Date.now();
function tryRead(){
  /* 읽기 경험치: 끝까지 내려오고, (이 방 퀴즈를 하나 이상 풀었거나 90초 넘게 머물렀을 때) */
  var pid = document.body.getAttribute('data-page');
  if(!readReach || !pid || /^(index|journal|epilogue|answers|glossary|teacher)$/.test(pid)) return;
  if(TM.$$('.tm-q.done').length || Date.now() - readStart > 90000) TM.gain('read:' + pid, 10, '방 탐험');
}
TM.tryRead = tryRead;
function initRead(){
  var rb = TM.$('#readbar'), bar = TM.$('#hudBar'), pct = TM.$('#hudPct'), marked = false;
  var pageId = document.body.getAttribute('data-page');
  setTimeout(tryRead, 91000);
  function on(){
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? Math.min(1, h.scrollTop / max) : 1;
    if(rb) rb.style.width = (p*100) + '%';
    if(bar) bar.style.width = (p*100) + '%';
    if(pct) pct.textContent = Math.round(p*100) + '%';
    if(!marked && p > 0.85 && pageId){ marked = true; TM.markPage(pageId); readReach = true; tryRead(); }
  }
  window.addEventListener('scroll', on, {passive:true}); on();
  /* 장 알약·던전 지도에 다 읽은 표시 */
  var prog = TM.progress();
  TM.$$('[data-pid]').forEach(function(a){ if(prog.pages[a.getAttribute('data-pid')]) a.classList.add('done'); });
}

/* 복사·내려받기 */
TM.download = function(name, text, mime){
  var blob = new Blob([text], {type:(mime||'text/plain')+';charset=utf-8'});
  var a = TM.el('a', {href:URL.createObjectURL(blob), download:name}); document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
};
TM.toIpynb = function(src){
  var cells = src.split(/\n(?=# %%)/).map(function(c){ return {cell_type:'code', metadata:{}, execution_count:null, outputs:[], source:c.split('\n').map(function(l,i,arr){ return i<arr.length-1 ? l+'\n' : l; })}; });
  return JSON.stringify({nbformat:4, nbformat_minor:5, metadata:{kernelspec:{name:'python3', display_name:'Python 3', language:'python'}, language_info:{name:'python'}}, cells:cells}, null, 1);
};
function initCopy(){
  TM.$$('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var src = document.getElementById(b.getAttribute('data-copy')).textContent;
      var extra = b.getAttribute('data-append'); if(extra){ var x = document.getElementById(extra); if(x) src += '\n\n```python\n' + x.textContent + '\n```'; }
      var done = function(){ var o = b.textContent; b.textContent = TM.t('copied','복사됨 ✓'); setTimeout(function(){ b.textContent = o; }, 1200); };
      if(navigator.clipboard) navigator.clipboard.writeText(src).then(done, done); else done();
    });
  });
  TM.$$('[data-dl]').forEach(function(b){
    b.addEventListener('click', function(){
      var src = document.getElementById(b.getAttribute('data-dl')).textContent, name = b.getAttribute('data-name');
      if(/\.ipynb$/.test(name)) TM.download(name, TM.toIpynb(src), 'application/json'); else TM.download(name, src);
    });
  });
}

/* 스킬 카드 */
function initSkill(){
  TM.$$('.skill').forEach(function(s){
    var btn = TM.$('button', s);
    var go = function(){ s.classList.add('flip'); TM.markChapter(s.getAttribute('data-skill')); TM.gain('skill:' + s.getAttribute('data-skill'), 50, '스킬 카드 획득'); if(btn) btn.textContent = TM.t('got','획득 완료! 세계지도에 표시됨'); };
    if(btn) btn.addEventListener('click', go);
    if(TM.progress().chapters[s.getAttribute('data-skill')]) s.classList.add('flip');
  });
}

/* 대결 장치 (보스전): 초파리(의심) vs 주판봇(확신), 심판 박사 */
TM.duel = function(root, cfg){
  var btn = TM.$('.run', root), fv = TM.$('.side.f .v', root), rv = TM.$('.side.r .v', root);
  var verdict = TM.$('.verdict', root), ann = TM.$('.announce', root);
  var pff = TM.$('.side.f .pf', root), pfr = TM.$('.side.r .pf', root), pfd = TM.$('.judge .pf', root);
  btn.addEventListener('click', function(){
    var res = cfg.run(); var code;
    var hb = cfg.higherIsBetter !== false, m = cfg.drawMargin || 0.01;
    if(res.foul) code = 'X';
    else if(res.cond) code = 'C';
    else if(Math.abs(res.f - res.r) <= m) code = 'D';
    else code = ((res.f > res.r) === hb) ? 'F' : 'R';
    fv.textContent = cfg.fmt ? cfg.fmt(res.f) : TM.fmt(res.f);
    rv.textContent = cfg.fmt ? cfg.fmt(res.r) : TM.fmt(res.r);
    var E = {F:['E01','E18','E10'], R:['E02','E16','E10'], D:['E09','E09','E09'], X:['E24','E20','E10'], C:['E09','E09','E09']}[code];
    TM.face(pff, 'fruitfly', E[0]); TM.face(pfr, 'jupanbot', E[1]); TM.face(pfd, 'doctor', E[2]);
    verdict.textContent = cfg.verdicts[code] || code;
    if(ann) ann.innerHTML = cfg.announce ? cfg.announce(res, code) : '';
    root.classList.add('shown');
    if(cfg.onResult) cfg.onResult(code, res);
    var pid = document.body.getAttribute('data-page'), RANKC = {F:3, C:2, D:2, R:1, X:0};
    var keep = function(s){ var o = s.boss[pid]; if(o == null || RANKC[code] > RANKC[o]) s.boss[pid] = code; };
    if(code === 'F') overlay(function(done){ TM.finisher(function(){ TM.gain('boss:' + pid, 100, '보스 격파!', keep); var s2 = TM.xp(); keep(s2); TM.store.set('tm-xp', s2); TM.unlockBonus(); done(); }); });
    else if(code === 'D' || code === 'C') TM.gain('bossd:' + pid, 40, '보스전 판정', keep);
    else { var s1 = TM.xp(); keep(s1); TM.store.set('tm-xp', s1); if(code === 'X') toast('실격 — 경험치 없음', 'bad'); }
  });
};

/* 2차원 평면 (산점도 + 바탕 칠하기) */
TM.plane = function(canvas, opt){
  var ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, pad = 28;
  var api = {
    X: function(x){ return pad + x*(W-pad-8); }, Y: function(y){ return H - pad - y*(H-pad-8); },
    ix: function(px){ return (px-pad)/(W-pad-8); }, iy: function(py){ return (H-pad-py)/(H-pad-8); },
    clear: function(){ ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0,0,W,H); ctx.strokeStyle = 'rgba(31,42,82,.06)'; ctx.lineWidth = 1; for(var g = pad; g < W; g += 24){ ctx.beginPath(); ctx.moveTo(g, 8); ctx.lineTo(g, H-pad); ctx.stroke(); } for(var h = H-pad; h > 8; h -= 24){ ctx.beginPath(); ctx.moveTo(pad, h); ctx.lineTo(W-8, h); ctx.stroke(); } },
    shade: function(fn, step){
      step = step || 8;
      for(var px = pad; px < W-8; px += step) for(var py = 8; py < H-pad; py += step){
        var c = fn(api.ix(px+step/2), api.iy(py+step/2)); if(!c) continue;
        ctx.fillStyle = c; ctx.fillRect(px, py, step, step);
      }
    },
    axes: function(xl, yl){
      ctx.strokeStyle = '#1f2a52'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad, 8); ctx.lineTo(pad, H-pad); ctx.lineTo(W-8, H-pad); ctx.stroke();
      ctx.fillStyle = '#46507a'; ctx.font = '12px Galmuri11, monospace';
      ctx.fillText(xl||'', W-8-ctx.measureText(xl||'').width, H-8);
      ctx.save(); ctx.translate(12, 8+ctx.measureText(yl||'').width); ctx.rotate(-Math.PI/2); ctx.fillText(yl||'', 0, 0); ctx.restore();
    },
    point: function(x, y, kind, o){
      o = o || {}; var X = api.X(x), Y = api.Y(y), s = o.size || 5;
      ctx.lineWidth = 2; ctx.strokeStyle = o.stroke || '#1b2340';
      ctx.fillStyle = o.fill || (kind === 'apple' ? '#e5484d' : kind === 'pear' ? '#8fbf2f' : kind === 'new' ? '#ffcc33' : '#b5bacb');
      ctx.beginPath();
      if(kind === 'pear'){ ctx.moveTo(X, Y-s-1); ctx.lineTo(X+s+1, Y+s); ctx.lineTo(X-s-1, Y+s); ctx.closePath(); }
      else if(kind === 'new'){ ctx.moveTo(X, Y-s-3); ctx.lineTo(X+s+3, Y); ctx.lineTo(X, Y+s+3); ctx.lineTo(X-s-3, Y); ctx.closePath(); }
      else ctx.arc(X, Y, s, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      if(o.ring){ ctx.strokeStyle = o.ring; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, s+5, 0, Math.PI*2); ctx.stroke(); }
      if(o.cross){ ctx.strokeStyle = '#cf3a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X-7,Y-7); ctx.lineTo(X+7,Y+7); ctx.moveTo(X+7,Y-7); ctx.lineTo(X-7,Y+7); ctx.stroke(); }
    },
    line: function(x1, y1, x2, y2, col, w, dash){ ctx.strokeStyle = col; ctx.lineWidth = w||2; ctx.setLineDash(dash||[]); ctx.beginPath(); ctx.moveTo(api.X(x1), api.Y(y1)); ctx.lineTo(api.X(x2), api.Y(y2)); ctx.stroke(); ctx.setLineDash([]); },
    text: function(x, y, s, col){ ctx.fillStyle = col||'#1b2340'; ctx.font = '12px Galmuri11, monospace'; ctx.fillText(s, api.X(x), api.Y(y)); },
    ctx: ctx, W: W, H: H
  };
  return api;
};
/* 캔버스 좌표 ← 이벤트 */
TM.canvasXY = function(canvas, e){
  var r = canvas.getBoundingClientRect(), t = e.touches ? e.touches[0] : e;
  return [(t.clientX - r.left) * canvas.width / r.width, (t.clientY - r.top) * canvas.height / r.height];
};

/* 가까운 이웃 투표 */
TM.knn = function(data, x, y, k){
  var d = data.map(function(p){ return [ (p[0]-x)*(p[0]-x) + (p[1]-y)*(p[1]-y), p ]; });
  d.sort(function(a, b){ return a[0]-b[0]; });
  var nb = d.slice(0, k), votes = {};
  nb.forEach(function(q){ votes[q[1][2]] = (votes[q[1][2]]||0) + 1; });
  var best = null, bv = -1; for(var c in votes) if(votes[c] > bv){ bv = votes[c]; best = c; }
  return {label:best, votes:votes, nb:nb.map(function(q){ return q[1]; }), dist:Math.sqrt(nb[0] ? nb[nb.length-1][0] : 0)};
};

document.addEventListener('DOMContentLoaded', function(){
  initLv(); initFold(); initBonus(); initGlossary(); initQuiz(); initRead(); initCopy(); initSkill(); initLabs(); updateHud();
  (window.TM_INIT || []).forEach(function(f){ try{ f(); }catch(e){ console.error(e); } });
  initKbCanvas();
});
})();
