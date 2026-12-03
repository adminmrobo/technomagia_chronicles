/* 6장 실습 모듈 — 마법 신경 하나 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent);
var CH = window.CH06 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', green:'#2a8a5f', bg:'#fbfaf5'};
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function r1(v){ return Math.round(v * 10) / 10; }
/* 퍼셉트론 (공방 부록과 같은 순서·같은 계산) */
function perceptron(X, y, order, epochs, lr, val, stop, cb){
  var w0 = 0, w1 = 0, b = 0, moves = 0, hist = [], trace = [];
  function acc(XX, yy){ var c = 0; for(var i = 0; i < XX.length; i++){ var o = (w0 * XX[i][0] + w1 * XX[i][1] + b >= 0) ? 1 : -1; if(o === yy[i]) c++; } return c / yy.length; }
  for(var ep = 0; ep < epochs; ep++){ var changed = 0;
    for(var k = 0; k < order.length; k++){ var i = order[k], s = w0 * X[i][0] + w1 * X[i][1] + b, out = s >= 0 ? 1 : -1;
      if(out !== y[i]){ w0 += lr * y[i] * X[i][0]; w1 += lr * y[i] * X[i][1]; b += lr * y[i]; moves++; changed++; trace.push(acc(X, y)); } }
    hist.push([acc(X, y), val ? acc(val[0], val[1]) : null]); if(cb) cb(ep, w0, w1, b);
    if(stop && changed === 0) break; }
  return {w:[w0, w1, b], moves:moves, hist:hist, trace:trace};
}
function lineOnPlane(pl, w0, w1, b, col){ /* w0 x + w1 y + b = 0 */
  var pts = [];
  if(Math.abs(w1) > 1e-9){ [0, 1].forEach(function(x){ pts.push([x, -(w0 * x + b) / w1]); }); } else if(Math.abs(w0) > 1e-9){ [0, 1].forEach(function(y){ pts.push([-b / w0, y]); }); }
  if(pts.length === 2) pl.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], col || C.pink, 3);
}

