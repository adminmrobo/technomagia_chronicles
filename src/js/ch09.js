/* 9장 실습 모듈 — 기억을 잇는 실 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var CH = window.CH09 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', amber:'#e09a2a', bg:'#fbfaf5', moss:'#7fd1a8'};
var LS = R.L, ICON = ['🔴', '🟢', '🔵', '⚙️', '🍃', '⭐', '💧', '🔥', '🔑', '🌙', '🔔', '❓'], COL = ['빨강', '초록', '파랑'];
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function seeds(a){ return a.map(f2).join(' · '); }
function axes(g, pad, lo, hi, ticks){ var Y = function(v){ return g.H - 28 - (v - lo) / (hi - lo) * (g.H - 44); };
  g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - 28); g.x.lineTo(g.W - 8, g.H - 28); g.x.stroke();
  ticks.forEach(function(v){ txt(g, v.toFixed(2), pad - 4, Y(v) + 4, C.mute, 10, 'right'); g.x.strokeStyle = 'rgba(31,42,82,.08)'; g.x.beginPath(); g.x.moveTo(pad, Y(v)); g.x.lineTo(g.W - 8, Y(v)); g.x.stroke(); }); return Y; }
function chance(g, Y, pad){ g.x.strokeStyle = C.bad; g.x.setLineDash([5, 4]); g.x.lineWidth = 1.5; g.x.beginPath(); g.x.moveTo(pad, Y(1 / 3)); g.x.lineTo(g.W - 8, Y(1 / 3)); g.x.stroke(); g.x.setLineDash([]); txt(g, '우연 0.33', g.W - 10, Y(1 / 3) - 4, C.bad, 10, 'right'); }
function distChart(g, series, sel){ clear(g); var pad = 44, Y = axes(g, pad, 0.2, 1.02, [.33, .5, .75, 1]), X = function(i){ return pad + 16 + i / (LS.length - 1) * (g.W - pad - 40); };
  LS.forEach(function(L, i){ txt(g, L + '칸', X(i), g.H - 12, L === sel ? C.ink : C.mute, 10, 'center'); if(L === sel){ g.x.fillStyle = 'rgba(224,154,42,.12)'; g.x.fillRect(X(i) - 16, 8, 32, g.H - 36); } });
  chance(g, Y, pad);
  series.forEach(function(s){ g.x.strokeStyle = s[1]; g.x.lineWidth = 3; g.x.beginPath(); s[0].forEach(function(v, i){ if(i) g.x.lineTo(X(i), Y(v)); else g.x.moveTo(X(i), Y(v)); }); g.x.stroke();
    s[0].forEach(function(v, i){ g.x.fillStyle = s[1]; g.x.beginPath(); g.x.arc(X(i), Y(v), 4.5, 0, 7); g.x.fill(); }); txt(g, s[2], X(0) + 6, Y(s[0][0]) - 8 + (s[3] || 0), s[1], 11); }); }
function bars(g, items, sub){ clear(g); var pad = 44, Y = axes(g, pad, 0, 1.05, [.33, .5, 1]), bw = Math.min(90, (g.W - pad - 30) / items.length - 20);
  chance(g, Y, pad);
  items.forEach(function(it, i){ var x = pad + 20 + i * (bw + 20); g.x.fillStyle = it[2]; g.x.fillRect(x, Y(it[1]), bw, Y(0) - Y(it[1])); txt(g, f2(it[1]), x + bw / 2, Y(it[1]) - 5, C.ink, 12, 'center'); txt(g, it[0], x + bw / 2, g.H - 12, C.ink, 11, 'center');
    if(it[3]) it[3].forEach(function(v, k){ g.x.fillStyle = C.ink; g.x.beginPath(); g.x.arc(x + bw / 2 + (k - 1) * 10, Y(v), 3, 0, 7); g.x.fill(); }); });
  if(sub) txt(g, sub, g.W - 10, 18, C.mute, 10, 'right'); }

/* ── 9-1 ① 순서 카드 ── */
var CARDS = ['멈추기', '기름 붓기', '뚜껑 닫기', '다시 돌리기'];
function cardResult(o){ var pos = {}; o.forEach(function(c, i){ pos[c] = i; });
  if(pos[0] !== 0 || pos[3] !== 3) return ['r', '기름이 튄다', '바퀴가 돌아가는 동안 손을 댔어요. 멈추기는 맨 처음, 다시 돌리기는 맨 끝이어야 해요. 기름이 튀었어요.'];
  if(pos[2] < pos[1]) return ['r', '기름을 못 붓는다', '뚜껑을 먼저 닫아서 기름을 못 부었어요.'];
  return ['g', '멀쩡하다', '1-2-3-4. 물레방아가 반짝여요.']; }
