/* 7장 실습 모듈 — 꾸중의 메아리 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var CH = window.CH07 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', amber:'#e09a2a', bg:'#fbfaf5', cave:'#16201c'};
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function sci(v){ if(v === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e); return (Math.round(m * 10) / 10) + '×10^' + e; }
function niceRatio(v){ if(v === 0) return '0 (전혀 안 닿음)'; if(v >= .1) return f2(v) + '배'; var k = Math.round(1 / v); return '약 ' + k.toLocaleString() + '분의 1'; }
var X4 = [[0, 0], [1, 1], [0, 1], [1, 0]], Y4 = [0, 0, 1, 1];
function orbsPlot(g, fn){ clear(g, C.cave); var pad = 40, M = function(v){ return pad + v * (g.W - 2 * pad); }, MY = function(v){ return g.H - pad - v * (g.H - 2 * pad); };
  if(fn) for(var px = 0; px < g.W; px += 6) for(var py = 0; py < g.H; py += 6){ var x = (px + 3 - pad) / (g.W - 2 * pad), y = (g.H - pad - py - 3) / (g.H - 2 * pad); g.x.fillStyle = fn(x, y) ? 'rgba(255,224,138,.16)' : 'rgba(60,80,120,.22)'; g.x.fillRect(px, py, 6, 6); }
  var hit = 0; X4.forEach(function(p, i){ var on = fn ? fn(p[0], p[1]) : null, ok = on === null ? null : (on ? 1 : 0) === Y4[i]; if(ok) hit++;
    g.x.fillStyle = Y4[i] ? '#ffe08a' : '#3a4a6a'; g.x.strokeStyle = ok === false ? C.bad : '#c8ffe4'; g.x.lineWidth = ok === false ? 4 : 2; g.x.beginPath(); g.x.arc(M(p[0]), MY(p[1]), 16, 0, 7); g.x.fill(); g.x.stroke(); });
  return {hit:hit, M:M, MY:MY}; }
function netDraw(g, layers, opt){ /* layers: [2,2,1] */ opt = opt || {}; clear(g, C.cave); var pos = [];
  layers.forEach(function(n, l){ pos.push([]); for(var i = 0; i < n; i++) pos[l].push([50 + l * (g.W - 100) / (layers.length - 1), g.H / 2 + (i - (n - 1) / 2) * 70]); });
  for(var l = 0; l < layers.length - 1; l++) pos[l].forEach(function(a, i){ pos[l + 1].forEach(function(b, j){ var w = opt.w ? Math.abs(opt.w[l][i][j]) : 1; g.x.strokeStyle = opt.edge ? opt.edge(l, i, j) : 'rgba(127,209,168,.6)'; g.x.lineWidth = Math.min(8, 1 + w * 1.5); g.x.beginPath(); g.x.moveTo(a[0], a[1]); g.x.lineTo(b[0], b[1]); g.x.stroke(); }); });
  pos.forEach(function(col, l){ col.forEach(function(p, i){ g.x.fillStyle = opt.fill ? opt.fill(l, i) : '#1f3a2a'; g.x.strokeStyle = '#7fd1a8'; g.x.lineWidth = 3; g.x.beginPath(); g.x.arc(p[0], p[1], 18, 0, 7); g.x.fill(); g.x.stroke(); if(opt.label) txt(g, opt.label(l, i), p[0], p[1] + 36, '#c8ffe4', 11, 'center'); }); });
  return pos; }