/* ── 6-1 ① 신호 모으기 ── */
CH.signal = function(){
  var root = $('#lab-signal'); if(!root) return;
  var g = cvs(root), out = $('.out', root), S = $$('input', root), on = 0, off = 0, last = null;
  function draw(){ var v = S.map(function(s){ return +s.value; }), sum = r1(v[0] * .4 + v[1] * .4 + v[2] * .4) , lit = sum >= .7 - 1e-9; clear(g, '#10241a');
    var nx = 380, ny = 120, src = [[60, 50, '꽃향기'], [60, 120, '햇빛'], [60, 190, '바람']];
    src.forEach(function(s, i){ g.x.strokeStyle = 'rgba(127,209,168,' + (.15 + v[i] * .85) + ')'; g.x.lineWidth = 4 + v[i] * 8; g.x.beginPath(); g.x.moveTo(s[0] + 40, s[1]); g.x.quadraticCurveTo(250, s[1], nx - 30, ny); g.x.stroke(); txt(g, s[2] + ' ' + v[i].toFixed(1), s[0] - 40, s[1] + 4, '#c8ffe4', 12); });
    g.x.fillStyle = '#1f3a2a'; g.x.strokeStyle = '#7fd1a8'; g.x.lineWidth = 3; g.x.beginPath(); g.x.arc(nx, ny, 30, 0, 7); g.x.fill(); g.x.stroke();
    g.x.fillStyle = lit ? '#ffe08a' : '#2a5a40'; g.x.beginPath(); g.x.arc(nx, ny, 30 * Math.min(1, sum / 1.2), 0, 7); g.x.fill();
    txt(g, '모인 양 ' + sum.toFixed(2) + ' / 문턱 0.70', nx, ny + 52, '#c8ffe4', 12, 'center');
    if(lit){ for(var k = 0; k < 6; k++){ g.x.fillStyle = 'rgba(255,224,138,.8)'; g.x.fillRect(nx + 40 + (k * 13) % 60, ny - 60 + (k * 23) % 50, 4, 4); } txt(g, '빛남!', nx + 40, ny - 40, '#ffe08a', 14); }
    if(last !== null && last !== lit){ if(lit) on++; else off++; } last = lit;
    report(root, '모인 양 ' + sum.toFixed(2) + '. ' + (lit ? '켜짐' : '꺼짐') + '. 지금까지 켜짐 ' + on + '번, 꺼짐 ' + off + '번. 보고 끝.');
    var strong = v.filter(function(a){ return a >= .9; }).length;
    if(lit) setOut(out, 'g', strong >= 2 ? '둘 이상이 세지면 마디가 켜져요.' : '셋이 함께 어느 정도 세면 켜져요.');
    else setOut(out, 'a', strong === 1 ? '하나만 아주 세도 0.4밖에 안 모여서 꺼져 있어요. 줄기마다 귀 기울임이 다르면 어떨까요? (6-2)' : '모인 양이 문턱 0.7에 못 미쳐요.'); }
  S.forEach(function(s){ s.addEventListener('input', draw); }); draw();
};
/* ── 6-1 ② 닮은 점과 다른 점 ── */
CH.bio = function(){
  var root = $('#lab-bio'); if(!root) return;
  var CARDS = [['신호를 받는다', 'both'], ['문턱이 있다(단순화)', 'both'], ['화학 물질로 신호를 전한다', 'bio'], ['숫자 몇 개로 전부 정해진다', 'art'], ['몸 안에서 자라고 변한다', 'bio'], ['똑같이 복사할 수 있다', 'art']];
  var NM = {bio:'생물 뉴런', art:'마법 신경', both:'둘 다'}, box = $('.cards', root), out = $('.out', root), done = {};
  CARDS.forEach(function(cd, i){ var row = TM.el('div', {'class':'ctrl'}, [TM.el('b', {text:cd[0]})]);
    ['bio', 'art', 'both'].forEach(function(k){ var b = TM.el('button', {'class':'btn', type:'button', text:NM[k]}); row.appendChild(b);
      b.addEventListener('click', function(){ var ok = k === cd[1]; b.style.borderColor = ok ? C.ok : C.bad; b.textContent = NM[k] + (ok ? ' ✓' : ' ✕'); if(ok) done[i] = 1; var n = Object.keys(done).length;
        setOut(out, ok ? (n === 6 ? 'g' : 'a') : 'r', ok ? (n === 6 ? '여섯 장 모두! 마법 신경은 생물 뉴런에서 뼈대만 빌려 왔어요.' : '맞아요. ' + n + ' / 6') : '다시 생각해 보세요.'); }); });
    box.appendChild(row); });
};
/* ── 6-2 조언 ── */
var ADV = D.advice, NAMES = ['볼트', '모아', '주판봇'];
function adviceHits(w, t){ return ADV.map(function(d){ var s = r1(w[0] * d[0] + w[1] * d[1] + w[2] * d[2]); return {s:s, go:s >= t - 1e-9 ? 1 : 0, y:d[3]}; }); }
function calendar(g, res, t){ clear(g); var cw = (g.W - 20) / 6;
  res.forEach(function(r, i){ var x = 10 + (i % 6) * cw, y = 10 + Math.floor(i / 6) * 92, ok = r.go === r.y;
    g.x.fillStyle = ok ? 'rgba(42,138,95,.15)' : 'rgba(207,58,58,.2)'; g.x.fillRect(x, y, cw - 6, 84); g.x.strokeStyle = ok ? C.ok : C.bad; g.x.lineWidth = 2; g.x.strokeRect(x, y, cw - 6, 84);
    txt(g, (i + 1) + '일', x + 6, y + 16, C.mute, 11); txt(g, '모인 양 ' + r.s.toFixed(1), x + 6, y + 36, C.ink, 11); txt(g, (r.go ? '가자' : '말자') + ' / ' + (r.y ? '맑음' : '비'), x + 6, y + 56, C.ink, 11); txt(g, ok ? '✓' : '✕', x + cw - 22, y + 76, ok ? C.ok : C.bad, 16); }); }
