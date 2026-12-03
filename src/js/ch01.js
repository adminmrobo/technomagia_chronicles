/* 1장 실습 모듈 — 규칙 주문서로는 부족하다 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent);
var L = D.ledger, B = D.basket, M = D.market;   // [r, e, name, group]
var A = '사과', P = '배';
var kind = function(n){ return n === A ? 'apple' : 'pear'; };
var acc = function(pred, set){ var c = 0; set.forEach(function(p, i){ if(pred[i] === p[2]) c++; }); return c / set.length; };
var CH = window.CH01 = {};
var t = TM.t;

/* 공통: 평면 그리기 */
function drawSet(pl, set, pred, opt){
  opt = opt || {};
  set.forEach(function(p, i){
    var wrong = pred && pred[i] !== p[2];
    pl.point(p[0], p[1], opt.gray ? 'gray' : kind(p[2]), {cross: wrong && !opt.noCross, size: opt.size || 5, ring: opt.ring && opt.ring(p, i)});
  });
}
function shadeBy(fn){ return function(x, y){ var c = fn(x, y); return c === A ? 'rgba(229,72,77,.13)' : c === P ? 'rgba(143,191,47,.2)' : null; }; }
function knnFn(data, k){ return function(x, y){ return TM.knn(data, x, y, k).label; }; }

/* ── 1-1 ① 규칙 만들기 ── */
CH.rule = function(){
  var root = TM.$('#lab-rule'); if(!root) return;
  var cv = TM.$('canvas', root), pl = TM.plane(cv), out = TM.$('.out', root), bins = TM.$('.bins', root);
  var f1 = TM.$('[name=f1]', root), t1 = TM.$('[name=t1]', root), ans = TM.$('[name=ans]', root);
  var use2 = TM.$('[name=use2]', root), join = TM.$('[name=join]', root), f2 = TM.$('[name=f2]', root), t2 = TM.$('[name=t2]', root);
  var tv1 = TM.$('.tv1', root), tv2 = TM.$('.tv2', root), lines = TM.$('.rulelines', root);
  CH.ruleNow = function(r, e){
    var v1 = (f1.value === 'r' ? r : e) >= +t1.value, c = v1, which = 1;
    if(use2.checked){ var v2 = (f2.value === 'r' ? r : e) >= +t2.value; c = join.value === 'and' ? (v1 && v2) : (v1 || v2); which = 2; }
    return {label: c ? ans.value : (ans.value === A ? P : A), hit: c, which: which};
  };
  function fname(v){ return v === 'r' ? t('red','붉은 정도') : t('elo','길쭉한 정도'); }
  function draw(run){
    tv1.textContent = (+t1.value).toFixed(1); tv2.textContent = (+t2.value).toFixed(1);
    f2.disabled = t2.disabled = join.disabled = !use2.checked;
    var other = ans.value === A ? P : A;
    lines.innerHTML = '1. ' + t('if','만약') + ' ' + fname(f1.value) + ' ≥ ' + (+t1.value).toFixed(1) +
      (use2.checked ? ' ' + (join.value === 'and' ? t('and','그리고') : t('or','또는')) + ' ' + fname(f2.value) + ' ≥ ' + (+t2.value).toFixed(1) : '') +
      ' → <b>' + ans.value + '</b><br>2. ' + t('else','아니면') + ' → <b>' + other + '</b>';
    pl.clear(); pl.shade(shadeBy(function(x, y){ return CH.ruleNow(x, y).label; }), 10); pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    var pred = B.map(function(p){ return CH.ruleNow(p[0], p[1]).label; });
    drawSet(pl, B, run ? pred : null, {size: 7});
    if(run){
      var ok = Math.round(acc(pred, B) * 12);
      out.className = 'out insight ' + (ok === 12 ? 'g' : 'r');
      out.innerHTML = ok === 12 ? t('r11g','12개 모두 맞았어요. 규칙이 첫 장바구니를 깔끔하게 나눴어요.') : t('r11r','12개 중 {n}개 맞았어요. 기준값을 옮겨 보세요.').replace('{n}', ok);
      bins.innerHTML = '';
      var ba = TM.el('div', {'class':'bin'}, [TM.el('b', {text: A + ' ' + t('bin','바구니')})]), bp = TM.el('div', {'class':'bin'}, [TM.el('b', {text: P + ' ' + t('bin','바구니')})]);
      bins.appendChild(ba); bins.appendChild(bp);
      B.forEach(function(p, i){ setTimeout(function(){ (pred[i] === A ? ba : bp).appendChild(TM.el('span', {'class':'fruit ' + kind(p[2]) + (pred[i] !== p[2] ? ' bad' : ''), title: p[2]})); }, 90 * i); });
    }
  }
  [f1, t1, ans, use2, join, f2, t2].forEach(function(e){ e.addEventListener('input', function(){ draw(false); }); });
  TM.$('.go', root).addEventListener('click', function(){ draw(true); });
  draw(false);
  /* ② 판정 이유 따라가기 */
  var r2 = TM.$('#lab-why'); if(!r2) return;
  var cv2 = TM.$('canvas', r2), pl2 = TM.plane(cv2), why = TM.$('.out', r2), sel = 0;
  function draw2(){
    pl2.clear(); pl2.shade(shadeBy(function(x, y){ return CH.ruleNow(x, y).label; }), 10); pl2.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    drawSet(pl2, B, null, {size: 7, ring: function(p, i){ return i === sel ? '#d69e00' : null; }});
    var p = B[sel], res = CH.ruleNow(p[0], p[1]);
    why.innerHTML = t('why1','이 과일(붉은 정도 {r}, 길쭉한 정도 {e})은 주문서 <b>{line}번 줄</b> 때문에 <b>{lab}</b>(으)로 판정됐어요.')
      .replace('{r}', p[0].toFixed(2)).replace('{e}', p[1].toFixed(2)).replace('{line}', res.hit ? 1 : 2).replace('{lab}', res.label);
  }
  cv2.addEventListener('click', function(e){
    var xy = TM.canvasXY(cv2, e), best = 0, bd = 1e9;
    B.forEach(function(p, i){ var dx = pl2.X(p[0]) - xy[0], dy = pl2.Y(p[1]) - xy[1], d = dx*dx + dy*dy; if(d < bd){ bd = d; best = i; } });
    sel = best; draw2();
  });
  TM.$('.next', r2).addEventListener('click', function(){ sel = (sel + 1) % B.length; draw2(); });
  [f1, t1, ans, use2, join, f2, t2].forEach(function(e){ e.addEventListener('input', draw2); });
  draw2();
};

