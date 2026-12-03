/* 10장 실습 모듈 — 말의 조각과 의미의 지도 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var CH = window.CH10 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', amber:'#e09a2a', bg:'#fbfaf5', sky:'#9ab8ff'};
var GC = ['#c9a227', '#d94f8a', '#3b5bc4', '#2a8a5f'], GN = ['왕실', '과일', '바다', '공방'], CORE = R.core, GR = R.group;
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function sgn(v){ return (v >= 0 ? '+' : '−') + f2(Math.abs(v)); }
function cos(a, b){ var s = 0, na = 0, nb = 0; for(var i = 0; i < a.length; i++){ s += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return s / (Math.sqrt(na * nb) + 1e-12); }
function shape(g, x, y, grp, r, fill){ g.x.fillStyle = fill || GC[grp]; g.x.beginPath(); r = r || 6;
  if(grp === 0){ g.x.moveTo(x, y - r); g.x.lineTo(x + r, y); g.x.lineTo(x, y + r); g.x.lineTo(x - r, y); }
  else if(grp === 1) g.x.arc(x, y, r, 0, 7);
  else if(grp === 2){ g.x.moveTo(x, y - r); g.x.lineTo(x + r, y + r * .8); g.x.lineTo(x - r, y + r * .8); }
  else g.x.rect(x - r * .8, y - r * .8, r * 1.6, r * 1.6);
  g.x.closePath(); g.x.fill(); }
function mapXY(g, xy){ var pad = 40; return function(i){ return [pad + (xy[i][0] + 1) / 2 * (g.W - 2 * pad), g.H - pad - (xy[i][1] + 1) / 2 * (g.H - 2 * pad)]; }; }
function drawMap(g, xy, names, groups, opt){ opt = opt || {}; clear(g); var P = mapXY(g, xy);
  for(var k = 0; k < 4; k++){ shape(g, 16 + k * 70, 14, k, 5); txt(g, GN[k], 26 + k * 70, 18, C.mute, 10); }
  names.forEach(function(w, i){ var p = P(i), dim = opt.dim && opt.dim.indexOf(i) < 0; g.x.globalAlpha = dim ? .3 : 1; shape(g, p[0], p[1], groups[i], 6); txt(g, w, p[0] + 8, p[1] + 4, C.ink, 10); g.x.globalAlpha = 1; });
  return P; }
function chipRow(root, items, on){ var box = $('.chips', root); box.innerHTML = ''; return items.map(function(w, i){ var b = TM.el('button', {'class':'btn', type:'button', text:w}); b.style.padding = '2px 8px'; b.addEventListener('click', function(){ on(i, b); }); box.appendChild(b); return b; }); }

/* ── 10-1 ── */
CH.tags = function(){
  var root = $('#lab-tags'); if(!root) return;
  var g = cvs(root), out = $('.out', root), ob = $$('[data-o]', root), oh = $('.oh', root), o = 'abc', hot = false;
  function draw(){ var T = R.numtag[o], ord = T.order; clear(g);
    ord.forEach(function(w, i){ var col = i % 2, row = Math.floor(i / 2), x = 16 + col * 250, y = 20 + row * 22, gi = CORE.indexOf(w);
      shape(g, x + 6, y - 4, GR[gi], 5); txt(g, ('00' + T.num[w]).slice(-3) + '  ' + w, x + 16, y, w === '왕' ? C.bad : C.ink, 11);
      if(T.pick['왕'] === w){ txt(g, '← "왕"의 이웃', x + 150, y, C.bad, 10); } });
    if(hot){ var i0 = CORE.indexOf('사과'); clear(g); txt(g, '원-핫: 낱말 24칸 중 한 칸만 1', 16, 24, C.mute, 11); ['사과', '복숭아', '왕'].forEach(function(w, r){ var k = CORE.indexOf(w); txt(g, w, 16, 70 + r * 50, C.ink, 12);
      for(var j = 0; j < 24; j++){ g.x.fillStyle = j === k ? C.gold : '#e6e8ef'; g.x.fillRect(80 + j * 17, 54 + r * 50, 15, 22); } }); txt(g, '두 줄을 곱해 더하면(내적) 늘 0 → 어느 두 낱말도 "닮음"이 0', 16, 230, C.mute, 11); }
    report(root, '"왕"의 번호 ' + T.num['왕'] + ', 번호가 가장 가까운 낱말: ' + T.pick['왕'] + '. 보고 끝.');
    setOut(out, o === 'abc' ? 'a' : 'r', o === 'abc' ? '가나다순이라 "왕" 옆이 우연히 "여왕"이에요. 번호 붙이는 방식을 바꿔 보세요.' : '번호 붙이는 방식만 바꿨는데 "왕"의 옆자리가 "' + T.pick['왕'] + '"이 됐어요. 번호 차이로는 뜻이 얼마나 가까운지 알 수 없어요.'); }
  ob.forEach(function(b){ b.addEventListener('click', function(){ o = b.getAttribute('data-o'); press(ob, b); hot = false; oh.setAttribute('aria-pressed', false); draw(); }); });
  oh.addEventListener('click', function(){ hot = !hot; oh.setAttribute('aria-pressed', hot); draw(); }); press(ob, ob[0]); draw();
};
CH.numnear = function(){
  var root = $('#lab-numnear'); if(!root) return;
  var g = cvs(root), out = $('.out', root), ob = $$('[data-o]', root), o = 'abc', timer;
  function draw(n){ var T = R.numtag[o]; clear(g); var hit = 0;
    CORE.slice(0, n).forEach(function(w, i){ var p = T.pick[w], ok = GR[CORE.indexOf(p)] === GR[i]; if(ok) hit++; var x = 16 + (i % 3) * 170, y = 20 + Math.floor(i / 3) * 28;
      txt(g, (ok ? '✓ ' : '✕ ') + w + ' → ' + p, x, y, ok ? C.ok : C.bad, 11); });
    return hit; }
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); var n = 0; timer = setInterval(function(){ n++; var hit = draw(n); if(n >= 24){ clearInterval(timer);
    report(root, '24번 중 같은 무리 ' + hit + '번. ' + f2(hit / 24) + '. 우연 약 0.22. 보고 끝.'); setOut(out, 'r', '번호가 가까워도 뜻은 가깝지 않아요. 우연히 맞힌 정도예요.'); } }, 50); });
  ob.forEach(function(b){ b.addEventListener('click', function(){ o = b.getAttribute('data-o'); press(ob, b); clearInterval(timer); clear(g); }); }); press(ob, ob[0]); clear(g); txt(g, '[시험 시작]을 누르세요.', 16, 30, C.mute);
};
/* ── 10-2 ── */
function chips(root, list, cls){ var box = $('.chips', root); box.innerHTML = ''; list.forEach(function(t, i){ var s = TM.el('span', {text:t}); s.style.cssText = 'display:inline-block;padding:3px 8px;border:2px solid ' + (t === '[모름]' ? C.bad : C.sky) + ';border-radius:6px;background:' + (t === '[모름]' ? '#fde8e8' : '#eef3ff') + ';font-family:Galmuri11,monospace'; s.title = '조각 ' + (i + 1); box.appendChild(s); }); }
CH.cut = function(){
  var root = $('#lab-cut'); if(!root) return;
  var g = cvs(root), out = $('.out', root), xb = $$('[data-x]', root), cb = $$('[data-c]', root), x = 0, c = 'sub', NM = {word:'낱말', char:'글자', sub:'자주 붙는 조각'};
  function draw(){ var s = R.scissors[x]; chips(root, s[c]); clear(g);
    ['word', 'char', 'sub'].forEach(function(k, i){ var n = s[k].length, w = n * 26; g.x.fillStyle = k === c ? C.sky : '#d9dde8'; g.x.fillRect(120, 14 + i * 40, w, 26); txt(g, NM[k], 10, 32 + i * 40, C.ink, 11); txt(g, n + '조각', 126 + w, 32 + i * 40, C.ink, 12); });
    report(root, '"' + s.s + '": 낱말 ' + s.word.length + '조각. 글자 ' + s.char.length + '조각. 조각 가위 ' + s.sub.length + '조각. 보고 끝.');
    setOut(out, c === 'char' ? 'a' : 'g', c === 'char' ? '글자로 자르면 조각이 너무 많아요. 문장이 길어져요.' : c === 'word' ? '낱말 가위는 조각이 적지만, 사전에 없는 낱말은 못 받아요.' : '장부에 자주 나온 "' + s.sub.filter(function(t){ return t.length > 1; }).slice(0, 2).join('", "') + '"은 한 조각, 장부에 없던 말은 글자로 쪼개졌어요. 개수와 새 말 처리 사이의 절충이에요.'); }
  xb.forEach(function(b){ b.addEventListener('click', function(){ x = +b.getAttribute('data-x'); press(xb, b); draw(); }); });
  cb.forEach(function(b){ b.addEventListener('click', function(){ c = b.getAttribute('data-c'); press(cb, b); draw(); }); }); draw();
};
CH.newword = function(){
  var root = $('#lab-newword'); if(!root) return;
  var out = $('.out', root), wb = $$('[data-w]', root);
  function show(i){ var d = R.newword[i]; var box = $('.chips', root); box.innerHTML = '';
    [['낱말 가위', d.word], ['조각 가위', d.sub]].forEach(function(row){ var line = TM.el('div', {}); line.style.margin = '4px 0'; line.appendChild(TM.el('b', {text:row[0] + ': '})); row[1].forEach(function(t){ var s = TM.el('span', {text:t}); s.style.cssText = 'display:inline-block;margin:0 3px;padding:3px 8px;border:2px solid ' + (t === '[모름]' ? C.bad : C.sky) + ';border-radius:6px;font-family:Galmuri11,monospace'; line.appendChild(s); }); box.appendChild(line); });
    report(root, d.w + ': 낱말 가위 ' + d.word.join('') + '. 조각 가위 ' + d.sub.length + '조각(' + d.sub.join(' + ') + '). 보고 끝.');
    setOut(out, 'g', '사전에 없던 "' + d.w + '"도 아는 조각 ' + d.sub.length + '개로 받아들였어요.'); }
  wb.forEach(function(b){ b.addEventListener('click', function(){ press(wb, b); show(+b.getAttribute('data-w')); }); }); show(0);
};
/* ── 10-3 ── */
CH.cooc = function(){
  var root = $('#lab-cooc'); if(!root) return;
  var g = cvs(root), out = $('.out', root), k = -1, M = CORE.map(function(){ return CORE.map(function(){ return 0; }); });
  function add(s){ var ids = s.map(function(w){ return CORE.indexOf(w); }); ids.forEach(function(a, i){ if(a < 0) return; for(var j = Math.max(0, i - 2); j < Math.min(ids.length, i + 3); j++) if(j !== i && ids[j] >= 0) M[a][ids[j]]++; }); }
  function draw(full){ clear(g); var Mx = full ? R.cooc : M, mx = 1; Mx.forEach(function(r){ r.forEach(function(v){ mx = Math.max(mx, v); }); }); var cw = 11, x0 = 250, y0 = 50;
    for(var i = 0; i < 24; i++) for(var j = 0; j < 24; j++){ var v = Mx[i][j] / mx; g.x.fillStyle = 'rgba(59,91,196,' + (v * .95 + (v ? .05 : 0)) + ')'; g.x.fillRect(x0 + j * cw, y0 + i * cw, cw - 1, cw - 1); }
    for(i = 0; i < 4; i++){ g.x.strokeStyle = GC[i]; g.x.lineWidth = 2; g.x.strokeRect(x0 + i * 6 * cw - 1, y0 + i * 6 * cw - 1, 6 * cw, 6 * cw); }
    txt(g, '24×24 함께 나온 횟수표 (네모 = 무리)', x0, 40, C.mute, 10);
    if(!full && k >= 0){ var s = R.sent_ex[k]; txt(g, '문장 ' + (k + 1), 10, 60, C.mute, 11); s.forEach(function(w, i){ var ci = CORE.indexOf(w); txt(g, w, 14, 86 + i * 22, ci >= 0 ? GC[GR[ci]] : C.mute, 12); }); }
    if(full) txt(g, '600문장 모두 셈', 10, 60, C.ink, 12); }
  $('.next', root).addEventListener('click', function(){ k = Math.min(R.sent_ex.length - 1, k + 1); add(R.sent_ex[k]); draw(false);
    report(root, '문장 ' + (k + 1) + '개를 셌어요. 보고 끝.'); setOut(out, 'a', '가운데 낱말의 앞뒤 2칸 안에 나온 낱말을 세요(꾸밈말·흔한 말은 표에서 뺐어요).'); });
  $('.all', root).addEventListener('click', function(){ draw(true); var w = CORE.indexOf('왕'), q = CORE.indexOf('여왕');
    report(root, '600문장. "왕"–"성" ' + R.cooc[w][CORE.indexOf('성')] + '번, "여왕"–"성" ' + R.cooc[q][CORE.indexOf('성')] + '번, "왕"–"사과" ' + R.cooc[w][CORE.indexOf('사과')] + '번. 보고 끝.');
    setOut(out, 'g', '"왕"과 "여왕"은 같은 이웃(성, 왕관)과 자주 함께 나와요. 진한 칸이 무리 네모 안에 모였어요.'); });
  draw(false); txt(g, '[다음 문장]을 누르세요.', 10, 30, C.mute);
};
CH.map = function(){
  var root = $('#lab-map'); if(!root) return;
  var g = cvs(root), out = $('.out', root), timer;
  $('.go', root).addEventListener('click', function(){ clearInterval(timer); var t = 0; timer = setInterval(function(){ t = Math.min(1, t + .05); var xy = R.xy.map(function(p, i){ var a = (i * 2.399) % 6.283; return [Math.cos(a) * .8 * (1 - t) + p[0] * t, Math.sin(a) * .8 * (1 - t) + p[1] * t]; }); drawMap(g, xy, CORE, GR);
    if(t >= 1){ clearInterval(timer); setOut(out, 'g', '아무도 "왕실"이라고 알려 주지 않았는데 왕실 낱말끼리 모였어요. 축에는 이름이 없어요.'); } }, 40); });
  clear(g); txt(g, '[지도 만들기]를 누르세요.', 16, 30, C.mute); setOut(out, 'a', '함께 나온 횟수 → 정리(PPMI) → 접기(SVD 16차원) → 펼치기(화면 2차원).');
};
CH.near = function(){
  var root = $('#lab-near'); if(!root) return;
  var g = cvs(root), out = $('.out', root), btns;
  function show(i, b){ press(btns, b); var nb = R.nb[i], P = drawMap(g, R.xy, CORE, GR, {dim:[i].concat(nb)}), p = P(i);
    nb.forEach(function(j){ var q = P(j); g.x.strokeStyle = C.amber; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(p[0], p[1]); g.x.lineTo(q[0], q[1]); g.x.stroke(); });
    shape(g, p[0], p[1], GR[i], 9); var same = nb.every(function(j){ return GR[j] === GR[i]; });
    report(root, CORE[i] + '의 이웃: ' + nb.map(function(j){ return CORE[j]; }).join(', ') + '. 24낱말 중 이웃 3개가 모두 같은 무리 ' + R.nb_ok + '. 보고 끝.');
    setOut(out, same ? 'g' : 'a', same ? '이웃 셋이 모두 ' + GN[GR[i]] + ' 무리예요. 비슷한 문맥에서 자주 쓰인 말끼리 가까워요.' : '다른 무리가 섞였어요.'); }
  btns = chipRow(root, CORE, show); show(12, btns[12]);
};
/* ── 10-4 ── */
CH.ruler = function(){
  var root = $('#lab-ruler'); if(!root) return;
  var g = cvs(root), out = $('.out', root), sel = [0, 1], btns, turn = 0;
  function draw(){ btns.forEach(function(b, i){ b.setAttribute('aria-pressed', sel.indexOf(i) >= 0); }); var a = R.E[sel[0]], b = R.E[sel[1]], s = cos(a, b); clear(g);
    var cx = 130, cy = 130, P = function(i){ var p = R.xy[i]; var n = Math.hypot(p[0] + .0001, p[1]); return [p[0] / n, p[1] / n]; };
    [sel[0], sel[1]].forEach(function(i, k){ var d = P(i); g.x.strokeStyle = k ? C.blue : C.pink; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(cx, cy); g.x.lineTo(cx + d[0] * 100, cy - d[1] * 100); g.x.stroke(); txt(g, CORE[i], cx + d[0] * 110, cy - d[1] * 110 + 4, k ? C.blue : C.pink, 12, 'center'); });
    g.x.fillStyle = C.ink; g.x.beginPath(); g.x.arc(cx, cy, 3, 0, 7); g.x.fill();
    var X = function(v){ return 290 + (v + 1) / 2 * 200; }; g.x.fillStyle = '#e6e8ef'; g.x.fillRect(290, 110, 200, 20); g.x.fillStyle = s > .5 ? C.ok : s > .2 ? C.amber : '#b5bacb'; g.x.fillRect(X(0), 110, X(s) - X(0), 20);
    txt(g, '−1', 290, 146, C.mute, 10); txt(g, '0', X(0), 146, C.mute, 10, 'center'); txt(g, '1', 490, 146, C.mute, 10, 'right'); txt(g, '유사도 ' + f2(s), 390, 100, C.ink, 14, 'center');
    txt(g, '화살표는 2차원으로 눌러 그린 방향, 숫자는 16차원에서 잰 값', 10, g.H - 8, C.mute, 10);
    report(root, CORE[sel[0]] + '–' + CORE[sel[1]] + ' ' + f2(s) + '. (왕–여왕 ' + f2(R.sim['왕|여왕']) + ', 왕–사과 ' + f2(R.sim['왕|사과']) + ') 보고 끝.');
    setOut(out, s > .5 ? 'g' : 'a', s > .5 ? '각도가 좁을수록 닮았어요.' : '0 근처면 별 관계가 없다는 뜻이에요.'); }
  btns = chipRow(root, CORE, function(i){ sel[turn] = i; turn = 1 - turn; draw(); }); draw();
};
CH.dist = function(){
  var root = $('#lab-dist'); if(!root) return;
  var g = cvs(root), out = $('.out', root), k = 1, ia = CORE.indexOf('사과'), ib = CORE.indexOf('복숭아');
  function draw(){ var a = R.E[ia].map(function(v){ return v * k; }), b = R.E[ib], s = cos(a, b), d = Math.sqrt(a.reduce(function(t, v, i){ return t + (v - b[i]) * (v - b[i]); }, 0)); clear(g);
    var cx = 60, cy = 180; [[a, C.pink, '사과 ×' + k.toFixed(1)], [b, C.blue, '복숭아']].forEach(function(q, j){ var ang = j ? -.55 : -.45, L = 60 * (j ? 1 : k); g.x.strokeStyle = q[1]; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(cx, cy); g.x.lineTo(cx + Math.cos(ang) * L * 2, cy + Math.sin(ang) * L * 2); g.x.stroke(); txt(g, q[2], cx + Math.cos(ang) * L * 2 + 6, cy + Math.sin(ang) * L * 2, q[1], 12); });
    report(root, '"사과" 화살표 ' + k.toFixed(1) + '배. 유사도 ' + f2(s) + ' 그대로. 거리 ' + f2(d) + '. 보고 끝.');
    setOut(out, k > 1 ? 'g' : 'a', k > 1 ? '길이가 달라져 거리는 ' + f2(d) + '로 변했지만 방향이 같아 유사도는 ' + f2(s) + ' 그대로예요.' : '[화살표 늘리기]를 눌러 보세요.'); }
  $('.grow', root).addEventListener('click', function(){ k = Math.min(3, k + .5); draw(); }); $('.reset', root).addEventListener('click', function(){ k = 1; draw(); }); draw();
};
/* ── 10-5 ── */
CH.path = function(){
  var root = $('#lab-path'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tb = $$('[data-t]', root);
  function show(t){ var A = R.analogy[t], ia = CORE.indexOf(A.a), ib = CORE.indexOf(A.b), ic = CORE.indexOf(A.c), ig = CORE.indexOf(A.got), P = drawMap(g, R.xy, CORE, GR, {dim:[ia, ib, ic, ig]});
    var pa = P(ia), pb = P(ib), pc = P(ic), ps = [pc[0] + pb[0] - pa[0], pc[1] + pb[1] - pa[1]];
    [[pa, pb], [pc, ps]].forEach(function(s, k){ g.x.strokeStyle = k ? C.amber : C.ink; g.x.lineWidth = 2.5; g.x.setLineDash(k ? [5, 3] : []); g.x.beginPath(); g.x.moveTo(s[0][0], s[0][1]); g.x.lineTo(s[1][0], s[1][1]); g.x.stroke(); g.x.setLineDash([]); });
    txt(g, '☆', ps[0], ps[1] + 6, C.amber, 18, 'center'); var pg = P(ig); g.x.strokeStyle = A.ok ? C.ok : C.bad; g.x.lineWidth = 3; g.x.beginPath(); g.x.arc(pg[0], pg[1], 14, 0, 7); g.x.stroke();
    report(root, A.c + ' − ' + A.a + ' + ' + A.b + ' → 가장 가까운 말: ' + A.got + ' (유사도 ' + f2(A.sim) + '). 기대: ' + A.expect + '. 보고 끝.');
    setOut(out, A.ok ? 'g' : 'r', A.ok ? '같은 방향으로 가니 비슷한 관계의 낱말에 닿았어요.' : '어긋났어요. ' + A.expect + '가 아니라 ' + A.got + '에 닿았어요. 모든 길이 들어맞지는 않아요.'); }
  tb.forEach(function(b){ b.addEventListener('click', function(){ press(tb, b); show(+b.getAttribute('data-t')); }); }); show(0);
};
CH.six = function(){
  var root = $('#lab-six'); if(!root) return;
  var out = $('.out', root), tbl = $('.tbl', root);
  $('.go', root).addEventListener('click', function(){ tbl.innerHTML = '<table class="small" style="border-collapse:collapse;width:100%"><tr><th style="text-align:left">길</th><th>기대</th><th>도착</th><th>출발 낱말을 빼지 않으면</th><th></th></tr>' + R.analogy.map(function(A){ return '<tr><td>' + A.c + ' − ' + A.a + ' + ' + A.b + '</td><td>' + A.expect + '</td><td>' + A.got + '</td><td>' + A.raw + '</td><td>' + (A.ok ? '✓' : '✕') + '</td></tr>'; }).join('') + '</table>';
    report(root, '6개 중 ' + R.analogy_ok + '개 맞음, ' + (6 - R.analogy_ok) + '개 어긋남. ' + f2(R.analogy_ok / 6) + '. 보고 끝.');
    setOut(out, 'a', '모든 길이 들어맞지는 않아요. 잘 맞은 사례만 보면 과장하게 돼요. 출발 낱말을 빼지 않으면 도착점이 출발 낱말 자신이 되기도 해요.'); });
};
/* ── 10-6 ── */
CH.blank = function(){
  var root = $('#lab-blank'); if(!root) return;
  var g = cvs(root), out = $('.out', root), wb = $$('[data-w]', root);
  function show(w){ var L = R.next[w]; clear(g); txt(g, w + ' ___', 16, 24, C.ink, 14);
    L.forEach(function(q, i){ var y = 44 + i * 40, bw = 360 * q[1] / Math.max(.6, L[0][1]); txt(g, (i + 1) + '. ' + q[0], 16, y + 18, C.ink, 12); g.x.fillStyle = '#e6e8ef'; g.x.fillRect(140, y, 360, 24); g.x.fillStyle = i ? '#b5bacb' : C.sky; g.x.fillRect(140, y, bw, 24); txt(g, f2(q[1]), 146 + bw, y + 17, C.ink, 11); });
    report(root, '앞말 "' + w + '". 후보 1위 "' + L[0][0] + '" ' + f2(L[0][1]) + '. 후보 ' + L.length + '개 합 ' + f2(L.reduce(function(t, q){ return t + q[1]; }, 0)) + '. 보고 끝.');
    setOut(out, 'a', '바로 앞 한 낱말만 보니, 앞 내용이 길면 엉뚱한 말을 골라요.' + (w === '견습생' ? ' "견습생" 다음은 두 마을이 거의 반반이에요.' : '')); }
  wb.forEach(function(b){ b.addEventListener('click', function(){ press(wb, b); show(b.getAttribute('data-w')); }); }); show('왕');
};
CH.size = function(){
  var root = $('#lab-size'); if(!root) return;
  var g = cvs(root), out = $('.out', root), nb = $$('[data-n]', root);
  function show(n){ clear(g); ['50', '150', '600'].forEach(function(k, i){ var v = R.lm[k], x = 60 + i * 150; [[v[0], C.blue, '상위 1'], [v[1], C.sky, '상위 3']].forEach(function(q, j){ var h = q[0] * 160; g.x.fillStyle = q[1]; g.x.globalAlpha = k === n ? 1 : .35; g.x.fillRect(x + j * 44, 190 - h, 38, h); g.x.globalAlpha = 1; txt(g, f2(q[0]), x + j * 44 + 19, 186 - h, C.ink, 11, 'center'); txt(g, q[2], x + j * 44 + 19, 206, C.mute, 9, 'center'); }); txt(g, k + '문장', x + 40, 20, k === n ? C.ink : C.mute, 12, 'center'); });
    var v = R.lm[n]; report(root, n + '문장. 상위 1개 ' + f2(v[0]) + '. 상위 3개 ' + f2(v[1]) + '. 보고 끝.');
    setOut(out, 'a', '장부가 커지면 조금씩 나아지지만, 바로 앞 한 낱말만 보는 기계는 금방 한계에 닿아요. 긴 앞부분을 보는 방법이 11장의 주제예요.'); }
  nb.forEach(function(b){ b.addEventListener('click', function(){ press(nb, b); show(b.getAttribute('data-n')); }); }); show('600');
};
/* ── 10-7 ── */
function leanAxis(g, vals, shown){ clear(g); var cx = g.W / 2, sc = (g.W - 120) / .7, base = 120;
  g.x.strokeStyle = '#c94f6d'; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(40, base); g.x.lineTo(g.W - 40, base); g.x.stroke(); txt(g, '산마을 쪽', 40, base + 26, C.blue, 12); txt(g, '강마을 쪽', g.W - 40, base + 26, C.amber, 12, 'right');
  g.x.strokeStyle = C.mute; g.x.beginPath(); g.x.moveTo(cx, base - 60); g.x.lineTo(cx, base + 10); g.x.stroke(); txt(g, '0', cx, base + 26, C.mute, 10, 'center');
  R.traits.forEach(function(t, i){ if(!shown[i]) return; var x = cx + vals[i] * sc, y = base - 14 - (i % 4) * 16; g.x.fillStyle = R.side[i] ? C.blue : C.amber; g.x.beginPath(); g.x.arc(x, base, 5, 0, 7); g.x.fill(); txt(g, t, x, y, C.ink, 11, 'center'); }); }
CH.lean = function(){
  var root = $('#lab-lean'); if(!root) return;
  var g = cvs(root), out = $('.out', root), shown = R.traits.map(function(){ return false; }), hung = false, btns;
  function draw(){ if(!hung){ clear(g); txt(g, '[마을 실 걸기]를 누르세요.', 16, 30, C.mute); return; } leanAxis(g, R.lean, shown);
    var vis = R.traits.filter(function(_, i){ return shown[i]; }).map(function(t){ return t + ' ' + sgn(R.lean[R.traits.indexOf(t)]); });
    report(root, (vis.length ? vis.join(', ') + '. ' : '') + '편향 점수 ' + f2(R.bias['120']) + '. 0이면 치우침 없음. 보고 끝.');
    setOut(out, 'r', '기사·학자·부지런한·용감한은 강마을 쪽, 상인·농부·게으른·겁 많은은 산마을 쪽에 쏠렸어요. 마을과 상관없어야 할 낱말이에요.'); }
  $('.go', root).addEventListener('click', function(){ hung = true; draw(); });
  btns = chipRow(root, R.traits, function(i, b){ shown[i] = !shown[i]; b.setAttribute('aria-pressed', shown[i]); if(!hung) hung = true; draw(); }); draw();
};
CH.rebuild = function(){
  var root = $('#lab-rebuild'); if(!root) return;
  var g = cvs(root), out = $('.out', root), pb = $$('[data-p]', root);
  function show(p){ clear(g); var ks = ['0', '60', '120', '240'], pad = 50, X = function(i){ return pad + i / 3 * (g.W - pad - 40); }, Y = function(v){ return g.H - 30 - v / .3 * (g.H - 50); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 10); g.x.lineTo(pad, g.H - 30); g.x.lineTo(g.W - 10, g.H - 30); g.x.stroke(); [0, .1, .2, .3].forEach(function(v){ txt(g, v.toFixed(1), pad - 4, Y(v) + 4, C.mute, 10, 'right'); });
    g.x.strokeStyle = C.pink; g.x.lineWidth = 3; g.x.beginPath(); ks.forEach(function(k, i){ var y = Y(R.bias[k]); if(i) g.x.lineTo(X(i), y); else g.x.moveTo(X(i), y); }); g.x.stroke();
    ks.forEach(function(k, i){ g.x.fillStyle = k === p ? C.bad : C.pink; g.x.beginPath(); g.x.arc(X(i), Y(R.bias[k]), k === p ? 7 : 4.5, 0, 7); g.x.fill(); txt(g, Math.round(+k / 6) + '%', X(i), g.H - 12, C.mute, 10, 'center'); txt(g, f2(R.bias[k]), X(i), Y(R.bias[k]) - 10, C.ink, 11, 'center'); });
    report(root, '치우친 문장 ' + Math.round(+p / 6) + '%. 편향 점수 ' + f2(R.bias[p]) + '. (0%: ' + f2(R.bias['0']) + ', 40%: ' + f2(R.bias['240']) + ') 보고 끝.');
    setOut(out, +p ? 'r' : 'a', +p ? '치우친 문장이 많을수록 거울이 더 기울어요.' : '치우친 문장이 없으면 거의 0이에요. 남은 0.04는 작은 장부의 우연한 쏠림이에요.'); }
  pb.forEach(function(b){ b.addEventListener('click', function(){ press(pb, b); show(b.getAttribute('data-p')); }); }); show('120');
};
/* ── 10-8 ── */
CH.polish = function(){
  var root = $('#lab-polish'); if(!root) return;
  var g = cvs(root), out = $('.out', root), state = 0, all = R.traits.map(function(){ return true; });
  function draw(){ leanAxis(g, state ? R.lean_after : R.lean, all);
    if(state === 2){ g.x.fillStyle = 'rgba(31,42,82,.06)'; g.x.fillRect(20, 160, g.W - 40, 90); txt(g, '흔적 검사: 성품 낱말 8개를 두 무리로 묶으면', 30, 184, C.ink, 12);
      txt(g, '무리 1 = ' + R.traits.filter(function(_, i){ return !R.side[i]; }).join(', '), 30, 208, C.amber, 11); txt(g, '무리 2 = ' + R.traits.filter(function(_, i){ return R.side[i]; }).join(', '), 30, 228, C.blue, 11); }
    report(root, '편향 점수 ' + f2(state ? R.bias_after : R.bias['120']) + (state === 2 ? '. 흔적 ' + f2(R.trace[1]) + ' (닦기 전 ' + f2(R.trace[0]) + ')' : '') + '. 보고 끝.');
    setOut(out, state === 2 ? 'r' : state ? 'a' : 'a', state === 2 ? '실 위에서는 가운데로 모였지만, 낱말끼리의 거리에는 필사자 버릇이 그대로 남아 있어요. 8개 모두 버릇대로 묶였어요.' : state ? '그림자가 모두 가운데(0)로 모였어요. 두 마을이 지도에서 같은 자리가 됐어요. [흔적 검사]도 해 보세요.' : '[마을 방향 덜어 내기]를 눌러 보세요.');
    if(state){ var bi = TM.$('.boss .bimg'); if(bi) bi.classList.add('weak'); } }
  $('.go', root).addEventListener('click', function(){ state = Math.max(state, 1); draw(); });
  $('.tr', root).addEventListener('click', function(){ state = 2; draw(); });
  $('.reset', root).addEventListener('click', function(){ state = 0; draw(); }); draw();
};
CH.bae = function(){
  var root = $('#lab-bae'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), sb = $$('[data-s]', root), merged = false, s = 0;
  function draw(){ var P;
    if(merged){ var names = R.poly.names, grp = names.map(function(w){ return w === '배' ? 1 : GR[CORE.indexOf(w)]; }), i = names.indexOf('배'); P = drawMap(g, R.poly.xy, names, grp, {dim:[i]}); var p = P(i); g.x.strokeStyle = C.bad; g.x.lineWidth = 3; g.x.beginPath(); g.x.arc(p[0], p[1], 16, 0, 7); g.x.stroke(); }
    else P = drawMap(g, R.xy, CORE, GR, {dim:[CORE.indexOf('배(과일)'), CORE.indexOf('배(선박)')]});
    txt(g, '문장: ' + ['장터에서 배를 샀다', '항구에서 배를 탔다'][s], 10, g.H - 8, C.ink, 12);
    tog.textContent = merged ? '두 "배" 나누기' : '과일 배·바다 배 합치기'; tog.setAttribute('aria-pressed', merged);
    report(root, merged ? '합친 "배": 과일 무리와 유사도 ' + f2(R.poly.fruit) + ', 바다 무리와 ' + f2(R.poly.sea) + '. 문장이 바뀌어도 자리 그대로. 보고 끝.' : '나눈 "배": 배(과일)은 과일 무리, 배(선박)은 바다 무리. 보고 끝.');
    setOut(out, merged ? 'r' : 'a', merged ? '문장이 달라도 "배"의 자리는 하나예요. 지도만으로는 어느 배인지 몰라요.' : '장부 안에서는 두 "배"를 다른 낱말로 적었어요. 글자만 같고 ID가 달라요.'); }
  tog.addEventListener('click', function(){ merged = !merged; draw(); });
  sb.forEach(function(b){ b.addEventListener('click', function(){ s = +b.getAttribute('data-s'); press(sb, b); draw(); }); }); draw();
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false, Dl = R.duel;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ return {f:Dl.f, r:foul ? Dl.foul : Dl.r, foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “지도는 기록을 비춘다. 비춘 것을 점검한 쪽이 이겼다. 초파리 승!”', R: '박사: “주판봇 승.”',
      D: '박사: “둘 다 거울이 기울어 있구나. 무승부!”', X: '박사: “시험 문장을 장부에 넣었구나. 실격이다!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 제 지도는 16쌍 중 ' + Math.round(Dl.r * 16) + '쌍만 같은 답이었어요… 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.tags, CH.numnear, CH.cut, CH.newword, CH.cooc, CH.map, CH.near, CH.ruler, CH.dist, CH.path, CH.six, CH.blank, CH.size, CH.lean, CH.rebuild, CH.polish, CH.bae, CH.boss]);
})();
