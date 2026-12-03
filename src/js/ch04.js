/* 4장 실습 모듈 — 수련 한 바퀴와 오버핏의 그림자 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var TR = D.TR, VA = D.VA, A = '사과';
var CH = window.CH04 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', bg:'#fbfaf5'};
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g){ g.x.fillStyle = C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function f3(v){ return (Math.round(v * 1000) / 1000).toFixed(3); }
var kind = function(n){ return n === A ? 'apple' : 'pear'; };
/* 판정 영역 (30×30 격자: 1 = 사과) */
function region(g, gridStr, pts, opt){
  opt = opt || {}; var pl = TM.plane(g.c); pl.clear();
  if(gridStr) pl.shade(function(x, y){ var i = Math.min(29, Math.max(0, Math.floor(x * 30))), j = Math.min(29, Math.max(0, Math.floor((1 - y) * 30)));
    return gridStr[j * 30 + i] === '1' ? 'rgba(229,72,77,.16)' : 'rgba(143,191,47,.24)'; }, 6);
  if(opt.fn) pl.shade(opt.fn, 6);
  pl.axes('붉은 정도 →', '길쭉한 정도 →');
  (opt.extra || []).forEach(function(p){ pl.point(p[0], p[1], kind(p[2]), {size:3, fill:p[2] === A ? 'rgba(229,72,77,.35)' : 'rgba(143,191,47,.4)', stroke:'rgba(27,35,64,.25)'}); });
  (pts || TR).forEach(function(p){ pl.point(p[0], p[1], kind(p[2]), {size:5, ring:opt.noisy && p[3] ? C.gold : null}); });
  return pl;
}
/* 점수 곡선 */
function curves(g, tr, va, upto, opt){
  opt = opt || {}; clear(g); var pad = 34, n = (tr || va).length, lo = opt.lo || .5, hi = 1;
  var X = function(i){ return pad + (opt.log ? Math.log(i + 1) / Math.log(n) : i / (n - 1)) * (g.W - pad - 10); }, Y = function(v){ return g.H - pad - (v - lo) / (hi - lo) * (g.H - pad - 12); };
  g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
  [.5, .6, .7, .8, .9, 1].forEach(function(v){ if(v >= lo) txt(g, v.toFixed(1), pad - 4, Y(v) + 4, C.mute, 10, 'right'); });
  (opt.ticks || [1, 10, 100, 400]).forEach(function(t){ if(t <= n) txt(g, t, X(t - 1), g.H - pad + 14, C.mute, 10, 'center'); });
  txt(g, opt.xl || '바퀴', g.W - 10, g.H - 6, C.mute, 11, 'right');
  function line(arr, col, dash){ g.x.strokeStyle = col; g.x.lineWidth = 2.5; g.x.setLineDash(dash || []); g.x.beginPath(); for(var i = 0; i < Math.min(upto, arr.length); i++){ if(i) g.x.lineTo(X(i), Y(arr[i])); else g.x.moveTo(X(i), Y(arr[i])); } g.x.stroke(); g.x.setLineDash([]); }
  if(tr) line(tr, C.ok); if(va && !opt.hideVa) line(va, C.blue, [6, 4]);
  return {X:X, Y:Y};
}
function vline(g, m, i, col){ g.x.strokeStyle = col || C.gold; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(m.X(i), 8); g.x.lineTo(m.X(i), g.H - 34); g.x.stroke(); }
function argmax(a){ var b = 0; a.forEach(function(v, i){ if(v > a[b]) b = i; }); return b; }