/* ── 1-2 예외 조항 ── */
var CL = [
  {txt:'붉은 정도 < 0.25이고 길쭉한 정도 < 0.42면 사과', c:function(r, e){ return r < .25 && e < .42; }, a:A, f:'초록 사과'},
  {txt:'0.3 ≤ 붉은 정도 < 0.43이고 길쭉한 정도 < 0.42면 사과', c:function(r, e){ return r >= .3 && r < .43 && e < .42; }, a:A, f:'노란 사과'},
  {txt:'붉은 정도 ≥ 0.6이고 길쭉한 정도 ≥ 0.55면 배', c:function(r, e){ return r >= .6 && e >= .55; }, a:P, f:'붉은빛 배'},
  {txt:'0.4 ≤ 붉은 정도 < 0.52이고 길쭉한 정도 < 0.36면 배', c:function(r, e){ return r >= .4 && r < .52 && e < .36; }, a:P, f:'둥근 배'},
  {txt:'붉은 정도 ≥ 0.72면 사과', c:function(r, e){ return r >= .72; }, a:A, f:'아주 붉은 사과'},
  {txt:'길쭉한 정도 < 0.34면 사과', c:function(r, e){ return e < .34; }, a:A, f:'동그란 사과'}
];
CH.CL = CL;
function judge(order, r, e){
  for(var i = 0; i < order.length; i++) if(order[i].c(r, e)) return order[i].a;
  return r >= .5 ? A : P;
}
CH.judge = judge;
CH.clauses = function(){
  var root = TM.$('#lab-clause'); if(!root) return;
  var k = 0, cv = TM.$('canvas.pl', root), pl = TM.plane(cv), ch = TM.$('canvas.chart', root), cx = ch.getContext('2d');
  var list = TM.$('.clist', root), heads = TM.$('.heads', root), out = TM.$('.out', root), hist = [];
  function order(){ return CL.slice(0, k).reverse(); }
  function draw(){
    var od = order(), pred = M.map(function(p){ return judge(od, p[0], p[1]); }), a = acc(pred, M);
    hist[k] = a;
    pl.clear(); pl.shade(shadeBy(function(x, y){ return judge(od, x, y); }), 8); pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    drawSet(pl, M, pred, {size: 4});
    list.innerHTML = od.map(function(c, i){ return '<li>' + t('but','단,') + ' ' + c.txt + ' <span class="small">(' + c.f + ')</span></li>'; }).join('') + '<li>' + t('base','붉은 정도 ≥ 0.5면 사과, 아니면 배') + '</li>';
    heads.textContent = 1 + 2 * k;
    /* 꺾은선 */
    cx.fillStyle = '#fbfaf5'; cx.fillRect(0, 0, ch.width, ch.height);
    cx.strokeStyle = '#1f2a52'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(30, 10); cx.lineTo(30, ch.height - 24); cx.lineTo(ch.width - 8, ch.height - 24); cx.stroke();
    cx.font = '11px Galmuri11, monospace'; cx.fillStyle = '#46507a';
    var X = function(i){ return 30 + i * (ch.width - 50) / 6; }, Y = function(v){ return ch.height - 24 - (v - .5) / .5 * (ch.height - 40); };
    [.5, .75, 1].forEach(function(v){ cx.fillText(Math.round(v*100) + '%', 0, Y(v) + 4); });
    for(var i = 0; i <= 6; i++) cx.fillText(i, X(i) - 3, ch.height - 8);
    cx.strokeStyle = '#d69e00'; cx.lineWidth = 3; cx.beginPath();
    hist.forEach(function(v, i){ if(v == null) return; if(i === 0) cx.moveTo(X(i), Y(v)); else cx.lineTo(X(i), Y(v)); }); cx.stroke();
    hist.forEach(function(v, i){ if(v == null) return; cx.fillStyle = '#d69e00'; cx.fillRect(X(i) - 4, Y(v) - 4, 8, 8); });
    var msg = k === 0 ? t('c0','규칙 1줄. 장날 과일 80개 중 {n}개를 맞혔어요.') : k < 5 ? t('c1','조항 {k}개. 정답률 {a}. 낯선 과일이 하나씩 제자리를 찾아요.') : t('c5','조항 {k}개. 정답률 {a}. 조항을 더했는데 오히려 떨어졌어요. 조항끼리 부딪쳤어요.');
    out.className = 'out insight ' + (k >= 5 ? 'a' : k === 0 ? 'r' : 'g');
    out.innerHTML = msg.replace('{n}', Math.round(a * 80)).replace('{k}', k).replace('{a}', TM.pct(a));
    CH.lastAcc = a;
  }
  TM.$('.add', root).addEventListener('click', function(){ if(k < 6){ k++; draw(); } if(k === 6) TM.$('.add', root).disabled = true; });
  TM.$('.reset', root).addEventListener('click', function(){ k = 0; hist = []; TM.$('.add', root).disabled = false; draw(); });
  draw();
  /* ② 조항 순서 */
  var r2 = TM.$('#lab-order'); if(!r2) return;
  var up = false, cv2 = TM.$('canvas', r2), pl2 = TM.plane(cv2), o2 = TM.$('.out', r2);
  function ord2(){ var o = CL.slice(0, 6).reverse(); if(up){ o.splice(o.indexOf(CL[2]), 1); o.unshift(CL[2]); } return o; }
  function draw2(){
    var base = CL.slice(0, 6).reverse(), od = ord2();
    var p0 = M.map(function(p){ return judge(base, p[0], p[1]); }), p1 = M.map(function(p){ return judge(od, p[0], p[1]); });
    pl2.clear(); pl2.shade(shadeBy(function(x, y){ return judge(od, x, y); }), 8); pl2.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    drawSet(pl2, M, p1, {size: 4, ring: function(p, i){ return p0[i] !== p1[i] ? '#d69e00' : null; }});
    var changed = p0.filter(function(v, i){ return v !== p1[i]; }).length;
    o2.className = 'out insight ' + (up ? 'g' : 'a');
    o2.innerHTML = (up ? t('o1','“붉은빛 배” 조항을 맨 위로 올렸어요. 판정이 바뀐 과일 {c}개(노란 고리), 정답률 {a}.') : t('o0','지금 순서: 새 조항이 맨 위. 정답률 {a}.')).replace('{c}', changed).replace('{a}', TM.pct(acc(p1, M)));
    TM.$('.swap', r2).setAttribute('aria-pressed', up);
  }
  TM.$('.swap', r2).addEventListener('click', function(){ up = !up; draw2(); });
  draw2();
};