CH.advice = function(){
  var root = $('#lab-advice'); if(!root) return;
  var g = cvs(root), out = $('.out', root), S = [0, 1, 2].map(function(i){ return $('[name=w' + i + ']', root); });
  function draw(){ var w = S.map(function(s){ return +s.value; }); w.forEach(function(v, i){ $('.v' + i, root).textContent = v.toFixed(1); });
    var res = adviceHits(w, .5), h = res.filter(function(r){ return r.go === r.y; }).length; calendar(g, res);
    report(root, NAMES.map(function(n, i){ return n + ' ' + w[i].toFixed(1); }).join(', ') + '. 12일 중 ' + h + '일 맞힘. 보고 끝.');
    setOut(out, h >= 10 ? 'g' : 'a', h >= 10 ? '볼트 말을 많이 들으니 잘 맞아요. 볼트는 기압계를 보거든요.' : h + '일 맞혔어요. 누구 말이 날씨와 가장 잘 맞는지 달력을 보세요.'); }
  S.forEach(function(s){ s.addEventListener('input', draw); }); draw();
};
CH.reverse = function(){
  var root = $('#lab-reverse'); if(!root) return;
  var out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ var a = adviceHits([.6, .3, .1], .5).filter(function(r){ return r.go === r.y; }).length, b = adviceHits([.6, .3, -.5], .5).filter(function(r){ return r.go === r.y; }).length;
    var s = $('#lab-advice [name=w2]'); if(s){ s.value = -0.5; s.dispatchEvent(new Event('input')); }
    setOut(out, 'a', '주판봇을 −0.5로 들으니 ' + a + '일 → ' + b + '일. 주판봇이 "가자"라고 할수록 결정이 "말자" 쪽으로 기울어요. 위 달력에도 반영했어요.'); });
};
/* ── 6-3 문턱 ── */
CH.thr = function(){
  var root = $('#lab-thr'); if(!root) return;
  var g = cvs(root), s = $('[name=t]', root), out = $('.out', root);
  function draw(){ var t = +s.value, res = adviceHits([.6, .3, .1], t), n = res.filter(function(r){ return r.go; }).length; $('.tv', root).textContent = t.toFixed(1); clear(g);
    var base = g.H - 30, sc = (base - 20) / 1.2, bw = (g.W - 40) / 12;
    res.forEach(function(r, i){ var h = r.s * sc; g.x.fillStyle = r.go ? C.ok : '#b5bacb'; g.x.fillRect(24 + i * bw, base - h, bw - 6, h); txt(g, (i + 1), 24 + i * bw + (bw - 6) / 2, base + 14, C.mute, 10, 'center'); });
    var ty = base - t * sc; g.x.strokeStyle = C.bad; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(16, ty); g.x.lineTo(g.W - 8, ty); g.x.stroke(); txt(g, '문턱 ' + t.toFixed(1), g.W - 10, ty - 6, C.bad, 12, 'right');
    report(root, '문턱 ' + t.toFixed(1) + '. 12일 중 "가자" ' + n + '일. 보고 끝.');
    setOut(out, 'a', '문턱이 ' + t.toFixed(1) + '이면 초록 막대(넘은 날)가 ' + n + '개예요. 문턱을 높이면 잘 켜지지 않아요.'); }
  s.addEventListener('input', draw); draw();
};
CH.shape = function(){
  var root = $('#lab-shape'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-s]', root);
  function draw(m){ clear(g); var pad = 34, X = function(z){ return pad + (z + 5) / 10 * (g.W - pad - 10); }, Y = function(v){ return g.H - pad - v * (g.H - pad - 16); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
    g.x.setLineDash([4, 3]); g.x.beginPath(); g.x.moveTo(X(0), 8); g.x.lineTo(X(0), g.H - pad); g.x.stroke(); g.x.setLineDash([]);
    txt(g, '모인 양 − 문턱 →', g.W - 10, g.H - 8, C.mute, 11, 'right'); txt(g, '출력', 4, 14, C.mute, 11); txt(g, '1', pad - 6, Y(1) + 4, C.mute, 10, 'right'); txt(g, '0', pad - 6, Y(0) + 4, C.mute, 10, 'right');
    g.x.strokeStyle = C.pink; g.x.lineWidth = 3; g.x.beginPath();
    for(var z = -5; z <= 5.001; z += .05){ var v = m === 'step' ? (z >= 0 ? 1 : 0) : 1 / (1 + Math.exp(-z)); if(z === -5) g.x.moveTo(X(z), Y(v)); else g.x.lineTo(X(z), Y(v)); } g.x.stroke();
    [-3, -1, 0, 1, 3].forEach(function(z){ var v = m === 'step' ? (z >= 0 ? 1 : 0) : 1 / (1 + Math.exp(-z)); g.x.fillStyle = C.gold; g.x.beginPath(); g.x.arc(X(z), Y(v), 5, 0, 7); g.x.fill(); txt(g, v.toFixed(2), X(z), Y(v) - 10, C.ink, 10, 'center'); });
    setOut(out, m === 'step' ? 'a' : 'g', m === 'step' ? '계단은 딱 끊어요. 넘으면 1, 못 넘으면 0. 얼마나 아깝게 못 넘었는지는 몰라요.' : '부드러운 언덕은 "얼마나 켜졌는지"를 0과 1 사이 값으로 알려 줘요. 문턱과 같으면 0.50, 1만큼 넘으면 0.73.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); draw(b.getAttribute('data-s')); }); }); draw('step');
};
/* ── 6-4 ── */
function fruitPlane(g, P, show, line){ var pl = TM.plane(g.c); pl.clear();
  if(line) pl.shade(function(x, y){ return (line[0] * x + line[1] * y + line[2] >= 0) ? 'rgba(229,72,77,.12)' : 'rgba(143,191,47,.18)'; }, 8);
  pl.axes('붉은 정도 →', '길쭉한 정도 →');
  (show || P.X.map(function(_, i){ return i; })).forEach(function(i){ var p = P.X[i], va = P.va.indexOf(i) >= 0; pl.point(p[0], p[1], P.y[i] > 0 ? 'apple' : 'pear', {size:va ? 5 : 4, fill:va ? '#fff' : null, stroke:va ? (P.y[i] > 0 ? '#e5484d' : '#5a8a1f') : null}); });
  if(line) lineOnPlane(pl, line[0], line[1], line[2]); return pl; }
CH.hand = function(){
  var root = $('#lab-hand'); if(!root) return;
  var g = cvs(root), out = $('.out', root), a = $('[name=a]', root), c = $('[name=c]', root), P = D.common;
  function draw(){ var t = +a.value * Math.PI / 180, w0 = Math.cos(t), w1 = Math.sin(t), b = +c.value - (w0 * .5 + w1 * .5), corr = 0;
    P.X.forEach(function(p, i){ if(((w0 * p[0] + w1 * p[1] + b) >= 0 ? 1 : -1) === P.y[i]) corr++; }); var best = Math.max(corr, P.X.length - corr);
    if(P.X.length - corr > corr){ w0 = -w0; w1 = -w1; b = -b; }
    fruitPlane(g, P, null, [w0, w1, b]);
    setOut(out, best === 160 ? 'g' : 'a', '160개 중 ' + best + '개를 갈랐어요. ' + (best === 160 ? '완벽해요! 흔한 사과와 배는 선 하나로 나뉘어요.' : '기울기와 위치를 더 옮겨 보세요.')); }
  a.addEventListener('input', draw); c.addEventListener('input', draw); draw();
};
CH.learn = function(){
  var root = $('#lab-learn'); if(!root) return;
  var g = cvs(root), out = $('.out', root), full = $('.full', root), useFull = false, ep = 0;
  function P(){ return useFull ? D.full : D.common; }
  function run(n){ var p = P(), val = [p.va.map(function(i){ return p.X[i]; }), p.va.map(function(i){ return p.y[i]; })];
    return perceptron(p.X, p.y, p.order, n, .1, val, true); }
  function show(){ var p = P(), r = run(ep), h = r.hist[r.hist.length - 1], done = !useFull && r.hist.length < ep;
    fruitPlane(g, p, null, ep ? r.w : null);
    if(!ep){ report(root, '아직 0바퀴. 보고 대기.'); setOut(out, 'a', '[한 바퀴]를 눌러 보세요. 속 빈 점이 모의고사 과일이에요.'); return; }
    var nep = r.hist.length;
    report(root, nep + '바퀴. 선 옮김 ' + r.moves + '번. 기록 전체 ' + f2(h[0]) + ', 모의고사 ' + f2(h[1]) + '. 보고 끝.');
    if(done || false) setOut(out, 'g', '연습장을 모두 맞혀서 멈췄어요(' + nep + '바퀴, 선 옮김 ' + r.moves + '번). 맞힌 과일 앞에서는 선이 움직이지 않아요. 틀린 과일만 선을 옮겨요.');
    else if(useFull) setOut(out, 'r', '예외형 과일이 섞이니 선이 계속 흔들리며 멈추지 않아요. ' + nep + '바퀴 동안 ' + r.moves + '번 옮겼어요.');
    else setOut(out, 'a', '아직 틀린 과일이 있어 선을 옮기는 중이에요.'); }
  $('.one', root).addEventListener('click', function(){ ep += 1; show(); });
  $('.all', root).addEventListener('click', function(){ ep = useFull ? 20 : 100; show(); });
  $('.reset', root).addEventListener('click', function(){ ep = 0; show(); });
  full.addEventListener('click', function(){ useFull = !useFull; full.setAttribute('aria-pressed', useFull); full.textContent = useFull ? '흔한 사과·배로 돌아가기' : '장부 전체로 바꾸기(예외형 포함)'; ep = 0; show(); });
  show();
};
/* ── 6-5 스핑크스 ── */
var X4 = [[0, 0], [1, 1], [0, 1], [1, 0]], Y4 = [-1, -1, 1, 1], ORD = [2, 0, 1, 3];
function orbs(g, line){ clear(g, '#14261c'); var pad = 60, M = function(v){ return pad + v * (g.W - 2 * pad); }, MY = function(v){ return g.H - pad - v * (g.H - 2 * pad); };
  if(line){ for(var px = 0; px < g.W; px += 8) for(var py = 0; py < g.H; py += 8){ var x = (px + 4 - pad) / (g.W - 2 * pad), y = (g.H - pad - py - 4) / (g.H - 2 * pad); g.x.fillStyle = line[0] * x + line[1] * y + line[2] >= 0 ? 'rgba(255,224,138,.10)' : 'rgba(60,80,120,.18)'; g.x.fillRect(px, py, 8, 8); }
    var A = [], s = function(x){ return -(line[0] * x + line[2]) / line[1]; }; if(Math.abs(line[1]) > 1e-6){ A = [[-1, s(-1)], [2, s(2)]]; } else { A = [[-line[2] / line[0], -1], [-line[2] / line[0], 2]]; }
    g.x.strokeStyle = '#7fd1a8'; g.x.lineWidth = 4; g.x.beginPath(); g.x.moveTo(M(A[0][0]), MY(A[0][1])); g.x.lineTo(M(A[1][0]), MY(A[1][1])); g.x.stroke(); }
  var hit = 0; X4.forEach(function(p, i){ var ok = line ? (((line[0] * p[0] + line[1] * p[1] + line[2]) >= 0 ? 1 : -1) === Y4[i]) : null; if(ok) hit++;
    g.x.fillStyle = Y4[i] > 0 ? '#ffe08a' : '#3a4a6a'; g.x.strokeStyle = ok === false ? C.bad : '#c8ffe4'; g.x.lineWidth = ok === false ? 4 : 2; g.x.beginPath(); g.x.arc(M(p[0]), MY(p[1]), 22, 0, 7); g.x.fill(); g.x.stroke(); });
  return hit; }
CH.rotate = function(){
  var root = $('#lab-rotate'); if(!root) return;
  var g = cvs(root), out = $('.out', root), a = $('[name=a]', root), c = $('[name=c]', root), tries = 0, best = 0, four = 0;
  function draw(count){ var t = +a.value * Math.PI / 180, w0 = Math.cos(t), w1 = Math.sin(t), b = -(+c.value), line = [w0, w1, b];
    var h = 0; X4.forEach(function(p, i){ if(((w0 * p[0] + w1 * p[1] + b) >= 0 ? 1 : -1) === Y4[i]) h++; }); if(h < 2){ line = [-w0, -w1, -b]; h = 4 - h; }
    orbs(g, line); if(count){ tries++; best = Math.max(best, h); if(h === 4) four++; }
    report(root, '시도 ' + tries + '번. 지금 ' + h + '개 맞힘. 최고 ' + best + '개. 4개는 ' + four + '번. 보고 끝.');
    setOut(out, best >= 3 ? 'r' : 'a', best >= 3 ? '어떤 선도 네 개를 다 가르지 못해요. 최고는 4개 중 3개예요.' : '선을 돌리고 옮겨 보세요.'); }
  a.addEventListener('input', function(){ draw(true); }); c.addEventListener('input', function(){ draw(true); });
  $('.reset', root).addEventListener('click', function(){ tries = best = four = 0; draw(false); }); draw(false);
};
CH.swing = function(){
  var root = $('#lab-swing'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ var r = perceptron(X4, Y4, ORD, 100, .1, null, false), T = r.trace; clear(g);
    var pad = 34, X = function(i){ return pad + i / (T.length - 1) * (g.W - pad - 10); }, Y = function(v){ return g.H - pad - (v - .25) / .8 * (g.H - pad - 12); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
    [.5, .75, 1].forEach(function(v){ txt(g, v.toFixed(2), pad - 4, Y(v) + 4, C.mute, 10, 'right'); g.x.strokeStyle = 'rgba(31,42,82,.1)'; g.x.beginPath(); g.x.moveTo(pad, Y(v)); g.x.lineTo(g.W - 8, Y(v)); g.x.stroke(); });
    g.x.strokeStyle = C.pink; g.x.lineWidth = 1.5; g.x.beginPath(); T.forEach(function(v, i){ if(i) g.x.lineTo(X(i), Y(v)); else g.x.moveTo(X(i), Y(v)); }); g.x.stroke();
    txt(g, '선을 옮길 때마다 정답률 (' + r.moves + '번)', pad + 4, 18, C.mute, 11);
    var vals = {}; T.forEach(function(v){ vals[v] = 1; });
    report(root, '100바퀴. 선 옮김 ' + r.moves + '번. 나온 정답률 ' + Object.keys(vals).sort().join(', ') + '. 1.00은 0번. 보고 끝.');
    setOut(out, 'r', '정답률이 0.5와 0.75 사이만 오가요. 오래 배워도 풀리지 않아요. 문제가 아니라 도구의 모양이 한계예요.'); });
  $('.noisy', root).addEventListener('click', function(){ var N = D.noisy, ord = []; for(var i = 0; i < 150; i++) ord.push(i);
    var r = perceptron(N.X, N.y, ord, 20, .1, [N.X.slice(150), N.y.slice(150)], false), vs = r.hist.map(function(h){ return h[1]; }); clear(g);
    var pad = 20, X = function(v){ return pad + v * (g.W - 2 * pad); }; txt(g, '흔들리는 엇갈림 200점 · 20바퀴 동안 모의고사 50개 정답률', pad, 20, C.mute, 11);
    vs.forEach(function(v, i){ var x = pad + i * ((g.W - 2 * pad) / 20); g.x.fillStyle = i === vs.length - 1 ? C.gold : '#9fb3e0'; var h = v * (g.H - 70); g.x.fillRect(x, g.H - 30 - h, (g.W - 2 * pad) / 20 - 4, h); });
    g.x.strokeStyle = C.bad; g.x.setLineDash([4, 3]); g.x.beginPath(); g.x.moveTo(pad, g.H - 30 - .5 * (g.H - 70)); g.x.lineTo(g.W - pad, g.H - 30 - .5 * (g.H - 70)); g.x.stroke(); g.x.setLineDash([]); txt(g, '0.5 (동전)', g.W - pad, g.H - 34 - .5 * (g.H - 70), C.bad, 10, 'right');
    report(root, '흔들리는 엇갈림. 20바퀴 모의고사 ' + f2(vs[vs.length - 1]) + ', 지나온 최고 ' + f2(Math.max.apply(null, vs)) + '. 보고 끝.');
    setOut(out, 'r', '잡음 섞인 200점에서도 동전 던지기(0.5) 근처예요. 신경 하나는 이 모양을 못 잡아요.'); });
  orbs(g, null);
};
/* ── 6-6 ── */
CH.time = function(){
  var root = $('#lab-time'); if(!root) return;
  var g = cvs(root), card = $('.card p', root), btns = $$('[data-i]', root);
  var EV = [['문턱 논리 뉴런 모형', '켜짐·꺼짐으로 논리를 계산하는 뉴런 모형이 제안되었다 [R2]. (1940년대, [확인])'],
            ['퍼셉트론과 큰 기대', '배우는 기계 퍼셉트론이 제안되어 큰 관심을 모았다 [R3]. (1950년대 후반, [확인])'],
            ['퍼셉트론 수렴 정리', '선 하나로 나뉘는 기록이면 퍼셉트론이 유한 번 안에 나누는 선을 찾는다는 증명 [R4]. (1960년대 초, [확인])'],
            ['단층 퍼셉트론의 한계 분석', '『Perceptrons』가 층이 하나인 퍼셉트론의 한계(XOR 등)를 분석했다 [R5]. 이후 연구 위축의 원인 중 하나로 자주 거론되지만, 영향의 크기는 평가가 갈린다. (1969, [확인])'],
            ['연구비 축소와 첫 번째 겨울', '인공지능 연구에 대한 기대와 지원이 크게 줄었다. 영국의 라이트힐 보고서가 배경 중 하나로 거론된다 [R7]. 시기 구분은 문헌마다 다르다. (1970년대, [확인])']];
  function draw(k){ clear(g); var w = g.W - 40;
    for(var i = 0; i < 5; i++){ var x = 20 + i * w / 4, t = i / 4; g.x.fillStyle = 'hsl(' + (120 - t * 90) + ',' + (50 - t * 40) + '%,' + (55 + t * 30) + '%)'; g.x.fillRect(20 + i * w / 5, 40, w / 5, 30); }
    for(var j = 0; j < 5; j++){ var cx = 20 + w / 10 + j * w / 5; g.x.fillStyle = j === k ? C.gold : '#fff'; g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.arc(cx, 55, 9, 0, 7); g.x.fill(); g.x.stroke(); }
    txt(g, '봄 (열광)', 20, 30, C.ok, 11); txt(g, '겨울', g.W - 20, 30, C.mute, 11, 'right'); txt(g, '숫자 없는 그림 — 방향만 표현', 20, 100, C.mute, 10); }
  btns.forEach(function(b, i){ b.addEventListener('click', function(){ press(btns, b); draw(i); card.innerHTML = '<b>' + EV[i][0] + '</b> — ' + EV[i][1]; }); }); draw(-1);
};
CH.claims = function(){
  var root = $('#lab-claims'); if(!root) return;
  var CARDS = [['"층이 하나인 퍼셉트론은 XOR을 못 푼다"', 's'], ['"신경망은 쓸모없다"', 'w'], ['"층을 쌓으면 어떻게 배울지가 숙제다" (해석, [확인])', 's'], ['"기계는 결코 배울 수 없다"', 'w']];
  var NM = {s:'분석이 말한 것', w:'사람들이 넓혀 읽은 것'}, box = $('.cards', root), out = $('.out', root), done = {};
  CARDS.forEach(function(cd, i){ var row = TM.el('div', {'class':'ctrl'}, [TM.el('b', {text:cd[0]})]);
    ['s', 'w'].forEach(function(k){ var b = TM.el('button', {'class':'btn', type:'button', text:NM[k]}); row.appendChild(b);
      b.addEventListener('click', function(){ var ok = k === cd[1]; b.style.borderColor = ok ? C.ok : C.bad; b.textContent = NM[k] + (ok ? ' ✓' : ' ✕'); if(ok) done[i] = 1; var n = Object.keys(done).length;
        setOut(out, ok ? (n === 4 ? 'g' : 'a') : 'r', ok ? (n === 4 ? '네 장 모두! 정확한 한계 분석과 지나친 해석은 달라요.' : '맞아요. ' + n + ' / 4') : '다시 보세요. 한계를 정확히 말한 문장인가요, 넓혀 읽은 문장인가요?'); }); });
    box.appendChild(row); });
};
/* ── 6-7 ── */
function warm(t){ return Math.max(0, Math.min(1, (t - 10) / 10, (35 - t) / 10)); }
function cold(t){ return Math.max(0, Math.min(1, (15 - t) / 10)); }
function hot(t){ return Math.max(0, Math.min(1, (t - 25) / 10)); }
CH.fuzzy = function(){
  var root = $('#lab-fuzzy'); if(!root) return;
  var g = cvs(root), s = $('[name=t]', root), out = $('.out', root);
  function draw(){ var t = +s.value; $('.tv', root).textContent = t + '도'; clear(g); var pad = 30, X = function(v){ return pad + v / 40 * (g.W - pad - 10); }, Y = function(v){ return 130 - v * 100; };
    [[cold, C.blue, '추움'], [warm, C.gold, '따뜻함'], [hot, C.bad, '더움']].forEach(function(q){ g.x.strokeStyle = q[1]; g.x.lineWidth = 3; g.x.beginPath(); for(var v = 0; v <= 40; v += .5){ if(v === 0) g.x.moveTo(X(v), Y(q[0](v))); else g.x.lineTo(X(v), Y(q[0](v))); } g.x.stroke(); });
    g.x.strokeStyle = C.ink; g.x.setLineDash([4, 3]); g.x.beginPath(); g.x.moveTo(X(t), 20); g.x.lineTo(X(t), 140); g.x.stroke(); g.x.setLineDash([]);
    [[cold(t), C.blue, '추움'], [warm(t), C.gold, '따뜻함'], [hot(t), C.bad, '더움']].forEach(function(q, i){ var x = 40 + i * 160; g.x.fillStyle = q[1]; g.x.fillRect(x, 160, q[0] * 120, 16); g.x.strokeStyle = C.ink; g.x.strokeRect(x, 160, 120, 16); txt(g, q[2] + ' ' + q[0].toFixed(2), x, 196, C.ink, 12); });
    var crisp = t >= 20 && t < 30; txt(g, '예/아니오로 말하면: 따뜻함 = ' + (crisp ? '예' : '아니오') + ' (20~29도만)', 40, 214, C.mute, 11);
    setOut(out, 'a', t + '도는 "따뜻함"에 ' + warm(t).toFixed(2) + '만큼 속해요. 예/아니오 대신 정도로 말하면 경계가 부드러워요.'); }
  s.addEventListener('input', draw); draw();
};
CH.branch = function(){
  var root = $('#lab-branch'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), s = $('[name=d]', root), out = $('.out', root);
  function tree(){ var d = +s.value; $('.dv', root).textContent = d; clear(g);
    (function br(x, y, len, ang, k){ if(k === 0) return; var x2 = x + Math.cos(ang) * len, y2 = y - Math.sin(ang) * len; g.x.strokeStyle = k > 2 ? '#5a3a22' : '#2a8a5f'; g.x.lineWidth = k; g.x.beginPath(); g.x.moveTo(x, y); g.x.lineTo(x2, y2); g.x.stroke();
      br(x2, y2, len * .72, ang + .45, k - 1); br(x2, y2, len * .72, ang - .45, k - 1); })(g.W / 2, g.H - 10, 62, Math.PI / 2, d); }
  s.addEventListener('input', tree); tree();
  $('.go', root).addEventListener('click', function(){ var a = .5, b = .501, A = [a], B = [b]; for(var n = 0; n < 40; n++){ a = 3.9 * a * (1 - a); b = 3.9 * b * (1 - b); A.push(a); B.push(b); } clear(g2);
    var pad = 24, X = function(i){ return pad + i / 40 * (g2.W - pad - 8); }, Y = function(v){ return g2.H - pad - v * (g2.H - pad - 10); };
    [[A, C.blue], [B, C.pink]].forEach(function(q){ g2.x.strokeStyle = q[1]; g2.x.lineWidth = 2; g2.x.beginPath(); q[0].forEach(function(v, i){ if(i) g2.x.lineTo(X(i), Y(v)); else g2.x.moveTo(X(i), Y(v)); }); g2.x.stroke(); });
    txt(g2, '걸음 →', g2.W - 8, g2.H - 6, C.mute, 10, 'right');
    var d5 = Math.abs(A[5] - B[5]), d20 = Math.abs(A[20] - B[20]);
    report(root, '두 수열 차이: 5걸음 ' + d5.toFixed(4) + ', 20걸음 ' + d20.toFixed(4) + '. 보고 끝.');
    setOut(out, 'a', '처음엔 겹쳐 있다가 갈라져요. 출발점 차이 0.001이 20걸음 뒤 ' + d20.toFixed(2) + '로 커졌어요.'); });
};
/* ── 예고 대결 ── */
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  function best(X, n){ var r = perceptron(X, Y4, ORD, n, .1, null, false); return Math.max.apply(null, r.trace); }
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ var X = foul ? [[0, 0], [1, 1], [0, 1], [1.6, 1.6]] : X4; return {f:best(X4, 100), r:best(X, 1000), foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “초파리 승.”', R: '박사: “주판봇 승.”',
      D: '박사: “둘 다 넷 중 셋에서 멈췄구나. 무승부! 오래 배우는 것으로는 이 수수께끼를 못 푼다.”',
      X: '박사: “구슬을 옮기면 수수께끼가 아니지. 실격!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 데이터가 그렇게… 천 번이나 했는데요. 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'D') bs.classList.add('weak'); var after = TM.$('#after-boss'); if(after && code !== 'X') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.signal, CH.bio, CH.advice, CH.reverse, CH.thr, CH.shape, CH.hand, CH.learn, CH.rotate, CH.swing, CH.time, CH.claims, CH.fuzzy, CH.branch, CH.boss]);
})();
