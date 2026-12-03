/* 5장 실습 모듈 — 정직한 시험장 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R, L = D.L, A = '사과';
var CH = window.CH05 = {};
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
function knnAcc(trainIdx, testIdx, k){ var tr = trainIdx.map(function(i){ return L[i]; }), c = 0; testIdx.forEach(function(i){ if(TM.knn(tr, L[i][0], L[i][1], k).label === L[i][2]) c++; }); return c / testIdx.length; }
function rest(idx){ var s = {}; idx.forEach(function(i){ s[i] = 1; }); var o = []; for(var i = 0; i < L.length; i++) if(!s[i]) o.push(i); return o; }
function bar(g, x, base, w, h, col, label, val){ g.x.fillStyle = col; g.x.fillRect(x, base - h, w, h); g.x.strokeStyle = C.ink; g.x.lineWidth = 1.5; g.x.strokeRect(x, base - h, w, h); if(val != null) txt(g, val, x + w / 2, base - h - 4, C.ink, 11, 'center'); if(label) txt(g, label, x + w / 2, base + 14, C.mute, 10, 'center'); }

/* ── 5-1 ① 세 방 ── */
CH.rooms = function(){
  var root = $('#lab-rooms'); if(!root) return;
  var g = cvs(root), out = $('.out', root), S = R.split;
  function draw(sc){ clear(g); var rooms = [['연습장', S.tr], ['모의고사', S.va], ['본시험 🔒', S.te]];
    rooms.forEach(function(r, k){ var x = 30 + k * 165, ap = r[1].filter(function(i){ return L[i][2] === A; }).length, pe = r[1].length - ap, base = 170;
      g.x.strokeStyle = C.frame; g.x.lineWidth = 3; g.x.strokeRect(x, 30, 140, 160); txt(g, r[0] + ' (' + r[1].length + ')', x + 70, 22, C.ink, 13, 'center');
      bar(g, x + 20, base, 40, ap * 1.1, '#e5484d', '사과 ' + ap); bar(g, x + 80, base, 40, pe * 1.1, '#8fbf2f', '배 ' + pe);
      if(sc) txt(g, '점수 ' + f2(sc[k]), x + 70, 212, C.blue, 14, 'center'); }); }
  $('.go', root).addEventListener('click', function(){ var sc = [knnAcc(S.tr, S.tr, 5), knnAcc(S.tr, S.va, 5), knnAcc(S.tr, S.te, 5)]; draw(sc);
    report(root, '연습장 ' + f2(sc[0]) + ', 모의고사 ' + f2(sc[1]) + ', 본시험 ' + f2(sc[2]) + '. 보고 끝.');
    setOut(out, 'g', '세 점수가 크게 벌어지지 않아요. 외우지 않고 배웠다는 신호예요. 다만 모의고사·본시험이 40장씩이라 1장만 달라도 0.025씩 움직여요.'); });
  draw(); report(root, '[세 방에서 판정하기]를 누르세요.');
};
/* ── 5-1 ② 봉인 ── */
CH.seal = function(){
  var root = $('#lab-seal'); if(!root) return;
  var g = cvs(root), out = $('.out', root), open = $('.open', root), S = R.split, K = [1, 3, 5, 9, 15], kv = null, kb;
  function draw(test){ clear(g); var base = g.H - 30;
    K.forEach(function(k, i){ var v = kv ? kv[i] : 0; bar(g, 30 + i * 70, base, 46, kv ? (v - .8) * 700 : 2, k === kb ? C.gold : '#9fb3e0', '이웃 ' + k, kv ? f2(v) : ''); });
    txt(g, '모의고사 점수 (0.8부터)', 30, 16, C.mute, 11);
    if(test != null){ bar(g, 420, base, 60, (test - .8) * 700, C.pink, '본시험', f2(test)); } else { g.x.strokeStyle = C.mute; g.x.setLineDash([4, 3]); g.x.strokeRect(420, base - 60, 60, 60); g.x.setLineDash([]); txt(g, '🔒', 450, base - 24, C.mute, 18, 'center'); } }
  $('.pick', root).addEventListener('click', function(){ kv = K.map(function(k){ return knnAcc(S.tr, S.va, k); }); var b = 0; kv.forEach(function(v, i){ if(v > kv[b]) b = i; }); kb = K[b]; open.disabled = false; open.textContent = '봉인 열기 (이웃 ' + kb + ')'; draw();
    setOut(out, 'a', '모의고사 점수가 가장 높은 이웃 ' + kb + '를 골랐어요(' + f2(kv[b]) + '). 이제 봉인을 열 수 있어요. 단 한 번이에요.'); });
  open.addEventListener('click', function(){ var t = knnAcc(S.tr, S.te, kb); draw(t); open.disabled = true; open.textContent = '봉인 열림 (다시 열 수 없음)';
    setOut(out, 'a', '본시험 ' + f2(t) + '. 이번엔 본시험이 모의고사보다 높았지만 늘 그렇지는 않아요. 모의고사로 골랐기 때문에 모의고사 점수는 우리 편으로 치우치기 쉬워요. 그래서 본시험이 따로 필요해요.'); });
  draw();
};
/* ── 5-2 ① 장날 과일 섞기 ── */
CH.leak = function(){
  var root = $('#lab-leak'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), on = false;
  function draw(res){ var pl = TM.plane(g.c); pl.clear(); pl.axes('붉은 정도 →', '길쭉한 정도 →');
    L.forEach(function(p){ pl.point(p[0], p[1], kind(p[2]), {size:3, fill:p[2] === A ? 'rgba(229,72,77,.5)' : 'rgba(143,191,47,.55)', stroke:'rgba(27,35,64,.3)'}); });
    D.M16.forEach(function(p, i){ pl.point(p[0], p[1], 'new', {size:5, fill:on ? '#ffcc33' : '#fff', cross:res && !res[i]}); }); }
  tog.addEventListener('click', function(){ on = !on; tog.setAttribute('aria-pressed', on); tog.textContent = on ? '장날 과일이 장부에 들어 있음' : '장날 과일을 장부에 넣기'; draw(); });
  $('.go', root).addEventListener('click', function(){ var data = on ? L.concat(D.M16) : L, res = D.M16.map(function(p){ return TM.knn(data, p[0], p[1], 1).label === p[2]; }), a = res.filter(Boolean).length / 16;
    var other = (on ? L : L.concat(D.M16)), b = D.M16.filter(function(p){ return TM.knn(other, p[0], p[1], 1).label === p[2]; }).length / 16; draw(res);
    report(root, (on ? '엿본 시험 ' + f2(a) + '. 정직한 시험 ' + f2(b) : '정직한 시험 ' + f2(a) + '. 엿본 시험 ' + f2(b)) + '. 차이 ' + f2(Math.abs(a - b)) + '. 보고 끝.');
    setOut(out, on ? 'r' : 'a', on ? '시험 과일이 장부에 있으니, 물레방아는 "배운" 게 아니라 "찾아본" 거예요. 16개 모두 거리 0인 자기 자신을 이웃으로 찾았어요.' : '정직하게 따로 두면 ' + f2(a) + '. 장날 과일은 예외 과일이 많아 어려워요. ✕가 틀린 과일이에요.'); });
  draw();
};
/* ── 5-2 ② 새는 곳 ── */
CH.holes = function(){
  var root = $('#lab-holes'); if(!root) return;
  var CARDS = [['같은 과일이 두 번 기록돼 한 장은 연습장, 한 장은 본시험에 들어감', 1], ['장부 전체로 크기를 맞춘 뒤에 나눔(전처리 누수)', 1], ['정답을 품은 살피는 점("바구니 번호")', 1],
               ['연습장 기록으로만 크기를 맞춤', 0], ['본시험을 마지막에 한 번만 엶', 0]];
  var box = $('.cards', root), out = $('.out', root), found = {};
  CARDS.forEach(function(cd, i){ var b = TM.el('button', {'class':'btn', type:'button', text:cd[0]}); b.style.display = 'block'; b.style.margin = '6px 0'; b.style.textAlign = 'left';
    b.addEventListener('click', function(){ if(cd[1]){ found[i] = 1; b.style.borderColor = C.bad; b.textContent = '💧 새는 곳 — ' + cd[0]; } else { b.style.borderColor = C.ok; b.textContent = '✓ 안전 — ' + cd[0]; }
      var n = Object.keys(found).length; setOut(out, n === 3 ? 'g' : (cd[1] ? 'r' : 'a'), n === 3 ? '새는 곳 셋을 모두 찾았어요: 중복, 전처리, 정답 품은 정보.' : cd[1] ? '새는 곳이에요! ' + n + ' / 3' : '이건 올바른 방법이에요. 새지 않아요.'); });
    box.appendChild(b); });
};
/* ── 5-3 ① 진료소 ── */
var CL = D.clinic;
function thrPred(p){ return (p[0] + p[1]) / 2 >= .5 ? 1 : 0; }
var HL = null;
function drawClinic(g, mode){ clear(g); var cols = 40, cs = Math.min((g.W - 10) / cols, (g.H - 10) / 25);
  CL.forEach(function(p, i){ var x = 5 + (i % cols) * cs, y = 5 + Math.floor(i / cols) * cs, pr = mode === 'all' ? 0 : thrPred(p), cell = p[2] ? (pr ? 'tp' : 'fn') : (pr ? 'fp' : 'tn');
    g.x.fillStyle = HL && HL !== cell ? '#eef0f5' : (pr ? 'rgba(207,58,58,.25)' : '#dfe9df'); g.x.fillRect(x + 1, y + 1, cs - 2, cs - 2);
    if(p[2]){ g.x.strokeStyle = C.bad; g.x.lineWidth = 2; g.x.strokeRect(x + 1, y + 1, cs - 2, cs - 2); }
    if(p[2] && pr){ g.x.fillStyle = C.ok; g.x.font = (cs - 2) + 'px sans-serif'; g.x.fillText('✓', x + 1, y + cs - 2); } }); }