/* ── 4-1 ① 바퀴 돌리기 ── */
CH.laps = function(){
  var root = $('#lab-laps'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), e = 0, anim;
  function track(ang){ clear(g); var cx = g.W / 2, cy = g.H / 2, r = g.W * .38;
    g.x.strokeStyle = '#c9b48a'; g.x.lineWidth = 18; g.x.beginPath(); g.x.arc(cx, cy, r, 0, 7); g.x.stroke();
    TR.forEach(function(p, i){ var a = i / TR.length * Math.PI * 2; g.x.fillStyle = p[2] === A ? '#e5484d' : '#8fbf2f'; g.x.beginPath(); g.x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, 0, 7); g.x.fill(); });
    var bx = cx + Math.cos(ang) * r, by = cy + Math.sin(ang) * r; g.x.fillStyle = '#c9a227'; g.x.strokeStyle = C.ink; g.x.lineWidth = 2; g.x.beginPath(); g.x.arc(bx, by, 11, 0, 7); g.x.fill(); g.x.stroke(); g.x.fillStyle = '#3ddc84'; g.x.fillRect(bx - 4, by - 5, 8, 5);
    txt(g, e + '바퀴', cx, cy + 5, C.ink, 18, 'center'); }
  function draw(){ var m = curves(g2, R.bolt_tr.slice(0, 50), null, e, {ticks:[1, 10, 50], hideVa:true}); if(e) txt(g2, f2(R.bolt_tr[e - 1]), m.X(e - 1) + 4, m.Y(R.bolt_tr[e - 1]) - 6, C.ok, 12);
    report(root, e ? e + '바퀴. 연습장 점수 ' + f2(R.bolt_tr[e - 1]) + '. 보고 끝.' : '아직 0바퀴. 보고 대기.');
    if(e) setOut(out, e >= 10 ? 'g' : 'a', e >= 10 ? '바퀴를 돌수록 연습장 점수가 올라요(' + f2(R.bolt_tr[e - 1]) + '). 아직 실전 점수는 재지 않았어요.' : '아직 실전 점수는 재지 않았어요. 더 돌려 보세요.'); }
  function go(n){ var target = Math.min(50, e + n), t = 0; clearInterval(anim); anim = setInterval(function(){ t += .35; track(t); if(t > Math.PI * 2 * Math.min(n, 2)){ clearInterval(anim); e = target; track(0); draw(); } }, 30); }
  $$('[data-n]', root).forEach(function(b){ b.addEventListener('click', function(){ go(+b.getAttribute('data-n')); }); });
  $('.reset', root).addEventListener('click', function(){ clearInterval(anim); e = 0; track(0); draw(); setOut(out, '', ''); });
  track(0); draw();
};
/* ── 4-1 ② 바퀴와 걸음 ── */
CH.steps = function(){
  var root = $('#lab-steps'); if(!root) return;
  var g = cvs(root), btns = $$('[data-k]', root), n = $('[name=n]', root), k = 11;
  function draw(){ var nn = +n.value, per = Math.ceil(44 / k); $('.nv', root).textContent = nn; clear(g);
    var show = Math.min(nn, 10), w = (g.W - 20) / show;
    for(var i = 0; i < show; i++){ g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.strokeRect(10 + i * w, 40, w - 6, 70); txt(g, (i + 1) + '바퀴', 10 + i * w + (w - 6) / 2, 32, C.mute, 10, 'center');
      for(var s = 0; s < Math.min(per, 44); s++){ var px = 10 + i * w + 4 + (s % 11) * ((w - 14) / 11), py = 50 + Math.floor(s / 11) * 14; g.x.fillStyle = C.pink; g.x.fillRect(px, py, Math.max(2, (w - 14) / 11 - 2), 8); } }
    if(nn > 10) txt(g, '… ' + (nn - 10) + '바퀴 더', g.W - 10, 140, C.mute, 11, 'right');
    report(root, '한 줌 ' + k + '. 한 바퀴 ' + per + '걸음. ' + nn + '바퀴 ' + per * nn + '걸음. 보고 끝.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ k = +b.getAttribute('data-k'); press(btns, b); draw(); }); }); n.addEventListener('input', draw); draw();
};
/* ── 4-2 ① 본 문제·새 문제 카드 ── */
var MEM = TR.map(function(p){ return [p[0], p[1], p[2]]; });
function memPred(p){ return TM.knn(MEM, p[0], p[1], 1).label; }
CH.cards = function(){
  var root = $('#lab-cards'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-s]', root), done = {};
  function score(set, bolt){ var c = 0; set.forEach(function(p, i){ var y = bolt ? (bolt[i] === '1' ? A : '배') : memPred(p); if(y === p[2]) c++; }); return c; }
  function show(mode){ var set = mode === 'seen' ? TR : VA, bolt = R.pred.bolt60[mode === 'seen' ? 0 : 1]; clear(g);
    [['암기 골렘', null], ['볼트 (60바퀴)', bolt]].forEach(function(row, r){ txt(g, row[0], 6, 16 + r * 108, C.ink, 12);
      set.forEach(function(p, i){ var y = row[1] ? (row[1][i] === '1' ? A : '배') : memPred(p), ok = y === p[2], cw = (g.W - 12) / 30, x = 6 + (i % 30) * cw, yy = 24 + r * 108 + Math.floor(i / 30) * 40;
        g.x.fillStyle = ok ? 'rgba(42,138,95,.18)' : 'rgba(207,58,58,.25)'; g.x.fillRect(x, yy, cw - 2, 36); g.x.strokeStyle = ok ? C.ok : C.bad; g.x.lineWidth = 1.5; g.x.strokeRect(x, yy, cw - 2, 36);
        txt(g, ok ? '✓' : '✕', x + (cw - 2) / 2, yy + 22, ok ? C.ok : C.bad, 11, 'center'); }); });
    var gs = score(set, null), bs = score(set, bolt), n = set.length;
    $(mode === 'seen' ? '.gs' : '.gn', root).textContent = f2(gs / n) + ' (' + gs + '/' + n + ')'; $(mode === 'seen' ? '.bs' : '.bn', root).textContent = f2(bs / n) + ' (' + bs + '/' + n + ')';
    done[mode] = 1;
    report(root, (mode === 'seen' ? '본 문제' : '새 문제') + '. 골렘 ' + f2(gs / n) + ', 볼트 ' + f2(bs / n) + '. 보고 끝.');
    if(done.seen && done['new']) setOut(out, 'a', '골렘은 본 문제에선 이기고(1.00 대 0.86), 새 문제에선 졌어요(0.90 대 0.92).');
    else setOut(out, 'a', mode === 'seen' ? '본 문제는 골렘이 다 맞혀요. 새 문제도 뒤집어 보세요.' : '새 문제에서는 볼트가 앞서요. 본 문제도 뒤집어 보세요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(b.getAttribute('data-s')); }); }); show('seen');
};
/* ── 4-2 ② 골렘의 기억 창고 ── */
CH.memory = function(){
  var root = $('#lab-memory'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), on = false;
  function draw(){ region(g, null, TR, {noisy:on, fn:function(x, y){ return memPred([x, y]) === A ? 'rgba(229,72,77,.16)' : 'rgba(143,191,47,.24)'; }});
    setOut(out, on ? 'r' : 'a', on ? '노란 고리 4개가 이름이 잘못 붙은 기록이에요. 골렘은 그것까지 외워서, 그 둘레에 작은 섬이 생겼어요. 근처에 굴러온 새 과일은 틀려요.' : '골렘의 판정 영역이에요. 빨강 = 사과, 초록 = 배. 이상한 작은 섬이 보이나요?'); }
  tog.addEventListener('click', function(){ on = !on; tog.setAttribute('aria-pressed', on); draw(); }); draw();
};
/* ── 4-3 ① 두 점수 곡선 ── */
var KEEP = [1, 10, 30, 60, 100, 200, 400];
CH.split = function(){
  var root = $('#lab-split'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), s = $('[name=e]', root), out = $('.out', root), timer, best = argmax(R.big_va);
  function draw(){ var e = +s.value; $('.ev', root).textContent = e;
    var m = curves(g, R.big_tr, R.big_va, 400, {log:true, lo:.6}); vline(g, m, e - 1); g.x.fillStyle = C.gold; g.x.beginPath(); g.x.arc(m.X(best), m.Y(R.big_va[best]), 6, 0, 7); g.x.fill();
    var k = KEEP.filter(function(v){ return v <= e; }).pop(); region(g2, R.big_grid[k], TR, {noisy:true}); txt(g2, k + '바퀴 영역', g2.W - 8, 18, C.ink, 11, 'right');
    var tr = R.big_tr[e - 1], va = R.big_va[e - 1];
    report(root, e + '바퀴: 연습장 ' + f2(tr) + ', 실전 ' + f2(va) + '. 보고 끝.');
    if(e <= best + 1) setOut(out, 'g', '아직 두 점수가 같이 올라요. 배우는 중이에요.');
    else if(va < R.big_va[best] - .02) setOut(out, 'r', '연습장 점수는 오르는데(' + f2(tr) + ') 실전 점수는 내려가요(' + f2(va) + '). 외우기 시작했어요. 노란 점이 실전 최고(' + (best + 1) + '바퀴, ' + f2(R.big_va[best]) + ')예요.');
    else setOut(out, 'a', '실전 점수가 최고(' + f2(R.big_va[best]) + ')에서 조금 내려와 머물러요. 연습장 점수는 계속 올라요.'); }
  s.addEventListener('input', draw);
  $('.play', root).addEventListener('click', function(){ clearInterval(timer); var e = 1; timer = setInterval(function(){ e = Math.min(400, Math.round(e * 1.12) + 1); s.value = e; draw(); if(e >= 400) clearInterval(timer); }, 90); });
  draw();
};
/* ── 4-3 ② 골렘의 실전 시험 ── */
CH.golem = function(){
  var root = $('#lab-golem'); if(!root) return;
  var g = cvs(root), out = $('.out', root), timer, P = R.pred.big400[1];
  function draw(n){ clear(g); var c = 0, cw = (g.W - 12) / 15;
    for(var i = 0; i < n; i++){ var p = VA[i], ok = (P[i] === '1' ? A : '배') === p[2]; if(ok) c++; var x = 6 + (i % 15) * cw, y = 8 + Math.floor(i / 15) * 46;
      g.x.fillStyle = ok ? 'rgba(42,138,95,.18)' : 'rgba(207,58,58,.25)'; g.x.fillRect(x, y, cw - 3, 42); g.x.strokeStyle = ok ? C.ok : C.bad; g.x.lineWidth = 2; g.x.strokeRect(x, y, cw - 3, 42);
      txt(g, ok ? '통과' : '틀림', x + (cw - 3) / 2, y + 26, ok ? C.ok : C.bad, 11, 'center'); }
    return c; }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); var n = 0; timer = setInterval(function(){ n++; var c = draw(n); if(n >= 60){ clearInterval(timer); setOut(out, 'r', '처음 보는 과일 60개 중 ' + c + '개(' + f2(c / 60) + '). 연습장에서 본 과일과 조금만 달라도 틀려요.'); } }, 40); });
  clear(g); txt(g, '[실전 과일 굴리기]를 누르세요.', 12, 24, C.mute);
};
/* ── 4-3 ③ 볼트도 골렘이 될 수 있다 ── */
function bars(g, items){ clear(g); var base = g.H - 28, sc = (base - 16) / .5;
  items.forEach(function(it, k){ var x0 = 24 + k * (g.W - 30) / items.length; txt(g, it[0], x0, base + 18, C.ink, 11);
    [[it[1], C.ok], [it[2], C.blue]].forEach(function(q, j){ var h = Math.max(0, (q[0] - .5)) * sc, x = x0 + j * 40; g.x.fillStyle = q[1]; g.x.fillRect(x, base - h, 32, h); txt(g, f2(q[0]), x + 16, base - h - 4, q[1], 11, 'center'); }); });
  txt(g, '초록 = 연습장 · 파랑 = 실전 (0.5부터)', g.W - 8, 14, C.mute, 10, 'right'); }
CH.boltbig = function(){
  var root = $('#lab-boltbig'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), on = false;
  function draw(){ var it = [['볼트 · 작은 회로 60바퀴', R.bolt_tr[59], R.bolt_va[59]]]; if(on) it.push(['볼트 · 큰 회로 400바퀴', R.big_tr[399], R.big_va[399]]); bars(g, it);
    report(root, on ? '삐빅… 연습 ' + f2(R.big_tr[399]) + '. 실전 ' + f2(R.big_va[399]) + '. 볼트 걱정됨. 보고 끝.' : '작은 회로 60바퀴. 연습 ' + f2(R.bolt_tr[59]) + ', 실전 ' + f2(R.bolt_va[59]) + '. 보고 끝.');
    setOut(out, on ? 'a' : '', on ? '볼트도 외웠어요. 차이는 기계가 아니라, 처음 보는 과일로 확인했느냐예요.' : ''); }
  tog.addEventListener('click', function(){ on = !on; tog.setAttribute('aria-pressed', on); draw(); }); draw();
};
/* ── 4-4 ① 덜 배운 두 기계 ── */
CH.under = function(){
  var root = $('#lab-under'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), btns = $$('[data-m]', root);
  var M = {b1:['바퀴 1', R.bolt_grid['1'], R.bolt_tr[0], R.bolt_va[0]], one:['붉은 정도만', R.one[2], R.one[0], R.one[1]], b60:['60바퀴', R.bolt_grid['60'], R.bolt_tr[59], R.bolt_va[59]]};
  function show(k){ var m = M[k]; region(g, m[1], TR); bars(g2, [[M.b1[0], M.b1[2], M.b1[3]], [M.one[0], M.one[2], M.one[3]], [M.b60[0], M.b60[2], M.b60[3]]]);
    report(root, m[0] + ': 연습장 ' + f2(m[2]) + ', 실전 ' + f2(m[3]) + '. 보고 끝.');
    setOut(out, k === 'b60' ? 'g' : 'a', k === 'b60' ? '두 점수가 함께 높아졌어요. 알맞게 배운 상태예요.' : '두 점수가 함께 낮으면 덜 배운 거예요. 외운 게 아니에요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(b.getAttribute('data-m')); }); }); show('b1');
};
/* ── 4-4 ② 진단 카드 ── */
CH.diag = function(){
  var root = $('#lab-diag'); if(!root) return;
  var CARDS = [[.99, .70, 'o'], [.60, .58, 'u'], [.92, .90, 'f'], [.95, .83, 'o'], [.61, .70, 'u'], [.93, .90, 'f']], NM = {o:'과적합', u:'과소적합', f:'알맞음'};
  var box = $('.cards', root), out = $('.out', root), done = {};
  CARDS.forEach(function(cd, i){ var row = TM.el('div', {'class':'ctrl'}, [TM.el('b', {text:'연습장 ' + cd[0].toFixed(2) + ' · 실전 ' + cd[1].toFixed(2)})]);
    ['o', 'u', 'f'].forEach(function(k){ var b = TM.el('button', {'class':'btn', type:'button', text:NM[k]}); row.appendChild(b);
      b.addEventListener('click', function(){ var ok = k === cd[2]; b.style.borderColor = ok ? C.ok : C.bad; b.textContent = NM[k] + (ok ? ' ✓' : ' ✕'); if(ok) done[i] = 1; var n = Object.keys(done).length;
        if(!ok) setOut(out, 'r', '다시 보세요. 연습장만 높으면 과적합, 둘 다 낮으면 과소적합, 둘 다 높고 가까우면 알맞음.');
        else setOut(out, n === 6 ? 'g' : 'a', n === 6 ? '6장 모두 맞혔어요. 두 점수만 보고 상태를 진단했어요.' : '맞아요. ' + n + ' / 6'); }); });
    box.appendChild(row); });
};
/* ── 4-5 선 세 개 ── */
CH.lines = function(){
  var root = $('#lab-lines'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-d]', root), W = D.wpts, d = 3, thrown = false;
  var pad = 36, X = function(s){ return pad + (s - 5.3) / 4.1 * (g.W - pad - 10); }, Y = function(w){ return g.H - pad - (w - 60) / 420 * (g.H - pad - 12); };
  function draw(){ var L = W.lines[d]; clear(g);
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
    [100, 200, 300, 400].forEach(function(v){ txt(g, v, pad - 4, Y(v) + 4, C.mute, 10, 'right'); }); [6, 7, 8, 9].forEach(function(v){ txt(g, v + 'cm', X(v), g.H - pad + 14, C.mute, 10, 'center'); });
    g.x.save(); g.x.beginPath(); g.x.rect(pad, 8, g.W - pad - 8, g.H - pad - 8); g.x.clip();
    g.x.strokeStyle = C.pink; g.x.lineWidth = 3; g.x.beginPath(); W.xs.forEach(function(s, i){ var y = Y(L.curve[i]); if(i) g.x.lineTo(X(s), y); else g.x.moveTo(X(s), y); }); g.x.stroke(); g.x.restore();
    W.tr.forEach(function(p){ g.x.fillStyle = '#e5484d'; g.x.strokeStyle = C.ink; g.x.lineWidth = 2; g.x.beginPath(); g.x.arc(X(p[0]), Y(p[1]), 5, 0, 7); g.x.fill(); g.x.stroke(); });
    if(thrown) W.nw.forEach(function(p, i){ var py = L.nwp[i]; g.x.strokeStyle = C.bad; g.x.setLineDash([3, 3]); g.x.beginPath(); g.x.moveTo(X(p[0]), Y(p[1])); g.x.lineTo(X(p[0]), Y(Math.max(60, Math.min(480, py)))); g.x.stroke(); g.x.setLineDash([]);
      g.x.fillStyle = '#fff'; g.x.strokeStyle = C.blue; g.x.lineWidth = 3; g.x.beginPath(); g.x.arc(X(p[0]), Y(p[1]), 6, 0, 7); g.x.fill(); g.x.stroke(); });
    var nm = {1:'직선', 3:'곡선', 11:'꼬불꼬불'}[d];
    report(root, nm + '. 연습 오차 ' + L.tr.toFixed(1) + ' g' + (thrown ? ', 새 점 오차 ' + L.nw.toFixed(1) + ' g' : '') + '. 보고 끝.');
    if(thrown && d === 11) setOut(out, 'r', '연습 오차 0인 선이 새 점에서는 가장 크게 틀렸어요(' + L.nw.toFixed(1) + ' g). 점 사이, 특히 양 끝에서 크게 출렁여요.');
    else if(thrown) setOut(out, d === 3 ? 'g' : 'a', nm + ': 새 점 오차 ' + L.nw.toFixed(1) + ' g. ' + (d === 3 ? '세 선 중 새 점을 가장 잘 맞혔어요.' : '너무 단순해서 휘어진 모양을 못 따라가요.'));
    else setOut(out, 'a', d === 11 ? '꼬불꼬불 선은 점을 모두 지나가요. 연습 오차가 0이에요.' : nm + ': 연습 오차 ' + L.tr.toFixed(1) + ' g. [새 사과 6개 던지기]도 눌러 보세요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ d = +b.getAttribute('data-d'); press(btns, b); draw(); }); });
  $('.throw', root).addEventListener('click', function(){ thrown = true; draw(); }); draw();
};
/* ── 4-6 ① 멈춤 타이밍 ── */
CH.stop = function(){
  var root = $('#lab-stop'); if(!root) return;
  var g = cvs(root), out = $('.out', root), timer, e = 0, best = argmax(R.big_va);
  function draw(reveal){ var m = curves(g, R.big_tr, R.big_va, e, {log:true, lo:.6, hideVa:!reveal}); if(reveal){ vline(g, m, e - 1, C.bad); g.x.fillStyle = C.gold; g.x.beginPath(); g.x.arc(m.X(best), m.Y(R.big_va[best]), 7, 0, 7); g.x.fill(); txt(g, '★ 최고 ' + (best + 1) + '바퀴', m.X(best) + 8, m.Y(R.big_va[best]) - 8, C.gold, 12); } }
  function stop(){ if(!timer) return; clearInterval(timer); timer = null; draw(true);
    report(root, '멈춘 바퀴 ' + e + '. 실전 ' + f2(R.big_va[e - 1]) + '. 최고는 ' + (best + 1) + '바퀴 ' + f2(R.big_va[best]) + '. 보고 끝.');
    if(R.big_va[e - 1] >= R.big_va[best] - .005) setOut(out, 'g', '꺾이기 직전에 멈췄어요.');
    else setOut(out, 'a', e > best ? '늦게 멈췄어요. 실전 점수가 이미 내려가는 중이었어요.' : '조금 일찍 멈췄어요. 실전 점수가 아직 오르는 중이었어요.'); }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); e = 0; setOut(out, '', ''); timer = setInterval(function(){ e = Math.min(400, e + (e < 30 ? 1 : e < 100 ? 3 : 8)); draw(false); report(root, e + '바퀴. 연습장 ' + f2(R.big_tr[e - 1]) + '.'); if(e >= 400) stop(); }, 120); });
  $('.stop', root).addEventListener('click', stop);
  root.addEventListener('keydown', function(ev){ if(ev.code === 'Space' && timer){ ev.preventDefault(); stop(); } });
  draw(false); report(root, '[시작]을 누르세요.');
};
/* ── 4-6 ② 참을성 ── */
function patience(p){ var best = -1, be = 0, wait = 0, e; for(e = 1; e <= 400; e++){ var v = R.big_va[e - 1]; if(v > best){ best = v; be = e; wait = 0; } else { wait++; if(wait >= p) break; } } return {stop:Math.min(e, 400), back:be, v:best}; }
CH.patience = function(){
  var root = $('#lab-patience'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-p]', root);
  function show(p){ var r = patience(p), m = curves(g, null, R.big_va, 400, {log:true, lo:.6}); vline(g, m, r.stop - 1, C.bad); g.x.fillStyle = C.gold; g.x.beginPath(); g.x.arc(m.X(r.back - 1), m.Y(r.v), 7, 0, 7); g.x.fill();
    txt(g, '멈춤 ' + r.stop, m.X(r.stop - 1) + 4, 22, C.bad, 11);
    report(root, '참을성 ' + p + '. 멈춤 ' + r.stop + '바퀴. 되돌린 ' + r.back + '바퀴 손잡이. 실전 ' + f2(r.v) + '. 보고 끝.');
    setOut(out, p === 1 ? 'r' : (p === 10 ? 'g' : 'a'), p === 1 ? '흔들림에 속아 너무 일찍 멈췄어요(' + r.stop + '바퀴).' : p === 10 ? '알맞게 기다렸다가 멈추고, 가장 좋았던 ' + r.back + '바퀴로 되돌렸어요.' : '결과는 같지만 ' + (r.stop - patience(10).stop) + '바퀴를 더 돌았어요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(+b.getAttribute('data-p')); }); }); show(10);
};
/* ── 4-7 ① 규율 ── */
CH.reg = function(){
  var root = $('#lab-reg'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-i]', root), NM = {0:'0', 2:'약', 3:'중', 7:'강'};
  function show(i){ var r = R.reg[i]; region(g, r[2], TR, {noisy:true}); report(root, '규율 ' + NM[i] + '. 연습 ' + f2(r[0]) + ', 실전 ' + f2(r[1]) + '. 보고 끝.');
    setOut(out, i === 3 ? 'g' : (i === 7 ? 'r' : 'a'), i === 3 ? '경계가 매끄러워지고 실전 점수가 올랐어요(' + f2(r[1]) + ').' : i === 7 ? '규율이 너무 세서 연습장 점수까지 ' + f2(r[0]) + '로 떨어졌어요. 덜 배움이에요.' : '노란 고리(잘못 붙은 이름) 쪽으로 경계가 휘어 있어요. 실전 ' + f2(r[1]) + '.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(+b.getAttribute('data-i')); }); }); show(0);
};
/* ── 4-7 ② 뒤집힌 U자 ── */
CH.ushape = function(){
  var root = $('#lab-ushape'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ var tr = R.reg.map(function(r){ return r[0]; }), va = R.reg.map(function(r){ return r[1]; });
    var m = curves(g, tr, va, 8, {lo:.6, ticks:[], xl:'규율 세기 →'}); R.alphas.forEach(function(a, i){ txt(g, a, m.X(i), g.H - 20, C.mute, 10, 'center'); });
    var b = argmax(va); g.x.fillStyle = C.gold; g.x.beginPath(); g.x.arc(m.X(b), m.Y(va[b]), 7, 0, 7); g.x.fill();
    txt(g, '외움', m.X(0) + 4, m.Y(.62), C.bad, 12); txt(g, '덜 배움', m.X(7) - 4, m.Y(.62), C.bad, 12, 'right');
    report(root, '규율 강. 연습 ' + f2(tr[7]) + ', 실전 ' + f2(va[7]) + '. 덜 배움. 보고 끝.');
    setOut(out, 'a', '실전 점수는 가운데(' + R.alphas[b] + ')에서 가장 높아요(' + f2(va[b]) + '). 너무 약하면 외우고, 너무 세면 연습장 점수까지 떨어져요.'); });
  clear(g); txt(g, '[훑기]를 누르세요.', 12, 24, C.mute);
};
/* ── 4-8 ① 다시 잰 기록 ── */
CH.aug = function(){
  var root = $('#lab-aug'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-k]', root), more = $('.more', root), k = 0, on = false;
  function draw(){ var r = on ? R.more : R.aug[k], extra = [];
    if(on) extra = D.BIG; else if(k){ var rnd = TM.rng(104); for(var c = 0; c < k; c++) TR.forEach(function(p){ var u = rnd(), v = rnd(); extra.push([p[0] + (u - .5) * .1, p[1] + (v - .5) * .1, p[2]]); }); }
    region(g, r[2], TR, {extra:extra});
    report(root, on ? '기록 ' + (44 + D.BIG.length) + '. 실전 ' + f2(r[1]) + '. 보고 끝.' : '사본 ' + k + '. 실전 ' + f2(r[1]) + '. 보고 끝.');
    setOut(out, on ? 'g' : 'a', on ? '진짜 새 기록 ' + D.BIG.length + '개를 더하니 실전 ' + f2(r[1]) + '. 경계가 크게 매끄러워졌어요.' : (k ? '같은 과일이라도 조금씩 다르게 보여 주니 덜 외워요(' + f2(r[1]) + '). 하지만 진짜 새 과일만큼은 아니에요.' : '사본 없음. 실전 ' + f2(r[1]) + '.')); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ k = +b.getAttribute('data-k'); press(btns, b); on = false; more.setAttribute('aria-pressed', false); draw(); }); });
  more.addEventListener('click', function(){ on = !on; more.setAttribute('aria-pressed', on); draw(); }); draw();
};
/* ── 4-8 보스전 ── */
var GEAR = [1, 1, 1, 1];
CH.gear = function(){
  var root = $('#boss-gear'); if(!root) return;
  var out = $('.out', root);
  $$('[data-c]', root).forEach(function(b){ b.addEventListener('click', function(){ var i = +b.getAttribute('data-c'); GEAR[i] = GEAR[i] ? 0 : 1; b.setAttribute('aria-pressed', !!GEAR[i]);
    var n = GEAR.reduce(function(a, v){ return a + v; }, 0); setOut(out, 'a', '장비 ' + n + '장을 골랐어요. 결과는 [결과 보기]에서 주판봇이 발표해요.'); }); });
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ return {f:R.combo[GEAR.join('')], r:foul ? R.foul : R.combo['0000'], foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “하하하! 외운 것은 처음 보는 과일 앞에서 무너진다. 초파리 승!”',
      R: '박사: “음… 이번엔 주판봇 승. 장비를 다시 골라 보자.”',
      D: '박사: “둘 다 연습장만 보고 왔다. 무승부!”',
      X: '박사: “시험 과일을 연습장에 넣었다. 그건 실력이 아니다. 실격!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 데이터가 그렇게 말하고 있어요… 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.laps, CH.steps, CH.cards, CH.memory, CH.split, CH.golem, CH.boltbig, CH.under, CH.diag, CH.lines, CH.stop, CH.patience, CH.reg, CH.ushape, CH.aug, CH.gear, CH.boss]);
})();