CH.cards = function(){
  var root = $('#lab-cards'); if(!root) return;
  var g = cvs(root), out = $('.out', root), box = $('.cards', root), order = [3, 1, 0, 2], sel = 0;
  function draw(res){ box.innerHTML = ''; order.forEach(function(c, i){ var b = TM.el('button', {'class':'btn', type:'button', text:(c + 1) + '. ' + CARDS[c]}); b.setAttribute('aria-pressed', i === sel); b.addEventListener('click', function(){ sel = i; draw(); }); box.appendChild(b); });
    clear(g); g.x.strokeStyle = '#c94f6d'; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(20, 60); g.x.lineTo(g.W - 20, 60); g.x.stroke();
    order.forEach(function(c, i){ var x = 40 + i * 120; g.x.fillStyle = i === sel ? '#fff3d6' : '#fff'; g.x.fillRect(x, 30, 100, 60); g.x.strokeStyle = C.frame; g.x.strokeRect(x, 30, 100, 60); txt(g, (c + 1) + '', x + 50, 56, C.ink, 18, 'center'); txt(g, CARDS[c], x + 50, 78, C.mute, 11, 'center'); });
    if(res){ g.x.fillStyle = res[0] === 'g' ? 'rgba(42,138,95,.15)' : 'rgba(207,58,58,.12)'; g.x.fillRect(20, 120, g.W - 40, 60); txt(g, '결과: 물레방아가 ' + res[1], g.W / 2, 156, res[0] === 'g' ? C.ok : C.bad, 15, 'center'); } }
  function mv(d){ var j = sel + d; if(j < 0 || j > 3) return; var t = order[sel]; order[sel] = order[j]; order[j] = t; sel = j; draw(); }
  $('.left', root).addEventListener('click', function(){ mv(-1); }); $('.right', root).addEventListener('click', function(){ mv(1); });
  $('.run', root).addEventListener('click', function(){ var res = cardResult(order); draw(res); setOut(out, res[0], '카드 같음. 순서 다름. 결과 다름. ' + res[2]); });
  $('.shuffle', root).addEventListener('click', function(){ order = [2, 3, 0, 1]; sel = 0; draw(); setOut(out, 'a', '순서를 섞었어요. [실행]해 보세요.'); });
  $('.answer', root).addEventListener('click', function(){ order = [0, 1, 2, 3]; draw(cardResult(order)); setOut(out, 'g', '1-2-3-4. 24가지 순서 중 물레방아가 멀쩡한 순서는 이것 하나예요.'); });
  draw(); setOut(out, 'a', '카드를 골라 ←/→로 옮기고 [실행]을 누르세요.');
};
/* ── 9-1 ② 섞은 수위 ── */
CH.shuf = function(){
  var root = $('#lab-shuf'); if(!root) return;
  var g = cvs(root), out = $('.out', root), mb = $$('[data-m]', root);
  function show(m){ var a = m ? R.river_shuf : R.river, s0 = 450; clear(g); var pad = 36, X = function(i){ return pad + (i - s0) / 150 * (g.W - pad - 10); }, Y = function(v){ return g.H - 24 - v * (g.H - 40); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - 24); g.x.lineTo(g.W - 8, g.H - 24); g.x.stroke();
    g.x.fillStyle = 'rgba(59,91,196,.07)'; g.x.fillRect(X(500), 8, X(600) - X(500), g.H - 32); txt(g, '시험 100칸', X(550), 22, C.blue, 11, 'center');
    if(m){ for(var i = s0; i < 600; i++){ g.x.fillStyle = C.ink; g.x.fillRect(X(i) - 1.5, Y(a[i]) - 1.5, 3, 3); } }
    else { g.x.strokeStyle = C.ink; g.x.lineWidth = 2; g.x.beginPath(); for(i = s0; i < 600; i++){ if(i === s0) g.x.moveTo(X(i), Y(a[i])); else g.x.lineTo(X(i), Y(a[i])); } g.x.stroke(); }
    g.x.strokeStyle = C.pink; g.x.lineWidth = 1.5; g.x.setLineDash([4, 3]); g.x.beginPath(); for(i = 500; i < 600; i++){ if(i === 500) g.x.moveTo(X(i), Y(a[i - 1])); else g.x.lineTo(X(i), Y(a[i - 1])); } g.x.stroke(); g.x.setLineDash([]);
    txt(g, '검정 = 실제, 분홍 점선 = 바로 앞 값', pad + 4, g.H - 6, C.mute, 10);
    report(root, '순서대로 오차 ' + f2(R.naive) + '. 섞음 오차 ' + f2(R.naive_shuf) + '. 보고 끝.');
    setOut(out, m ? 'r' : 'g', m ? '섞으니 "바로 앞 값"이 아무 쓸모가 없어졌어요.' : '순서대로면 바로 앞 값이 다음 값과 아주 가까워요.'); }
  mb.forEach(function(b){ b.addEventListener('click', function(){ press(mb, b); show(+b.getAttribute('data-m')); }); }); show(0);
};
/* ── 9-2 ① 기억 구슬 (단순화한 규칙) ── */
CH.bead = function(){
  var root = $('#lab-bead'); if(!root) return;
  var g = cvs(root), out = $('.out', root), SEQ = [0, 4, 5, 6, 2, 9, 7, 11], RGB = [[217, 63, 63], [42, 138, 95], [59, 91, 196]], t = -1;
  function col(tok){ return tok < 3 ? RGB[tok] : [200, 200, 205]; }
  function draw(){ clear(g); var h = [235, 235, 235], cw = (g.W - 40) / SEQ.length;
    SEQ.forEach(function(tok, i){ var x = 20 + i * cw + cw / 2; txt(g, ICON[tok], x, 40, C.ink, 20, 'center');
      if(i <= t){ var c = col(tok); h = h.map(function(v, k){ return .6 * v + .4 * c[k]; });
        g.x.fillStyle = 'rgb(' + h.map(Math.round).join(',') + ')'; g.x.beginPath(); g.x.arc(x, 110, 20, 0, 7); g.x.fill(); g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.stroke();
        if(i < SEQ.length - 1){ g.x.strokeStyle = C.mute; g.x.beginPath(); g.x.moveTo(x + 22, 110); g.x.lineTo(x + cw - 22, 110); g.x.stroke(); }
        txt(g, '같은 신경', x, 160, C.mute, 9, 'center'); } });
    txt(g, '위: 칸마다 들어온 구슬 · 아래: 볼트가 들고 가는 기억 구슬', 20, g.H - 10, C.mute, 10);
    var red = t >= 0 ? Math.round(Math.pow(.6, t) * 100) : 0;
    setOut(out, t >= SEQ.length - 1 ? 'a' : 'g', t < 0 ? '[한 칸 앞으로]를 누르세요.' : t >= SEQ.length - 1 ? '마지막 칸까지 왔어요. 첫 빨강은 들고 온 구슬 색의 약 ' + red + '%만 남았어요. 앞쪽 색이 점점 옅어져요.' : '칸마다 같은 신경으로 "새 구슬 + 들고 온 구슬"을 섞어요. 첫 빨강이 아직 ' + red + '% 남아 있어요.'); }
  $('.one', root).addEventListener('click', function(){ t = Math.min(SEQ.length - 1, t + 1); draw(); });
  $('.reset', root).addEventListener('click', function(){ t = -1; draw(); }); draw();
};
/* ── 9-2 ② 다음 수위 ── */
CH.river = function(){
  var root = $('#lab-river'); if(!root) return;
  var g = cvs(root), out = $('.out', root), mb = $$('[data-m]', root), test = R.river.slice(500, 600), mean = R.river.slice(0, 400).reduce(function(a, b){ return a + b; }, 0) / 400;
  var PRED = {mean:test.map(function(){ return mean; }), naive:R.river.slice(499, 599), rnn:R.rnn_pred}, ERR = {mean:R.mean, naive:R.naive, rnn:R.rnn_river}, NM = {mean:'평균값 하나로', naive:'바로 앞 값', rnn:'기억 구슬'};
  function show(m){ clear(g); var pad = 36, X = function(i){ return pad + i / 99 * (g.W - pad - 10); }, Y = function(v){ return g.H - 24 - v * (g.H - 40); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - 24); g.x.lineTo(g.W - 8, g.H - 24); g.x.stroke();
    [[test, C.ink, 2.5, []], [PRED[m], C.pink, 2, [5, 3]]].forEach(function(s){ g.x.strokeStyle = s[1]; g.x.lineWidth = s[2]; g.x.setLineDash(s[3]); g.x.beginPath(); s[0].forEach(function(v, i){ if(i) g.x.lineTo(X(i), Y(v)); else g.x.moveTo(X(i), Y(v)); }); g.x.stroke(); g.x.setLineDash([]); });
    txt(g, '검정 = 실제 수위, 분홍 = ' + NM[m], pad + 4, 20, C.mute, 10);
    report(root, '평균값 ' + f2(R.mean) + '. 바로 앞 값 ' + f2(R.naive) + '. 기억 구슬 ' + f2(R.rnn_river) + '. 지금: ' + NM[m] + ' ' + f2(ERR[m]) + '. 보고 끝.');
    setOut(out, m === 'rnn' ? 'g' : 'a', m === 'rnn' ? '기억 구슬이 물결 주기를 기억해 "바로 앞 값"보다 나아졌어요.' : m === 'naive' ? '쉬운 기록에서는 "바로 앞 값"도 강한 기준선이에요(5장).' : '평균값 하나로는 물결을 전혀 따라가지 못해요.'); }
  mb.forEach(function(b){ b.addEventListener('click', function(){ press(mb, b); show(b.getAttribute('data-m')); }); }); show('rnn');
};
/* ── 9-3 ── */
CH.dist = function(){
  var root = $('#lab-dist'); if(!root) return;
  var g = cvs(root), out = $('.out', root), lb = $$('[data-l]', root);
  function show(L){ var i = LS.indexOf(L), v = R.acc.rnn[i]; distChart(g, [[R.acc.rnn, C.pink, '기억 구슬(16)']], L);
    report(root, '거리 ' + L + '. 첫 단서 정답률 ' + f2(v) + ' (시드별 ' + seeds(R.per_seed.rnn[i]) + '). 우연 0.33. 보고 끝.');
    setOut(out, v < .45 ? 'r' : (v < .95 ? 'a' : 'g'), v < .45 ? L + '칸 떨어지면 셋 중 하나 고르기 수준이에요.' : v < .95 ? '시드 하나가 덜 배웠어요. 학습이 "배우거나 못 배우거나"로 갈리기 쉬워요.' : '짧은 실은 잘 기억해요.'); }
  lb.forEach(function(b){ b.addEventListener('click', function(){ press(lb, b); show(+b.getAttribute('data-l')); }); }); show(50);
};
CH.echo9 = function(){
  var root = $('#lab-echo9'); if(!root) return;
  var g = cvs(root), out = $('.out', root), e = R.echo.rnn;
  function draw(n){ clear(g); var base = g.H - 26, top = 16, lo = -16, n0 = e.length, bw = (g.W - 60) / n0;
    var Y = function(v){ if(v <= 0) return base; var t = (Math.log10(v) - lo) / (0 - lo); return base - Math.max(0, Math.min(1, t)) * (base - top); };
    [0, -4, -8, -12, -16].forEach(function(k){ var y = Y(Math.pow(10, k)); g.x.strokeStyle = 'rgba(31,42,82,.1)'; g.x.beginPath(); g.x.moveTo(44, y); g.x.lineTo(g.W - 6, y); g.x.stroke(); txt(g, k ? '10^' + k : '1', 40, y + 4, C.mute, 9, 'right'); });
    for(var i = n0 - 1; i >= n0 - n; i--){ var x = 50 + i * bw, y = Y(e[i]); g.x.fillStyle = e[i] < 1e-3 ? 'rgba(224,154,42,.5)' : C.amber; g.x.fillRect(x, y, Math.max(2, bw - 1), base - y); }
    txt(g, '← 첫 칸(단서)', 50, base + 16, C.mute, 10); txt(g, '실 끝(물음표) →', g.W - 6, base + 16, C.mute, 10, 'right'); }
  var timer;
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); var n = 0; timer = setInterval(function(){ n = Math.min(e.length, n + 2); draw(n); if(n >= e.length){ clearInterval(timer);
    report(root, '10칸 앞 ' + e[e.length - 11].toExponential(1) + '(약 ' + Math.round(1 / e[e.length - 11]).toLocaleString() + '분의 1). 20칸 앞 ' + e[e.length - 21].toExponential(1) + '. 첫 칸 ' + e[0].toExponential(1) + '. 보고 끝.');
    setOut(out, 'a', '7장의 침묵의 망령이 여기서도 나타났어요. 이번엔 층이 아니라 시간을 따라서요.'); } }, 30); });
  clear(g); txt(g, '[메아리 보내기]를 누르세요.', 16, 30, C.mute);
};
/* ── 9-4 ① 문 세 개 (단순화한 규칙) ── */
CH.gates = function(){
  var root = $('#lab-gates'); if(!root) return;
  var g = cvs(root), out = $('.out', root), gi = $('.gi', root), gf = $('.gf', root), go = $('.go2', root), SEQ = [0, 4, 2, 5, 1, 9, 7, 11], RGB = [[217, 63, 63], [42, 138, 95], [59, 91, 196]];
  function run(){ var I = gi.value / 100, F = gf.value / 100, O = go.value / 100, c = [0, 0, 0], hist = [];
    SEQ.forEach(function(tok, t){ var x = tok < 3 ? [0, 0, 0].map(function(_, k){ return k === tok ? 1 : 0; }) : [0, 0, 0]; var i = t === 0 ? 1 : I, f = t === 0 ? 0 : F;
      c = c.map(function(v, k){ return f * v + i * x[k]; }); hist.push(c.slice()); });
    clear(g); var cw = (g.W - 40) / SEQ.length;
    SEQ.forEach(function(tok, t){ var x = 20 + t * cw + cw / 2, h = hist[t]; txt(g, ICON[tok], x, 34, C.ink, 18, 'center');
      for(var k = 0; k < 3; k++){ var v = Math.min(1, h[k]); g.x.fillStyle = 'rgba(' + RGB[k].join(',') + ',' + v + ')'; g.x.fillRect(x - 18 + k * 12, 70 + (1 - v) * 80, 10, v * 80 + 1); }
      g.x.strokeStyle = C.frame; g.x.strokeRect(x - 20, 68, 40, 84); });
    txt(g, '상자 속 빨강·초록·파랑의 진하기 (첫 칸은 들이기 1 · 간직 0으로 고정)', 20, g.H - 10, C.mute, 10);
    var last = hist[hist.length - 1].map(function(v){ return v * O; }), tot = last[0] + last[1] + last[2], red = tot ? last[0] / tot : 0, ans = last.indexOf(Math.max.apply(null, last));
    var good = ans === 0 && red > .6;
    setOut(out, good ? 'g' : 'r', (tot < .01 ? '내보낸 기억이 거의 없어요. ' : '끝에서 꺼낸 기억: 빨강 ' + Math.round(red * 100) + '%. ') + (good ? '들이기 문을 닫고 간직 문을 열어 빨강이 끝까지 남았어요.' : F < .7 ? '간직 문이 좁아 빨강이 금방 사라졌어요.' : I > .3 ? '들이기 문이 열려 중간의 다른 색이 섞여 들어왔어요.' : '내보내기 문을 열어야 기억을 꺼내 써요.')); }
  [gi, gf, go].forEach(function(s){ s.addEventListener('input', run); }); $('.walk', root).addEventListener('click', run); run();
};
CH.vs9 = function(){
  var root = $('#lab-vs9'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), lb = $$('[data-l]', root);
  function gatesDraw(){ clear(g2); var n = R.gates.length, bw = (g2.W - 60) / n, NM = ['들이기', '간직', '내보내기'], CL = [C.blue, C.ok, C.amber];
    for(var k = 0; k < 3; k++){ txt(g2, NM[k], 4, 26 + k * 32, CL[k], 10); for(var t = 0; t < n; t++){ var v = R.gates[t][k]; g2.x.fillStyle = CL[k]; g2.x.globalAlpha = .15 + .85 * v; g2.x.fillRect(56 + t * bw, 14 + k * 32, Math.max(1, bw - .5), 20); } g2.x.globalAlpha = 1; }
    txt(g2, '← 첫 칸        칸마다 평균 열림 (진할수록 열림)        끝 →', 56, g2.H - 6, C.mute, 9); }
  function show(L){ var i = LS.indexOf(L); distChart(g, [[R.acc.rnn, C.pink, '기억 구슬', 14], [R.acc.lstm, C.ok, '문지기', -6]], L);
    report(root, '거리 ' + L + '. 기억 구슬 ' + f2(R.acc.rnn[i]) + '. 문지기 ' + f2(R.acc.lstm[i]) + ' (시드별 ' + seeds(R.per_seed.lstm[i]) + '). 보고 끝.');
    setOut(out, L >= 200 ? 'r' : (L >= 100 ? 'a' : 'g'), L >= 200 ? '200칸에서는 문지기도 우연 수준이에요.' : L >= 100 ? '100칸에서는 문지기도 세 시드 중 하나가 못 배웠어요.' : '학습한 문지기의 간직 문이 칸마다 0.96쯤 열려 있어요. 기억 상자를 거의 그대로 넘겨요.'); }
  lb.forEach(function(b){ b.addEventListener('click', function(){ press(lb, b); show(+b.getAttribute('data-l')); }); }); gatesDraw(); show(50);
};
/* ── 9-5 ── */
CH.count9 = function(){
  var root = $('#lab-count9'); if(!root) return;
  var g = cvs(root), out = $('.out', root), hb = $$('[data-h]', root);
  function show(h){ var c = R.count[h], items = [['기억 구슬', c.rnn, C.pink], ['가벼운 문지기', c.gru, C.blue], ['문지기', c.lstm, C.ok]], mx = R.count['32'].lstm; clear(g);
    items.forEach(function(it, i){ var y = 24 + i * 52, w = (g.W - 220) * it[1] / mx; txt(g, it[0], 16, y + 20, C.ink, 12); g.x.fillStyle = it[2]; g.x.fillRect(130, y, w, 28); txt(g, it[1].toLocaleString(), 136 + w, y + 19, C.ink, 12); });
    report(root, '기억 ' + h + '. 구슬 ' + c.rnn.toLocaleString() + '. 가벼운 문지기 ' + c.gru.toLocaleString() + '. 문지기 ' + c.lstm.toLocaleString() + '. 보고 끝.');
    setOut(out, 'a', '구슬 한 벌 = ' + h + ' × (' + h + ' + 12) + ' + h + ' = ' + c.rnn + '. 가벼운 문지기는 3벌, 문지기는 4벌이에요.'); }
  hb.forEach(function(b){ b.addEventListener('click', function(){ press(hb, b); show(b.getAttribute('data-h')); }); }); show('16');
};
CH.three = function(){
  var root = $('#lab-three'); if(!root) return;
  var g = cvs(root), out = $('.out', root), lb = $$('[data-l]', root);
  function show(L){ var i = LS.indexOf(L), P = R.per_seed; bars(g, [['기억 구슬', R.acc.rnn[i], C.pink, P.rnn[i]], ['가벼운 문지기', R.acc.gru[i], C.blue, P.gru[i]], ['문지기', R.acc.lstm[i], C.ok, P.lstm[i]]], '막대 = 평균, 점 = 시드별');
    report(root, '거리 ' + L + '. 구슬 ' + f2(R.acc.rnn[i]) + '. 가벼운 문지기 ' + f2(R.acc.gru[i]) + '. 문지기 ' + f2(R.acc.lstm[i]) + '. 보고 끝.');
    setOut(out, 'g', L === 100 ? '이 과제에서는 값이 적은 가벼운 문지기가 100칸까지 지켰어요. 문지기는 시드 하나가 못 배웠어요.' : '가벼운 문지기는 값이 적은데도 문지기와 비슷해요. 이 과제에서는요.'); }
  lb.forEach(function(b){ b.addEventListener('click', function(){ press(lb, b); show(+b.getAttribute('data-l')); }); }); show(50);
};
/* ── 9-6 ── */
CH.walk = function(){
  var root = $('#lab-walk'); if(!root) return;
  var g = cvs(root), out = $('.out', root), nb = $$('[data-n]', root), wb = $$('[data-w]', root), n = 52, w = 1, timer, k = 0;
  function draw(){ clear(g); var cw = (g.W - 40) / n;
    for(var i = 0; i < n; i++){ g.x.fillStyle = i < k ? C.gold : '#d9dde8'; g.x.fillRect(20 + i * cw, 50, Math.max(1, cw - 1), 30); }
    txt(g, '걸음 ' + k + ' / ' + n + '   일꾼 ' + w + '명 (모두 줄 서서 기다림)', 20, 30, C.ink, 13);
    for(var j = 0; j < Math.min(w, 16); j++) txt(g, '🤖', 20 + j * 28, 120, C.ink, 18); }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); k = 0; timer = setInterval(function(){ k++; draw(); if(k >= n){ clearInterval(timer);
    report(root, '실 ' + n + '칸. 걸음 ' + n + '. 일꾼 ' + w + '명이어도 ' + n + '. 보고 끝.'); setOut(out, 'a', '일꾼이 많아도 앞 칸 구슬을 기다려야 해서 줄을 설 수밖에 없어요.'); } }, Math.max(8, 1200 / n)); });
  nb.forEach(function(b){ b.addEventListener('click', function(){ n = +b.getAttribute('data-n'); press(nb, b); clearInterval(timer); k = 0; draw(); }); });
  wb.forEach(function(b){ b.addEventListener('click', function(){ w = +b.getAttribute('data-w'); press(wb, b); draw(); }); }); draw();
};
CH.long = function(){
  var root = $('#lab-long'); if(!root) return;
  var g = cvs(root), out = $('.out', root), lb = $$('[data-l]', root);
  function show(L){ var i = LS.indexOf(L); bars(g, [['기억 구슬', R.acc.rnn[i], C.pink, R.per_seed.rnn[i]], ['문지기', R.acc.lstm[i], C.ok, R.per_seed.lstm[i]], ['가벼운 문지기', R.acc.gru[i], C.blue, R.per_seed.gru[i]]], '막대 = 평균, 점 = 시드별');
    report(root, '거리 ' + L + '. 문지기 ' + f2(R.acc.lstm[i]) + '. 가벼운 문지기 ' + f2(R.acc.gru[i]) + '. 구슬 ' + f2(R.acc.rnn[i]) + '. 우연 0.33. 보고 끝.');
    setOut(out, L === 200 ? 'r' : 'a', L === 200 ? '아주 긴 실에서는 문지기도 거의 잊어요. 이 장의 실험에서는요.' : '문지기들은 구슬보다 훨씬 오래 지켜요.'); }
  lb.forEach(function(b){ b.addEventListener('click', function(){ press(lb, b); show(+b.getAttribute('data-l')); }); }); show(200);
};
/* ── 9-7 ── */
CH.log = function(){
  var root = $('#lab-log'); if(!root) return;
  var g = cvs(root), out = $('.out', root), lb = $$('[data-l]', root), strip = $('.logstrip', root), L = '10', j = 0, peek = false, asked = false;
  function draw(){ var d = R.log[L][j]; strip.innerHTML = '<div style="white-space:nowrap;font-size:18px;padding:6px 0">' + d.seq.map(function(t, i){ return '<span title="' + (i ? '' : '첫 열쇠') + '" style="display:inline-block;width:24px;text-align:center' + (i === 0 ? ';border:2px solid var(--ink);border-radius:4px' : '') + '">' + (i === 0 && !peek ? '▒' : ICON[t]) + '</span>'; }).join('') + '</div>';
    clear(g); if(asked){ var b = d.p.indexOf(Math.max.apply(null, d.p)); d.p.forEach(function(v, k){ var y = 14 + k * 32; txt(g, COL[k], 16, y + 16, C.ink, 12); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(60, y, 360, 22); g.x.fillStyle = k === b ? (b === d.y ? C.ok : C.bad) : '#b5bacb'; g.x.fillRect(60, y, 360 * v, 22); txt(g, f2(v), 426, y + 16, C.mute, 11); });
      setOut(out, b === d.y && d.p[b] > .9 ? 'g' : 'a', '볼트의 답: ' + COL[b] + ' (확신 ' + f2(d.p[b]) + '). ' + (d.p[b] < .5 ? '확신이 셋 중 하나 고르기와 같아요. ' : '') + (peek ? '정답은 ' + COL[d.y] + '. ' : '') + '여러분은 스크롤을 돌려 첫 칸을 <b>다시 볼 수 있지요</b>. 볼트는 손에 든 기억 상자뿐이에요.'); }
    else { txt(g, '[볼트에게 묻기]를 누르세요.', 16, 30, C.mute); setOut(out, 'a', L + '일짜리 일지예요. 첫 칸은 가려져 있어요.'); } }
  lb.forEach(function(b){ b.addEventListener('click', function(){ L = b.getAttribute('data-l'); press(lb, b); j = 0; peek = false; asked = false; draw(); }); });
  $('.next', root).addEventListener('click', function(){ j = (j + 1) % R.log[L].length; peek = false; asked = false; draw(); });
  $('.ask', root).addEventListener('click', function(){ asked = true; draw(); });
  $('.peek', root).addEventListener('click', function(){ peek = true; draw(); }); draw();
};
CH.seeds = function(){
  var root = $('#boss-seeds'); if(!root) return;
  var out = $('.out', root), P = R.per_seed, i50 = LS.indexOf(50), i200 = LS.indexOf(200);
  $('.seeds', root).addEventListener('click', function(){ setOut(out, 'a', '시드 1091 · 1092 · 1093<br>50칸 — 문지기 ' + seeds(P.lstm[i50]) + ' / 큰 구슬 ' + seeds(P.big[i50]) + '<br>200칸 — 문지기 ' + seeds(P.lstm[i200]) + ' / 큰 구슬 ' + seeds(P.big[i200]) + '<br>큰 구슬은 50칸에서 세 번 중 한 번만 배웠어요. 시드 1094~1096으로 다시 재면 200칸도 0.60 · 0.75 · 0.68이었어요(공방 실험 메모).'); });
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false, Dl = R.duel;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ var w50 = Dl.f50 > Dl.r50, w200 = Dl.f200 > Dl.r200; return {f:foul ? Dl.foul : Dl.f50, r:Dl.r50, foul:foul, cond:w50 !== w200}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      C: '박사: “50칸은 문지기가 세 번 모두 지켰다. 200칸은 큰 구슬이 이겼지만 시드에 따라 들쭉날쭉하다. 실 길이에 따라 결론이 뒤집혔으니 조건부다.”',
      F: '박사: “문지기가 긴 실까지 지켰구나. 초파리 승!”', R: '박사: “주판봇 승.”', D: '박사: “무승부!”', X: '박사: “시험 일지를 미리 봤구나. 실격이다!”'
    },
    announce: function(res){ return '주판봇: “50칸: 초파리 ' + f2(Dl.f50) + ', 주판봇 ' + f2(Dl.r50) + '. 200칸: 초파리 ' + f2(Dl.f200) + ', 주판봇 ' + f2(Dl.r200) + '. 우연 0.33. 50칸은 졌고, 200칸은 이겼어요… 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && (code === 'C' || code === 'F')) bs.classList.add('weak'); var after = TM.$('#after-boss'); if(after && (code === 'C' || code === 'F')) after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.cards, CH.shuf, CH.bead, CH.river, CH.dist, CH.echo9, CH.gates, CH.vs9, CH.count9, CH.three, CH.walk, CH.long, CH.log, CH.seeds, CH.boss]);
})();