CH.clinic = function(){
  var root = $('#lab-clinic'); if(!root) return;
  var g = cvs(root), out = $('.out', root), mb = $$('[data-m]', root), rb = $$('[data-r]', root), mode = 'all', ratio = .01;
  function show(){ HL = null; drawClinic(g, mode); var c = R.clinic;
    if(mode === 'all'){ var acc = 1 - ratio; report(root, '모두 건강 기계: 정확도 ' + f2(acc) + ', 찾은 환자 0. 보고 끝.');
      setOut(out, 'r', ratio === .01 ? '정확도는 99%인데 아픈 사람을 한 명도 못 찾았어요.' : '아픈 사람이 ' + Math.round(ratio * 100) + '%인 마을이라면 같은 기계의 정확도는 ' + f2(acc) + '. 기계는 그대로인데 숫자만 바뀌어요.'); }
    else { report(root, '문턱 기계: 정확도 ' + f2(c.acc_thr) + ', 찾은 환자 ' + c.tp + ' / 10. 보고 끝.'); setOut(out, 'g', '정확도는 ' + f2(c.acc_thr) + '로 오히려 조금 낮지만, 아픈 사람 10명 중 ' + c.tp + '명을 찾았어요(초록 체크).'); } }
  mb.forEach(function(b){ b.addEventListener('click', function(){ mode = b.getAttribute('data-m'); press(mb, b); show(); }); });
  rb.forEach(function(b){ b.addEventListener('click', function(){ ratio = +b.getAttribute('data-r'); press(rb, b); mode = 'all'; press(mb, mb[0]); show(); }); });
  CH._clinicG = g; show();
};
/* ── 5-3 ② 혼동 격자 ── */
CH.cm = function(){
  var root = $('#lab-cm'); if(!root) return;
  var out = $('.out', root), NM = {tp:'아픈데 찾음', fn:'아픈데 놓침', fp:'건강한데 잘못 잡음', tn:'건강하고 건강'};
  $$('[data-c]', root).forEach(function(b){ b.addEventListener('click', function(){ var k = b.getAttribute('data-c'); HL = k; if(CH._clinicG) drawClinic(CH._clinicG, 'thr');
    setOut(out, k === 'fn' ? 'r' : 'a', '"' + NM[k] + '" ' + R.clinic[k] + '명이 위 마을 격자에서 빛나요(문턱 기계 기준). ' + (k === 'fn' ? '드문 환자를 찾는 일에서는 이 칸을 따로 봐야 해요.' : '정확도는 네 칸을 한 숫자로 뭉갠 거예요.')); }); });
};
/* ── 5-4 그물 ── */
var LK = D.lake;
function pr(t){ var tp = 0, fp = 0, fn = 0; LK.forEach(function(p){ var c = p[0] >= t; if(c && p[1]) tp++; else if(c) fp++; else if(p[1]) fn++; }); return {tp:tp, fp:fp, fn:fn, p:tp / Math.max(1, tp + fp), r:tp / (tp + fn), n:tp + fp}; }
CH.net = function(){
  var root = $('#lab-net'); if(!root) return;
  var g = cvs(root), s = $('[name=t]', root), out = $('.out', root);
  function draw(){ var t = Math.round(+s.value * 100) / 100, q = pr(t); $('.tv', root).textContent = t.toFixed(2); clear(g);
    var bins = 20, f = new Array(bins).fill(0), j = new Array(bins).fill(0), base = g.H - 30, bw = (g.W - 40) / bins;
    LK.forEach(function(p){ var b = Math.min(bins - 1, Math.floor(p[0] * bins)); (p[1] ? f : j)[b]++; });
    for(var i = 0; i < bins; i++){ g.x.fillStyle = 'rgba(120,110,90,.55)'; g.x.fillRect(20 + i * bw, base - j[i] * 6, bw - 2, j[i] * 6); g.x.fillStyle = 'rgba(59,91,196,.8)'; g.x.fillRect(20 + i * bw + bw * .25, base - f[i] * 6, bw * .5, f[i] * 6); }
    var tx = 20 + t * (g.W - 40); g.x.strokeStyle = C.bad; g.x.lineWidth = 3; g.x.setLineDash([6, 4]); g.x.beginPath(); g.x.moveTo(tx, 8); g.x.lineTo(tx, base); g.x.stroke(); g.x.setLineDash([]);
    txt(g, '← 놓아줌', tx - 6, 22, C.ink, 12, 'right'); txt(g, '건짐 →', tx + 6, 22, C.ink, 12);
    txt(g, '파랑 = 물고기 40 · 갈색 = 장화·나뭇가지 160 · 가로: 물고기다움 점수', g.W / 2, base + 18, C.mute, 10, 'center');
    report(root, '문턱 ' + t.toFixed(2) + '. 건진 것 중 물고기 비율 ' + f2(q.p) + ', 있던 물고기 중 건진 비율 ' + f2(q.r) + '. 보고 끝.');
    setOut(out, 'a', '건진 것 ' + q.n + '개 중 장화 ' + q.fp + '개, 놓친 물고기 ' + q.fn + '마리. 그물을 촘촘히(문턱 ↓) 하면 물고기를 덜 놓치지만 장화가 늘어요.'); }
  s.addEventListener('input', draw); draw();
};
CH.pain = function(){
  var root = $('#lab-pain'); if(!root) return;
  var out = $('.out', root), btns = $$('[data-s]', root), M = {clinic:['r', '진료소: 환자를 놓치는 게 더 아파요 → 그물을 촘촘히(문턱 ↓, 재현율 우선).'], spam:['a', '스팸 거르기: 중요한 편지를 버리는 게 더 아파요 → 그물을 성기게(문턱 ↑, 정밀도 우선).'], fruit:['g', '장날 과일: 두 틀림의 아픔이 비슷해요 → 둘의 균형을 봐요.']};
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); var m = M[b.getAttribute('data-s')]; setOut(out, m[0], m[1] + ' 어느 쪽이 아픈지는 기계가 아니라 사람이 정해요.'); }); });
};
CH.quest = function(){
  var root = $('#lab-quest'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ var T = []; for(var k = 4; k <= 16; k++) T.push(k * 5 / 100); var Q = T.map(pr), best = -1;
    Q.forEach(function(q, i){ if(q.p >= .8 && (best < 0 || q.r > Q[best].r)) best = i; }); clear(g);
    var pad = 34, X = function(i){ return pad + i / (T.length - 1) * (g.W - pad - 10); }, Y = function(v){ return g.H - pad - v * (g.H - pad - 12); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
    [['p', C.blue, '정밀도'], ['r', C.pink, '재현율']].forEach(function(s){ g.x.strokeStyle = s[1]; g.x.lineWidth = 2.5; g.x.beginPath(); Q.forEach(function(q, i){ if(i) g.x.lineTo(X(i), Y(q[s[0]])); else g.x.moveTo(X(i), Y(q[s[0]])); }); g.x.stroke(); txt(g, s[2], X(T.length - 1) - 4, Y(Q[T.length - 1][s[0]]) - 6, s[1], 11, 'right'); });
    T.forEach(function(t, i){ if(i % 2 === 0) txt(g, t.toFixed(2), X(i), g.H - pad + 14, C.mute, 10, 'center'); });
    g.x.strokeStyle = C.gold; g.x.setLineDash([4, 3]); g.x.beginPath(); g.x.moveTo(pad, Y(.8)); g.x.lineTo(g.W - 8, Y(.8)); g.x.stroke(); g.x.setLineDash([]); txt(g, '정밀도 0.8', pad + 4, Y(.8) - 4, C.gold, 10);
    if(best >= 0){ g.x.strokeStyle = C.gold; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(X(best), 8); g.x.lineTo(X(best), g.H - pad); g.x.stroke();
      report(root, '찾은 문턱 ' + T[best].toFixed(2) + '. 정밀도 ' + f2(Q[best].p) + ', 재현율 ' + f2(Q[best].r) + '. 보고 끝.');
      setOut(out, 'g', '정밀도 0.8 이상인 문턱 중 재현율이 가장 큰 곳은 ' + T[best].toFixed(2) + '이에요. 문턱을 올리면 정밀도는 오르고 재현율은 내려가요.'); } });
  clear(g); txt(g, '[문턱 찾기]를 누르세요.', 12, 24, C.mute);
};
/* ── 5-5 교차 검증 ── */
CH.resplit = function(){
  var root = $('#lab-resplit'); if(!root) return;
  var g = cvs(root), out = $('.out', root), n = 0, got = [];
  function draw(){ clear(g); var X = function(v){ return 30 + (v - .85) / .17 * (g.W - 60); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(20, 110); g.x.lineTo(g.W - 20, 110); g.x.stroke();
    [.85, .9, .95, 1].forEach(function(v){ txt(g, v.toFixed(2), X(v), 130, C.mute, 10, 'center'); });
    got.forEach(function(v, i){ var same = got.slice(0, i).filter(function(w){ return Math.abs(w - v) < 1e-9; }).length; g.x.fillStyle = C.pink; g.x.strokeStyle = C.ink; g.x.beginPath(); g.x.arc(X(v), 98 - same * 14, 6, 0, 7); g.x.fill(); g.x.stroke(); }); }
  $('.go', root).addEventListener('click', function(){ if(n >= 10){ n = 0; got = []; } var s = R.singles[n], a = knnAcc(rest(s.te), s.te, 5); got.push(a); n++; draw();
    var mn = Math.min.apply(null, got), mx = Math.max.apply(null, got);
    report(root, n + '번째 나눔(시드 ' + (104 + n) + '): ' + f3(a) + '. 가장 낮음 ' + f3(mn) + ', 가장 높음 ' + f3(mx) + '. 보고 끝.');
    setOut(out, 'a', n >= 10 ? '같은 물레방아인데 나누는 운에 따라 ' + f2(mn) + '에서 ' + f2(mx) + '까지 흔들려요. (한 번 더 누르면 처음부터)' : '같은 물레방아예요. 몇 번 더 나눠 보세요.'); });
  draw();
};
CH.folds = function(){
  var root = $('#lab-folds'); if(!root) return;
  var g = cvs(root), out = $('.out', root), k = 0, sc = [], F = R.folds;
  function draw(){ clear(g); var w = g.W - 160;
    for(var r = 0; r < 5; r++){ txt(g, (r + 1) + '차례', 8, 30 + r * 36, C.ink, 11);
      for(var b = 0; b < 5; b++){ g.x.fillStyle = r < k ? (b === r ? 'rgba(207,58,58,.75)' : 'rgba(59,91,196,.45)') : '#e6e8ef'; g.x.fillRect(56 + b * (w / 5), 16 + r * 36, w / 5 - 4, 22); }
      if(r < k){ var v = sc[r]; g.x.fillStyle = C.gold; g.x.fillRect(g.W - 96, 16 + r * 36, (v - .9) * 800, 22); txt(g, f3(v), g.W - 92, 32 + r * 36, C.ink, 11); } }
    txt(g, '빨강 = 그 차례의 시험 묶음 · 파랑 = 연습', 56, g.H - 6, C.mute, 10); }
  $('.go', root).addEventListener('click', function(){ if(k >= 5) return; var te = F[k]; sc.push(knnAcc(rest(te), te, 5)); k++; draw();
    if(k === 5){ var m = sc.reduce(function(a, b){ return a + b; }, 0) / 5, sd = Math.sqrt(sc.reduce(function(a, b){ return a + (b - m) * (b - m); }, 0) / 5);
      report(root, '다섯 점수 평균 ' + f3(m) + ', 흔들림 ±' + f3(sd) + '. 보고 끝.'); setOut(out, 'g', '평균은 실력의 추정, 흔들림은 그 추정을 얼마나 믿을지예요. 모든 기록이 한 번씩 시험지가 됐어요.'); }
    else report(root, k + '차례: ' + f3(sc[k - 1]) + '.'); });
  $('.reset', root).addEventListener('click', function(){ k = 0; sc = []; draw(); setOut(out, '', ''); report(root, '[한 차례씩]을 누르세요.'); });
  draw(); report(root, '[한 차례씩]을 누르세요.');
};
/* ── 광석 ── */
var ORE = D.ore, TN = R.ore.time_noleak;
function oreChart(g, from, to, series){ clear(g); var lo = 1e9, hi = -1e9; for(var i = from; i < to; i++){ lo = Math.min(lo, ORE[i]); hi = Math.max(hi, ORE[i]); } lo -= 1; hi += 1;
  var pad = 34, X = function(i){ return pad + (i - from) / (to - from - 1) * (g.W - pad - 10); }, Y = function(v){ return g.H - pad - (v - lo) / (hi - lo) * (g.H - pad - 12); };
  g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 8, g.H - pad); g.x.stroke();
  txt(g, (from + 1) + '일', pad, g.H - pad + 14, C.mute, 10); txt(g, to + '일', g.W - 10, g.H - pad + 14, C.mute, 10, 'right');
  series.forEach(function(s){ g.x.strokeStyle = s.c; g.x.lineWidth = s.w || 2; g.x.setLineDash(s.dash || []); g.x.beginPath(); var st = false;
    for(var i = from; i < to; i++){ var v = s.f(i); if(v == null) continue; if(st) g.x.lineTo(X(i), Y(v)); else { g.x.moveTo(X(i), Y(v)); st = true; } } g.x.stroke(); g.x.setLineDash([]); });
  return {X:X, Y:Y}; }