/* ── 7-1 ① 선 두 개 ── */
CH.two = function(){
  var root = $('#lab-two'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), btns = $$('[data-r]', root);
  var NM = {and:'둘 다 켜짐', or:'하나라도 켜짐', xor:'첫째만 켜짐'};
  function show(rule){ var fn = function(x, y){ var h1 = x + y >= .5, h2 = x + y >= 1.5; return rule === 'and' ? (h1 && h2) : rule === 'or' ? (h1 || h2) : (h1 && !h2); };
    netDraw(g, [2, 2, 1], {label:function(l, i){ return l === 0 ? ['x', 'y'][i] : l === 1 ? ['선 0.5', '선 1.5'][i] : NM[rule]; }});
    var r = orbsPlot(g2, fn); [.5, 1.5].forEach(function(c){ g2.x.strokeStyle = '#7fd1a8'; g2.x.lineWidth = 3; g2.x.beginPath(); g2.x.moveTo(r.M(c + .5), r.MY(-.5)); g2.x.lineTo(r.M(c - 1.5), r.MY(1.5)); g2.x.stroke(); });
    report(root, '엇갈림 4개 중 ' + r.hit + '개. 보고 끝.');
    setOut(out, r.hit === 4 ? 'g' : 'a', r.hit === 4 ? '선 사이 띠에 있는 구슬만 밝게! 두 선을 합치니 풀렸어요.' : '"' + NM[rule] + '"으로는 ' + r.hit + '개만 맞아요. 다른 합치기 규칙을 골라 보세요.');
    if(r.hit === 4){ var bi = TM.$('.boss .bimg'); } }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(b.getAttribute('data-r')); }); }); show('xor');
};
/* ── 7-1 ② 비교 ── */
CH.cmp = function(){
  var root = $('#lab-cmp'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-m]', root);
  function show(k){ var G = R.grid71[k], pad = 20, X = function(v){ return pad + (v + .3) / 1.6 * (g.W - 2 * pad); }, Y = function(v){ return pad + (1.3 - v) / 1.6 * (g.H - 2 * pad); }; clear(g);
    var cw = (g.W - 2 * pad) / 30, ch = (g.H - 2 * pad) / 30; for(var j = 0; j < 30; j++) for(var i = 0; i < 30; i++){ g.x.fillStyle = G[j * 30 + i] === '1' ? 'rgba(201,162,39,.22)' : 'rgba(59,91,196,.16)'; g.x.fillRect(pad + i * cw, pad + j * ch, cw + .5, ch + .5); }
    D.X.forEach(function(p, i){ var va = i >= 150; g.x.fillStyle = va ? '#fff' : (D.y[i] ? C.gold : C.blue); g.x.strokeStyle = D.y[i] ? '#8a6a10' : '#1f3a8a'; g.x.lineWidth = va ? 2.5 : 1; g.x.beginPath(); g.x.arc(X(p[0]), Y(p[1]), va ? 4.5 : 3, 0, 7); g.x.fill(); g.x.stroke(); });
    report(root, (k ? '숨은 층(마디 4)' : '신경 하나') + '. 모의고사 ' + f2(R.k71[k]) + '. (다른 쪽 ' + f2(R.k71[1 - k]) + ') 보고 끝.');
    setOut(out, k ? 'g' : 'a', k ? '숨은 층 망은 굽은 경계로 엇갈림을 잡았어요. 모의고사 ' + f2(R.k71[1]) + '.' : '신경 하나는 곧은 선 하나라 엇갈림의 절반을 놓쳐요. 모의고사 ' + f2(R.k71[0]) + '.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(+b.getAttribute('data-m')); }); }); show(0);
};
/* ── 7-2 ① 묻기 ── */
CH.ask = function(){
  var root = $('#lab-ask'); if(!root) return;
  var g = cvs(root), out = $('.out', root), asked = -1, pos;
  function draw(){ pos = netDraw(g, [2, 2, 1], {label:function(l, i){ var k = l * 10 + i; return l === 2 ? '틀림 0.71' : (k === asked ? '"모름"' : ''); }, fill:function(l, i){ return l * 10 + i === asked ? '#5a3a22' : '#1f3a2a'; }}); txt(g, '마디를 눌러 "네 탓이니?"라고 물어보세요', 10, 18, '#c8ffe4', 11); }
  g.c.addEventListener('click', function(e){ var p = TM.canvasXY(g.c, e); pos.forEach(function(col, l){ col.forEach(function(q, i){ if(Math.hypot(q[0] - p[0], q[1] - p[1]) < 22){ asked = l * 10 + i; draw();
    setOut(out, 'a', l === 2 ? '출구 마디: "나는 틀림 측정기 0.71만 알아. 누가 잘못했는지는 몰라."' : '이 마디: "나는 시킨 대로 했어. 모름." 마디마다 잘못의 크기는 적혀 있지 않아요.'); } }); }); });
  draw(); setOut(out, 'a', '틀린 판정이 나왔어요. 출구에서 보이는 건 틀림 측정기 값 하나뿐이에요.');
};
/* ── 7-2 ② 하나씩 흔들기 ── */
CH.wiggle = function(){
  var root = $('#lab-wiggle'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-n]', root), n = 9, timer, k = 0;
  function draw(){ clear(g); for(var i = 0; i < 9; i++){ var x = 20 + i * 54; g.x.fillStyle = i < k ? C.gold : '#d9dde8'; g.x.fillRect(x, 40, 40, 70); g.x.strokeStyle = C.ink; g.x.strokeRect(x, 40, 40, 70); txt(g, '손잡이 ' + (i + 1), x + 20, 128, C.mute, 10, 'center'); if(i < k) txt(g, '±', x + 20, 82, C.ink, 18, 'center'); }
    txt(g, '틀림 측정기 계산 ' + 2 * k + '번', 20, 24, C.ink, 13);
    var big = 2 * n, w = Math.min(g.W - 40, 20 + Math.log10(big) * 70); g.x.fillStyle = C.bad; g.x.fillRect(20, 150, w, 16); txt(g, '하나씩: ' + big.toLocaleString() + '번', 24 + w, 163, C.bad, 11); g.x.fillStyle = C.ok; g.x.fillRect(20, 172, 20 + Math.log10(2) * 70, 16); txt(g, '메아리: 2번', 44 + Math.log10(2) * 70, 185, C.ok, 11); }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); k = 0; timer = setInterval(function(){ k++; draw(); if(k >= 9){ clearInterval(timer);
    report(root, '손잡이 9개, 틀림 측정기 계산 18번. 손잡이 ' + n.toLocaleString() + '개면 ' + (2 * n).toLocaleString() + '번. 보고 끝.');
    setOut(out, 'a', '하나씩 흔들면 맞는 방향은 알지만, 손잡이가 많으면 끝이 안 나요.'); } }, 120); });
  btns.forEach(function(b){ b.addEventListener('click', function(){ n = +b.getAttribute('data-n'); press(btns, b); draw(); report(root, '손잡이 ' + n.toLocaleString() + '개 → 하나씩 흔들기 ' + (2 * n).toLocaleString() + '번, 메아리 2번. 보고 끝.'); }); });
  draw();
};
/* ── 작은 망 (2-2-1, 공방 부록과 같은 계산) ── */
function sig(z){ return 1 / (1 + Math.exp(-z)); }
function tinyClone(){ return JSON.parse(JSON.stringify(R.tinyW)); }
function tinyForward(W, X){ var H = [], Z = [], O = [];
  X.forEach(function(x){ var z = [0, 1].map(function(j){ return x[0] * W[0][0][0][j] + x[1] * W[0][0][1][j] + W[0][1][j]; }), h = z.map(sig), o = sig(h[0] * W[1][0][0][0] + h[1] * W[1][0][1][0] + W[1][1][0]); Z.push(z); H.push(h); O.push(o); });
  return {Z:Z, H:H, O:O}; }
