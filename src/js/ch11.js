/* 11장 실습 모듈 — 주의의 시선 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var CH = window.CH11 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', amber:'#e09a2a', bg:'#fbfaf5', sky:'#9ab8ff'};
var COLC = {'붉은':'#d94f4f', '푸른':'#3b5bc4', '노란':'#e0b52a', '초록':'#2a8a5f'};
var FEATN = ['사람', '때', '사물', '장소', '움직임', '가리킴', '무게'];
var FEAT = [[1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, .8], [0, 0, .4, 1, 0, 0, .1], [0, 0, 0, 0, 1, 0, .2], [0, 0, .5, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 1]];
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function hbars(g, names, vals, x0, y0, w, hl, cols){ var mx = Math.max.apply(null, vals.concat([1e-9])); names.forEach(function(n, i){ var y = y0 + i * 28, bw = w * vals[i] / Math.max(mx, 1); txt(g, n, x0, y + 15, C.ink, 11); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(x0 + 80, y, w, 20); g.x.fillStyle = cols ? cols[i] : (i === hl ? C.sky : '#b5bacb'); g.x.fillRect(x0 + 80, y, w * vals[i], 20); txt(g, f2(vals[i]), x0 + 86 + w * vals[i], y + 15, C.ink, 11); }); }
function lineChart(g, xs, series, lo, hi, ticks, chance){ clear(g); var pad = 44, X = function(i){ return pad + 16 + i / (xs.length - 1) * (g.W - pad - 40); }, Y = function(v){ return g.H - 28 - (v - lo) / (hi - lo) * (g.H - 44); };
  g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - 28); g.x.lineTo(g.W - 8, g.H - 28); g.x.stroke();
  ticks.forEach(function(v){ txt(g, v.toFixed(2), pad - 4, Y(v) + 4, C.mute, 10, 'right'); });
  xs.forEach(function(x, i){ txt(g, x, X(i), g.H - 12, C.mute, 10, 'center'); });
  if(chance != null){ g.x.strokeStyle = C.bad; g.x.setLineDash([5, 4]); g.x.beginPath(); g.x.moveTo(pad, Y(chance)); g.x.lineTo(g.W - 8, Y(chance)); g.x.stroke(); g.x.setLineDash([]); txt(g, '우연 ' + f2(chance), g.W - 10, Y(chance) - 4, C.bad, 10, 'right'); }
  series.forEach(function(s){ g.x.strokeStyle = s[1]; g.x.lineWidth = 3; g.x.beginPath(); s[0].forEach(function(v, i){ if(i) g.x.lineTo(X(i), Y(v)); else g.x.moveTo(X(i), Y(v)); }); g.x.stroke();
    s[0].forEach(function(v, i){ g.x.fillStyle = s[1]; g.x.beginPath(); g.x.arc(X(i), Y(v), 4.5, 0, 7); g.x.fill(); }); txt(g, s[2], X(s[0].length - 1) - 6, Y(s[0][s[0].length - 1]) - 8 + (s[3] || 0), s[1], 11, 'right'); }); }

/* ── 11-1 ① 긴 이야기 ── */
CH.lamp = function(){
  var root = $('#lab-lamp'); if(!root) return;
  var g = cvs(root, 0), g2 = cvs(root, 1), out = $('.out', root), lb = $$('[data-l]', root), L = '50', timer;
  function chart(){ var xs = ['5', '20', '50']; lineChart(g2, xs.map(function(x){ return x + '문장'; }), [[xs.map(function(x){ return R.story[x][0]; }), C.pink, '기억 실', 14], [xs.map(function(x){ return R.story[x][1]; }), C.sky, '등불 시선', -4]], 0, 1.05, [.25, .5, 1], .25); }
  function scroll(t){ var E = R.ex[L === '5' ? '5' : '20'], toks = E.toks, n = toks.length / 4; clear(g);
    var rows = Math.min(n, 21), rh = (g.H - 30) / rows; txt(g, (L === '5' ? '5' : '20') + '문장 예시 (길이 50은 더 길어요)', 8, 14, C.mute, 10);
    for(var i = 0; i < rows; i++){ var y = 22 + i * rh; var s = toks.slice(i * 4, i * 4 + 4); txt(g, s.join(' '), 10, y + rh * .75, i === 0 ? C.ink : C.mute, Math.min(10, rh * .8));
      if(i < t && E.trace[i]){ var c = E.trace[i][E.c] / Math.max(.001, Math.max.apply(null, E.trace[i])); g.x.fillStyle = COLC[R.colors[E.c]]; g.x.globalAlpha = Math.max(.05, Math.min(1, c * Math.pow(.9, i))); g.x.fillRect(250, y + 1, 60, rh - 2); g.x.globalAlpha = 1; } }
    txt(g, '기억 실 속 단서 색', 250, g.H - 4, C.mute, 9);
    if(t >= rows){ g.x.strokeStyle = C.sky; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(470, g.H - 10); g.x.lineTo(150, 22 + rh * .5); g.x.stroke(); txt(g, '❓ 볼트가 든 것은?', 360, g.H - 6, C.sky, 11);
      txt(g, '등불: ' + R.colors[E.lamp] + ' (빛 ' + f2(Math.max.apply(null, E.w)) + ')', 330, 40, C.sky, 12); txt(g, '기억 실: ' + R.colors[E.thread], 330, 60, C.pink, 12); txt(g, '정답: ' + R.colors[E.c], 330, 80, C.ink, 12); } }
  function done(){ var v = R.story[L]; report(root, '길이 ' + L + '. 기억 실 ' + f2(v[0]) + '. 등불 시선 ' + f2(v[1]) + '. 우연 0.25. 보고 끝.');
    setOut(out, +L >= 20 ? 'r' : 'a', +L >= 20 ? '기억 실은 ' + L + '문장 뒤에 첫 단서를 거의 잊었어요. 등불 시선은 질문할 때 첫 줄을 다시 비춰서 길이가 길어도 맞혔어요.' + (L === '50' ? ' 안개가 완전히 걷혔어요. 망각의 안개뱀 쓰러짐!' : '') : '짧은 이야기도 중간의 다른 색 낱말 때문에 기억 실은 헷갈려요.'); }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); var t = 0; timer = setInterval(function(){ t++; scroll(t); if(t > 21){ clearInterval(timer); done(); } }, 60); });
  lb.forEach(function(b){ b.addEventListener('click', function(){ L = b.getAttribute('data-l'); press(lb, b); clearInterval(timer); scroll(99); done(); }); });
  chart(); scroll(0); setOut(out, 'a', '[읽기 시작]을 누르세요.');
};
/* ── 11-1 ② 시선 지도 ── */
CH.pmap = function(){
  var root = $('#lab-pmap'); if(!root) return;
  var g = cvs(root), out = $('.out', root), box = $('.words', root), btns = [];
  function show(i){ press(btns, btns[i]); clear(g); var n = R.sent.length, cw = 52, x0 = 110, y0 = 40;
    R.sent.forEach(function(w, j){ txt(g, w, x0 + j * cw + cw / 2, y0 - 8, C.mute, 9, 'center'); txt(g, w, x0 - 6, y0 + j * 30 + 20, j === i ? C.ink : C.mute, 10, 'right'); });
    for(var a = 0; a < n; a++) for(var b = 0; b < n; b++){ var v = R.pmap[a][b]; g.x.fillStyle = 'rgba(59,91,196,' + (.05 + .95 * v) + ')'; g.x.fillRect(x0 + b * cw + 2, y0 + a * 30 + 2, cw - 4, 26); if(a === i){ g.x.strokeStyle = C.amber; g.x.lineWidth = 2; g.x.strokeRect(x0 + b * cw + 2, y0 + a * 30 + 2, cw - 4, 26); txt(g, f2(v), x0 + b * cw + cw / 2, y0 + a * 30 + 20, v > .5 ? '#fff' : C.ink, 10, 'center'); } }
    var row = R.pmap[i], best = row.indexOf(Math.max.apply(null, row));
    report(root, '"' + R.sent[i] + '" → 가장 밝은 곳 "' + R.sent[best] + '" ' + f2(row[best]) + '. 보고 끝.');
    setOut(out, 'a', i === 5 ? '"그것은"은 "바구니를"을 가장 많이 봤어요. 하지만 이 빛 지도를 기계가 생각한 이유로 그대로 읽으면 안 돼요.' : '줄마다 합이 1이에요. 한 낱말이 다른 낱말들에 빛을 나눠 준 비율이에요.'); }
  R.sent.forEach(function(w, i){ var b = TM.el('button', {'class':'btn', type:'button', text:w}); b.addEventListener('click', function(){ show(i); }); box.appendChild(b); btns.push(b); }); show(5);
};
/* ── 11-2 ── */
CH.drawer = function(){
  var root = $('#lab-drawer'); if(!root) return;
  var g = cvs(root), out = $('.out', root), cb = $$('[data-c]', root);
  function show(c){ var w = R.cards[c], b = w.indexOf(Math.max.apply(null, w)); clear(g); txt(g, '질문 카드: ' + c, 10, 18, C.ink, 13); hbars(g, R.sent, w, 10, 30, 340, b);
    var s = w.map(function(v, i){ return [v, i]; }).sort(function(a, b){ return b[0] - a[0]; });
    report(root, '카드 "' + c + '". ' + R.sent[s[0][1]] + ' 서랍 ' + f2(s[0][0]) + '. ' + R.sent[s[1][1]] + ' ' + f2(s[1][0]) + '. ' + R.sent[s[2][1]] + ' ' + f2(s[2][0]) + '. 보고 끝.');
    setOut(out, 'g', '질문 카드와 표찰이 잘 맞는 서랍일수록 밝아요. 빛을 모두 더하면 1이에요.'); }
  cb.forEach(function(b){ b.addEventListener('click', function(){ press(cb, b); show(b.getAttribute('data-c')); }); }); show('무거운 것은?');
};
CH.mix = function(){
  var root = $('#lab-mix'); if(!root) return;
  var g = cvs(root), out = $('.out', root), mb = $$('[data-m]', root);
  function show(m){ var w = R.cards['무거운 것은?'].slice(); if(m === 'top'){ var b = w.indexOf(Math.max.apply(null, w)); w = w.map(function(_, i){ return i === b ? 1 : 0; }); }
    var v = FEATN.map(function(_, k){ return w.reduce(function(t, wi, i){ return t + wi * FEAT[i][k]; }, 0); }); clear(g); txt(g, '꺼낸 구슬의 성분 ("무거운 것은?")', 10, 18, C.ink, 12); hbars(g, FEATN, v, 10, 30, 300, -1, FEATN.map(function(_, k){ return k === 2 ? C.gold : k === 6 ? C.pink : '#b5bacb'; }));
    report(root, (m === 'top' ? '가장 밝은 서랍만' : '빛만큼 섞기') + '. 사물 ' + f2(v[2]) + ', 무게 ' + f2(v[6]) + ', 장소 ' + f2(v[3]) + '. 보고 끝.');
    setOut(out, m === 'top' ? 'a' : 'g', m === 'top' ? '바구니 서랍 하나만 열었어요.' : '바구니의 사물 성분에 "무거웠다"의 무게 성분이 섞였어요. 여러 곳의 정보를 함께 써요.'); }
  mb.forEach(function(b){ b.addEventListener('click', function(){ press(mb, b); show(b.getAttribute('data-m')); }); }); show('mix');
};
/* ── 11-3 ── */
CH.par = function(){
  var root = $('#lab-par'); if(!root) return;
  var g = cvs(root), out = $('.out', root), nb = $$('[data-n]', root), n = 8, timer;
  function draw(k, all){ clear(g); var half = g.W / 2, cw = Math.min(26, (half - 30) / n * 2);
    txt(g, '차례로 읽기', 10, 18, C.ink, 12); txt(g, '한꺼번에 읽기', half + 10, 18, C.ink, 12);
    for(var i = 0; i < n; i++){ var x = 14 + (i % 16) * 14, y = 40 + Math.floor(i / 16) * 20; g.x.fillStyle = i < k ? C.gold : '#d9dde8'; g.x.beginPath(); g.x.arc(x, y, 5, 0, 7); g.x.fill(); }
    var pts = []; for(i = 0; i < n; i++){ var a = i / n * 6.283; pts.push([half + 120 + Math.cos(a) * 90, 140 + Math.sin(a) * 90]); }
    if(all){ g.x.strokeStyle = 'rgba(154,184,255,.35)'; g.x.lineWidth = 1; pts.forEach(function(p){ pts.forEach(function(q){ g.x.beginPath(); g.x.moveTo(p[0], p[1]); g.x.lineTo(q[0], q[1]); g.x.stroke(); }); }); }
    pts.forEach(function(p){ g.x.fillStyle = all ? C.gold : '#d9dde8'; g.x.beginPath(); g.x.arc(p[0], p[1], 5, 0, 7); g.x.fill(); });
    txt(g, '걸음 ' + k + ' / ' + n, 10, g.H - 30, C.ink, 12); txt(g, '걸음 ' + (all ? 1 : 0) + ' · 쌍 ' + (all ? (n * n).toLocaleString() : 0), half + 10, g.H - 30, C.ink, 12); }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); var k = 0; draw(0, true); timer = setInterval(function(){ k++; draw(k, true); if(k >= n){ clearInterval(timer);
    report(root, '길이 ' + n + '. 차례로 ' + n + '걸음. 동시에 1걸음, 서로 본 쌍 ' + (n * n).toLocaleString() + '. 보고 끝.'); setOut(out, 'g', '동시에 읽으니 걸음이 한 번이에요. 많은 등불을 함께 켤 수 있는 장치에서 빨라요.'); } }, 1600 / n); });
  nb.forEach(function(b){ b.addEventListener('click', function(){ n = +b.getAttribute('data-n'); press(nb, b); clearInterval(timer); draw(0, false); }); }); draw(0, false);
};
CH.quad = function(){
  var root = $('#lab-quad'); if(!root) return;
  var g = cvs(root), out = $('.out', root), rg = $('.len', root);
  function show(){ var k = +rg.value, n = Math.pow(2, k), Ns = [8, 16, 32, 64, 128]; clear(g); var mx = 128 * 128;
    Ns.forEach(function(m, i){ var x = 40 + i * 90, h = 170 * m * m / mx; g.x.fillStyle = m === n ? C.bad : C.sky; g.x.fillRect(x, 200 - Math.max(2, h), 60, Math.max(2, h)); txt(g, (m * m).toLocaleString(), x + 30, 194 - Math.max(2, h), C.ink, 11, 'center'); txt(g, m + '낱말', x + 30, 220, m === n ? C.ink : C.mute, 11, 'center'); });
    report(root, '길이 ' + n + '. 서로 보는 쌍 ' + (n * n).toLocaleString() + '. 길이 ' + n / 2 + '일 때의 4배. 보고 끝.');
    setOut(out, 'r', '길이를 두 배로 늘리면 쌍은 네 배가 돼요. 아주 긴 글은 그만큼 비싸요.'); }
  rg.addEventListener('input', show); show();
};
/* ── 11-4 ── */
CH.heads = function(){
  var root = $('#lab-heads'); if(!root) return;
  var g = cvs(root), out = $('.out', root), hb = $$('[data-h]', root), on = {'빨강': true, '파랑': false, '초록': false}, HC = {'빨강': C.bad, '파랑': C.blue, '초록': C.ok};
  function draw(){ clear(g); var n = R.sent.length, cw = (g.W - 20) / n; R.sent.forEach(function(w, i){ txt(g, w, 10 + i * cw + cw / 2, 200, C.ink, 11, 'center'); });
    var rep = []; Object.keys(on).forEach(function(h, k){ if(!on[h]) return; var m = R.head_maps[h], b = m.indexOf(Math.max.apply(null, m));
      m.forEach(function(v, i){ g.x.strokeStyle = HC[h]; g.x.globalAlpha = Math.max(.05, v); g.x.lineWidth = 1 + 6 * v; g.x.beginPath(); g.x.moveTo(g.W / 2, 30 + k * 12); g.x.quadraticCurveTo(10 + i * cw + cw / 2, 80, 10 + i * cw + cw / 2, 184); g.x.stroke(); }); g.x.globalAlpha = 1;
      txt(g, '👁 ' + h, g.W / 2 + 8 + k * 60, 20, HC[h], 11); rep.push(h + ' → "' + R.sent[b] + '"'); });
    hb.forEach(function(b){ b.setAttribute('aria-pressed', on[b.getAttribute('data-h')]); });
    report(root, (rep.length ? rep.join('. ') : '렌즈 꺼짐') + '. 보고 끝.');
    setOut(out, 'a', '렌즈마다 다른 관계를 본 것처럼 보이지만, 이것은 해석하기 좋은 예시를 고른 거예요.'); }
  hb.forEach(function(b){ b.addEventListener('click', function(){ var h = b.getAttribute('data-h'); on[h] = !on[h]; draw(); }); }); draw();
};
CH.ablate = function(){
  var root = $('#lab-ablate'); if(!root) return;
  var g = cvs(root), out = $('.out', root), ob = $$('[data-o]', root), H = R.heads;
  function show(o){ clear(g); var items = [['모두 켬', H.all], ['빨강 빼기', H['빨강']], ['파랑 빼기', H['파랑']], ['초록 빼기', H['초록']]];
    items.forEach(function(it, i){ var x = 40 + i * 118, h = 170 * it[1], sel = (o === 'none' && i === 0) || it[0].indexOf(o) === 0; g.x.fillStyle = sel ? C.sky : '#d9dde8'; g.x.fillRect(x, 190 - h, 70, h); txt(g, f2(it[1]), x + 35, 184 - h, C.ink, 12, 'center'); txt(g, it[0], x + 35, 210, C.mute, 11, 'center'); });
    var v = o === 'none' ? H.all : H[o]; report(root, (o === 'none' ? '세 렌즈 모두' : o + ' 렌즈 뺌') + '. 정답률 ' + f2(v) + (o === 'none' ? '' : ' (변화 ' + (v - H.all >= 0 ? '+' : '−') + f2(Math.abs(v - H.all)) + ')') + '. 보고 끝.');
    setOut(out, o === '초록' ? 'a' : o === 'none' ? 'g' : 'r', o === '초록' ? '드물게 쓰이는 렌즈는 빼도 거의 그대로예요. "렌즈 하나 = 정해진 역할 하나"로 단정하지 않아요.' : o === 'none' ? '세 렌즈가 모두 켜져 있어요. 하나씩 빼 보세요.' : '자주 쓰이는 렌즈를 빼니 크게 떨어졌어요.'); }
  ob.forEach(function(b){ b.addEventListener('click', function(){ press(ob, b); show(b.getAttribute('data-o')); }); }); show('none');
};
/* ── 11-5 ── */
var HS = ['4', '8', '16', '32', '64'];
CH.size11 = function(){
  var root = $('#lab-size11'); if(!root) return;
  var g = cvs(root), out = $('.out', root), hb = $$('[data-h]', root);
  function show(h){ lineChart(g, HS, [[HS.map(function(k){ return R.scale[k][0]; }), C.pink, '틀림 측정기']], 0, 2, [0, .5, 1, 1.5, 2]);
    var i = HS.indexOf(h); g.x.fillStyle = 'rgba(224,154,42,.15)'; g.x.fillRect(60 + i / 4 * (g.W - 84) - 16, 8, 32, g.H - 36);
    report(root, '크기 ' + h + '. 틀림 측정기 ' + f2(R.scale[h][0]) + '. (크기 4: ' + f2(R.scale['4'][0]) + ', 64: ' + f2(R.scale['64'][0]) + ') 보고 끝.');
    setOut(out, 'g', '크기를 키우니 틀림 측정기(2장) 값이 꾸준히 내려가요.'); }
  hb.forEach(function(b){ b.addEventListener('click', function(){ press(hb, b); show(b.getAttribute('data-h')); }); }); show('64');
};
CH.metric = function(){
  var root = $('#lab-metric'); if(!root) return;
  var g = cvs(root), out = $('.out', root), mb = $$('[data-m]', root);
  function show(m){ var j = m === 'a' ? 1 : 2, v = HS.map(function(k){ return R.scale[k][j]; }); lineChart(g, HS, [[v, m === 'a' ? C.bad : C.ok, m === 'a' ? '(a) 다 맞아야 1점' : '(b) 부분 점수']], 0, 1.05, [0, .5, 1]);
    report(root, '같은 모델. ' + (m === 'a' ? '(a) ' : '(b) ') + v.map(f2).join(' · ') + '. ' + (m === 'a' ? '계단' : '오르막') + '. 보고 끝.');
    setOut(out, 'a', m === 'a' ? '8과 16 사이에서 갑자기 솟는 계단처럼 보여요. 채점을 (b)로 바꿔 보세요.' : '모델은 그대로인데 채점만 바꿨더니 "갑자기"가 "서서히"로 보여요.'); }
  mb.forEach(function(b){ b.addEventListener('click', function(){ press(mb, b); show(b.getAttribute('data-m')); }); }); show('a');
};
/* ── 11-6 (예시값) ── */
var CONDS = ['쉬운 말', '3문장', '비유 하나', '용어 괄호', '수식 없음', '끝에 질문 하나'];
CH.spell = function(){
  var root = $('#lab-spell'); if(!root) return;
  var eb = $$('[data-e]', root), out = $('.out', root), ans = $('.answer', root), chk = $('.checks', root), on = {role:false, ctx:false, fmt:false, ex:false};
  function show(){ var met = {'쉬운 말':true, '수식 없음':true}; if(on.role) met['비유 하나'] = true; if(on.ctx) met['용어 괄호'] = true; if(on.fmt){ met['3문장'] = true; met['끝에 질문 하나'] = true; }
    var s = [];
    s.push(on.ctx ? '물레방아(물의 힘으로 도는 바퀴)는 강물이 날개를 밀어서 돌아가요.' : '물레방아는 강물이 날개를 밀어서 돌아가요.');
    s.push(on.role ? '마치 바람이 바람개비를 돌리는 것과 비슷해요.' : '');
    s.push('바퀴가 돌면 그 힘으로 곡식을 빻을 수 있어요.');
    if(!on.fmt) s.push('옛날 마을마다 물레방아가 있었고, 지금도 몇몇 곳에 남아 있어요. 날개 수와 크기는 곳마다 달라요.');
    if(on.fmt){ s = s.filter(Boolean).slice(0, 2).concat(['모아는 강물로 또 무엇을 돌릴 수 있을 것 같아요?']); }
    ans.innerHTML = '<b>답변 예시</b><br>' + s.filter(Boolean).join(' ');
    chk.innerHTML = CONDS.map(function(c){ return (met[c] ? '✅ ' : '⬜ ') + c; }).join(' · ');
    var n = Object.keys(met).length, k = Object.keys(on).filter(function(x){ return on[x]; }).length;
    eb.forEach(function(b){ b.setAttribute('aria-pressed', on[b.getAttribute('data-e')]); });
    report(root, '요소 ' + k + '개. 조건 ' + n + '/6 충족. 보고 끝.');
    setOut(out, n === 6 ? 'g' : 'a', n === 6 ? '형식과 맥락까지 적자 조건을 다 맞췄어요. 그래도 내용이 사실인지는 따로 확인해야 해요.' : '요소를 하나씩 켜 보세요.'); }
  eb.forEach(function(b){ b.addEventListener('click', function(){ var e = b.getAttribute('data-e'); on[e] = !on[e]; show(); }); }); show();
};
CH.shots = function(){
  var root = $('#lab-shots'); if(!root) return;
  var kb = $$('[data-k]', root), out = $('.out', root), ans = $('.answer', root);
  var A = {'0': '<b>주문</b>: 망치를 비유로 설명해 줘.<br><b>답변 예시</b>: 망치는 못을 박는 도구예요. 손잡이와 쇠머리로 되어 있고, 대장간에서 많이 써요.',
           '1': '<b>주문</b>: 예) 톱니 → 서로 손잡고 도는 친구들<br>망치를 비유로 설명해 줘.<br><b>답변 예시</b>: 망치 → 못에게 "똑똑" 문을 두드리는 손님. 손잡이와 쇠머리로 되어 있어요.',
           '3': '<b>주문</b>: 예) 톱니 → 서로 손잡고 도는 친구들 / 물레방아 → 강물이 미는 그네 / 돛 → 바람을 담는 커다란 주머니<br>망치를 비유로 설명해 줘.<br><b>답변 예시</b>: 망치 → 못에게 "똑똑" 문을 두드리는 손님'};
  function show(k){ ans.innerHTML = A[k]; setOut(out, k === '3' ? 'g' : 'a', k === '0' ? '예시가 없으니 설명은 했지만 "낱말 → 비유" 모양은 아니에요.' : k === '1' ? '예시 하나를 보고 모양을 따라 했지만 덧붙인 말이 남았어요.' : '예시 셋을 보고 "낱말 → 비유" 한 줄 모양을 그대로 따라 했어요. 지식이 바뀐 게 아니라 그 자리에서 따라 한 거예요.'); }
  kb.forEach(function(b){ b.addEventListener('click', function(){ press(kb, b); show(b.getAttribute('data-k')); }); }); press(kb, kb[0]); show('0');
};
/* ── 11-7 ── */
CH.sort = function(){
  var root = $('#lab-sort'); if(!root) return;
  var rows = $('.rows', root), out = $('.out', root), pick = {}, NM = ['사실', '지어냄', '모르겠음'];
  R.dragon.forEach(function(d, i){ var row = TM.el('div', {}); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:3px 0';
    var t = TM.el('span', {text:(i + 1) + '. ' + d.s}); t.style.cssText = 'flex:1 1 280px'; row.appendChild(t);
    NM.forEach(function(nm){ var b = TM.el('button', {'class':'btn', type:'button', text:nm}); b.style.padding = '2px 8px'; b.addEventListener('click', function(){ pick[i] = nm; $$('button', row).forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }); row.appendChild(b); });
    rows.appendChild(row); });
  $('.check', root).addEventListener('click', function(){ var ok = 0, done = 0;
    R.dragon.forEach(function(d, i){ var row = rows.children[i], p = pick[i]; if(p) done++; var good = p && ((p === '사실') === d.fact); if(good) ok++;
      row.style.opacity = d.fact ? 1 : .55; row.title = d.fact ? '사실' : '지어냄: ' + d.type; var tag = $('.tag', row) || TM.el('em', {'class':'tag'}); tag.textContent = d.fact ? ' ✓ 사실' : ' ✕ 지어냄(' + d.type + ')'; tag.style.color = d.fact ? C.ok : C.bad; row.appendChild(tag); });
    report(root, '사실 7. 지어냄 5. 내 판정 맞음 ' + ok + ' / 12 (고른 문장 ' + done + '). 보고 끝.');
    setOut(out, 'r', '지어낸 문장도 사실 문장과 똑같이 매끄러웠어요. 흐려진 줄이 신기루예요.'); });
  setOut(out, 'a', '문장마다 하나씩 골라 보세요.');
};
CH.confident = function(){
  var root = $('#lab-confident'); if(!root) return;
  var g = cvs(root), out = $('.out', root), wb = $$('[data-w]', root);
  function show(w){ var G = R.gen[w]; clear(g); txt(g, w + ' → ' + G.map(function(q){ return q[0]; }).join(' → '), 10, 20, C.ink, 12);
    G.forEach(function(q, i){ var y = 40 + i * 34, bw = 300 * q[1]; txt(g, q[0], 10, y + 16, C.ink, 12); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(100, y, 300, 22); g.x.fillStyle = q[2] ? C.sky : C.amber; g.x.fillRect(100, y, bw, 22); txt(g, f2(q[1]) + (q[2] ? '' : ' (장부에 없어 가장 흔한 말)'), 106 + bw, y + 16, C.ink, 10); });
    report(root, '시작 "' + w + '". 이어 쓴 말 ' + G.map(function(q){ return q[0] + ' ' + f2(q[1]); }).join(', ') + '. 보고 끝.');
    setOut(out, w === '촌장' ? 'r' : 'a', w === '촌장' ? '장부에 "촌장"이 없는데도 멈추지 않고 그럴듯하게 이어 썼어요. 촌장에 관한 사실은 하나도 없어요.' : '장부에 있는 말로 시작하면 장부의 이어짐을 따라가요. 그래도 문장 전체가 사실이라는 보장은 없어요.'); }
  wb.forEach(function(b){ b.addEventListener('click', function(){ press(wb, b); show(b.getAttribute('data-w')); }); }); show('촌장');
};
/* ── 11-8 ── */
CH.check = function(){
  var root = $('#lab-check'); if(!root) return;
  var box = $('.sents', root), card = $('.cardbox', root), out = $('.out', root), sel = 6, stage = 0, btns = [];
  R.dragon.forEach(function(d, i){ var b = TM.el('button', {'class':'btn', type:'button', text:String(i + 1)}); b.style.padding = '2px 8px'; b.title = d.s; b.addEventListener('click', function(){ sel = i; stage = 0; draw(); }); box.appendChild(b); btns.push(b); });
  function draw(){ press(btns, btns[sel]); var d = R.dragon[sel], h = '<p><b>문장 ' + (sel + 1) + '</b>: ' + d.s + '</p>';
    if(stage >= 1) h += '<p>① 가까운 카드: ' + d.top.map(function(j, k){ return '「' + R.records[j] + '」(' + f2(d.sim[k]) + ')'; }).join(' ') + '</p>';
    if(stage >= 2) h += '<p>② 맞대 보기: ' + (d.why.length ? '어긋남 → ' + d.why.join(', ') : '숫자·이름이 어긋나지 않음') + '</p>';
    if(stage >= 3) h += '<p>③ 표시: <b>' + d.auto + '</b> (정답: ' + (d.fact ? '사실' : '지어냄 · ' + d.type) + ')</p>';
    card.innerHTML = h;
    report(root, '문장 ' + (sel + 1) + '. 가까운 카드 ' + d.top.length + '장(가장 닮음 ' + f2(d.sim[0]) + ')' + (stage >= 2 ? '. ' + (d.why.length ? d.why.join('·') + ' 어긋남' : '어긋남 없음') : '') + (stage >= 3 ? '. 표시 ' + d.auto : '') + '. 보고 끝.');
    var good = (d.auto === '사실') === d.fact;
    setOut(out, stage < 3 ? 'a' : good ? 'g' : 'r', stage < 3 ? '단계를 차례로 눌러 보세요.' : good ? (d.fact ? '카드와 맞아요. 사실이에요.' : '카드와 ' + (d.why.join(', ') || '내용') + '이(가) 달라요. 이 문장은 신기루예요.') : '함정! 홍수도 둑도 카드에 있지만, 둘을 "이어 주는" 기록은 없어요. 자동 대조는 이 문장을 놓쳤어요.'); }
  $('.s1', root).addEventListener('click', function(){ stage = Math.max(stage, 1); draw(); });
  $('.s2', root).addEventListener('click', function(){ stage = Math.max(stage, 2); draw(); });
  $('.s3', root).addEventListener('click', function(){ stage = 3; draw(); }); draw();
};
CH.unknown = function(){
  var root = $('#lab-unknown'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), allow = true;
  function draw(){ clear(g); var ok = 0;
    R.dragon.forEach(function(d, i){ var v = allow ? d.auto : (d.auto === '기록 없음' ? '사실' : d.auto), good = (v === '사실') === d.fact; if(good) ok++; var x = 10 + (i % 6) * 84, y = 20 + Math.floor(i / 6) * 80;
      g.x.fillStyle = good ? 'rgba(42,138,95,.15)' : 'rgba(207,58,58,.15)'; g.x.fillRect(x, y, 78, 60); txt(g, '문장 ' + (i + 1), x + 4, y + 16, C.mute, 10); txt(g, v, x + 4, y + 36, good ? C.ok : C.bad, 12); txt(g, d.fact ? '(사실)' : '(지어냄)', x + 4, y + 52, C.mute, 9); });
    tog.setAttribute('aria-pressed', allow); tog.textContent = allow ? '기록 없음 허용' : '기록 없음 금지';
    report(root, '기록 없음 ' + (allow ? '허용' : '금지') + '. 판정 맞음 ' + ok + ' / 12 = ' + f2(ok / 12) + '. 보고 끝.');
    setOut(out, allow ? 'g' : 'r', allow ? '카드에 없는 인물은 "기록 없음"으로 남겨, 섣불리 사실이라 하지 않았어요.' : '"기록 없음"을 금지하니 확인할 수 없는 문장을 사실로 받아들여 하나 더 틀렸어요.'); }
  tog.addEventListener('click', function(){ allow = !allow; draw(); }); draw();
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false, Dl = R.duel;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ return {f:Dl.f, r:Dl.r, foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “매끄러운 말보다 대조한 말이 정확했다. 초파리 승!”', R: '박사: “주판봇 승.”',
      D: '박사: “둘 다 확인을 덜 했구나. 무승부!”', X: '박사: “출처를 지어냈구나. 그것이 바로 신기루다. 실격이다!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + '(' + Dl.f_n + '/12), 주판봇 ' + f2(res.r) + '(' + Dl.r_n + '/12). 차이 ' + f2(Math.abs(res.f - res.r)) + '. 지어낸 문장 다섯 개를 전부 사실이라고 적었어요… 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.lamp, CH.pmap, CH.drawer, CH.mix, CH.par, CH.quad, CH.heads, CH.ablate, CH.size11, CH.metric, CH.spell, CH.shots, CH.sort, CH.confident, CH.check, CH.unknown, CH.boss]);
})();
