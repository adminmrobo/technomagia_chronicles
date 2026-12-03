/* 8장 실습 모듈 — 그림을 읽는 눈 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var CH = window.CH08 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', amber:'#e09a2a', bg:'#fbfaf5', moss:'#7fd1a8'};
var NAMES = ['사과', '배', '톱니'], TOOLS = ['망치', '렌치', '나사'];
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function dec(b64){ var s = atob(b64), a = []; for(var i = 0; i < s.length; i++) a.push(s.charCodeAt(i) / 255); return a; }   /* 길이 144, 행 우선 */
var EX = R.ex.map(dec);
function at(img, r, c){ return (r < 0 || c < 0 || r > 11 || c > 11) ? 0 : img[r * 12 + c]; }
function shift(img, dx, dy){ var o = []; for(var r = 0; r < 12; r++) for(var c = 0; c < 12; c++) o.push(at(img, r - dy, c - dx)); return o; }
function drawImg(g, img, x0, y0, cell, n){ n = n || 12; for(var r = 0; r < n; r++) for(var c = 0; c < n; c++){ var v = img[r * n + c]; var k = Math.round(Math.max(0, Math.min(1, v)) * 255); g.x.fillStyle = 'rgb(' + k + ',' + k + ',' + k + ')'; g.x.fillRect(x0 + c * cell, y0 + r * cell, cell, cell); } g.x.strokeStyle = C.frame; g.x.lineWidth = 1.5; g.x.strokeRect(x0, y0, cell * n, cell * n); }
function drawMap(g, m, n, x0, y0, cell, max, col){ max = max || Math.max.apply(null, m.map(Math.abs)) || 1; for(var r = 0; r < n; r++) for(var c = 0; c < n; c++){ var v = Math.max(0, m[r * n + c]) / max; g.x.fillStyle = col ? 'rgba(' + col + ',' + (0.06 + v * .94) + ')' : 'rgba(127,209,168,' + (0.06 + v * .94) + ')'; g.x.fillRect(x0 + c * cell, y0 + r * cell, cell, cell); } g.x.strokeStyle = C.frame; g.x.lineWidth = 1; g.x.strokeRect(x0, y0, cell * n, cell * n); }
function probBars(g, p, x0, y0, w, names, truth){ names = names || NAMES; var best = p.indexOf(Math.max.apply(null, p));
  p.forEach(function(v, k){ var y = y0 + k * 26; txt(g, names[k], x0, y + 14, C.ink, 12); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(x0 + 44, y + 2, w, 16); g.x.fillStyle = k === best ? (truth === undefined || truth === k ? C.ok : C.bad) : '#b5bacb'; g.x.fillRect(x0 + 44, y + 2, w * v, 16); txt(g, f2(v), x0 + 48 + w, y + 14, C.mute, 11); }); return best; }
function softmax(o){ var m = Math.max.apply(null, o), e = o.map(function(v){ return Math.exp(v - m); }), s = e.reduce(function(a, b){ return a + b; }, 0); return e.map(function(v){ return v / s; }); }
/* 펼친 눈 */
function mlp(img){ var P = R.mlp, h = []; for(var j = 0; j < P.b1.length; j++){ var z = P.b1[j]; for(var i = 0; i < 144; i++) z += img[i] * P.W1[i][j]; h.push(Math.max(0, z)); }
  var o = []; for(var k = 0; k < 3; k++){ var s = P.b2[k]; for(j = 0; j < h.length; j++) s += h[j] * P.W2[j][k]; o.push(s); } return softmax(o); }
/* 돋보기 눈: maps[c] = n×n 배열 */
function conv(maps, n, K, b){ var C0 = maps.length, F = b.length, out = []; for(var f = 0; f < F; f++){ var m = []; for(var r = 0; r < n; r++) for(var c = 0; c < n; c++){ var s = b[f], k = 0; for(var i = 0; i < 3; i++) for(var j = 0; j < 3; j++){ for(var ch = 0; ch < C0; ch++){ var rr = r + i - 1, cc = c + j - 1; if(rr >= 0 && cc >= 0 && rr < n && cc < n) s += maps[ch][rr * n + cc] * K[k * C0 + ch][f]; } k++; } m.push(Math.max(0, s)); } out.push(m); } return out; }
function pool2(m, n, avg){ var h = n / 2, o = []; for(var r = 0; r < h; r++) for(var c = 0; c < h; c++){ var a = [m[2 * r * n + 2 * c], m[2 * r * n + 2 * c + 1], m[(2 * r + 1) * n + 2 * c], m[(2 * r + 1) * n + 2 * c + 1]]; o.push(avg ? (a[0] + a[1] + a[2] + a[3]) / 4 : Math.max.apply(null, a)); } return o; }
function cnn(img){ var P = R.cnn, h1 = conv([img], 12, P.K1, P.c1), p1 = h1.map(function(m){ return pool2(m, 12); }), h2 = conv(p1, 6, P.K2, P.c2), p2 = h2.map(function(m){ return pool2(m, 6); });
  var f = p2.map(function(m){ return Math.max.apply(null, m); }), o = []; for(var k = 0; k < 3; k++){ var s = P.b[k]; for(var j = 0; j < f.length; j++) s += f[j] * P.W[j][k]; o.push(s); }
  return {h1:h1, p1:p1, h2:h2, p2:p2, prob:softmax(o)}; }
var KER = {v:[-1, 0, 1, -1, 0, 1, -1, 0, 1], h:[-1, -1, -1, 0, 0, 0, 1, 1, 1], d:[2, -1, -1, -1, 2, -1, -1, -1, 2], p:[-1, -1, -1, -1, 8, -1, -1, -1, -1]};
function hand(img, k){ var m = []; for(var r = 0; r < 12; r++) for(var c = 0; c < 12; c++){ var s = 0, q = 0; for(var i = -1; i <= 1; i++) for(var j = -1; j <= 1; j++) s += at(img, r + i, c + j) * k[q++]; m.push(s); } return m; }
function argmax(a){ var b = 0; a.forEach(function(v, i){ if(v > a[b]) b = i; }); return b; }