function tinyLoss(O, y){ var s = 0; O.forEach(function(p, i){ p = Math.min(1 - 1e-12, Math.max(1e-12, p)); s += -(y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p)); }); return s / O.length; }
function tinyBackward(W, X, y, F){ var n = X.length, g0 = [[0, 0], [0, 0]], gb0 = [0, 0], g1 = [0, 0], gb1 = 0, dh_all = [];
  X.forEach(function(x, i){ var d = (F.O[i] - y[i]) / n; g1[0] += F.H[i][0] * d; g1[1] += F.H[i][1] * d; gb1 += d;
    var dh = [d * W[1][0][0][0], d * W[1][0][1][0]], dz = [0, 1].map(function(j){ var s = sig(F.Z[i][j]); return dh[j] * s * (1 - s); }); dh_all.push(dh);
    for(var a = 0; a < 2; a++) for(var j = 0; j < 2; j++) g0[a][j] += x[a] * dz[j]; gb0[0] += dz[0]; gb0[1] += dz[1]; });
  return {g0:g0, gb0:gb0, g1:g1, gb1:gb1}; }
function tinyStep(W, G, lr){ for(var a = 0; a < 2; a++) for(var j = 0; j < 2; j++) W[0][0][a][j] -= lr * G.g0[a][j]; W[0][1][0] -= lr * G.gb0[0]; W[0][1][1] -= lr * G.gb0[1];
  W[1][0][0][0] -= lr * G.g1[0]; W[1][0][1][0] -= lr * G.g1[1]; W[1][1][0] -= lr * G.gb1; }
