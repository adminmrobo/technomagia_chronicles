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
        var ok = b.getAttribute('data-k') === ans;
        b.classList.add(ok ? 'ok' : 'no');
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
function initRead(){
  var rb = TM.$('#readbar'), bar = TM.$('#hudBar'), pct = TM.$('#hudPct'), marked = false;
  var pageId = document.body.getAttribute('data-page');
  function on(){
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? Math.min(1, h.scrollTop / max) : 1;
    if(rb) rb.style.width = (p*100) + '%';
    if(bar) bar.style.width = (p*100) + '%';
    if(pct) pct.textContent = Math.round(p*100) + '%';
    if(!marked && p > 0.85 && pageId){ marked = true; TM.markPage(pageId); }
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
    var go = function(){ s.classList.add('flip'); TM.markChapter(s.getAttribute('data-skill')); if(btn) btn.textContent = TM.t('got','획득 완료! 세계지도에 표시됨'); };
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
  initGlossary(); initQuiz(); initRead(); initCopy(); initSkill(); updateHud();
  (window.TM_INIT || []).forEach(function(f){ try{ f(); }catch(e){ console.error(e); } });
});
})();