/* ── 8-1 ① 확대 ── */
CH.zoom = function(){
  var root = $('#lab-zoom'); if(!root) return;
  var g = cvs(root), out = $('.out', root), nb = $('.nums', root), zr = $('.zoom', root), idx = 0, nums = false;
  function draw(){ clear(g); var z = +zr.value, cell = Math.round(6 + z * 1.6), img = EX[idx], x0 = 16, y0 = (g.H - cell * 12) / 2;
    drawImg(g, img, x0, y0, cell); var show = nums && cell >= 20;
    if(show) for(var r = 0; r < 12; r++) for(var c = 0; c < 12; c++){ var v = img[r * 12 + c]; txt(g, v.toFixed(1), x0 + c * cell + cell / 2, y0 + r * cell + cell / 2 + 4, v > .5 ? C.ink : '#e8ecf5', 9, 'center'); }
    var bright = img.filter(function(v){ return v > .5; }).length, xr = x0 + cell * 12 + 24;
    if(xr < g.W - 120){ txt(g, NAMES[R.ex_y[idx]], xr, 40, C.ink, 14); txt(g, '칸 144개', xr, 66, C.mute, 12); txt(g, '밝은 칸(0.5 넘음) ' + bright + '개', xr, 88, C.mute, 12); }
    report(root, '숫자 144개. 밝은 칸 ' + bright + '개, 가장 밝은 값 ' + Math.max.apply(null, img).toFixed(2) + '. 보고 끝.');
    setOut(out, show ? 'g' : 'a', show ? NAMES[R.ex_y[idx]] + ' 한 장 = 숫자 144개. 밝은 칸이 ' + (R.ex_y[idx] === 2 ? '둥글게, 가장자리엔 돌기처럼' : '둥글게') + ' 모여 있어요.' : (nums ? '숫자를 읽으려면 확대를 더 하세요.' : '[숫자 보기]를 누르고 확대 막대를 오른쪽으로 끌어 보세요.')); }
  $('.next', root).addEventListener('click', function(){ idx = (idx + 1) % EX.length; draw(); });
  nb.addEventListener('click', function(){ nums = !nums; nb.setAttribute('aria-pressed', nums); if(nums && +zr.value < 9) zr.value = 10; draw(); });
  zr.addEventListener('input', draw); draw();
};
/* ── 8-1 ② 펼친 눈 ── */
CH.flat = function(){
  var root = $('#lab-flat'); if(!root) return;
  var g = cvs(root), out = $('.out', root), ib = $$('[data-i]', root), sb = $$('[data-s]', root), idx = 0, s = 0;
  function draw(){ clear(g); var img = shift(EX[idx], s, 0), p = mlp(img), y = R.ex_y[idx];
    drawImg(g, img, 16, 16, 12); txt(g, '→ ' + s + '칸', 16, 176, C.mute, 11);
    var bw = (g.W - 32) / 144; txt(g, '펼친 줄 (144칸)', 16, 206, C.mute, 11);
    var base = shift(EX[idx], 0, 0);
    for(var i = 0; i < 144; i++){ g.x.fillStyle = 'rgba(181,186,203,.7)'; g.x.fillRect(16 + i * bw, 260 - base[i] * 40, Math.max(1, bw - .4), base[i] * 40); g.x.fillStyle = 'rgba(217,79,138,.85)'; g.x.fillRect(16 + i * bw, 260, Math.max(1, bw - .4), img[i] * 30); }
    txt(g, '회색 = 가운데 그림, 분홍 = 지금 그림', 16, g.H - 6, C.mute, 10);
    var best = probBars(g, p, 200, 30, 220, NAMES, y); txt(g, best === y ? '✓ 맞음' : '✕ 틀림', 200, 120, best === y ? C.ok : C.bad, 14);
    return {p:p, best:best, y:y}; }
  function upd(){ var r = draw(); report(root, NAMES[r.y] + ' →' + s + '칸: 판정 ' + NAMES[r.best] + '(' + f2(r.p[r.best]) + '). 보고 끝.');
    setOut(out, r.best === r.y ? (s ? 'a' : 'g') : 'r', r.best === r.y ? (s ? '이 그림은 아직 맞혔어요. 칸을 더 옮겨 보세요.' : '가운데 그림은 잘 맞혀요.') : '한 칸만 옮겨도 펼친 줄에서는 숫자들이 전혀 다른 자리로 가요. 펼친 눈은 "어느 칸이 밝은가"를 외웠어요.'); }
  ib.forEach(function(b){ b.addEventListener('click', function(){ idx = +b.getAttribute('data-i'); press(ib, b); upd(); }); });
  sb.forEach(function(b){ b.addEventListener('click', function(){ s = +b.getAttribute('data-s'); press(sb, b); upd(); }); });
  $('.tc', root).addEventListener('click', function(){ report(root, '가운데 시험 ' + f2(R.flat[0]) + '. 보고 끝.'); setOut(out, 'a', '가운데 그림만으로 연습했어요. 가운데 시험은 쉬워요.'); });
  $('.ts', root).addEventListener('click', function(){ report(root, '가운데 시험 ' + f2(R.flat[0]) + '. 옮긴 시험 ' + f2(R.flat[1]) + '. 차이 ' + f2(R.flat[0] - R.flat[1]) + '. 보고 끝.'); setOut(out, 'r', '옮긴 그림은 처음 봐요. 셋 중 하나를 찍는 것(0.33)과 거의 같아요.'); });
  upd();
};
/* ── 8-2 ① 돋보기 끌기 ── */
CH.slide = function(){
  var root = $('#lab-slide'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), ib = $$('[data-i]', root), idx = 0, pos = -1, timer, cell = 20, x0 = 10;
  function mapOf(){ return hand(EX[idx], KER.v); }
  function draw(){ var m = mapOf(); clear(g); clear(g2); drawImg(g, EX[idx], x0, x0, cell);
    if(pos >= 0){ var r = Math.floor(pos / 12), c = pos % 12; g.x.strokeStyle = C.amber; g.x.lineWidth = 3; g.x.strokeRect(x0 + (c - 1) * cell, x0 + (r - 1) * cell, cell * 3, cell * 3); }
    var mm = m.map(function(v, i){ return i <= pos ? v : 0; }); drawMap(g2, mm, 12, x0, x0, cell, 3);
    for(var i = pos + 1; i < 144; i++){ g2.x.fillStyle = 'rgba(31,42,82,.06)'; g2.x.fillRect(x0 + (i % 12) * cell, x0 + Math.floor(i / 12) * cell, cell - 1, cell - 1); }
    var seen = m.slice(0, pos + 1), b = seen.length ? argmax(seen) : -1;
    report(root, '돋보기 지나간 자리 ' + (pos + 1) + ' / 144칸.' + (b >= 0 ? ' 가장 밝은 칸 (' + (Math.floor(b / 12) + 1) + '행, ' + (b % 12 + 1) + '열) ' + seen[b].toFixed(2) + '.' : '') + ' 보고 끝.');
    if(pos >= 143) setOut(out, 'g', '세로 테두리 돋보기가 ' + NAMES[R.ex_y[idx]] + '의 왼쪽 테두리에서 밝게 빛났어요. 돋보기는 처음부터 끝까지 같은 무늬였어요.'); else setOut(out, 'a', '돋보기 9칸과 그림 9칸을 겹쳐 "얼마나 닮았나"를 숫자 하나로 내요.'); }
  function stop(){ clearInterval(timer); timer = null; }
  $('.one', root).addEventListener('click', function(){ stop(); pos = Math.min(143, pos + 1); draw(); });
  $('.auto', root).addEventListener('click', function(){ if(timer){ stop(); return; } if(pos >= 143) pos = -1; timer = setInterval(function(){ pos = Math.min(143, pos + 3); draw(); if(pos >= 143) stop(); }, 30); });
  $('.reset', root).addEventListener('click', function(){ stop(); pos = -1; draw(); });
  g.c.addEventListener('click', function(e){ var p = TM.canvasXY(g.c, e), c = Math.floor((p[0] - x0) / cell), r = Math.floor((p[1] - x0) / cell); if(r >= 0 && r < 12 && c >= 0 && c < 12){ stop(); pos = r * 12 + c; draw(); } });
  ib.forEach(function(b){ b.addEventListener('click', function(){ idx = +b.getAttribute('data-i'); press(ib, b); stop(); pos = -1; draw(); }); });
  draw();
};
/* ── 8-2 ② 무늬 바꾸기 ── */
CH.kernel = function(){
  var root = $('#lab-kernel'); if(!root) return;
  var g = cvs(root), out = $('.out', root), kb = $$('[data-k]', root), ib = $$('[data-i]', root), grid = $('.kgrid', root), K = KER.v.slice(), idx = 4, name = '세로 테두리', cells = [];
  for(var i = 0; i < 9; i++){ (function(i){ var b = TM.el('button', {'class':'btn', type:'button'}); b.style.minWidth = '44px'; b.addEventListener('click', function(){ K[i] = K[i] >= 1 ? -1 : K[i] + 1; name = '내가 만든 무늬'; press(kb, null); draw(); }); grid.appendChild(b); cells.push(b); })(i); }
  function draw(){ cells.forEach(function(b, i){ b.textContent = (K[i] > 0 ? '+' : '') + K[i]; b.style.background = K[i] > 0 ? 'rgba(42,138,95,.18)' : K[i] < 0 ? 'rgba(207,58,58,.14)' : ''; });
    var m = hand(EX[idx], K), mx = Math.max.apply(null, m); clear(g); drawMap(g, m, 12, 6, 6, 24, Math.max(mx, .5));
    var b = argmax(m); g.x.strokeStyle = C.amber; g.x.lineWidth = 2; g.x.strokeRect(6 + (b % 12) * 24, 6 + Math.floor(b / 12) * 24, 24, 24);
    report(root, name + ' 무늬, ' + NAMES[R.ex_y[idx]] + '. 가장 밝은 칸 (' + (Math.floor(b / 12) + 1) + '행, ' + (b % 12 + 1) + '열) ' + mx.toFixed(2) + '. 보고 끝.');
    setOut(out, 'a', '학습이 진짜로 하는 일은 이 돋보기 무늬(값)를 찾는 거예요. 지금은 손으로 정했어요.'); }
  kb.forEach(function(b){ b.addEventListener('click', function(){ K = KER[b.getAttribute('data-k')].map(function(v){ return Math.max(-1, Math.min(1, v)) === v ? v : v; }); name = b.textContent; press(kb, b); draw(); }); });
  ib.forEach(function(b){ b.addEventListener('click', function(){ idx = +b.getAttribute('data-i'); press(ib, b); draw(); }); });
  press(kb, kb[0]); draw();
};
/* ── 8-2 ③ 숫자 세기 ── */
CH.count = function(){
  var root = $('#lab-count'); if(!root) return;
  var g = cvs(root), out = $('.out', root), nb = $$('[data-n]', root), fb = $$('[data-f]', root), n = 12, f = 4;
  function draw(){ var a = n * n * 32 + 32, b = 9 * f + f; clear(g); var L = function(v){ return Math.log10(v) / Math.log10(100000) * (g.W - 200); };
    [[a, '펼친 눈 첫 층', C.pink], [b, '돋보기 ' + f + '개', C.ok]].forEach(function(q, i){ var y = 40 + i * 70; txt(g, q[1], 16, y - 6, C.ink, 12); g.x.fillStyle = q[2]; g.x.fillRect(16, y, Math.max(4, L(q[0])), 28); txt(g, q[0].toLocaleString(), 24 + Math.max(4, L(q[0])), y + 19, C.ink, 13); });
    txt(g, '막대 길이는 자릿수(로그) 눈금', 16, g.H - 10, C.mute, 10);
    report(root, '그림 ' + n + '×' + n + '. 펼친 눈 ' + a.toLocaleString() + '. 돋보기 ' + b + '. ' + Math.round(a / b).toLocaleString() + '배 차이. 보고 끝.');
    setOut(out, 'g', '그림이 커져도 돋보기 쪽 숫자는 그대로예요. 돋보기 크기와 개수만 세면 되거든요.'); }
  nb.forEach(function(x){ x.addEventListener('click', function(){ n = +x.getAttribute('data-n'); press(nb, x); draw(); }); });
  fb.forEach(function(x){ x.addEventListener('click', function(){ f = +x.getAttribute('data-f'); press(fb, x); draw(); }); }); draw();
};
/* ── 8-3 ① 층 넘겨 보기 ── */
CH.layers = function(){
  var root = $('#lab-layers'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tb = $$('[data-t]', root), ib = $$('[data-i]', root), t = 0, idx = 0;
  function draw(){ var img = EX[idx], F = cnn(img); clear(g);
    if(t === 0){ drawImg(g, img, 16, 16, 22); txt(g, NAMES[R.ex_y[idx]] + ' 그림 12×12', 300, 40, C.ink, 13); report(root, '그림 12×12, 숫자 144개. 보고 끝.'); setOut(out, 'a', '이 그림을 1층 돋보기 4개가 훑어요. [1층]을 눌러 보세요.'); }
    else if(t === 1){ F.h1.forEach(function(m, k){ drawMap(g, m, 12, 16 + k * 124, 40, 9); txt(g, '돋보기 ' + (k + 1), 16 + k * 124, 30, C.mute, 11); }); report(root, '1층 지도 4장, 각 12×12. 보고 끝.'); setOut(out, 'a', '1층은 테두리·선 조각처럼 단순한 무늬에 반응하는 경향이 있어요. 작은 눈이라 깔끔하지 않을 수도 있어요.'); }
    else if(t === 2){ F.h2.forEach(function(m, k){ drawMap(g, m, 6, 16 + (k % 4) * 124, 30 + Math.floor(k / 4) * 130, 16); txt(g, '#' + (k + 1), 16 + (k % 4) * 124, 26 + Math.floor(k / 4) * 130, C.mute, 10); }); report(root, '2층 지도 8장, 각 6×6 (요약 한 번 뒤). 보고 끝.'); setOut(out, 'a', '2층은 1층 지도를 다시 훑어, 둥근 모양·돌기처럼 더 큰 무늬에 반응하는 경향이 있어요.'); }
    else { var b = probBars(g, F.prob, 30, 40, 300, NAMES, R.ex_y[idx]); report(root, '판정 ' + NAMES[b] + ' ' + f2(F.prob[b]) + '. 보고 끝.'); setOut(out, b === R.ex_y[idx] ? 'g' : 'r', '선 → 모양 → 이름. 마지막 요약(3×3 → 1칸) 뒤 판정 층이 이름을 골라요.'); } }
  tb.forEach(function(b){ b.addEventListener('click', function(){ t = +b.getAttribute('data-t'); press(tb, b); draw(); }); });
  ib.forEach(function(b){ b.addEventListener('click', function(){ idx = +b.getAttribute('data-i'); press(ib, b); draw(); }); }); draw();
};
/* ── 8-3 ② 보는 범위 ── */
CH.field = function(){
  var root = $('#lab-field'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), lb = $$('[data-l]', root), L = 2, sel = [2, 2], img = EX[0];
  function draw(){ var F = cnn(img), n = L === 1 ? 12 : 6, cell = L === 1 ? 20 : 40, m = (L === 1 ? F.h1 : F.h2).reduce(function(a, mm){ return a.map(function(v, i){ return v + mm[i]; }); }, new Array(n * n).fill(0));
    clear(g); clear(g2); drawImg(g, img, 10, 10, 20); drawMap(g2, m, n, 10, 10, cell);
    g2.x.strokeStyle = C.amber; g2.x.lineWidth = 3; g2.x.strokeRect(10 + sel[1] * cell, 10 + sel[0] * cell, cell, cell);
    var r0, r1, c0, c1; if(L === 1){ r0 = sel[0] - 1; r1 = sel[0] + 1; c0 = sel[1] - 1; c1 = sel[1] + 1; } else { r0 = 2 * sel[0] - 3; r1 = 2 * sel[0] + 4; c0 = 2 * sel[1] - 3; c1 = 2 * sel[1] + 4; }
    var size = (r1 - r0 + 1); r0 = Math.max(0, r0); c0 = Math.max(0, c0); r1 = Math.min(11, r1); c1 = Math.min(11, c1);
    g.x.strokeStyle = C.amber; g.x.lineWidth = 3; g.x.strokeRect(10 + c0 * 20, 10 + r0 * 20, (c1 - c0 + 1) * 20, (r1 - r0 + 1) * 20); g.x.fillStyle = 'rgba(224,154,42,.15)'; g.x.fillRect(10 + c0 * 20, 10 + r0 * 20, (c1 - c0 + 1) * 20, (r1 - r0 + 1) * 20);
    report(root, '1층 한 칸 3×3. 2층 한 칸 8×8. 지금 ' + L + '층 칸 → ' + size + '×' + size + (size > (r1 - r0 + 1) || size > (c1 - c0 + 1) ? ' (가장자리라 그림 밖은 잘림)' : '') + '. 보고 끝.');
    setOut(out, L === 2 ? 'g' : 'a', L === 2 ? '2층 한 칸이 사과의 절반 넘게 보고 있어요.' : '1층 한 칸은 돋보기 크기 3×3만 봐요.'); }
  g2.c.addEventListener('click', function(e){ var p = TM.canvasXY(g2.c, e), n = L === 1 ? 12 : 6, cell = L === 1 ? 20 : 40, c = Math.floor((p[0] - 10) / cell), r = Math.floor((p[1] - 10) / cell); if(r >= 0 && c >= 0 && r < n && c < n){ sel = [r, c]; draw(); } });
  lb.forEach(function(b){ b.addEventListener('click', function(){ L = +b.getAttribute('data-l'); press(lb, b); sel = L === 1 ? [5, 5] : [2, 2]; draw(); }); }); draw();
};
/* ── 8-4 ① 요약 ── */
CH.pool = function(){
  var root = $('#lab-pool'); if(!root) return;
  var g = cvs(root), out = $('.out', root), pb = $$('[data-p]', root), mode = 'max', lvl = 0;
  var M0 = hand(EX[0], KER.v).map(function(v){ return Math.max(0, v); });
  function draw(){ var maps = [M0], n = 12; for(var i = 0; i < lvl; i++){ maps.push(pool2(maps[i], n, mode === 'avg')); n /= 2; }
    clear(g); var x = 10, sizes = [12, 6, 3], cells = [16, 22, 30];
    maps.forEach(function(m, i){ drawMap(g, m, sizes[i], x, 30, cells[i], 3); txt(g, sizes[i] + '×' + sizes[i], x, 22, C.mute, 11);
      if(i > 0) for(var r = 0; r < sizes[i]; r++) for(var c = 0; c < sizes[i]; c++) txt(g, m[r * sizes[i] + c].toFixed(1), x + c * cells[i] + cells[i] / 2, 30 + r * cells[i] + cells[i] / 2 + 4, C.ink, 9, 'center');
      x += sizes[i] * cells[i] + 24; });
    var cnt = [144, 36, 9].slice(0, lvl + 1).join(' → ');
    report(root, (mode === 'max' ? '최댓값' : '평균') + ' 요약. 지도 크기 ' + cnt + '. 보고 끝.');
    setOut(out, lvl ? 'g' : 'a', lvl ? '줄였는데도 사과 테두리가 어디쯤인지 남아 있어요.' : '사과를 세로 테두리 돋보기로 훑은 12×12 지도예요. 요약해 보세요.'); }
  pb.forEach(function(b){ b.addEventListener('click', function(){ mode = b.getAttribute('data-p'); press(pb, b); if(!lvl) lvl = 1; draw(); }); });
  $('.more', root).addEventListener('click', function(){ lvl = Math.min(2, lvl + 1); draw(); });
  $('.reset', root).addEventListener('click', function(){ lvl = 0; draw(); }); draw();
};
/* ── 8-4 ② 옮겨도 같은 요약 ── */
CH.poolshift = function(){
  var root = $('#lab-poolshift'); if(!root) return;
  var g = cvs(root), out = $('.out', root), dx = 0, dy = 0;
  function P(img){ return pool2(hand(img, KER.v).map(function(v){ return Math.max(0, v); }), 12); }
  function draw(){ var a = P(EX[0]), b = P(shift(EX[0], dx, dy)); clear(g);
    drawMap(g, a, 6, 16, 40, 34, 3); txt(g, '원래 요약 6×6', 16, 30, C.mute, 11);
    drawMap(g, b, 6, 280, 40, 34, 3); txt(g, '→' + dx + ' ↓' + dy + ' 옮긴 뒤 요약', 280, 30, C.mute, 11);
    var same = 0; for(var i = 0; i < 36; i++){ var d = Math.abs(a[i] - b[i]) < .15; if(d) same++; else { g.x.strokeStyle = C.bad; g.x.lineWidth = 2; g.x.strokeRect(280 + (i % 6) * 34, 40 + Math.floor(i / 6) * 34, 34, 34); } }
    var k = dx + dy;
    report(root, '→' + dx + '칸 ↓' + dy + '칸. 요약 36칸 중 ' + same + '칸이 그대로. 보고 끝.');
    setOut(out, k === 0 ? 'a' : (same >= 30 ? 'g' : 'a'), k === 0 ? '[→]나 [↓]로 그림을 옮겨 보세요. 달라진 칸은 빨간 테두리예요.' : (dx % 2 === 0 && dy % 2 === 0 ? '2칸씩 옮기면 요약 지도가 통째로 1칸 밀려요. 모양은 그대로지만 자리가 바뀌어 빨간 칸이 많아 보여요.' : '요약은 작은 흔들림을 덮어 줘요. 하지만 크게 옮기면 요약도 바뀌어요.')); }
  $$('[data-d]', root).forEach(function(b){ b.addEventListener('click', function(){ if(b.getAttribute('data-d') === 'r') dx = Math.min(3, dx + 1); else dy = Math.min(3, dy + 1); draw(); }); });
  $('.reset', root).addEventListener('click', function(){ dx = dy = 0; draw(); }); draw();
};
/* ── 8-5 ── */
function shiftChart(g, series, sel){ clear(g); var pad = 44, X = function(k){ return pad + k / 3 * (g.W - pad - 30); }, Y = function(v){ return g.H - 34 - (v - .2) / .8 * (g.H - 60); };
  g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 10); g.x.lineTo(pad, g.H - 34); g.x.lineTo(g.W - 10, g.H - 34); g.x.stroke();
  [.33, .5, .75, 1].forEach(function(v){ txt(g, v.toFixed(2), pad - 4, Y(v) + 4, C.mute, 10, 'right'); g.x.strokeStyle = 'rgba(31,42,82,.08)'; g.x.beginPath(); g.x.moveTo(pad, Y(v)); g.x.lineTo(g.W - 10, Y(v)); g.x.stroke(); });
  for(var k = 0; k < 4; k++) txt(g, k + '칸', X(k), g.H - 16, k === sel ? C.ink : C.mute, 11, 'center');
  if(sel !== undefined){ g.x.fillStyle = 'rgba(224,154,42,.12)'; g.x.fillRect(X(sel) - 18, 10, 36, g.H - 44); }
  series.forEach(function(s){ g.x.strokeStyle = s[1]; g.x.lineWidth = 3; if(s[3]) g.x.setLineDash([6, 4]); g.x.beginPath(); s[0].forEach(function(v, k){ if(k) g.x.lineTo(X(k), Y(v)); else g.x.moveTo(X(k), Y(v)); }); g.x.stroke(); g.x.setLineDash([]);
    s[0].forEach(function(v, k){ g.x.fillStyle = s[1]; g.x.beginPath(); g.x.arc(X(k), Y(v), 4.5, 0, 7); g.x.fill(); }); txt(g, s[2], X(3) + 4, Y(s[0][3]) + (s[4] || 0), s[1], 11, 'right'); }); }