/* ── 1-3 기록 쌓기 ── */
CH.records = function(){
  var root = TM.$('#lab-records'); if(!root) return;
  var cv = TM.$('canvas', root), pl = TM.plane(cv), sl = TM.$('input', root), lab = TM.$('.nlab', root), out = TM.$('.out', root);
  var steps = [0, 10, 20, 50, 100, 200];
  function draw(){
    var n = steps[+sl.value], part = D.order.slice(0, n).map(function(i){ return L[i]; });
    lab.textContent = n;
    pl.clear();
    if(n >= 5) pl.shade(shadeBy(knnFn(part, 5)), 10);
    pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    drawSet(pl, part, null, {size: 4});
    if(n >= 5){
      var pred = M.map(function(p){ return TM.knn(part, p[0], p[1], 5).label; }), a = acc(pred, M);
      out.className = 'out insight ' + (n < 50 ? 'a' : 'g');
      out.innerHTML = (n < 50 ? t('rec0','기록 {n}줄. 장날 정답률 {a}. 기록이 적어 경계가 흔들려요.') : t('rec1','기록 {n}줄. 장날 정답률 {a}. 사람이 규칙을 한 줄도 쓰지 않았는데 경계가 생겼어요.')).replace('{n}', n).replace('{a}', TM.pct(a));
    } else { out.className = 'out insight'; out.textContent = t('rec_', '기록을 넣어 보세요. 5줄이 넘으면 바닥이 물들기 시작해요.'); }
  }
  sl.addEventListener('input', draw); TM.$('.add10', root).addEventListener('click', function(){ sl.value = Math.min(5, +sl.value + 1); draw(); });
  draw();
  /* ② 규칙 대 기록 */
  var r2 = TM.$('#lab-versus'); if(!r2) return;
  TM.$('.go', r2).addEventListener('click', function(){
    var od = CL.slice(0, 6).reverse();
    var pr = M.map(function(p){ return judge(od, p[0], p[1]); }), pk = M.map(function(p){ return TM.knn(L, p[0], p[1], 5).label; });
    var ar = acc(pr, M), ak = acc(pk, M);
    TM.$('.br .v', r2).textContent = TM.pct(ar); TM.$('.br i', r2).style.width = (ar*100) + '%';
    TM.$('.bk .v', r2).textContent = TM.pct(ak); TM.$('.bk i', r2).style.width = (ak*100) + '%';
    var grid = TM.$('.grid', r2); grid.innerHTML = '';
    M.forEach(function(p, i){ grid.appendChild(TM.el('span', {'class':'cell', title:p[2] + ' · ' + t('rule','규칙') + ' ' + (pr[i] === p[2] ? '○' : '×') + ' · ' + t('rec','기록') + ' ' + (pk[i] === p[2] ? '○' : '×'), style:'background:' + (pr[i] === p[2] && pk[i] === p[2] ? '#2b6b4c' : pk[i] === p[2] ? '#2f5d9a' : pr[i] === p[2] ? '#8a6a1f' : '#6b2323')})); });
    var o = TM.$('.out', r2); o.className = 'out insight g';
    o.innerHTML = t('vs1','규칙 7줄 {a} 대 기록 200줄 {b}. 사람이 쓴 규칙보다 기록이 낯선 과일을 더 잘 맞혔어요.').replace('{a}', TM.pct(ar)).replace('{b}', TM.pct(ak));
  });
};