CH.lazy = function(){
  var root = $('#lab-lazy'); if(!root) return;
  var g = cvs(root), out = $('.out', root), n = 0;
  function draw(){ oreChart(g, 200, 300, [{f:function(i){ return i < 240 + n ? ORE[i] : null; }, c:C.ink}, {f:function(i){ return i >= 240 && i < 240 + n ? ORE[i - 1] : null; }, c:C.pink, dash:[5, 3], w:2.5}]);
    txt(g, '검정 = 실제 · 분홍 점선 = 게으른 예측(어제 값)', 40, 18, C.mute, 11);
    if(n){ var e = 0; for(var i = 240; i < 240 + n; i++) e += Math.abs(ORE[i] - ORE[i - 1]); e /= n; report(root, '게으른 예측, ' + n + '일 평균 오차 ' + f3(e) + '. 보고 끝.');
      if(n >= 60) setOut(out, 'a', '게으른 예측은 하루 늦게 따라가요. 60일 평균 오차 ' + f2(e) + '. 이게 비교 기준이에요.'); } }
  $('.one', root).addEventListener('click', function(){ if(n < 60) n++; draw(); });
  $('.all', root).addEventListener('click', function(){ n = 60; draw(); }); draw(); report(root, '뒤 60일(241~300일)을 예측해요.');
};
CH.tree = function(){
  var root = $('#lab-tree'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ clear(g); var base = g.H - 30, sc = 130;
    bar(g, 120, base, 90, TN.naive * sc, C.ok, '게으른 예측', f3(TN.naive)); bar(g, 300, base, 90, TN.mae * sc, C.pink, '나무 모델', f3(TN.mae)); txt(g, '뒤 60일 평균 오차 (낮을수록 좋음)', 12, 16, C.mute, 11);
    report(root, '나무 ' + f2(TN.mae) + ', 게으른 예측 ' + f2(TN.naive) + '. 게으른 쪽이 ' + f2(TN.mae - TN.naive) + ' 낮음. 보고 끝.');
    setOut(out, 'r', '복잡한 기계가 게으른 예측에도 졌어요. 이 광석 시세는 무작위로 흔들리게 만들었거든요. (이 합성 시세에서는)'); });
  clear(g); txt(g, '[나무 모델 학습 → 뒤 60일 시험]을 누르세요.', 12, 24, C.mute);
};
/* ── 5-7 ── */
CH.tsplit = function(){
  var root = $('#lab-tsplit'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns = $$('[data-m]', root);
  function show(m){ clear(g); var rnd = TM.rng(105), w = (g.W - 20) / 300;
    for(var d = 0; d < 300; d++){ var test = m === 'time' ? d >= 240 : rnd() < .2; g.x.fillStyle = test ? 'rgba(207,58,58,.8)' : 'rgba(59,91,196,.6)'; g.x.fillRect(10 + d * w, 30, Math.max(1, w), 50); }
    txt(g, '1일', 10, 98, C.mute, 10); txt(g, '300일', g.W - 10, 98, C.mute, 10, 'right'); txt(g, m === 'time' ? '앞 240일로 배우고 뒤 60일로 시험' : '날짜를 섞어 80:20 (띠의 얼룩은 그림, 실제 분할은 코드 1)', 10, 20, C.ink, 11);
    var r = m === 'time' ? R.ore.time_noleak : R.ore.shuf_noleak; report(root, (m === 'time' ? '시간 순서' : '섞어 나눔') + ' 오차 ' + f2(r.mae) + '. 보고 끝.');
    setOut(out, m === 'time' ? 'g' : 'a', m === 'time' ? '과거로만 배우고 미래로 시험해요. 정직한 방법이에요.' : '섞으면 미래 날짜가 연습장에 들어가요. 미래를 품은 살피는 점이 없으면 차이가 작지만, 있으면 터져요(②).'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ press(btns, b); show(b.getAttribute('data-m')); }); }); show('shuf');
};
CH.peek = function(){
  var root = $('#lab-peek'); if(!root) return;
  var out = $('.out', root), tog = $('.tog', root), tbl = $('.pk', root), on = false, O = R.ore;
  function show(){ TM.$$('tr.r', tbl).forEach(function(t){ t.remove(); });
    var rows = on ? [['섞어 나눔 + 앞뒤 평균 (점술사 보고)', O.shuf_leak], ['시간 순서 본시험 (앞뒤 평균을 만들 수 없음 → 뺌)', O.time_noleak]] : [['섞어 나눔, 앞뒤 평균 없음', O.shuf_noleak], ['시간 순서, 앞뒤 평균 없음', O.time_noleak]];
    rows.forEach(function(r){ tbl.appendChild(TM.el('tr', {'class':'r'}, [TM.el('td', {text:r[0]}), TM.el('td', {text:f3(r[1].mae)}), TM.el('td', {text:f3(r[1].dir)})])); });
    tog.textContent = on ? '앞뒤 3일 평균 끄기' : '앞뒤 3일 평균 켜기'; tog.setAttribute('aria-pressed', on);
    report(root, on ? '섞어 나눔 + 앞뒤 평균: 오차 ' + f2(O.shuf_leak.mae) + ', 오르내림 ' + f2(O.shuf_leak.dir) + '. 시간 순서: ' + f2(O.time_noleak.mae) + ', ' + f2(O.time_noleak.dir) + '. 보고 끝.' : '앞뒤 평균 없음. 섞음 ' + f2(O.shuf_noleak.mae) + ', 시간 순서 ' + f2(O.time_noleak.mae) + '. 보고 끝.');
    setOut(out, on ? 'r' : 'a', on ? '"앞뒤 평균"에 내일 값이 들어 있었어요. 미래를 미리 본 거예요. 시간 순서 본시험에서는 만들 수 없으니 점수가 무너져요.' : '점술사의 살피는 점 목록에 "앞뒤 3일 평균"이 있어요. 켜 보세요.');
    if(on){ var bi = TM.$('.boss .bimg'); if(bi) bi.classList.add('weak'); } }
  tog.addEventListener('click', function(){ on = !on; show(); }); show();
};
CH.strat = function(){
  var root = $('#lab-strat'); if(!root) return;
  var g = cvs(root), out = $('.out', root), S = R.strat;
  $('.go', root).addEventListener('click', function(){ clear(g); var base = g.H - 40, bw = (g.W - 120) / 100, sc = (base - 20) / .35;
    S.past.forEach(function(v, i){ g.x.fillStyle = i === S.best ? C.gold : 'rgba(59,91,196,.5)'; var h = (v - .3) * sc; g.x.fillRect(10 + i * bw, base - h, Math.max(1, bw - 1), h); });
    g.x.strokeStyle = C.mute; g.x.setLineDash([4, 3]); g.x.beginPath(); g.x.moveTo(10, base - .2 * sc); g.x.lineTo(g.W - 110, base - .2 * sc); g.x.stroke(); g.x.setLineDash([]); txt(g, '0.5', g.W - 106, base - .2 * sc + 4, C.mute, 10);
    var x = g.W - 80; bar(g, x, base, 26, (S.past[S.best] - .3) * sc, C.gold, '과거', f2(S.past[S.best])); bar(g, x + 36, base, 26, (S.future[S.best] - .3) * sc, C.bad, '미래', f2(S.future[S.best]));
    txt(g, '전략 100개의 과거 오르내림 맞힘 (0.3부터)', 10, 14, C.mute, 11); txt(g, '최고 전략', x + 30, 14, C.ink, 11, 'center');
    var avg = S.future.reduce(function(a, b){ return a + b; }, 0) / 100;
    report(root, '과거 최고 전략 #' + S.best + ', 과거 ' + f2(S.past[S.best]) + ' → 미래 오르내림 맞힘 ' + f2(S.future[S.best]) + '. 보고 끝.');
    setOut(out, 'r', '많이 시험해 하나를 고르면 과거 성적은 운 좋은 쪽으로 부풀려져요. 100개의 미래 평균은 ' + f2(avg) + ', 동전 던지기예요.'); });
  clear(g); txt(g, '[무작위 전략 100개 만들기]를 누르세요.', 12, 24, C.mute);
};
/* ── 5-8 ── */
CH.check = function(){
  var root = $('#lab-check'); if(!root) return;
  var ITEMS = [['본시험은 마지막에 한 번만 열었나', 'x', 'o'], ['시험지가 연습장에 섞이지 않았나(누수)', 'x', 'o'], ['시간이 흐르는 기록은 시간 순서로 나눴나', 'x', 'o'], ['기준선과 비교했나', 'x', 'o'],
               ['정확도 하나 말고 놓친 것·잘못 잡은 것도 봤나', '-', 'o'], ['한 번이 아니라 돌려 가며(흔들림과 함께) 봤나', 'x', 'o'], ['같은 시드로 다시 해도 같은가, 몇 개를 시험해 골랐는지 적었나', 'x', 'o']];
  var tbl = $('.ck', root), out = $('.out', root), done = {}, NM = {o:'통과', x:'위반', '-':'해당 없음'};
  ITEMS.forEach(function(it, i){ var cells = [TM.el('td', {text:i + 1}), TM.el('td', {text:it[0]})];
    [1, 2].forEach(function(col){ var td = TM.el('td'); ['o', 'x', '-'].forEach(function(k){ var b = TM.el('button', {'class':'btn', type:'button', text:NM[k]}); b.style.padding = '2px 6px'; b.style.fontSize = '12px';
      b.addEventListener('click', function(){ var ok = k === it[col]; if(ok){ done[i + '-' + col] = 1; TM.$$('button', td).forEach(function(x){ x.disabled = true; }); b.style.borderColor = C.ok; b.textContent = NM[k] + ' ✓'; }
        var n = Object.keys(done).length; setOut(out, ok ? (n === 14 ? 'g' : 'a') : 'r', ok ? (n === 14 ? '14칸 모두 판정했어요. 점술사 장부는 위반 6, 해당 없음 1. 하루 장부는 모두 통과.' : '맞아요. ' + n + ' / 14') : '다시 보세요. 힌트: 점술사는 날짜를 섞고, 앞뒤 평균을 쓰고, 전략 100개 중 하나를 골랐어요. 정확도 대신 오차를 썼으니 5번은 해당 없음이에요.'); });
      td.appendChild(b); }); cells.push(td); });
    tbl.appendChild(TM.el('tr', {}, cells)); });
};
var COND = false;
CH.cond = function(){
  var root = $('#boss-cond'); if(!root) return;
  var b = $('.cond', root), out = $('.out', root);
  b.addEventListener('click', function(){ COND = !COND; b.setAttribute('aria-pressed', COND); setOut(out, COND ? 'a' : '', COND ? '조건부: 시세에 10일 주기의 규칙적인 물결을 섞어요. 과거에 단서가 생기면 기계가 이길 수 있어요.' : ''); });
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: false, drawMargin: 0.02,
    run: function(){ var O = R.ore; if(foul) return {f:O.time_noleak.naive, r:O.time_leak.mae, foul:true}; if(COND) return {f:O.wave_time.naive, r:O.wave_time.mae, cond:true}; return {f:O.time_noleak.naive, r:O.time_noleak.mae}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “하하하! 정직하게 잰 점수로는 게으른 예측이 이겼다. 초파리 승!”',
      R: '박사: “음… 이번엔 주판봇 승.”',
      D: '박사: “차이가 흔들림 안이다. 무승부!”',
      X: '박사: “내일 값을 봤다. 실격!”',
      C: '박사: “규칙이 있는 시세에서는 기계가 이긴다. 조건부 판정 — 이 시세에서는.”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 낮을수록 좋음. 데이터가 그렇게 말하고 있어요… 보고 끝.” (교육용이며 투자 자문이 아닙니다)'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.rooms, CH.seal, CH.leak, CH.holes, CH.clinic, CH.cm, CH.net, CH.pain, CH.quest, CH.resplit, CH.folds, CH.lazy, CH.tree, CH.tsplit, CH.peek, CH.strat, CH.check, CH.cond, CH.boss]);
})();