CH.vs = function(){
  var root = $('#lab-vs'); if(!root) return;
  var g = cvs(root), out = $('.out', root), kb = $$('[data-k]', root), k = 2, shown = false, B = R.by_shift;
  function draw(){ if(!shown){ clear(g); txt(g, '[시험 시작]을 누르세요.', 16, 30, C.mute); return; }
    shiftChart(g, [[B.mlp, C.pink, '펼친 눈', 0, 16], [B.cnn, C.ok, '돋보기 눈', 0, -10]], k);
    report(root, '가운데 연습만. 옮긴 시험(±3칸): 펼친 눈 ' + f2(R.flat[1]) + ', 돋보기 눈 ' + f2(R.cnn_center[1]) + '. 한 방향 ' + k + '칸: ' + f2(B.mlp[k]) + ' 대 ' + f2(B.cnn[k]) + '. 보고 끝.');
    setOut(out, k === 3 ? 'a' : 'g', k === 3 ? '3칸 옮기면 그림 가장자리가 잘려 돋보기 눈도 떨어져요.' : k === 2 ? '2칸 이동은 요약 칸(2×2)과 딱 맞아 돋보기 눈이 특히 잘 견뎌요(8-4).' : '같은 연습으로도 돋보기 눈이 훨씬 덜 떨어졌어요.'); }
  $('.go', root).addEventListener('click', function(){ shown = true; draw(); });
  kb.forEach(function(b){ b.addEventListener('click', function(){ k = +b.getAttribute('data-k'); press(kb, b); if(shown) draw(); }); }); draw();
};
CH.aug = function(){
  var root = $('#lab-aug'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), on = false, B = R.by_shift;
  function draw(){ var s = [[B.cnn, C.ok, '가운데 연습', 0, 16]]; if(on) s.push([B.aug, C.blue, '옮긴 연습', 1, -10]); shiftChart(g, s);
    tog.textContent = on ? '옮긴 연습 끄기' : '옮긴 연습 켜기'; tog.setAttribute('aria-pressed', on);
    report(root, '옮긴 연습 ' + (on ? '켬' : '끔') + '. 옮긴 시험 ' + f2(on ? R.cnn_shift[1] : R.cnn_center[1]) + (on ? ' (끔 ' + f2(R.cnn_center[1]) + ')' : '') + '. 가운데 시험 ' + f2(on ? R.cnn_shift[0] : R.cnn_center[0]) + '. 보고 끝.');
    setOut(out, on ? 'g' : 'a', on ? '눈의 구조와 연습 그림이 함께 일해요. 어느 칸수에서도 0.97 위예요.' : '가운데 그림으로만 연습한 돋보기 눈이에요. 옮긴 연습을 켜 보세요.'); }
  tog.addEventListener('click', function(){ on = !on; draw(); }); draw();
};
/* ── 8-6 ── */
CH.timeline = function(){
  var root = $('#lab-timeline'); if(!root) return;
  var box = $('.tl', root), out = $('.out', root), done = {};
  var CARDS = [['앞 장', '첫 번째 겨울', '6장: 선 하나의 한계가 알려진 뒤 신경망 연구가 한동안 식었다.', true],
    ['1980', '시각을 흉내 낸 층층 모형', '시각 연구에서 영감을 받은 계층적 신경망 모형(네오코그니트론)이 제안되었다 [R2].'],
    ['1989', '손글씨를 읽은 돋보기 눈', '역전파로 학습한 합성곱 신경망이 손글씨 우편번호 숫자를 읽었다 [R3][R4].'],
    ['2009', '큰 그림 창고', '대규모 그림 데이터셋 ImageNet이 공개되었다 [R6].'],
    ['2012', '대회의 큰 도약', 'GPU로 학습한 깊은 합성곱 신경망이 ImageNet 대회에서 이전 방법들보다 크게 낮은 오류율을 보였다. 깊은 신경망 연구가 다시 활발해진 계기로 흔히 꼽힌다 [R7].'],
    ['이후', '널리 쓰이는 눈', '돋보기 층과 요약 층을 쌓은 눈이 그림 인식의 기본 구조로 널리 쓰였다.']];
  CARDS.forEach(function(cd, i){ var b = TM.el('button', {'class':'btn', type:'button'}); b.style.cssText = 'display:block;text-align:left;min-height:120px;white-space:normal;' + (cd[3] ? 'opacity:.6' : '');
    function front(){ b.innerHTML = '<b>' + cd[0] + '</b><br><span class="small">' + cd[1] + '</span><br><span class="small" style="color:var(--mute)">눌러서 뒤집기</span>'; }
    front(); b.addEventListener('click', function(){ if(b.getAttribute('data-open')){ b.removeAttribute('data-open'); front(); return; } b.setAttribute('data-open', 1); b.innerHTML = '<b>' + cd[0] + ' · ' + cd[1] + '</b><br><span class="small">' + cd[2] + '</span>' + (cd[3] ? '' : ' <span class="chip" style="font-size:10px;border:1px solid var(--quiz);padding:0 4px;border-radius:6px">확인</span>');
      if(!cd[3]) done[i] = 1; var n = Object.keys(done).length;
      setOut(out, n >= 5 ? 'g' : 'a', n >= 5 ? '아이디어(1980) → 손글씨(1989) → 큰 데이터(2009) → 큰 도약(2012). 한 가지가 아니라 여럿이 쌓였어요.' : '카드 ' + n + ' / 5장을 뒤집었어요.'); });
    box.appendChild(b); });
  setOut(out, 'a', '카드를 눌러 뒤집어 보세요.');
};
CH.scales = function(){
  var root = $('#lab-scales'); if(!root) return;
  var g = cvs(root), out = $('.out', root), sb = $$('[data-s]', root), on = [false, false, false], NM = ['기록의 양', '계산 장치', '학습 요령'];
  function draw(){ clear(g, '#16201c'); var n = on.filter(Boolean).length;
    on.forEach(function(v, i){ var x = 90 + i * 170, y = 150, a = v ? .35 : 0; g.x.strokeStyle = '#c8ffe4'; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(x, y); g.x.lineTo(x, y + 60); g.x.stroke();
      g.x.beginPath(); g.x.moveTo(x - 50 * Math.cos(a), y - 50 * Math.sin(a) * -1); g.x.lineTo(x + 50 * Math.cos(a), y - 50 * Math.sin(a)); g.x.stroke();
      g.x.fillStyle = v ? C.gold : '#3a4a6a'; g.x.beginPath(); g.x.arc(x + 50 * Math.cos(a), y - 50 * Math.sin(a) + 10, 12, 0, 7); g.x.fill(); txt(g, NM[i], x, y + 80, '#c8ffe4', 12, 'center'); });
    var ey = 60; g.x.strokeStyle = n === 3 ? '#ffe08a' : 'rgba(200,255,228,.25)'; g.x.lineWidth = 3; g.x.beginPath(); g.x.ellipse(g.W / 2, ey, 70, n === 3 ? 30 : 4, 0, 0, 7); g.x.stroke();
    if(n === 3){ g.x.fillStyle = '#7fd1a8'; g.x.beginPath(); g.x.arc(g.W / 2, ey, 18, 0, 7); g.x.fill(); g.x.fillStyle = '#16201c'; g.x.beginPath(); g.x.arc(g.W / 2, ey, 8, 0, 7); g.x.fill(); }
    setOut(out, n === 3 ? 'g' : 'a', n === 3 ? '세 저울이 모두 기울자 숲의 거대한 눈이 깨어났어요. 어느 하나만으로는 부족했다는 것이 이 이야기의 요점이에요.' : '저울 ' + n + ' / 3. 아직 눈이 감겨 있어요.'); }
  sb.forEach(function(b){ b.addEventListener('click', function(){ var i = +b.getAttribute('data-s'); on[i] = !on[i]; b.setAttribute('aria-pressed', on[i]); draw(); }); }); draw();
};
/* ── 8-7 ── */
CH.smudge = function(){
  var root = $('#lab-smudge'); if(!root) return;
  var g = cvs(root), out = $('.out', root), eb = $$('[data-e]', root), e = 4, ex = 0;
  function draw(){ var A = R.adv_ex[ex], orig = dec(A.img[0]), adv = dec(A.img[e]), p = A.prob[e]; clear(g);
    drawImg(g, orig, 16, 30, 14); txt(g, '원본', 16, 22, C.mute, 11); drawImg(g, adv, 196, 30, 14); txt(g, '얼룩 ε ' + R.eps[e], 196, 22, C.mute, 11);
    var b = probBars(g, p, 16, 210, 380, NAMES, A.y);
    report(root, '얼룩 ' + R.eps[e] + '. 시험 정답률 ' + f2(R.smudge[e]) + '. 이 ' + NAMES[A.y] + '는 ' + NAMES[b] + '(으)로 판정. 보고 끝.');
    setOut(out, b === A.y ? (e ? 'a' : 'g') : 'r', b === A.y ? (e ? '아직 버텨요. 얼룩을 더 올려 보세요.' : '깨끗한 그림은 잘 맞혀요.') : '사람 눈엔 같은 ' + NAMES[A.y] + '인데 판정이 뒤집혔어요. 카멜레온이 웃어요.'); }
  eb.forEach(function(b){ b.addEventListener('click', function(){ e = +b.getAttribute('data-e'); press(eb, b); draw(); }); });
  $('.next', root).addEventListener('click', function(){ ex = (ex + 1) % R.adv_ex.length; draw(); }); press(eb, eb[4]); draw();
};
CH.diff = function(){
  var root = $('#lab-diff'); if(!root) return;
  var g = cvs(root), out = $('.out', root), db = $('.diffb', root), nb = $('.noiseb', root), eb = $$('[data-e]', root), e = 4, dOn = false, nOn = false;
  function draw(){ var A = R.adv_ex[0], orig = dec(A.img[0]), adv = dec(A.img[e]); clear(g);
    if(dOn){ var d = adv.map(function(v, i){ return v - orig[i]; }); for(var i = 0; i < 144; i++){ var v = d[i] / R.eps[e]; g.x.fillStyle = v > 0 ? 'rgba(217,79,138,' + Math.abs(v) + ')' : 'rgba(59,91,196,' + Math.abs(v) + ')'; g.x.fillRect(16 + (i % 12) * 14, 30 + Math.floor(i / 12) * 14, 14, 14); } g.x.strokeStyle = C.frame; g.x.strokeRect(16, 30, 168, 168); txt(g, '차이 (분홍 +, 파랑 −)', 16, 22, C.mute, 11); }
    else { drawImg(g, adv, 16, 30, 14); txt(g, '카멜레온 얼룩', 16, 22, C.mute, 11); }
    probBars(g, A.prob[e], 16, 210, 140, NAMES, A.y);
    if(nOn){ var N = A.noise[e]; drawImg(g, dec(N[0]), 280, 30, 14); txt(g, '같은 세기 무작위 점', 280, 22, C.mute, 11); probBars(g, N[1], 280, 210, 140, NAMES, A.y); }
    db.setAttribute('aria-pressed', dOn); nb.setAttribute('aria-pressed', nOn);
    report(root, 'ε ' + R.eps[e] + '. 같은 세기 무작위 점, 정답률 ' + f2(R.noise[e]) + '. 카멜레온 얼룩, ' + f2(R.smudge[e]) + '. 보고 끝.');
    setOut(out, nOn ? 'g' : 'a', nOn ? '아무 점이나 찍는다고 속지는 않아요. 볼트 눈의 약한 방향을 알고 찍을 때 속아요.' : dOn ? '모든 칸이 같은 크기(ε)만큼, 방향만 골라서 바뀌었어요.' : '[차이만 보기]로 카멜레온이 어디를 바꿨는지 보세요.'); }
  db.addEventListener('click', function(){ dOn = !dOn; draw(); }); nb.addEventListener('click', function(){ nOn = !nOn; draw(); });
  eb.forEach(function(b){ b.addEventListener('click', function(){ e = +b.getAttribute('data-e'); press(eb, b); draw(); }); }); press(eb, eb[0]); draw();
};
/* ── 8-8 ── */
CH.borrow = function(){
  var root = $('#lab-borrow'); if(!root) return;
  var g = cvs(root), out = $('.out', root), nb = $$('[data-n]', root), n = 1, T = R.transfer;
  function draw(){ clear(g); R.tool_ex.forEach(function(s, k){ drawImg(g, dec(s), 16 + k * 70, 24, 5); txt(g, TOOLS[k], 16 + k * 70, 98, C.mute, 10); });
    txt(g, '🔒 대서고 눈의 돋보기 층 (고정)', 250, 40, C.ink, 12); txt(g, '+ 새 판정 층만 배우기', 250, 60, C.ink, 12);
    [[T.scratch[n], '처음부터', C.pink], [T.borrow[n], '빌린 눈', C.ok]].forEach(function(q, i){ var y = 130 + i * 56, w = (g.W - 160) * q[0]; txt(g, q[1], 16, y + 20, C.ink, 13); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(100, y, g.W - 160, 28); g.x.fillStyle = q[2]; g.x.fillRect(100, y, w, 28); txt(g, f2(q[0]), 106 + w, y + 19, C.ink, 13); });
    txt(g, '공구 시험 90장 정답률', 16, g.H - 8, C.mute, 10);
    report(root, '공구 ' + T.n[n] + '장. 처음부터 ' + f2(T.scratch[n]) + '. 빌린 눈 ' + f2(T.borrow[n]) + '. 보고 끝.');
    setOut(out, n === 2 ? 'a' : 'g', n === 2 ? '기록이 30장쯤 되면 처음부터 배워도 거의 따라와요. 빌린 눈의 덕은 기록이 적을 때 커요.' : '선·모양을 보는 법은 도형이 달라도 비슷해서 빌려 쓸 수 있어요.'); }
  nb.forEach(function(b){ b.addEventListener('click', function(){ n = +b.getAttribute('data-n'); press(nb, b); draw(); }); }); draw();
};
CH.advtrain = function(){
  var root = $('#lab-advtrain'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), eb = $$('[data-e]', root), on = false, e = '0.08', A = R.advtrain;
  function draw(){ var v = on ? A[e] : A.off; clear(g);
    [[v[0], '깨끗한 시험', C.ok], [v[1], '얼룩 시험 (ε 0.08)', C.pink]].forEach(function(q, i){ var y = 40 + i * 80, w = (g.W - 220) * q[0]; txt(g, q[1], 16, y + 20, C.ink, 12); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(160, y, g.W - 220, 30); g.x.fillStyle = q[2]; g.x.fillRect(160, y, w, 30); txt(g, f2(q[0]), 166 + w, y + 20, C.ink, 13); });
    tog.textContent = on ? '얼룩 연습 끄기' : '얼룩 연습 켜기'; tog.setAttribute('aria-pressed', on);
    report(root, '얼룩 연습 ' + (on ? '켬(' + e + ')' : '끔') + '. 깨끗한 ' + f2(v[0]) + ', 얼룩 ' + f2(v[1]) + '. 끔: 깨끗한 ' + f2(A.off[0]) + ', 얼룩 ' + f2(A.off[1]) + '. 보고 끝.');
    setOut(out, on ? 'g' : 'r', on ? '얼룩 ' + f2(A.off[1]) + ' → ' + f2(v[1]) + '. 이번엔 깨끗한 정답률이 그대로였지만, 큰 문제에서는 조금 내려간다고 보고돼요. 방어에는 대가가 따를 수 있어요.' : '얼룩 연습이 없으면 얼룩 시험에서 크게 떨어져요.');
    var bi = TM.$('.boss .bimg'); if(bi && on) bi.classList.add('weak'); }
  tog.addEventListener('click', function(){ on = !on; draw(); });
  eb.forEach(function(b){ b.addEventListener('click', function(){ e = b.getAttribute('data-e'); press(eb, b); draw(); }); }); draw();
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false, Dl = R.duel;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ return {f:foul ? Dl.foul : Dl.f[2], r:Dl.r[2], foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “가장 큰 눈보다 속아 본 눈이 덜 속는구나. 초파리 승!”', R: '박사: “주판봇 승.”',
      D: '박사: “둘 다 반쯤 속았구나. 무승부!”', X: '박사: “시험지를 미리 봤구나. 실격이다!”'
    },
    announce: function(res){ return '주판봇: “초파리 깨끗한 ' + f2(Dl.f[0]) + ', 얼룩 ' + f2(Dl.f[1]) + ', 합계 ' + f2(res.f) + '. 주판봇 깨끗한 ' + f2(Dl.r[0]) + ', 얼룩 ' + f2(Dl.r[1]) + ', 합계 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 깨끗한 시험은 제가 ' + f2(Dl.r[0] - Dl.f[0]) + ' 높았어요… 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.zoom, CH.flat, CH.slide, CH.kernel, CH.count, CH.layers, CH.field, CH.pool, CH.poolshift, CH.vs, CH.aug, CH.timeline, CH.scales, CH.smudge, CH.diff, CH.borrow, CH.advtrain, CH.boss]);
})();