var XC = X4.map(function(p){ return [p[0] - .5, p[1] - .5]; });
CH.echo = function(){
  var root = $('#lab-echo'); if(!root) return;
  var g = cvs(root), out = $('.out', root), W = tinyClone(), F = tinyForward(W, XC), G = tinyBackward(W, XC, Y4, F), stage = 0;
  var share = [[0, 0], [Math.abs(G.g0[0][0]) + Math.abs(G.g0[1][0]) + Math.abs(G.gb0[0]), Math.abs(G.g0[0][1]) + Math.abs(G.g0[1][1]) + Math.abs(G.gb0[1])], [Math.abs(G.g1[0]) + Math.abs(G.g1[1]) + Math.abs(G.gb1)]];
  function draw(){ var W2 = [W[0][0], [[W[1][0][0][0]], [W[1][0][1][0]]]];
    netDraw(g, [2, 2, 1], {w:W2, edge:function(){ return stage === 1 ? 'rgba(127,209,168,.9)' : stage === 2 ? 'rgba(224,154,42,.9)' : 'rgba(127,209,168,.35)'; },
      label:function(l, i){ if(stage < 2 || l === 0) return l === 2 && stage ? '틀림 ' + tinyLoss(F.O, Y4).toFixed(3) : ''; return '몫 ' + share[l][i].toFixed(3); }});
    txt(g, stage === 1 ? '→ 신호가 앞으로' : stage === 2 ? '← 꾸중의 메아리가 거꾸로' : '', 10, 20, stage === 2 ? C.amber : '#7fd1a8', 13); }
  $('.fwd', root).addEventListener('click', function(){ stage = 1; draw(); report(root, '앞으로 1번. 틀림 측정기 ' + tinyLoss(F.O, Y4).toFixed(4) + '. 보고 끝.'); setOut(out, 'a', '신호가 입구에서 출구로 갔어요. 이제 메아리를 보내 보세요.'); });
  $('.back', root).addEventListener('click', function(){ stage = 2; draw(); report(root, '앞으로 1번, 뒤로 1번. 손잡이 9개의 몫을 모두 계산. 보고 끝.'); setOut(out, 'g', '하나씩 흔들 필요 없이, 한 번 되돌아오면 모두의 몫이 나와요. 굵은 길일수록 몫도 커요.'); });
  draw();
};
CH.fix = function(){
  var root = $('#lab-fix'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), W, s, curve;
  function reset(){ W = tinyClone(); s = 0; curve = [tinyLoss(tinyForward(W, XC).O, Y4)]; }
  function step(n){ for(var k = 0; k < n && s < 2000; k++){ var F = tinyForward(W, XC); tinyStep(W, tinyBackward(W, XC, Y4, F), 1.0); s++; if(s % 10 === 0) curve.push(tinyLoss(tinyForward(W, XC).O, Y4)); } }
  function draw(){ clear(g); var pad = 34, X = function(i){ return pad + i / 200 * (g.W - pad - 10); }, Y = function(v){ return g.H - pad - v / .8 * (g.H - pad - 12); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
    g.x.strokeStyle = C.pink; g.x.lineWidth = 2.5; g.x.beginPath(); curve.forEach(function(v, i){ if(i) g.x.lineTo(X(i), Y(v)); else g.x.moveTo(X(i), Y(v)); }); g.x.stroke();
    txt(g, '걸음 0 → 2000', g.W - 10, g.H - 8, C.mute, 10, 'right'); txt(g, '틀림 측정기', 4, 14, C.mute, 10);
    var F = tinyForward(W, XC), L = tinyLoss(F.O, Y4), r = orbsPlot(g2, function(x, y){ return tinyForward(W, [[x - .5, y - .5]]).O[0] >= .5; });
    report(root, s + '걸음. 틀림 측정기 ' + L.toFixed(4) + '. 엇갈림 ' + r.hit + ' / 4. 보고 끝.');
    setOut(out, r.hit === 4 && s >= 500 ? 'g' : 'a', r.hit === 4 && s >= 500 ? '메아리가 알려 준 몫만큼 모든 손잡이를 돌렸더니 엇갈림을 풀었어요.' : '처음엔 천천히, 어느 순간 빠르게 내려가요.'); }
  $('.one', root).addEventListener('click', function(){ step(1); draw(); });
  $$('[data-k]', root).forEach(function(b){ b.addEventListener('click', function(){ step(+b.getAttribute('data-k')); draw(); }); });
  $('.all', root).addEventListener('click', function(){ step(2000); draw(); });
  $('.reset', root).addEventListener('click', function(){ reset(); draw(); }); reset(); draw();
};
/* ── 메아리 막대 ── */
function echoBars(g, arr, title){ clear(g); var n = arr.length, base = g.H - 28, top = 22, lo = -14, bw = Math.min(40, (g.W - 60) / n);
  var Y = function(v){ if(v <= 0) return base; var t = (Math.log10(v) - lo) / (1.5 - lo); return base - Math.max(0, Math.min(1, t)) * (base - top); };
  [0, -3, -6, -9, -12].forEach(function(e){ var y = Y(Math.pow(10, e)); g.x.strokeStyle = 'rgba(31,42,82,.1)'; g.x.beginPath(); g.x.moveTo(44, y); g.x.lineTo(g.W - 6, y); g.x.stroke(); txt(g, e === 0 ? '1' : '10^' + e, 40, y + 4, C.mute, 9, 'right'); });
  arr.forEach(function(v, i){ var x = 50 + i * ((g.W - 60) / n), h = base - Y(v); g.x.fillStyle = v === 0 ? C.bad : (v < 1e-3 ? 'rgba(224,154,42,.5)' : C.amber); g.x.fillRect(x, base - h, Math.max(2, bw - 3), Math.max(h, v === 0 ? 2 : 0)); });
  txt(g, '← 첫 층', 50, base + 16, C.mute, 10); txt(g, '출구 쪽 →', g.W - 6, base + 16, C.mute, 10, 'right'); if(title) txt(g, title, 50, 14, C.ink, 11); }
CH.depth = function(){
  var root = $('#lab-depth'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-l]', root);
  function show(L){ var e = R.echo['sigmoid' + L]; echoBars(g, e, '부드러운 언덕 ' + L + '층: 층별 메아리 (출구 쪽 = 1)');
    report(root, L + '층. 출구 쪽 메아리 1, 첫 층 ' + niceRatio(e[0]) + '. 보고 끝.');
    setOut(out, L >= 10 ? 'r' : 'a', L >= 10 ? '앞쪽 층은 꾸중을 거의 못 들어요. 그래서 거의 안 바뀌어요.' : '층이 늘수록 첫 층에 닿는 메아리가 빠르게 줄어요.');
    var bi = TM.$('.boss .bimg'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(+b.getAttribute('data-l')); }); }); show(10);
};
CH.deep = function(){
  var root = $('#lab-deep'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ echoBars(g, R.sig10_change.map(function(v){ return v / R.sig10_change[R.sig10_change.length - 1]; }), '층별 손잡이 변화 (출구 = 1)');
    clear(g2); var v = R.sig10_val, pad = 30, X = function(i){ return pad + i / (v.length - 1) * (g2.W - pad - 10); }, Y = function(a){ return g2.H - pad - (a - .3) / .7 * (g2.H - pad - 12); };
    g2.x.strokeStyle = C.frame; g2.x.lineWidth = 2; g2.x.beginPath(); g2.x.moveTo(pad, 8); g2.x.lineTo(pad, g2.H - pad); g2.x.lineTo(g2.W - 8, g2.H - pad); g2.x.stroke();
    [.5, 1].forEach(function(a){ txt(g2, a.toFixed(1), pad - 4, Y(a) + 4, C.mute, 10, 'right'); });
    g2.x.strokeStyle = C.blue; g2.x.setLineDash([5, 3]); g2.x.lineWidth = 2.5; g2.x.beginPath(); v.forEach(function(a, i){ if(i) g2.x.lineTo(X(i), Y(a)); else g2.x.moveTo(X(i), Y(a)); }); g2.x.stroke(); g2.x.setLineDash([]); txt(g2, '모의고사 (10바퀴마다)', pad + 4, 18, C.mute, 10);
    report(root, '300바퀴. 모의고사 ' + f2(v[v.length - 1]) + '. 앞쪽 층 손잡이 변화 ' + sci(R.sig10_change[0]) + '. 보고 끝.');
    setOut(out, 'r', '동전 던지기(0.50)예요. 앞쪽 층은 거의 안 바뀌었어요.'); });
  clear(g); clear(g2);
};
/* ── 7-5 ── */
CH.act = function(){
  var root = $('#lab-act'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), btns = $$('[data-a]', root);
  function show(a){ clear(g); var pad = 20, X = function(z){ return pad + (z + 4) / 8 * (g.W - 2 * pad); }, Y = function(v){ return g.H / 2 + 60 - v * 30; };
    var fn = {step:function(z){ return z >= 0 ? 1 : 0; }, sigmoid:sig, relu:function(z){ return Math.max(0, z) / 2; }}[a], dfn = {step:function(){ return 0; }, sigmoid:function(z){ var s = sig(z); return s * (1 - s); }, relu:function(z){ return z > 0 ? 1 : 0; }}[a];
    [[fn, C.pink, '문턱 모양'], [dfn, C.amber, '그 기울기(메아리가 지나가는 비율)']].forEach(function(q, k){ g.x.strokeStyle = q[1]; g.x.lineWidth = 3; g.x.beginPath(); for(var z = -4; z <= 4.001; z += .05){ var y = Y(q[0](z)) - k * 0; if(z === -4) g.x.moveTo(X(z), y); else g.x.lineTo(X(z), y); } g.x.stroke(); txt(g, q[2], 8, 16 + k * 14, q[1], 10); });
    var e = a === 'step' ? new Array(10).fill(0) : R.echo[a + '10'];
    echoBars(g2, e, '10층: 층별 메아리');
    report(root, '계단: 메아리 0. 언덕: ' + niceRatio(R.echo.sigmoid10[0]) + '. 꺾인 문턱: ' + niceRatio(R.echo.relu10[0]) + '. 보고 끝.');
    setOut(out, a === 'relu' ? 'g' : 'r', a === 'step' ? '계단은 기울기가 0이라 메아리가 전혀 못 지나가요.' : a === 'sigmoid' ? '언덕은 지날 때마다 메아리를 깎아요(많아야 4분의 1).' : '꺾인 문턱은 켜진 길에서 메아리를 그대로 넘겨요. 이 10층 망은 모의고사 ' + f2(R.relu10_val) + '까지 배워요.');
    if(a === 'relu'){ var bi = TM.$('.boss .bimg'); if(bi) bi.classList.add('weak'); } }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(b.getAttribute('data-a')); }); }); show('relu');
};
CH.dead = function(){
  var root = $('#lab-dead'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-lr]', root);
  function show(lr){ var d = R.dead[lr], M = d[2]; clear(g); var cw = (g.W - 40) / M.length;
    M.forEach(function(col, l){ col.forEach(function(dead, i){ var x = 24 + l * cw + cw / 2, y = 24 + i * 22; g.x.fillStyle = dead ? '#b5bacb' : C.ok; g.x.beginPath(); g.x.arc(x, y, 8, 0, 7); g.x.fill(); }); txt(g, (l + 1), 24 + l * cw + cw / 2, g.H - 8, C.mute, 10, 'center'); });
    report(root, '걸음 ' + lr + '. 꺼진 채 멈춘 마디 ' + Math.round(d[0] * 100) + '%. 모의고사 ' + f2(d[1]) + '. 보고 끝.');
    setOut(out, +lr > .5 ? 'r' : 'a', +lr > .5 ? '큰 걸음 한 번에 많은 마디가 음수 쪽으로 빠져, 다시 깨어나지 못했어요.' : '보통 걸음에서도 일부(' + Math.round(d[0] * 100) + '%)는 꺼진 채 멈춰요. 그래도 나머지로 잘 배웠어요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(b.getAttribute('data-lr')); }); }); show('0.1');
};
/* ── 7-6 ── */
CH.res = function(){
  var root = $('#lab-res'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), btns = $$('[data-l]', root), on = false, L = 30;
  function show(){ var e = R.echo['relu' + L + (on ? 'r' : '')]; echoBars(g, e, '꺾인 문턱 ' + L + '층 · 통로 ' + (on ? '있음' : '없음'));
    tog.textContent = on ? '통로 닫기' : '통로 열기'; tog.setAttribute('aria-pressed', on);
    report(root, L + '층, 통로 ' + (on ? '열림' : '닫힘') + '. 첫 층 메아리 ' + niceRatio(e[0]) + '. 보고 끝.');
    setOut(out, on ? 'g' : (e[0] === 0 ? 'r' : 'a'), on ? '통로 덕분에 메아리가 깊은 층을 거치지 않고 앞쪽까지 와요.' : e[0] === 0 ? '모든 마디가 꺼진 채 시작해 메아리가 전혀 닿지 않아요.' : '꺾인 문턱만으로도 어느 정도 닿지만, 깊을수록 약해져요.'); }
  tog.addEventListener('click', function(){ on = !on; show(); });
  btns.forEach(function(b){ b.addEventListener('click', function(){ L = +b.getAttribute('data-l'); press(btns, b); show(); }); }); show();
};
CH.depthacc = function(){
  var root = $('#lab-depthacc'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ clear(g); var Ls = [5, 10, 20, 30], pad = 40, X = function(i){ return pad + i / 3 * (g.W - pad - 30); }, Y = function(v){ return g.H - pad - (v - .4) / .6 * (g.H - pad - 16); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
    [.5, .75, 1].forEach(function(v){ txt(g, v.toFixed(2), pad - 4, Y(v) + 4, C.mute, 10, 'right'); }); Ls.forEach(function(l, i){ txt(g, l + '층', X(i), g.H - pad + 16, C.mute, 10, 'center'); });
    [[0, C.bad, '통로 없음'], [1, C.ok, '통로 있음']].forEach(function(q){ g.x.strokeStyle = q[1]; g.x.lineWidth = 3; g.x.beginPath(); Ls.forEach(function(l, i){ var v = R.depth[l][q[0]]; if(i) g.x.lineTo(X(i), Y(v) + q[0] * -3); else g.x.moveTo(X(i), Y(v) + q[0] * -3); }); g.x.stroke();
      Ls.forEach(function(l, i){ g.x.fillStyle = q[1]; g.x.beginPath(); g.x.arc(X(i), Y(R.depth[l][q[0]]) + q[0] * -3, 5, 0, 7); g.x.fill(); }); txt(g, q[2], X(3) - 4, Y(R.depth[30][q[0]]) - 10, q[1], 11, 'right'); });
    report(root, '통로 없음 30층 ' + f2(R.depth[30][0]) + ', 통로 있음 30층 ' + f2(R.depth[30][1]) + '. 보고 끝.');
    setOut(out, 'g', '통로가 있으면 층을 쌓아도 나빠지지 않아요. 그렇다고 30층이 5층보다 나은 것도 아니에요.'); });
  clear(g); txt(g, '[깊이별 학습 비교]를 누르세요.', 12, 24, C.mute);
};
/* ── 7-7 ── */
CH.perm = function(){
  var root = $('#lab-perm'); if(!root) return;
  var g = cvs(root), out = $('.out', root), P = R.perm, shown = {}, NM = {redness:'붉은 정도', elongation:'길쭉한 정도', stem:'꼭지 길이', weekday:'수확 요일'};
  function draw(){ clear(g); var keys = ['redness', 'elongation', 'stem', 'weekday'], base = g.H - 30, sc = (base - 20) / .45;
    keys.forEach(function(k, i){ var x = 40 + i * 120; txt(g, NM[k], x + 40, base + 16, C.ink, 11, 'center');
      if(shown[k]){ var v = P.drop[k], h = Math.max(2, v * sc); g.x.fillStyle = v > .1 ? C.bad : '#b5bacb'; g.x.fillRect(x + 10, base - h, 60, h); txt(g, '−' + v.toFixed(3), x + 40, base - h - 6, C.ink, 12, 'center'); }
      else { g.x.strokeStyle = C.mute; g.x.setLineDash([4, 3]); g.x.strokeRect(x + 10, base - 40, 60, 40); g.x.setLineDash([]); txt(g, '?', x + 40, base - 16, C.mute, 14, 'center'); } });
    txt(g, '모의고사 ' + P.base.toFixed(2) + '에서 떨어진 정도', 12, 16, C.mute, 11); }
  $$('[data-f]', root).forEach(function(b){ b.addEventListener('click', function(){ var k = b.getAttribute('data-f'); shown[k] = 1; b.setAttribute('aria-pressed', true); draw();
    report(root, Object.keys(shown).map(function(q){ return NM[q] + ' 가림 −' + P.drop[q].toFixed(3); }).join(', ') + '. 보고 끝.');
    setOut(out, Object.keys(shown).length === 4 ? 'g' : 'a', Object.keys(shown).length === 4 ? '길쭉한 정도와 붉은 정도가 중요했어요. 정답과 무관한 수확 요일에도 아주 조금 기댔어요. 망이 우연을 조금 외웠다는 신호예요.' : NM[k] + '을(를) 가리니 ' + P.drop[k].toFixed(3) + ' 떨어졌어요.'); }); });
  draw();
};
CH.explain = function(){
  var root = $('#lab-explain'); if(!root) return;
  var CARDS = [['1장 규칙 주문서의 리본', 'y', '<a href="../ch01/1-1_rule_scroll.html#lab2">1-1 판정 이유 따라가기</a>'], ['가려 보기 막대', 'p', ''], ['망의 손잡이 목록(숫자 수백 개)', 'n', '']], NM = {y:'예', p:'일부', n:'아니오'};
  var box = $('.cards', root), out = $('.out', root), done = {};
  CARDS.forEach(function(cd, i){ var row = TM.el('div', {'class':'ctrl'}, [TM.el('b', {html:cd[0] + (cd[2] ? ' (' + cd[2] + ')' : '')})]);
    ['y', 'p', 'n'].forEach(function(k){ var b = TM.el('button', {'class':'btn', type:'button', text:NM[k]}); row.appendChild(b);
      b.addEventListener('click', function(){ var ok = k === cd[1]; b.style.borderColor = ok ? C.ok : C.bad; b.textContent = NM[k] + (ok ? ' ✓' : ' ✕'); if(ok) done[i] = 1;
        setOut(out, ok ? (Object.keys(done).length === 3 ? 'g' : 'a') : 'r', ok ? (Object.keys(done).length === 3 ? '리본은 이유를 한 줄로 보여 주고, 가려 보기는 일부를, 손잡이 목록은 아무것도 말해 주지 않아요.' : '맞아요.') : '다시 생각해 보세요.'); }); });
    box.appendChild(row); });
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ return {f:R.duel[0], r:foul ? R.duel[2] : R.duel[1], foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “하하하! 깊이보다 메아리가 닿는 길이 먼저였다. 초파리 승!”', R: '박사: “주판봇 승.”',
      D: '박사: “둘 다 메아리가 닿지 않았구나. 무승부!”', X: '박사: “모의고사를 연습장에 넣으면 실격이다!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 데이터가 그렇게 말하고 있어요… 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.two, CH.cmp, CH.ask, CH.wiggle, CH.echo, CH.fix, CH.depth, CH.deep, CH.act, CH.dead, CH.res, CH.depthacc, CH.perm, CH.explain, CH.boss]);
})();
