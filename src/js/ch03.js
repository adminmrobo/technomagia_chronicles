/* 3장 실습 모듈 — 안개 낀 산 내려가기 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent);
var X = D.x, W = D.w, N = X.length, T = D.T;
var CH = window.CH03 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', bg:'#fbfaf5'};
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }

/* ── 그릇 산 (장부 200개, 무게 = a × (지름 − 7) + b) ── */
function height(a, b){ var s = 0; for(var i = 0; i < N; i++){ var e = a * X[i] + b - W[i]; s += e * e; } return s / N / 100; }
function grad(a, b){ var ga = 0, gb = 0; for(var i = 0; i < N; i++){ var e = a * X[i] + b - W[i]; ga += e * X[i]; gb += e; } return [2 * ga / N, 2 * gb / N]; }
function mae(a, b){ var s = 0; for(var i = 0; i < N; i++) s += Math.abs(a * X[i] + b - W[i]); return s / N; }
var BOWL = {x0:-20, x1:140, y0:60, y1:280, f:height, lo:8, hi:600};
/* ── 두 골짜기 산 (설명용) ── */
function H(x, y){ return T.C - T.A1 * Math.exp(-((x - T.x1) * (x - T.x1) + (y - T.y1) * (y - T.y1)) / T.s1) - T.A2 * Math.exp(-((x - T.x2) * (x - T.x2) + (y - T.y2) * (y - T.y2)) / T.s2) + T.q * (x * x + y * y); }
function G(x, y){ var g1 = T.A1 * Math.exp(-((x - T.x1) * (x - T.x1) + (y - T.y1) * (y - T.y1)) / T.s1), g2 = T.A2 * Math.exp(-((x - T.x2) * (x - T.x2) + (y - T.y2) * (y - T.y2)) / T.s2);
  return [g1 * 2 * (x - T.x1) / T.s1 + g2 * 2 * (x - T.x2) / T.s2 + 2 * T.q * x, g1 * 2 * (y - T.y1) / T.s1 + g2 * 2 * (y - T.y2) / T.s2 + 2 * T.q * y]; }