/* ── 1-4 기록 결정 ── */
CH.verdict = function(){
  var root = TM.$('#lab-verdict'); if(!root) return;
  var cv = TM.$('canvas', root), pl = TM.plane(cv), out = TM.$('.out', root), k = 5, nf = [0.55, 0.42], drag = false;
  var accOut = TM.$('#lab-k .out');
  function draw(){
    var res = TM.knn(L, nf[0], nf[1], k);
    pl.clear(); pl.shade(shadeBy(knnFn(L, k)), 8); pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    drawSet(pl, L, null, {size: 3});
    res.nb.forEach(function(p){ pl.line(nf[0], nf[1], p[0], p[1], '#d69e00', 2, [4, 3]); });
    pl.point(nf[0], nf[1], 'new', {size: 7});
    var far = Math.sqrt(Math.pow(res.nb[0][0]-nf[0], 2) + Math.pow(res.nb[0][1]-nf[1], 2));
    var v = res.votes; out.className = 'out insight ' + (far > .15 ? 'r' : 'g');
    out.innerHTML = far > .15 ? t('far','근처에 기록이 없어요. 가장 가까운 기록도 {d}만큼 떨어져 있어 판단 근거가 약해요. (판정: {l})').replace('{d}', far.toFixed(2)).replace('{l}', res.label)
      : t('vote','가까운 기록 {k}개 중 사과 {a}, 배 {p} → <b>{l}</b>').replace('{k}', k).replace('{a}', v[A]||0).replace('{p}', v[P]||0).replace('{l}', res.label);
    if(accOut){
      var pred = M.map(function(p){ return TM.knn(L, p[0], p[1], k).label; });
      accOut.className = 'out insight ' + (k === 1 ? 'a' : 'g');
      accOut.innerHTML = t('kacc','이웃 {k}명 → 장날 정답률 {a}.').replace('{k}', k).replace('{a}', TM.pct(acc(pred, M))) + (k === 1 ? ' ' + t('k1','이웃 하나만 보면 기록 한 줄에 휘둘려 경계가 섬처럼 들쭉날쭉해요.') : '');
    }
  }
  function move(e){ if(!drag) return; e.preventDefault(); var xy = TM.canvasXY(cv, e); nf = [Math.max(0, Math.min(1, pl.ix(xy[0]))), Math.max(0, Math.min(1, pl.iy(xy[1])))]; draw(); }
  cv.addEventListener('mousedown', function(e){ drag = true; move(e); }); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', function(){ drag = false; });
  cv.addEventListener('touchstart', function(e){ drag = true; move(e); }, {passive:false}); cv.addEventListener('touchmove', move, {passive:false}); cv.addEventListener('touchend', function(){ drag = false; });
  cv.setAttribute('tabindex', '0');
  cv.addEventListener('keydown', function(e){
    var d = {ArrowLeft:[-.02,0], ArrowRight:[.02,0], ArrowUp:[0,.02], ArrowDown:[0,-.02]}[e.key]; if(!d) return;
    e.preventDefault(); nf = [Math.max(0, Math.min(1, nf[0]+d[0])), Math.max(0, Math.min(1, nf[1]+d[1]))]; draw();
  });
  TM.$$('#lab-k [data-k]').forEach(function(b){ b.addEventListener('click', function(){ k = +b.getAttribute('data-k'); TM.$$('#lab-k [data-k]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); draw(); }); });
  var corner = TM.$('#lab-far .go'); if(corner) corner.addEventListener('click', function(){ nf = [0.95, 0.95]; draw(); cv.scrollIntoView({behavior:'smooth', block:'center'}); });
  draw();
};

/* ── 1-5 무리 짓기 ── */
CH.cluster = function(){
  var root = TM.$('#lab-label'); if(!root) return;
  var cv = TM.$('canvas', root), pl = TM.plane(cv), on = true, nk = 2, cent = null, asg = null, step = 0;
  var COL = ['#d6449a', '#3b7be0', '#d69e00'], out = TM.$('#lab-kmeans .out'), out3 = TM.$('#lab-overlay .out');
  function init(){ cent = D.kinit.slice(0, nk).map(function(i){ return [L[i][0], L[i][1]]; }); asg = null; step = 0; }
  function assign(){ asg = L.map(function(p){ var b = 0, bd = 1e9; cent.forEach(function(c, j){ var d = Math.pow(p[0]-c[0], 2) + Math.pow(p[1]-c[1], 2); if(d < bd){ bd = d; b = j; } }); return b; }); }
  function update(){ var moved = 0; cent = cent.map(function(c, j){ var s = [0, 0, 0]; L.forEach(function(p, i){ if(asg[i] === j){ s[0] += p[0]; s[1] += p[1]; s[2]++; } }); if(!s[2]) return c; var n = [s[0]/s[2], s[1]/s[2]]; moved += Math.abs(n[0]-c[0]) + Math.abs(n[1]-c[1]); return n; }); return moved; }
  function draw(){
    pl.clear(); pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    L.forEach(function(p, i){ pl.point(p[0], p[1], on ? kind(p[2]) : 'gray', {size: 4, fill: (!on && asg) ? COL[asg[i]] : null}); });
    if(cent && !on) cent.forEach(function(c, j){ pl.point(c[0], c[1], 'new', {size: 8, fill: COL[j]}); });
    TM.$('.tog', root).setAttribute('aria-pressed', on);
  }
  function match(){
    var tab = []; for(var j = 0; j < nk; j++) tab.push({});
    L.forEach(function(p, i){ tab[asg[i]][p[2]] = (tab[asg[i]][p[2]]||0) + 1; });
    var s = 0; tab.forEach(function(r){ s += Math.max(r[A]||0, r[P]||0); });
    return {tab: tab, rate: s / L.length};
  }
  TM.$('.tog', root).addEventListener('click', function(){ on = !on; draw(); });
  TM.$$('#lab-kmeans [data-nk]').forEach(function(b){ b.addEventListener('click', function(){ nk = +b.getAttribute('data-nk'); TM.$$('#lab-kmeans [data-nk]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); init(); on = false; draw(); out.className = 'out insight'; out.textContent = t('km0','깃발 {k}개를 놓았어요. [한 단계씩]을 눌러 보세요.').replace('{k}', nk); }); });
  function one(){
    if(!cent) init(); on = false; assign(); var mv = update(); step++; draw();
    out.className = 'out insight ' + (mv < 1e-6 ? 'g' : 'a');
    out.innerHTML = (mv < 1e-6 ? t('km2','{s}단계: 깃발이 더 움직이지 않아요. 무리 짓기가 끝났어요.') : t('km1','{s}단계: 가까운 깃발로 점을 나누고, 깃발을 무리 한가운데로 옮겼어요.')).replace('{s}', step);
    return mv;
  }
  TM.$('#lab-kmeans .one').addEventListener('click', one);
  TM.$('#lab-kmeans .all').addEventListener('click', function(){ for(var i = 0; i < 30; i++){ if(one() < 1e-6) break; } });
  var ov = TM.$('#lab-overlay .go');
  if(ov) ov.addEventListener('click', function(){
    if(!asg){ init(); for(var i = 0; i < 30; i++){ assign(); if(update() < 1e-6) break; } assign(); }
    var m = match(); on = true; draw();
    L.forEach(function(p, i){ pl.point(p[0], p[1], kind(p[2]), {size: 4, ring: COL[asg[i]]}); });
    out3.className = 'out insight g';
    out3.innerHTML = m.tab.map(function(r, j){ var n = (r[A]||0) + (r[P]||0), big = (r[A]||0) >= (r[P]||0) ? A : P; return t('ov1','무리 {j}: {n}개 중 {big} {p}').replace('{j}', j+1).replace('{n}', n).replace('{big}', big).replace('{p}', TM.pct(Math.max(r[A]||0, r[P]||0)/n)); }).join(' · ') + '<br>' + t('ov2','무리와 이름 일치율 {r}. 기계는 묶기만 했고, “사과 무리”라는 이름은 우리가 붙였어요.').replace('{r}', TM.pct(m.rate));
  });
  init(); draw();
};

/* ── 1-6 소환 골렘 볼트 (5×5 격자 Q-러닝) ── */
var OIL = ['1,2', '3,1'], WALL = ['2,2', '2,3', '3,3'], MOV = [[0,1],[1,0],[0,-1],[-1,0]];
function qrun(R, episodes, eps, seed){
  var rng = TM.rng(seed || 101), Q = {}, key = function(x, y){ return x + ',' + y; };
  var q = function(s){ return Q[s] || (Q[s] = [0, 0, 0, 0]); };
  var arg = function(a){ var b = 0; for(var i = 1; i < 4; i++) if(a[i] > a[b]) b = i; return b; };
  var stepTo = function(s, a){ var p = s.split(',').map(Number), nx = p[0] + MOV[a][0], ny = p[1] + MOV[a][1], k2 = key(nx, ny); return (nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && WALL.indexOf(k2) < 0) ? k2 : s; };
  var dist = function(s){ var p = s.split(',').map(Number); return (4 - p[0]) + (4 - p[1]); };
  var scores = [];
  for(var ep = 0; ep < episodes; ep++){
    var s = '0,0', tot = 0;
    for(var st = 0; st < 80; st++){
      var a = rng() < eps ? Math.floor(rng() * 4) : arg(q(s)), n = stepTo(s, a);
      var r = (R.step || 0) + (OIL.indexOf(n) >= 0 ? (R.oil || 0) : 0);
      if(R.near && dist(n) < dist(s)) r += R.near;
      var done = n === '4,4'; if(done) r += (R.goal || 0);
      var qs = q(s); qs[a] += 0.5 * (r + (done ? 0 : 0.9 * Math.max.apply(null, q(n))) - qs[a]); tot += r; s = n;
      if(done) break;
    }
    scores.push(tot);
  }
  var path = ['0,0'], s2 = '0,0';
  for(var i = 0; i < 30; i++){ s2 = stepTo(s2, arg(q(s2))); path.push(s2); if(s2 === '4,4') break; }
  return {Q: Q, path: path, scores: scores, arg: arg};
}
CH.qrun = qrun;
CH.golem = function(){
  var root = TM.$('#lab-golem'); if(!root) return;
  var cv = TM.$('canvas', root), cx = cv.getContext('2d'), out = TM.$('.out', root), rep = TM.$('.report', root), eps = 0.1, total = 0, res = null, anim = null;
  var exOut = TM.$('#lab-explore .out');
  function R(){ var o = {}; TM.$$('[data-r]', root).forEach(function(b){ if(b.getAttribute('aria-pressed') === 'true'){ var k = b.getAttribute('data-r'); o[k] = +b.getAttribute('data-v'); } }); return o; }
  var C = 72, O = 8;
  function cell(x, y){ return [O + x*C, O + (4-y)*C]; }
  function board(pathUpto){
    cx.fillStyle = '#fbfaf5'; cx.fillRect(0, 0, cv.width, cv.height);
    for(var x = 0; x < 5; x++) for(var y = 0; y < 5; y++){
      var p = cell(x, y), k = x + ',' + y;
      cx.fillStyle = (x + y) % 2 ? '#3b2f22' : '#45372a'; cx.fillRect(p[0], p[1], C-2, C-2);
      if(WALL.indexOf(k) >= 0){ cx.fillStyle = '#6b6f7e'; cx.fillRect(p[0]+8, p[1]+8, C-18, C-18); cx.fillStyle = '#9aa0b8'; cx.fillRect(p[0]+14, p[1]+14, 14, 10); cx.fillRect(p[0]+34, p[1]+30, 18, 12); }
      if(OIL.indexOf(k) >= 0){ cx.fillStyle = '#1b1b1b'; cx.beginPath(); cx.ellipse(p[0]+C/2, p[1]+C/2, 22, 14, 0, 0, Math.PI*2); cx.fill(); cx.fillStyle = '#5a3cff55'; cx.beginPath(); cx.ellipse(p[0]+C/2-6, p[1]+C/2-3, 8, 4, 0, 0, Math.PI*2); cx.fill(); }
      if(k === '4,4'){ cx.fillStyle = '#8b5a2b'; cx.fillRect(p[0]+6, p[1]+18, C-14, 10); cx.fillRect(p[0]+6, p[1]+44, C-14, 10); cx.fillStyle = '#ffd166'; cx.font = '12px Galmuri11, monospace'; cx.fillText(t('shelf','선반'), p[0]+18, p[1]+40); }
      if(res && WALL.indexOf(k) < 0 && k !== '4,4'){
        var qs = res.Q[k]; if(qs && Math.max.apply(null, qs.map(Math.abs)) > 1e-9){
          var a = res.arg(qs), cxp = p[0]+C/2, cyp = p[1]+C/2, d = MOV[a];
          cx.strokeStyle = '#ffd166'; cx.fillStyle = '#ffd166'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(cxp - d[0]*14, cyp + d[1]*14); cx.lineTo(cxp + d[0]*14, cyp - d[1]*14); cx.stroke();
          cx.beginPath(); cx.arc(cxp + d[0]*16, cyp - d[1]*16, 4, 0, Math.PI*2); cx.fill();
        }
      }
    }
    if(res && pathUpto != null){
      var pts = res.path.slice(0, pathUpto + 1);
      cx.strokeStyle = '#5befa5'; cx.lineWidth = 4; cx.beginPath();
      pts.forEach(function(s, i){ var q = s.split(',').map(Number), c = cell(q[0], q[1]); if(i) cx.lineTo(c[0]+C/2, c[1]+C/2); else cx.moveTo(c[0]+C/2, c[1]+C/2); }); cx.stroke();
      var last = pts[pts.length-1].split(',').map(Number), lc = cell(last[0], last[1]);
      cx.fillStyle = '#c9a24a'; cx.fillRect(lc[0]+20, lc[1]+16, 30, 30); cx.fillStyle = '#5befa5'; cx.fillRect(lc[0]+30, lc[1]+24, 10, 8); cx.fillStyle = '#6b6f7e'; cx.fillRect(lc[0]+22, lc[1]+46, 8, 6); cx.fillRect(lc[0]+40, lc[1]+46, 8, 6);
    } else { var c0 = cell(0, 0); cx.fillStyle = '#c9a24a'; cx.fillRect(c0[0]+20, c0[1]+16, 30, 30); cx.fillStyle = '#5befa5'; cx.fillRect(c0[0]+30, c0[1]+24, 10, 8); }
  }
  function play(){
    clearInterval(anim); var i = 0;
    anim = setInterval(function(){ if(!res){ clearInterval(anim); return; } board(i); i++; if(i >= res.path.length){ clearInterval(anim); } }, 120);
  }
  function train(n){
    total += n; res = qrun(R(), total, eps, 101);
    var arrived = res.path[res.path.length-1] === '4,4', steps = res.path.length - 1, oil = res.path.filter(function(s){ return OIL.indexOf(s) >= 0; }).length;
    var rr = R(), loop = !arrived && rr.near;
    rep.innerHTML = t('rep','삐빅. 연습 {n}번. {msg} 보고 끝.').replace('{n}', total).replace('{msg}', arrived ? t('rep1','걸음 {s}, 기름통 {o}번.').replace('{s}', steps).replace('{o}', oil) : t('rep0','선반 도착 못 함.'));
    out.className = 'out insight ' + (arrived && !oil ? 'g' : loop ? 'r' : 'a');
    out.innerHTML = arrived ? (oil ? t('g1','도착했어요. 그런데 기름통을 {o}번 밟았어요. 기름통에 벌이 없으니 상관없다고 배운 거예요.').replace('{o}', oil) : t('g0','기름통을 피해 {s}걸음 만에 선반에 도착해요.').replace('{s}', steps))
      : loop ? t('g2','선반 앞에서 왔다 갔다만 해요. 상을 준 건 “도착”이 아니라 “가까이 가기”였어요. (보상 꼼수)') : t('g3','아직 선반을 찾지 못했어요. 상이 선반에만 있어서, 우연히 한 번 닿기 전까지는 아무것도 배우지 못해요.');
    var ov = TM.$('.overfit-cameo', root); if(ov) ov.style.display = loop ? 'grid' : 'none';
    play();
    return {arrived: arrived, steps: steps};
  }
  TM.$$('[data-r]', root).forEach(function(b){ b.addEventListener('click', function(){ b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); clearInterval(anim); total = 0; res = null; board(null); rep.textContent = t('rep_','삐빅. 규칙이 바뀌었어요. 연습 0번부터 다시. 보고 끝.'); }); });
  TM.$('.t1', root).addEventListener('click', function(){ train(1); });
  TM.$('.t50', root).addEventListener('click', function(){ train(50); });
  TM.$('.reset', root).addEventListener('click', function(){ clearInterval(anim); total = 0; res = null; board(null); });
  board(null);
  /* ② 가끔 새로 시도하기 */
  TM.$$('#lab-explore [data-eps]').forEach(function(b){ b.addEventListener('click', function(){
    eps = +b.getAttribute('data-eps');
    TM.$$('#lab-explore [data-eps]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
    var r1 = qrun({goal: 10}, 50, eps, 101), ok = r1.path[r1.path.length-1] === '4,4';
    exOut.className = 'out insight ' + (ok ? 'g' : 'r');
    exOut.innerHTML = t('ex','새로 시도 {p}, 상은 선반 +10만, 연습 50번 → {m}').replace('{p}', TM.pct(eps)).replace('{m}', ok ? t('ex1','선반을 찾았어요({s}걸음).').replace('{s}', r1.path.length-1) : t('ex0','한 번도 선반에 닿지 못해 늘 같은 방향만 고집해요.'));
    var rep2 = TM.$('#lab-explore .report'); if(rep2) rep2.innerHTML = t('rep','삐빅. 연습 {n}번. {msg} 보고 끝.').replace('{n}', 50).replace('{msg}', ok ? t('rep1','걸음 {s}, 기름통 {o}번.').replace('{s}', r1.path.length-1).replace('{o}', 0) : t('rep0','선반 도착 못 함.'));
  }); });
  /* ③ 세 배움 분류하기 */
  TM.$$('#lab-sort .case').forEach(function(c){
    TM.$$('button', c).forEach(function(b){ b.addEventListener('click', function(){
      var ok = b.getAttribute('data-k') === c.getAttribute('data-a');
      TM.$$('button', c).forEach(function(x){ x.disabled = true; });
      b.classList.add(ok ? 'on' : 'no'); c.classList.add(ok ? 'ok' : 'bad');
      var n = TM.$$('#lab-sort .case.ok').length, all = TM.$$('#lab-sort .case').length, done = TM.$$('#lab-sort .case.ok, #lab-sort .case.bad').length;
      var o = TM.$('#lab-sort .out'); o.className = 'out insight ' + (done === all ? 'g' : ''); o.textContent = t('sort','{d}/{a} 분류, 맞힘 {n}').replace('{d}', done).replace('{a}', all).replace('{n}', n);
    }); });
  });
};

/* ── 1-7 엉터리 장부 ── */
CH.noise = function(){
  var root = TM.$('#lab-noise'); if(!root) return;
  var cv = TM.$('canvas', root), pl = TM.plane(cv), sl = TM.$('input', root), lab = TM.$('.nlab', root), out = TM.$('.out', root), rep = TM.$('.report', root);
  var steps = [0, 10, 20, 30, 50];
  function data(fr){ var flip = D.flips[fr] || []; return L.map(function(p, i){ return flip.indexOf(i) >= 0 ? [p[0], p[1], p[2] === A ? P : A, p[3]] : p; }); }
  function draw(){
    var fr = steps[+sl.value], dd = data(String(fr)); lab.textContent = fr + '%';
    var pred = M.map(function(p){ return TM.knn(dd, p[0], p[1], 5).label; }), a = acc(pred, M);
    pl.clear(); pl.shade(shadeBy(knnFn(dd, 5)), 8); pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →'); drawSet(pl, dd, null, {size: 3});
    rep.innerHTML = t('nrep','삐빅. 뒤섞기 {f}%. 장날 정답률 {a}. 보고 끝.').replace('{f}', fr).replace('{a}', TM.fmt(a, 3));
    out.className = 'out insight ' + (fr >= 30 ? 'r' : fr ? 'a' : 'g');
    out.innerHTML = fr === 0 ? t('n0','깨끗한 장부예요.') : fr < 30 ? t('n1','이웃 다섯이 투표해서 잘못 붙은 이름 몇 개쯤은 버텨요. 하지만 경계 곳곳에 얼룩이 생겼어요.') : t('n2','30%가 넘자 투표로도 못 버텨요. 기계는 기록대로 배워요.');
  }
  sl.addEventListener('input', draw); draw();
  var r2 = TM.$('#lab-bias'); if(!r2) return;
  var cv2 = TM.$('canvas', r2), pl2 = TM.plane(cv2), b = false, o2 = TM.$('.out', r2);
  function draw2(){
    var dd = b ? L.filter(function(p){ return p[2] === P || p[3] === 'common_apple'; }) : L;
    var ga = M.filter(function(p){ return p[3] === 'green_apple'; }), pred = ga.map(function(p){ return TM.knn(dd, p[0], p[1], 5).label; });
    pl2.clear(); pl2.shade(shadeBy(knnFn(dd, 5)), 8); pl2.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →'); drawSet(pl2, dd, null, {size: 3});
    ga.forEach(function(p, i){ pl2.point(p[0], p[1], 'apple', {size: 7, fill: '#7be07b', cross: pred[i] !== A}); });
    var ok = pred.filter(function(v){ return v === A; }).length;
    o2.className = 'out insight ' + (b ? 'r' : 'g');
    o2.innerHTML = t('b0','초록 사과 {n}개 중 {k}개를 사과로 맞혔어요.').replace('{n}', ga.length).replace('{k}', ok) + (b ? ' ' + t('b1','장부에 붉은 사과만 있으니, 초록 사과 근처에는 배 기록만 남았어요.') : '');
    TM.$('.tog', r2).setAttribute('aria-pressed', b);
  }
  TM.$('.tog', r2).addEventListener('click', function(){ b = !b; draw2(); }); draw2();
};

/* ── 1-7 보스전 ── */
CH.boss = function(){
  var root = TM.$('#boss-ledger'); if(!root) return;
  var tb = TM.$('tbody', root), heads = TM.$('.heads'), hint = 0, rows = D.bossRows.map(function(r){ return {r:r, del:false}; }), leak = false;
  var cv = TM.$('canvas', root), pl = TM.plane(cv), msg = TM.$('.out', root);
  function badLeft(){ return rows.filter(function(x){ return x.r[4] && !x.del; }).length; }
  function draw(sel){
    tb.innerHTML = '';
    rows.forEach(function(x, i){
      var tr = TM.el('tr', {'class': x.del ? 'del' : ''}, [
        TM.el('td', {text: i + 1}), TM.el('td', {'class':'num', text: x.r[0]}), TM.el('td', {'class':'num', text: x.r[1]}), TM.el('td', {text: x.r[2]}),
        TM.el('td', {}, [TM.el('button', {'class':'btn', type:'button', text: x.del ? t('undo','되돌리기') : t('del','지우기'), onclick: function(){ x.del = !x.del; if(x.del && !x.r[4]){ msg.className = 'out insight a'; msg.textContent = t('fine','이 기록은 멀쩡해요. 되돌려 두세요.'); } else { msg.className = 'out insight'; msg.textContent = ''; } draw(i); }})])
      ]);
      tr.addEventListener('mouseenter', function(){ dot(i); });
      tb.appendChild(tr);
    });
    var n = badLeft(); if(heads) heads.textContent = n;
    var weak = TM.$('.boss .weak'); if(weak && n === 0) weak.textContent = t('weak','약점: 깨끗한 기록 (공개!)');
    dot(sel);
  }
  function dot(sel){
    pl.clear(); pl.axes(t('red','붉은 정도') + ' →', t('elo','길쭉한 정도') + ' →');
    rows.forEach(function(x, i){ if(x.del) return; var rr = Math.min(1, x.r[0]); pl.point(rr, x.r[1], kind(x.r[2]), {size: 6, ring: i === sel ? '#d69e00' : (x.r[0] > 1 ? '#ff2d2d' : null)}); });
  }
  TM.$('.hint', root).addEventListener('click', function(){
    var H = [t('h1','이름과 위치가 어울리지 않는 점을 찾아봐.'), t('h2','똑같은 줄이 두 번 있어.'), t('h3','0~1을 벗어난 값이 있어.')];
    msg.className = 'out insight a'; msg.textContent = H[Math.min(hint, 2)]; hint++;
  });
  var lk = TM.$('#duel .leak'); if(lk) lk.addEventListener('click', function(){ leak = !leak; lk.setAttribute('aria-pressed', leak); });
  draw(-1);
  /* 대결 */
  TM.duel(TM.$('#duel'), {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){
      var mine = L.concat(rows.filter(function(x){ return !x.del; }).map(function(x){ return [Math.min(1.5, x.r[0]), x.r[1], x.r[2]]; }));
      if(leak) mine = mine.concat(M);
      var f = acc(M.map(function(p){ return TM.knn(mine, p[0], p[1], 5).label; }), M);
      var r = acc(M.map(function(p){ return TM.knn(D.overfit, p[0], p[1], 1).label; }), M);
      return {f: f, r: r, foul: leak};
    },
    fmt: function(v){ return TM.fmt(v, 3); },
    verdicts: {
      F: t('vF','박사: “하하하! 기록은 많은 것보다 바른 것이 먼저다. 초파리 승!”'),
      R: t('vR','박사: “음… 이번엔 주판봇 승. 장부를 다시 살펴보자.”'),
      D: t('vD','박사: “둘 다 장부가 더럽다. 무승부!”'),
      X: t('vX','박사: “장날 과일을 장부에 넣었군. 시험지를 미리 본 셈이야. 실격!”')
    },
    announce: function(res){ return t('ann','주판봇: “초파리 {f}, 주판봇 {r}. 차이 {d}. 데이터가 그렇게 말하고 있어요… 보고 끝.”').replace('{f}', TM.fmt(res.f, 3)).replace('{r}', TM.fmt(res.r, 3)).replace('{d}', TM.fmt(Math.abs(res.f - res.r), 3)); },
    onResult: function(code){
      var bs = TM.$('.boss .bimg'); if(bs && code === 'F' && badLeft() === 0) bs.classList.add('down');
      var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block';
    }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.rule, CH.clauses, CH.records, CH.verdict, CH.cluster, CH.golem, CH.noise, CH.boss]);
})();