var TWIN = {x0:-2.5, x1:2.5, y0:-2.5, y1:2.5, f:H, lo:.1, hi:2.5};
function normal(rnd){ var u1 = Math.max(rnd(), 1e-12), u2 = rnd(); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
function walk(x, y, lr, mu, steps, noise, rnd){
  var vx = 0, vy = 0, path = [[x, y]];
  for(var s = 0; s < steps; s++){ var g = G(x, y), gx = g[0], gy = g[1];
    if(noise){ gx += noise * normal(rnd); gy += noise * normal(rnd); }
    vx = mu * vx - lr * gx; vy = mu * vy - lr * gy; x = Math.max(-2.5, Math.min(2.5, x + vx)); y = Math.max(-2.5, Math.min(2.5, y + vy)); path.push([x, y]); }
  return {x:x, y:y, h:H(x, y), path:path};
}
/* 등고선 바탕 */
var FIELD = {};
function field(g, M, key){
  var pad = 26, w = g.W - pad - 6, h = g.H - pad - 6;
  var map = {X:function(v){ return pad + (v - M.x0) / (M.x1 - M.x0) * w; }, Y:function(v){ return 6 + (M.y1 - v) / (M.y1 - M.y0) * h; },
             ix:function(px){ return M.x0 + (px - pad) / w * (M.x1 - M.x0); }, iy:function(py){ return M.y1 - (py - 6) / h * (M.y1 - M.y0); }, pad:pad};
  var k = key + g.W;
  if(!FIELD[k]){
    var off = document.createElement('canvas'); off.width = g.W; off.height = g.H; var o = off.getContext('2d'), st = 5;
    o.fillStyle = C.bg; o.fillRect(0, 0, g.W, g.H);
    var L0 = Math.log(M.lo), L1 = Math.log(M.hi);
    for(var px = pad; px < g.W - 6; px += st) for(var py = 6; py < g.H - pad; py += st){
      var v = M.f(map.ix(px + st / 2), map.iy(py + st / 2)), t = Math.max(0, Math.min(1, (Math.log(Math.max(v, M.lo)) - L0) / (L1 - L0)));
      var band = Math.floor(t * 9) / 9;
      o.fillStyle = 'hsl(' + (140 - band * 110) + ',' + (35 + band * 15) + '%,' + (86 - band * 46) + '%)'; o.fillRect(px, py, st, st);
    }
    o.strokeStyle = C.frame; o.lineWidth = 2; o.beginPath(); o.moveTo(pad, 6); o.lineTo(pad, g.H - pad); o.lineTo(g.W - 6, g.H - pad); o.stroke();
    FIELD[k] = off;
  }
  g.x.drawImage(FIELD[k], 0, 0); return map;
}
function pathDraw(g, m, pts, col, w){ g.x.strokeStyle = col; g.x.lineWidth = w || 2; g.x.beginPath(); pts.forEach(function(p, i){ if(i) g.x.lineTo(m.X(p[0]), m.Y(p[1])); else g.x.moveTo(m.X(p[0]), m.Y(p[1])); }); g.x.stroke(); }
function dot(g, X0, Y0, col, r){ g.x.fillStyle = col; g.x.strokeStyle = C.ink; g.x.lineWidth = 2; g.x.beginPath(); g.x.arc(X0, Y0, r || 5, 0, 7); g.x.fill(); g.x.stroke(); }
function lineChart(g, series, opt){
  opt = opt || {}; clear(g); var pad = 34, n = opt.n || Math.max.apply(null, series.map(function(s){ return s.v.length; })) - 1;
  var lo = opt.lo, hi = opt.hi, lg = opt.log;
  var Y = function(v){ var t = lg ? (Math.log(Math.max(v, lo)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) : (v - lo) / (hi - lo); return g.H - pad - Math.max(0, Math.min(1, t)) * (g.H - pad - 12); };
  var Xp = function(i){ return pad + i / Math.max(1, n) * (g.W - pad - 10); };
  g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
  txt(g, opt.xl || '걸음', g.W - 10, g.H - 10, C.mute, 11, 'right'); txt(g, opt.yl || '높이', 4, 14, C.mute, 11);
  (opt.ticks || []).forEach(function(t){ txt(g, t, pad - 4, Y(t) + 4, C.mute, 10, 'right'); });
  series.forEach(function(s){ g.x.strokeStyle = s.c; g.x.lineWidth = 2; g.x.beginPath(); s.v.forEach(function(v, i){ if(i) g.x.lineTo(Xp(i), Y(v)); else g.x.moveTo(Xp(i), Y(v)); }); g.x.stroke();
    if(s.name){ var last = s.v.length - 1; txt(g, s.name, Math.min(Xp(last) + 4, g.W - 60), Y(s.v[last]) - 4, s.c, 11); } });
  return {X:Xp, Y:Y};
}

/* ── 3-1 ① 안개 격자 ── */
CH.fog = function(){
  var root = $('#lab-fog'); if(!root) return;
  var g = cvs(root), out = $('.out', root), n = 9, cs = g.W / n, st;
  var av = function(i){ return -20 + i * 20; }, bv = function(r){ return 280 - r * 27.5; };
  var hh = []; for(var r = 0; r < n; r++){ hh.push([]); for(var i = 0; i < n; i++) hh[r].push(Math.round(height(av(i), bv(r)))); }
  function reset(){ st = {i:1, r:7, seen:{}, steps:0}; see(); }
  function see(){ [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var i = st.i + d[0], r = st.r + d[1]; if(i >= 0 && i < n && r >= 0 && r < n) st.seen[i + ',' + r] = 1; }); }
  function draw(){ clear(g, '#dfe3ec');
    for(var r = 0; r < n; r++) for(var i = 0; i < n; i++){ var k = i + ',' + r, x = i * cs, y = r * cs;
      if(st.seen[k]){ var t = Math.min(1, Math.log(hh[r][i] / 8) / Math.log(75)); g.x.fillStyle = 'hsl(' + (140 - t * 110) + ',40%,' + (86 - t * 40) + '%)'; g.x.fillRect(x + 1, y + 1, cs - 2, cs - 2); txt(g, hh[r][i], x + cs / 2, y + cs / 2 + 4, C.ink, 11, 'center'); }
      else { g.x.fillStyle = 'rgba(255,255,255,.65)'; g.x.fillRect(x + 1, y + 1, cs - 2, cs - 2); } }
    g.x.strokeStyle = C.gold; g.x.lineWidth = 4; g.x.strokeRect(st.i * cs + 3, st.r * cs + 3, cs - 6, cs - 6);
    txt(g, '← a 작게 · a 크게 →', g.W / 2, g.H - 4, C.mute, 10, 'center');
    var here = hh[st.r][st.i], nb = [[1,0],[-1,0],[0,1],[0,-1]].map(function(d){ var i = st.i + d[0], r = st.r + d[1]; return (i >= 0 && i < n && r >= 0 && r < n) ? hh[r][i] : Infinity; });
    report(root, '현재 높이 ' + here + '. 걸음 ' + st.steps + '. 손잡이 a = ' + av(st.i) + ', b = ' + bv(st.r) + '. 보고 끝.');
    if(nb.every(function(v){ return v >= here; })) setOut(out, 'a', '둘레 네 칸이 모두 더 높아요(지금 ' + here + '). 여기서 더 내려갈 길이 안 보여요. 이 산에서는 여기가 바닥 근처예요.');
    else if(st.steps) setOut(out, 'g', '낮은 쪽으로 골라 걸으면 숫자가 줄어요. 출발 높이 ' + hh[7][1] + ' → 지금 ' + here + '.');
    else setOut(out, 'a', '출발 높이 ' + here + '. 둘레 네 칸 중 가장 낮은 쪽으로 가 보세요.');
  }
  function move(dx, dy){ var i = st.i + dx, r = st.r + dy; if(i < 0 || i >= n || r < 0 || r >= n) return; st.i = i; st.r = r; st.steps++; see(); draw(); }
  $$('[data-d]', root).forEach(function(b){ var d = b.getAttribute('data-d').split(',').map(Number); b.addEventListener('click', function(){ move(d[0], d[1]); }); });
  g.c.tabIndex = 0; g.c.addEventListener('keydown', function(e){ var m = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key]; if(m){ e.preventDefault(); move(m[0], m[1]); } });
  $('.reset', root).addEventListener('click', function(){ reset(); draw(); }); reset(); draw();
};
/* ── 3-1 ② 지도 그리기 비용 ── */
CH.count = function(){
  var root = $('#lab-count'); if(!root) return;
  var g = cvs(root), k = $('[name=k]', root), out = $('.out', root), btns = $$('[data-c]', root), c = 100;
  function draw(){ var kk = +k.value, lg = c === 100 ? 2 : 1, e = kk * lg; $('.kv', root).textContent = kk; clear(g);
    var base = g.H - 28, sc = (base - 16) / 20;
    for(var j = 1; j <= 10; j++){ var x = 30 + (j - 1) * 48, h = j * lg * sc; g.x.fillStyle = j === kk ? C.gold : '#9fb3e0'; g.x.fillRect(x, base - h, 34, h); g.x.strokeStyle = C.ink; g.x.strokeRect(x, base - h, 34, h); txt(g, j, x + 17, base + 16, C.mute, 11, 'center'); }
    txt(g, '손잡이 수 → (막대 높이: 측정 횟수의 0 개수)', 12, 16, C.mute, 11);
    var s = e <= 6 ? Math.pow(10, e).toLocaleString() + '번' : '10의 ' + e + '제곱 번';
    report(root, '손잡이 ' + kk + '개, 칸 ' + c + '. 측정 ' + s + '. 하루 1만 번이면 ' + (e <= 4 ? '하루 안에' : (e <= 8 ? Math.pow(10, e - 4).toLocaleString() + '일' : '10의 ' + (e - 4) + '제곱 일')) + '. 보고 끝.');
    setOut(out, e >= 6 ? 'r' : 'a', '손잡이가 하나 늘 때마다 측정 횟수가 ' + c + '배씩 늘어요. 지금 ' + s + '.'); }
  k.addEventListener('input', draw); btns.forEach(function(b){ b.addEventListener('click', function(){ c = +b.getAttribute('data-c'); press(btns, b); draw(); }); }); draw();
};
/* ── 3-2 ① 기울기 화살표 ── */
CH.arrow = function(){
  var root = $('#lab-arrow'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  function show(a, b){ var m = field(g, BOWL, 'bowl'), gr = grad(a, b), ga = gr[0] / 100, gb = gr[1] / 100, s = Math.sqrt(ga * ga + gb * gb);
    var dx = -ga * (m.X(1) - m.X(0)), dy = -gb * (m.Y(1) - m.Y(0)), dl = Math.sqrt(dx * dx + dy * dy) || 1, len = Math.min(90, 10 + 14 * Math.sqrt(s));
    var x0 = m.X(a), y0 = m.Y(b), x1 = x0 + dx / dl * len, y1 = y0 + dy / dl * len;
    g.x.strokeStyle = C.bad; g.x.lineWidth = 4; g.x.beginPath(); g.x.moveTo(x0, y0); g.x.lineTo(x1, y1); g.x.stroke();
    var an = Math.atan2(y1 - y0, x1 - x0); g.x.fillStyle = C.bad; g.x.beginPath(); g.x.moveTo(x1, y1); g.x.lineTo(x1 - 12 * Math.cos(an - .4), y1 - 12 * Math.sin(an - .4)); g.x.lineTo(x1 - 12 * Math.cos(an + .4), y1 - 12 * Math.sin(an + .4)); g.x.fill();
    dot(g, x0, y0, C.gold, 6); txt(g, '손잡이 a →', g.W - 10, g.H - 8, C.mute, 11, 'right'); txt(g, '↑ b', 4, 18, C.mute, 11);
    report(root, '높이 ' + f2(height(a, b)) + '. 기울기 세기 ' + f2(s) + '. 방향: a ' + (ga < 0 ? '늘리기' : '줄이기') + ', b ' + (gb < 0 ? '늘리기' : '줄이기') + '. 보고 끝.');
    setOut(out, s < 1 ? 'g' : 'a', s < 1 ? '바닥 근처라 화살표가 짧아요. 거의 평평해요.' : '가파른 비탈이라 화살표가 길어요. 바닥 근처를 눌러 비교해 보세요.'); }
  g.c.addEventListener('click', function(e){ var p = TM.canvasXY(g.c, e), m = field(g, BOWL, 'bowl'); show(m.ix(p[0]), m.iy(p[1])); });
  show(20, 120);
};
/* ── 3-2 ② 한 발 재기 ── */
CH.probe = function(){
  var root = $('#lab-probe'); if(!root) return;
  var g = cvs(root), out = $('.out', root), got = {};
  function draw(){ clear(g); var base = g.H - 30, items = [['지금', height(20, 120), C.blue]];
    if(got['-1']) items.push(['a − 1', got['-1'], C.ok]); if(got['1']) items.push(['a + 1', got['1'], C.pink]);
    items.forEach(function(q, i){ var x = 60 + i * 150, h = (q[1] - 140) * 8; g.x.fillStyle = q[2]; g.x.fillRect(x, base - h, 80, h); g.x.strokeStyle = C.ink; g.x.strokeRect(x, base - h, 80, h); txt(g, q[0] + ' ' + f2(q[1]), x + 40, base + 18, C.ink, 12, 'center'); });
    txt(g, '막대 = 높이 − 140', 10, 16, C.mute, 11);
    if(got['1'] && got['-1']) setOut(out, 'g', '늘렸을 때(' + f2(got['1']) + ')가 줄였을 때(' + f2(got['-1']) + ')보다 낮아요. a는 늘리는 쪽이 내리막이에요.');
    else setOut(out, 'a', '두 쪽을 모두 재 보세요.'); }
  $$('[data-s]', root).forEach(function(b){ b.addEventListener('click', function(){ var s = +b.getAttribute('data-s'); got[s] = height(20 + s, 120); draw(); }); }); draw();
};
/* ── 3-3 ① 보폭과 걷기 ── */
CH.walkBowl = function(){
  var root = $('#lab-walk'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), lr = $('[name=lr]', root), out = $('.out', root), st;
  function reset(){ st = {a:0, b:100, path:[[0, 100]], h:[height(0, 100)]}; }
  function step(){ var gr = grad(st.a, st.b), r = +lr.value; st.a -= r * gr[0]; st.b -= r * gr[1]; st.path.push([st.a, st.b]); st.h.push(height(st.a, st.b)); }
  function draw(){ $('.lv', root).textContent = (+lr.value).toFixed(2); var m = field(g, BOWL, 'bowl');
    var vis = st.path.map(function(p){ return [Math.max(-20, Math.min(140, p[0])), Math.max(60, Math.min(280, p[1]))]; });
    pathDraw(g, m, vis, C.pink, 2); vis.forEach(function(p, i){ dot(g, m.X(p[0]), m.Y(p[1]), i === vis.length - 1 ? C.gold : C.pink, i === vis.length - 1 ? 6 : 3); });
    clear(g2); var pad = 30, Xs = function(s){ return pad + (s - 5) / 6 * (g2.W - pad - 8); }, Yw = function(v){ return g2.H - pad - (v - 50) / 450 * (g2.H - pad - 8); };
    g2.x.strokeStyle = C.frame; g2.x.lineWidth = 2; g2.x.beginPath(); g2.x.moveTo(pad, 8); g2.x.lineTo(pad, g2.H - pad); g2.x.lineTo(g2.W - 8, g2.H - pad); g2.x.stroke();
    for(var i = 0; i < N; i++){ g2.x.fillStyle = 'rgba(59,91,196,.45)'; g2.x.fillRect(Xs(X[i] + 7) - 2, Yw(W[i]) - 2, 4, 4); }
    g2.x.strokeStyle = C.bad; g2.x.lineWidth = 3; g2.x.beginPath(); g2.x.moveTo(Xs(5), Yw(st.a * -2 + st.b)); g2.x.lineTo(Xs(11), Yw(st.a * 4 + st.b)); g2.x.stroke();
    txt(g2, '지름 cm →', g2.W - 8, g2.H - 8, C.mute, 11, 'right'); txt(g2, '무게 g', 4, 14, C.mute, 11);
    var h = st.h[st.h.length - 1], n = st.h.length - 1;
    report(root, '걸음 ' + n + '. 높이 ' + f1(h) + '. 평균 무게 틀림 ' + f1(mae(st.a, st.b)) + ' g. 보고 끝.');
    if(n && h > st.h[n - 1] * 1.01) setOut(out, 'r', '걸었는데 높이가 올라갔어요(' + f1(h) + '). 보폭이 너무 큰 것 같아요. 3-4에서 다시 봐요.');
    else if(n >= 30) setOut(out, 'g', '30걸음. 높이 ' + f1(st.h[0]) + ' → ' + f1(h) + '. 걸을 때마다 주판봇의 무게 예측선이 과일 점에 맞아 갔어요.');
    else setOut(out, 'a', '보폭을 바꾸면 같은 30걸음이라도 도착하는 곳이 달라요.'); }
  $('.one', root).addEventListener('click', function(){ step(); draw(); });
  $('.all', root).addEventListener('click', function(){ while(st.h.length < 31) step(); draw(); });
  $('.reset', root).addEventListener('click', function(){ reset(); draw(); });
  lr.addEventListener('input', function(){ reset(); draw(); }); reset(); draw();
};
/* ── 3-3 ② 걸음 기록 그래프 ── */
CH.hist = function(){
  var root = $('#lab-hist'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  function run(r){ var a = 0, b = 100, h = [height(a, b)]; for(var i = 0; i < 30; i++){ var gr = grad(a, b); a -= r * gr[0]; b -= r * gr[1]; h.push(height(a, b)); } return h; }
  function draw(){ var S = [[.02, C.blue], [.2, C.ok], [.36, C.pink]].map(function(q){ return {v:run(q[0]), c:q[1], name:'보폭 ' + q[0]}; });
    lineChart(g, S, {lo:5, hi:400, log:true, ticks:[10, 100]}); setOut(out, 'a', '0.2는 빠르게 내려가 평평해져요(' + f1(S[1].v[30]) + '). 0.02는 30걸음 뒤에도 ' + f1(S[0].v[30]) + ', 0.36은 출렁이며 내려가요(' + f1(S[2].v[30]) + ').'); }
  $('.go', root).addEventListener('click', draw); clear(g); txt(g, '[비교]를 누르세요.', 12, 24, C.mute);
};
/* ── 산길 단면 ── */
function sliceRun(lr, n){ var p = 1, ps = [1]; for(var i = 0; i < n; i++){ p = p - lr * 2 * p; ps.push(p); } return ps; }
function stepsTo(lr){ var p = 1; for(var n = 1; n <= 10000; n++){ p = p - lr * 2 * p; if(p * p <= .01) return n; } return null; }
function drawSlice(g, ps, upto, sky){
  clear(g, sky || C.bg); var top = g.H * .62, Xp = function(p){ return g.W / 2 + p / 3 * (g.W / 2 - 20); }, Yp = function(h){ return top - Math.min(h, 9) / 9 * (top - 14); };
  g.x.strokeStyle = '#7a5a2a'; g.x.lineWidth = 4; g.x.beginPath(); for(var t = -3; t <= 3.001; t += .05){ var x = Xp(t), y = Yp(t * t); if(t === -3) g.x.moveTo(x, y); else g.x.lineTo(x, y); } g.x.stroke();
  var vis = ps.slice(0, upto + 1);
  g.x.strokeStyle = C.pink; g.x.lineWidth = 2; g.x.setLineDash([4, 3]); g.x.beginPath(); vis.forEach(function(p, i){ var c = Math.max(-3, Math.min(3, p)); if(i) g.x.lineTo(Xp(c), Yp(p * p)); else g.x.moveTo(Xp(c), Yp(p * p)); }); g.x.stroke(); g.x.setLineDash([]);
  vis.forEach(function(p, i){ var c = Math.max(-3, Math.min(3, p)); dot(g, Xp(c), Yp(p * p), i === vis.length - 1 ? C.gold : C.pink, i === vis.length - 1 ? 7 : 3); });
  /* 걸음별 높이 */
  var by = g.H - 14, bh = g.H * .3; g.x.strokeStyle = C.frame; g.x.lineWidth = 1; g.x.beginPath(); g.x.moveTo(20, by); g.x.lineTo(g.W - 10, by); g.x.stroke();
  vis.forEach(function(p, i){ var h = Math.min(p * p, 4) / 4 * bh, w = Math.min(36, (g.W - 40) / Math.max(11, ps.length)); g.x.fillStyle = p * p > 1.0001 ? C.bad : C.blue; g.x.fillRect(24 + i * w, by - h, w - 3, h); });
}
/* ── 3-4 ① 튕기는 산길 ── */
CH.bounce = function(){
  var root = $('#lab-bounce'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-lr]', root), lr = 1.1, k = 0, timer;
  function draw(){ var ps = sliceRun(lr, 10); drawSlice(g, ps, k);
    var hs = ps.slice(0, k + 1).map(function(p){ return f2(p * p); });
    report(root, '보폭 ' + lr + '. 높이 ' + hs.slice(0, 6).join(', ') + (k > 5 ? ' …' : '') + '. 보고 끝.');
    var h = ps[k] * ps[k];
    if(lr > 1) setOut(out, 'r', '걸을수록 더 높아져요(' + f2(h) + '). 튕겨 나가고 있어요.');
    else if(lr === 1) setOut(out, 'a', '1.0이면 바닥 양쪽(1과 −1)을 영원히 오가요. 높이는 늘 1이에요.');
    else setOut(out, k ? 'g' : 'a', lr === .9 ? '좌우로 출렁이지만 조금씩 바닥으로 가요.' : '건너편으로 넘어가지 않고 곧장 내려가요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ lr = +b.getAttribute('data-lr'); press(btns, b); k = 0; clearInterval(timer); draw(); }); });
  $('.one', root).addEventListener('click', function(){ if(k < 10) k++; draw(); });
  $('.auto', root).addEventListener('click', function(){ k = 0; clearInterval(timer); timer = setInterval(function(){ k++; draw(); if(k >= 10) clearInterval(timer); }, 160); });
  draw();
};
/* ── 3-4 ② 튕기는 경계 ── */
CH.edge = function(){
  var root = $('#lab-edge'); if(!root) return;
  var g = cvs(root), s = $('[name=lr]', root), out = $('.out', root);
  function draw(){ var cur = +s.value; $('.lv', root).textContent = cur.toFixed(2); clear(g); var base = g.H - 28, n = 25, bw = (g.W - 40) / n;
    for(var i = 0; i < n; i++){ var r = Math.round((.1 + i * .05) * 100) / 100, p = sliceRun(r, 10)[10], h = p * p, t = Math.min(1, Math.log10(1 + h * 1000) / Math.log10(1 + 4000 * 1000));
      g.x.fillStyle = Math.abs(r - cur) < .001 ? C.gold : (h > 1.0001 ? C.bad : (h > .01 ? '#9fb3e0' : C.ok)); g.x.fillRect(20 + i * bw, base - t * (base - 14), bw - 3, t * (base - 14) + 2);
      if(!(i % 4)) txt(g, r.toFixed(1), 20 + i * bw + bw / 2, base + 16, C.mute, 10, 'center'); }
    txt(g, '보폭 →  (막대: 10걸음 뒤 높이, 빨강 = 출발보다 높음)', 12, 14, C.mute, 11);
    var p = sliceRun(cur, 10)[10], h = p * p;
    setOut(out, h > 1.0001 ? 'r' : (h > .01 ? 'a' : 'g'), '보폭 ' + cur.toFixed(2) + ' → 10걸음 뒤 높이 ' + (h > 1000 ? Math.round(h).toLocaleString() : h.toFixed(3)) + '. 이 산길에서는 1.0이 경계예요. 산 모양이 바뀌면 경계도 바뀌어요.'); }
  s.addEventListener('input', draw); draw();
};
/* ── 3-5 ① 해 지는 산길 ── */
CH.sunset = function(){
  var root = $('#lab-sunset'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-lr]', root), lr = .01, timer, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sky(k){ var t = Math.min(1, k / 50); return 'hsl(' + (40 - t * 270 + (t > .5 ? 360 : 0)) % 360 + ',' + (70 - t * 30) + '%,' + (88 - t * 58) + '%)'; }
  function show(k){ var ps = sliceRun(lr, 50), arr = stepsTo(lr), kk = Math.min(k, arr || 50); drawSlice(g, ps, kk, sky(kk)); var h = ps[kk] * ps[kk];
    txt(g, '걸음 ' + kk + ' / 50', g.W - 12, 20, kk > 30 ? '#fff' : C.ink, 13, 'right');
    if(arr && kk >= arr){ report(root, '보폭 ' + lr + '. ' + arr + '걸음에 바닥 도착. 보고 끝.'); setOut(out, 'g', arr + '걸음 만에 바닥(0.01 아래)에 닿았어요. 해 지기 전이에요.'); }
    else if(kk >= 50){ report(root, '보폭 ' + lr + '. 50걸음. 높이 ' + h.toFixed(3) + '. 해 짐. 보고 끝.'); setOut(out, 'r', '해가 졌는데 아직 바닥이 아니에요(높이 ' + h.toFixed(3) + '). 바닥까지는 ' + arr + '걸음이 필요해요.'); }
    else report(root, '보폭 ' + lr + '. 걸음 ' + kk + '. 높이 ' + h.toFixed(3) + '.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ lr = +b.getAttribute('data-lr'); press(btns, b); clearInterval(timer); show(0); setOut(out, '', ''); }); });
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); if(reduce){ show(50); return; } var k = 0; timer = setInterval(function(){ k++; show(k); if(k >= 50 || (stepsTo(lr) && k >= stepsTo(lr))) clearInterval(timer); }, 60); });
  show(0);
};
/* ── 3-5 ② 경주 ── */
CH.race = function(){
  var root = $('#lab-race'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ var R = [[.01, C.blue], [.1, C.ok], [.4, C.pink]];
    var S = R.map(function(q){ return {v:sliceRun(q[0], 120).map(function(p){ return p * p; }), c:q[1], name:'보폭 ' + q[0]}; });
    var m = lineChart(g, S, {lo:.001, hi:1, log:true, ticks:[.01, .1, 1]});
    g.x.strokeStyle = C.gold; g.x.setLineDash([5, 4]); g.x.beginPath(); g.x.moveTo(34, m.Y(.01)); g.x.lineTo(g.W - 8, m.Y(.01)); g.x.stroke(); g.x.setLineDash([]); txt(g, '바닥 0.01', g.W - 10, m.Y(.01) - 4, C.gold, 11, 'right');
    var a = R.map(function(q){ return stepsTo(q[0]); }); R.forEach(function(q, i){ txt(g, '⚑', m.X(a[i]) - 4, m.Y(.01) + 4, q[1], 14); });
    report(root, '도착 걸음: 0.4는 ' + a[2] + ', 0.1은 ' + a[1] + ', 0.01은 ' + a[0] + '. 보고 끝.');
    setOut(out, 'g', '알맞은 보폭은 튕기지도 않고, 해 지기 전에 닿아요. 0.01은 0.1보다 약 ' + Math.round(a[0] / a[1]) + '배 오래 걸렸어요.'); });
  clear(g); txt(g, '[출발]을 누르세요.', 12, 24, C.mute);
};
/* ── 3-6 ① 출발점 여러 개 ── */
function trapCol(h){ return h > .5 ? C.bad : C.ok; }
CH.starts = function(){
  var root = $('#lab-starts'); if(!root) return;
  var g = cvs(root), out = $('.out', root), runs = [];
  function draw(){ var m = field(g, TWIN, 'twin'); runs.forEach(function(r){ pathDraw(g, m, r.path, trapCol(r.h), 2); dot(g, m.X(r.path[0][0]), m.Y(r.path[0][1]), '#fff', 4); dot(g, m.X(r.x), m.Y(r.y), trapCol(r.h), 6); });
    var t = runs.filter(function(r){ return r.h > .5; }).length;
    report(root, '출발 ' + runs.length + '. 진짜 바닥 ' + (runs.length - t) + ', 가짜 바닥 ' + t + '. 보고 끝.');
    if(!runs.length) setOut(out, 'a', '등고선을 눌러 출발점을 찍어 보세요. 밝은 곳이 낮은 곳이에요.');
    else if(t) setOut(out, 'r', '왼쪽 위 작은 골짜기 근처에서 출발한 경로가 가짜 바닥(높이 ' + f2(runs.filter(function(r){ return r.h > .5; })[0].h) + ')에 갇혔어요.');
    else setOut(out, 'g', '모두 진짜 바닥(0.10)에 닿았어요. 왼쪽 위 작은 골짜기 근처에서도 출발해 보세요.'); }
  g.c.addEventListener('click', function(e){ var p = TM.canvasXY(g.c, e), m = field(g, TWIN, 'twin'); runs.push(walk(m.ix(p[0]), m.iy(p[1]), .1, 0, 200)); draw(); });
  $('.all', root).addEventListener('click', function(){ runs = D.starts.map(function(s){ return walk(s[0], s[1], .1, 0, 200); }); draw(); });
  $('.reset', root).addEventListener('click', function(){ runs = []; draw(); }); draw();
};
/* ── 3-6 ② 다시 출발하기 ── */
CH.restart = function(){
  var root = $('#lab-restart'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tbl = $('.rt', root), runs = [];
  function draw(){ var m = field(g, TWIN, 'twin'); var best = runs.reduce(function(b, r){ return !b || r.h < b.h ? r : b; }, null);
    runs.forEach(function(r){ pathDraw(g, m, r.path, trapCol(r.h), 2); dot(g, m.X(r.x), m.Y(r.y), r === best ? C.gold : trapCol(r.h), r === best ? 8 : 6); });
    TM.$$('tr.r', tbl).forEach(function(tr){ tr.remove(); });
    runs.forEach(function(r, i){ tbl.appendChild(TM.el('tr', {'class':'r'}, [TM.el('td', {text:(i ? '다시 출발 ' + i : '귀띔당한 곳') + ' (' + f1(r.path[0][0]) + ', ' + f1(r.path[0][1]) + ')'}), TM.el('td', {text:f2(r.h) + (r === best ? ' ← 가장 낮음' : '')})])); });
    if(runs.length === 1) setOut(out, 'a', '사방이 오르막인 곳에 멈췄어요. 높이 ' + f2(runs[0].h) + '. 정말 바닥일까요?');
    else if(runs.length > 1) setOut(out, 'g', '여러 곳에서 출발해 가장 낮은 곳을 고르니 진짜 바닥(' + f2(best.h) + ')이에요. 두 곳 모두 사방이 오르막이었지만 높이는 ' + f2(runs[0].h) + '과 ' + f2(best.h) + '로 달라요. 대신 걸음이 ' + runs.length + '배 들었어요.'); }
  $('.one', root).addEventListener('click', function(){ runs = [walk(D.S0[0], D.S0[1], .1, 0, 200)]; draw(); });
  $('.four', root).addEventListener('click', function(){ runs = D.ST.map(function(s){ return walk(s[0], s[1], .1, 0, 200); }); draw(); });
  draw(); setOut(out, 'a', '먼저 귀띔당한 곳에서 출발해 보세요.');
};
/* ── 3-7 ① 관성 켬/끔 ── */
CH.ball = function(){
  var root = $('#lab-ball'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), on = true;
  function run(){ var mu = on ? .9 : 0, R = D.starts.map(function(s){ return walk(s[0], s[1], .1, mu, 200); }), m = field(g, TWIN, 'twin');
    R.forEach(function(r){ pathDraw(g, m, r.path, on ? 'rgba(42,138,95,.8)' : 'rgba(217,79,138,.8)', 2); dot(g, m.X(r.x), m.Y(r.y), trapCol(r.h), 5); });
    var t = R.filter(function(r){ return r.h > .5; }).length;
    report(root, '관성 ' + mu + '. 출발 20 중 가짜 바닥 ' + t + '. 보고 끝.');
    setOut(out, on ? 'g' : 'a', on ? '관성이 있으니 얕은 웅덩이를 넘었어요. 갇힌 출발점 ' + t + '개(관성 없으면 4개).' : '관성 없이 걸으면 ' + t + '개가 갇혀요. 관성을 켜 보세요.');
    if(on){ var bi = TM.$('.boss .bimg'); if(bi) bi.classList.add('weak'); } }
  tog.addEventListener('click', function(){ on = !on; tog.setAttribute('aria-pressed', on); tog.textContent = on ? '관성 0.9 켬' : '관성 끔'; });
  $('.go', root).addEventListener('click', run); field(g, TWIN, 'twin');
};
/* ── 3-7 ② 관성 세기 ── */
CH.mu = function(){
  var root = $('#lab-mu'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), btns = $$('[data-m]', root);
  function show(mu){ var r = walk(D.S0[0], D.S0[1], .1, mu, 200), m = field(g, TWIN, 'twin'); pathDraw(g, m, r.path, C.pink, 2); dot(g, m.X(r.x), m.Y(r.y), trapCol(r.h), 6);
    lineChart(g2, [{v:r.path.map(function(p){ return H(p[0], p[1]); }), c:C.pink}], {lo:0, hi:1.6, ticks:[.1, .81]});
    var msg = r.h > .5 ? '웅덩이(가짜 바닥 ' + f2(r.h) + ')에 갇혔어요.' : (mu > .95 ? '둔덕은 넘었지만 바닥을 지나쳐 크게 맴돌았어요. 200걸음 끝 높이 ' + f2(r.h) + '.' : '둔덕을 넘어 진짜 바닥(' + f2(r.h) + ')에 닿았어요.');
    setOut(out, r.h > .5 ? 'r' : (mu > .95 ? 'a' : 'g'), '관성 ' + mu + ': ' + msg); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(+b.getAttribute('data-m')); }); }); show(.9);
};
/* ── 3-8 ① 한 줌 크기 ── */
CH.hand = function(){
  var root = $('#lab-hand'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), btns = $$('[data-k]', root), k = 20;
  function run(){ var rnd = TM.rng(103), a = 0, b = 100, lr = k > 1 ? .2 : .02, path = [[a, b]], hs = [height(a, b)];
    for(var s = 0; s < 2000 / k; s++){ var ga = 0, gb = 0;
      for(var j = 0; j < k; j++){ var i = k < 200 ? Math.floor(rnd() * 200) : j, e = a * X[i] + b - W[i]; ga += e * X[i]; gb += e; }
      a -= lr * 2 * ga / k; b -= lr * 2 * gb / k; path.push([a, b]); if(s % Math.max(1, Math.floor(2000 / k / 100)) === 0 || s === 2000 / k - 1) hs.push(height(a, b)); }
    var m = field(g, BOWL, 'bowl'); pathDraw(g, m, path.map(function(p){ return [Math.max(-20, Math.min(140, p[0])), Math.max(60, Math.min(280, p[1]))]; }), C.pink, 1.5); dot(g, m.X(a), m.Y(b), C.gold, 6);
    lineChart(g2, [{v:hs, c:C.pink}], {lo:5, hi:400, log:true, ticks:[10, 100], xl:'걸음 (' + 2000 / k + ')'});
    var h = height(a, b); report(root, '한 줌 ' + k + '. ' + 2000 / k + '걸음. 높이 ' + f2(h) + '. 보고 끝.');
    setOut(out, 'a', k === 1 ? '한 줌 1은 2,000걸음을 비틀거리며 걸었어요. 그래도 도착 높이 ' + f2(h) + '.' : k === 20 ? '한 줌 20: 100걸음, 도착 높이 ' + f2(h) + '. 조금 흔들리지만 많이 걸어요.' : '전체 200: 10걸음뿐이지만 걸음마다 정확해요. 도착 높이 ' + f2(h) + '.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ k = +b.getAttribute('data-k'); press(btns, b); }); });
  $('.go', root).addEventListener('click', run); field(g, BOWL, 'bowl'); clear(g2);
};
/* ── 3-8 보스전 ── */
var KIT = [true, true, true, true];
function flyRun(kit){ var lr = kit[0] ? .1 : .02, mu = kit[1] ? .9 : 0, starts = kit[3] ? D.ST : [D.S0], steps = Math.floor((kit[2] ? 2000 : 200) / starts.length), rnd = TM.rng(103);
  return starts.map(function(s){ return walk(s[0], s[1], lr, mu, steps, kit[2] ? .3 : 0, rnd); }); }
function botRun(){ return walk(D.S0[0], D.S0[1], 1.5, .99, 200); }
function best(R){ return R.reduce(function(b, r){ return r.h < b.h ? r : b; }); }
CH.kit = function(){
  var root = $('#boss-kit'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-c]', root);
  btns.forEach(function(b){ b.addEventListener('click', function(){ var i = +b.getAttribute('data-c'); KIT[i] = !KIT[i]; b.setAttribute('aria-pressed', KIT[i]); }); });
  $('.go', root).addEventListener('click', function(){ var R = flyRun(KIT), bt = botRun(), m = field(g, TWIN, 'twin');
    pathDraw(g, m, bt.path, 'rgba(201,162,39,.9)', 2); R.forEach(function(r){ pathDraw(g, m, r.path.filter(function(_, i){ return i % 2 === 0; }), 'rgba(42,138,95,.85)', 1.5); dot(g, m.X(r.x), m.Y(r.y), trapCol(r.h), 5); });
    dot(g, m.X(bt.x), m.Y(bt.y), C.gold, 7); txt(g, '초록 = 초파리 · 노랑 = 주판봇', 32, 20, C.ink, 12);
    setOut(out, 'a', '미리 걸어 봤어요. 결과 숫자는 보스전의 [결과 보기]에서 주판봇이 발표해요.'); });
  field(g, TWIN, 'twin');
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: false, drawMargin: 0.02,
    run: function(){ return {f:best(flyRun(KIT)).h, r:botRun().h, foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “하하하! 빠른 다리보다 맞는 장비다. 초파리 승!”',
      R: '박사: “음… 이번엔 주판봇 승. 장비 없이 웅덩이에 앉아 버렸군.”',
      D: '박사: “둘 다 비슷한 높이에 멈췄다. 무승부!”',
      X: '박사: “안개를 걷었다. 실제 산에선 못 하는 일이다. 실격!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 낮을수록 좋아요… 데이터가 그렇게 말하고 있어요. 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.fog, CH.count, CH.arrow, CH.probe, CH.walkBowl, CH.hist, CH.bounce, CH.edge, CH.sunset, CH.race, CH.starts, CH.restart, CH.ball, CH.mu, CH.hand, CH.kit, CH.boss]);
})();
