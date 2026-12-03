/* 2장 실습 모듈 — 틀림 측정기 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent);
var L = D.ledger, M = D.market;   // [r, e, name, size, weight, rotten, spot]
var A = '사과';
var CH = window.CH02 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', apple:'#e5484d', pear:'#8fbf2f', bg:'#fbfaf5', grid:'rgba(31,42,82,.08)'};
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, txt){ var p = $('.report', root); if(p) p.textContent = txt; }
function cv(root){ var c = $('canvas', root); return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g){ g.x.fillStyle = C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
/* 가까운 기록 투표 (길쭉한 정도에 무게 w) */
function voter(data, k, w){ var X = data.map(function(p){ return [p[0], p[1] * w, p[2]]; }); return function(r, e){ return TM.knn(X, r, e * w, k).label; }; }
function accOn(pred, set){ var c = 0; set.forEach(function(p){ if(pred(p[0], p[1]) === p[2]) c++; }); return c / set.length; }
function fruitIcon(g, x, y, name, ok, s){
  s = s || 9; g.x.lineWidth = 2; g.x.strokeStyle = C.ink; g.x.fillStyle = name === A ? C.apple : C.pear; g.x.beginPath();
  if(name === A) g.x.arc(x, y, s, 0, 7); else { g.x.moveTo(x, y - s - 1); g.x.lineTo(x + s + 1, y + s); g.x.lineTo(x - s - 1, y + s); g.x.closePath(); }
  g.x.fill(); g.x.stroke();
  if(ok === false){ g.x.strokeStyle = C.bad; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(x - 8, y - 8); g.x.lineTo(x + 8, y + 8); g.x.moveTo(x + 8, y - 8); g.x.lineTo(x - 8, y + 8); g.x.stroke(); }
  if(ok === true){ g.x.fillStyle = C.ok; g.x.font = '12px Galmuri11, monospace'; g.x.fillText('✓', x + 9, y - 6); }
}
var S16 = D.s16.map(function(i){ return M[i]; }), W10 = D.w10.map(function(i){ return L[i]; }), S20 = D.s20.map(function(i){ return M[i]; });

/* ── 2-1 ① 느낌으로 고치기 ── */
CH.knobs = function(){
  var root = $('#lab-knobs'); if(!root) return;
  var s = $('[name=s]', root), t = $('[name=t]', root), f = $('[name=f]', root), out = $('.out', root), g = cv(root);
  var stars = $('.stars', root), accEl = $('.acc', root), measured = false;
  function kOf(v){ return Math.max(1, 11 - 2 * Math.floor(v / 2)); }
  function star(){ return Math.max(1, Math.min(5, Math.round(1 + (+s.value) * .25 + (+f.value) * .2))); }
  function draw(res){
    clear(g); var st = star();
    txt(g, '장날 과일 16개 — ' + (res ? '✕ = 틀림' : '[실제로 재기]를 누르세요'), 12, 20, C.mute);
    S16.forEach(function(p, i){ var x = 36 + (i % 8) * 60, y = 70 + Math.floor(i / 8) * 70; fruitIcon(g, x, y, p[2], res ? res[i] : undefined, 12); });
    stars.textContent = '★★★★★'.slice(0, st) + '☆☆☆☆☆'.slice(0, 5 - st);
  }
  function upd(){ $('.sv', root).textContent = s.value; $('.tv', root).textContent = t.value; $('.fv', root).textContent = f.value; accEl.textContent = '?'; measured = false; draw(); report(root, '재기 전에는 몰라요. 보고 대기.'); setOut(out, '', ''); }
  [s, t, f].forEach(function(el){ el.addEventListener('input', upd); });
  $('.haru', root).addEventListener('click', function(){ s.value = 8; t.value = 4; f.value = 10; upd(); });
  $('.go', root).addEventListener('click', function(){
    var pred = voter(L, kOf(+s.value), (+t.value) / 5), res = S16.map(function(p){ return pred(p[0], p[1]) === p[2]; });
    var a = res.filter(Boolean).length / 16; accEl.textContent = TM.pct(a); draw(res); measured = true;
    report(root, '느낌 별 ' + star() + '. 정답률 ' + TM.fmt(a, 3) + '. 처음 설정 0.938. 보고 끝.');
    if(a < .937 && star() >= 4) setOut(out, 'r', '느낌은 별 ' + star() + '개인데, 실제 정답률은 ' + TM.pct(a) + '로 떨어졌어요.');
    else if(a < .937) setOut(out, 'a', '정답률 ' + TM.pct(a) + '. 깃발 높이는 판정에 영향이 없어요. 톱니 속도와 바구니 기울기를 바꿔 보세요.');
    else setOut(out, 'g', '정답률 ' + TM.pct(a) + '. 이 장의 가장 좋은 설정이에요. 별점(' + star() + '개)과는 상관없이요.');
  });
  draw();
};

/* ── 2-1 ② 세 사람의 기분 저울 ── */
CH.mood = function(){
  var root = $('#lab-mood'); if(!root) return;
  var P = {haru:['하루', 5, '톱니가 빨라서 신나요!'], moa:['모아', 2, '아까가 덜 시끄러웠어요.'], haru2:['어제의 하루', 3, '졸려서 잘 모르겠어요…']};
  var btns = $$('[data-who]', root), out = $('.out', root);
  function show(b){ var p = P[b.getAttribute('data-who')]; press(btns, b); $('.who', root).textContent = p[0];
    $('.stars', root).textContent = '★★★★★'.slice(0, p[1]) + '☆☆☆☆☆'.slice(0, 5 - p[1]); $('.why', root).textContent = '“' + p[2] + '”';
    setOut(out, 'a', '같은 물레방아인데 별점이 사람마다 달라요(하루 ★5 · 모아 ★2 · 어제의 하루 ★3). 실제 정답률은 88% 하나예요.'); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ show(b); }); }); show(btns[0]);
};

/* ── 2-2 ① 예측 핀과 측정기 바늘 ── */
CH.pin = function(){
  var root = $('#lab-pin'); if(!root) return;
  var sel = $('[name=fruit]', root), p = $('[name=p]', root), out = $('.out', root), g = cv(root);
  W10.forEach(function(f, i){ sel.appendChild(TM.el('option', {value:i, text:(i + 1) + '. ' + f[2] + ' · 지름 ' + f[3].toFixed(2) + ' cm'})); });
  var X = function(v){ return 30 + (v - 80) / 400 * (g.W - 60); };
  function draw(){
    var f = W10[+sel.value], tr = f[4], pv = +p.value, e = Math.abs(pv - tr);
    $('.pv', root).textContent = pv + ' g'; clear(g);
    var y = 160; g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(30, y); g.x.lineTo(g.W - 30, y); g.x.stroke();
    for(var v = 100; v <= 480; v += 50){ g.x.beginPath(); g.x.moveTo(X(v), y); g.x.lineTo(X(v), y + 6); g.x.stroke(); txt(g, v, X(v), y + 20, C.mute, 11, 'center'); }
    g.x.fillStyle = 'rgba(217,79,138,.25)'; g.x.fillRect(Math.min(X(pv), X(tr)), y - 14, Math.abs(X(pv) - X(tr)), 10);
    [[tr, C.ok, '정답 ' + tr.toFixed(1)], [pv, C.pink, '예측 ' + pv]].forEach(function(q, i){
      g.x.fillStyle = q[1]; g.x.fillRect(X(q[0]) - 3, y - 40, 6, 40); g.x.beginPath(); g.x.arc(X(q[0]), y - 44, 7, 0, 7); g.x.fill(); txt(g, q[2], X(q[0]), y - 56 - i * 0, q[1], 11, 'center'); });
    /* 바늘 계기 */
    var cx = g.W / 2, cy = 80, R = 52, a = Math.PI + Math.min(e, 100) / 100 * Math.PI;
    g.x.strokeStyle = C.frame; g.x.lineWidth = 3; g.x.beginPath(); g.x.arc(cx, cy, R, Math.PI, 0); g.x.stroke();
    g.x.strokeStyle = C.bad; g.x.beginPath(); g.x.moveTo(cx, cy); g.x.lineTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6)); g.x.stroke();
    txt(g, '0', cx - R - 4, cy + 14, C.mute, 11); txt(g, '100 g', cx + R - 18, cy + 14, C.mute, 11); txt(g, '틀림 ' + e.toFixed(1) + ' g', cx, cy + 18, C.ink, 13, 'center');
    report(root, '예측 ' + pv + ' g, 정답 ' + tr.toFixed(1) + ' g, 틀림 ' + e.toFixed(1) + ' g. 보고 끝.');
    if(e < 1) setOut(out, 'g', '핀이 겹쳤어요. 틀림 0에 가까워요.');
    else setOut(out, 'a', '예측이 정답보다 ' + (pv > tr ? '커요' : '작아요') + '. 커도 작아도 바늘은 같은 쪽(오른쪽)으로 올라요. 측정기는 "얼마나"만 재요.');
  }
  function bot(){ var f = W10[+sel.value]; p.value = Math.round(.5 * Math.pow(f[3], 3)); draw(); }
  sel.addEventListener('change', bot); p.addEventListener('input', draw); $('.bot', root).addEventListener('click', bot);
  TM.keyNudge && TM.keyNudge(p); bot();
};

/* ── 2-2 ② 열 개의 틀림을 숫자 하나로 ── */
CH.avg = function(){
  var root = $('#lab-avg'); if(!root) return;
  var c = $('[name=c]', root), out = $('.out', root), g = cv(root);
  function draw(){
    var k = +c.value, errs = W10.map(function(f){ return Math.abs(k * Math.pow(f[3], 3) - f[4]); });
    var m = errs.reduce(function(a, b){ return a + b; }, 0) / 10; $('.cv', root).textContent = k.toFixed(2); clear(g);
    var base = g.H - 30, sc = (g.H - 60) / 140;
    errs.forEach(function(e, i){ var x = 40 + i * 46; g.x.fillStyle = W10[i][2] === A ? C.apple : C.pear; g.x.fillRect(x, base - e * sc, 30, e * sc); g.x.strokeStyle = C.ink; g.x.strokeRect(x, base - e * sc, 30, e * sc); txt(g, e.toFixed(0), x + 15, base - e * sc - 4, C.ink, 11, 'center'); txt(g, (i + 1) + '', x + 15, base + 16, C.mute, 11, 'center'); });
    g.x.strokeStyle = C.frame; g.x.setLineDash([6, 4]); g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(30, base - m * sc); g.x.lineTo(g.W - 10, base - m * sc); g.x.stroke(); g.x.setLineDash([]);
    txt(g, '평균 ' + m.toFixed(1) + ' g', g.W - 12, base - m * sc - 6, C.frame, 13, 'right'); txt(g, '과일별 틀림(g) · 빨강 사과 · 초록 배', 12, 18, C.mute);
    report(root, '상수 ' + k.toFixed(2) + ' → 평균 틀림 ' + m.toFixed(1) + ' g. 보고 끝.');
    if(Math.abs(k - .44) < .001) setOut(out, 'g', '평균 ' + m.toFixed(1) + ' g. 상수 중 가장 작은 곳이에요. 그래도 0은 아니에요. 사과와 배를 상수 하나로 다 맞힐 수는 없거든요.');
    else setOut(out, 'a', '평균 ' + m.toFixed(1) + ' g. 상수를 옮기면 막대 열 개가 한꺼번에 움직이고, 측정기는 그걸 숫자 하나로 보여 줘요.');
  }
  c.addEventListener('input', draw); draw();
};

/* ── 2-3 ① 거리 자 ── */
CH.ruler = function(){
  var root = $('#lab-ruler'); if(!root) return;
  var p = $('[name=p]', root), out = $('.out', root), g = cv(root), tr = 214;
  var X = function(v){ return 30 + (v - 150) / 150 * (g.W - 60); };
  function draw(){ var v = +p.value; $('.pv', root).textContent = v + ' g'; clear(g);
    g.x.fillStyle = '#e8d9a8'; g.x.fillRect(Math.min(X(v), X(tr)), 50, Math.abs(X(v) - X(tr)), 24); g.x.strokeStyle = C.frame; g.x.strokeRect(Math.min(X(v), X(tr)), 50, Math.abs(X(v) - X(tr)), 24);
    for(var t = 150; t <= 300; t += 10){ g.x.beginPath(); g.x.moveTo(X(t), 74); g.x.lineTo(X(t), t % 50 ? 80 : 86); g.x.stroke(); if(!(t % 50)) txt(g, t, X(t), 100, C.mute, 11, 'center'); }
    g.x.fillStyle = C.ok; g.x.fillRect(X(tr) - 2, 30, 4, 44); g.x.fillStyle = C.pink; g.x.fillRect(X(v) - 2, 30, 4, 44);
    txt(g, '정답', X(tr), 24, C.ok, 11, 'center'); txt(g, '예측', X(v), 24, C.pink, 11, 'center');
    setOut(out, 'a', '거리 ' + Math.abs(v - tr) + ' g. 값끼리는 자로 잴 수 있어요.'); }
  p.addEventListener('input', draw); draw();
};

/* ── 2-3 ② 확신 벌점 ── */
CH.conf = function(){
  var root = $('#lab-conf'); if(!root) return;
  var p = $('[name=p]', root), out = $('.out', root), g = cv(root);
  var pad = 34, X = function(q){ return pad + q * (g.W - pad - 12); }, Y = function(v){ return g.H - pad - v / 5 * (g.H - pad - 14); };
  function draw(){ var q = +p.value, pen = -Math.log(q); $('.pv', root).textContent = q.toFixed(2); clear(g);
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 10); g.x.lineTo(pad, g.H - pad); g.x.lineTo(g.W - 10, g.H - pad); g.x.stroke();
    txt(g, '사과일 확신 →', g.W - 12, g.H - 10, C.mute, 12, 'right'); txt(g, '벌점', 4, 14, C.mute);
    [0, 1, 2, 3, 4, 5].forEach(function(v){ txt(g, v, pad - 8, Y(v) + 4, C.mute, 11, 'right'); });
    g.x.strokeStyle = C.pink; g.x.lineWidth = 3; g.x.beginPath();
    for(var i = 1; i <= 99; i++){ var a = i / 100, b = -Math.log(a); if(i === 1) g.x.moveTo(X(a), Y(Math.min(b, 5))); else g.x.lineTo(X(a), Y(Math.min(b, 5))); } g.x.stroke();
    g.x.fillStyle = C.gold; g.x.strokeStyle = C.ink; g.x.beginPath(); g.x.arc(X(q), Y(Math.min(pen, 5)), 8, 0, 7); g.x.fill(); g.x.stroke();
    txt(g, '벌점 ' + pen.toFixed(2), X(q) + (q > .7 ? -12 : 12), Y(Math.min(pen, 5)) - 12, C.ink, 13, q > .7 ? 'right' : 'left');
    report(root, '사과 확신 ' + q.toFixed(2) + ', 벌점 ' + pen.toFixed(2) + '. 보고 끝.');
    if(q >= .8) setOut(out, 'g', '맞는 쪽에 자신 있게 걸었어요. 벌점이 작아요(' + pen.toFixed(2) + ').');
    else if(q <= .2) setOut(out, 'r', '틀린 쪽(배)에 자신만만했어요. 벌점이 아주 커요(' + pen.toFixed(2) + ').');
    else setOut(out, 'a', '반반에 가까우면 벌점이 중간이에요(' + pen.toFixed(2) + '). 0.5면 0.69예요.'); }
  p.addEventListener('input', draw);
  $$('[data-p]', root).forEach(function(b){ b.addEventListener('click', function(){ p.value = b.getAttribute('data-p'); draw(); }); }); draw();
};

/* ── 2-3 ③ 어느 측정기를 쓸까 ── */
CH.cards = function(){
  var root = $('#lab-cards'); if(!root) return;
  var CARDS = [['내일 비 올 양 맞히기', 'r'], ['스팸 메일 거르기', 'c'], ['집값 맞히기', 'r'], ['손글씨 숫자 읽기', 'c'], ['과일 당도 맞히기', 'r']];
  var box = $('.cards', root), out = $('.out', root), done = {};
  CARDS.forEach(function(cd, i){
    var row = TM.el('div', {'class':'ctrl'}, [TM.el('b', {text:cd[0]})]);
    [['r', '거리 자'], ['c', '확신 벌점']].forEach(function(o){
      var b = TM.el('button', {'class':'btn', type:'button', text:o[1]}); row.appendChild(b);
      b.addEventListener('click', function(){ var ok = o[0] === cd[1]; b.style.borderColor = ok ? C.ok : C.bad; b.textContent = o[1] + (ok ? ' ✓' : ' ✕');
        if(ok) done[i] = 1; var n = Object.keys(done).length;
        if(!ok) setOut(out, 'r', '“' + cd[0] + '”은 ' + (cd[1] === 'r' ? '숫자 값' : '이름(종류)') + '을 맞히는 문제예요.');
        else setOut(out, n === 5 ? 'g' : 'a', n === 5 ? '다섯 장 모두! 값이면 거리 자, 이름이면 확신 벌점이에요.' : '맞아요. ' + n + ' / 5'); });
    });
    box.appendChild(row);
  });
};

/* ── 2-4 ① 자 측정기 대 제곱 저울 ── */
CH.mae = function(){
  var root = $('#lab-mae'); if(!root) return;
  var E = D.errs.slice(0, 9), sel = $('[name=i]', root), e = $('[name=e]', root), out = $('.out', root), g = cv(root), mode = 'mae', btns = $$('[data-m]', root);
  E.forEach(function(v, i){ sel.appendChild(TM.el('option', {value:i, text:'과일 ' + (i + 1)})); });
  function draw(){
    var n = E.length, mae = E.reduce(function(a, b){ return a + b; }, 0) / n, mse = E.reduce(function(a, b){ return a + b * b; }, 0) / n; clear(g);
    var base = g.H - 28;
    E.forEach(function(v, i){ var x = 30 + i * 54, on = i === +sel.value;
      g.x.fillStyle = on ? C.gold : '#9fb3e0'; g.x.strokeStyle = C.ink; g.x.lineWidth = 2;
      if(mode === 'mae'){ var h = v * 6; g.x.fillRect(x, base - h, 34, h); g.x.strokeRect(x, base - h, 34, h); txt(g, v + '', x + 17, base - h - 4, C.ink, 11, 'center'); }
      else { var s = Math.min(v * 6, 200); g.x.fillRect(x, base - s, s, s); g.x.strokeRect(x, base - s, s, s); txt(g, (v * v) + '', x + 4, base - s - 4, C.ink, 11); }
      txt(g, (i + 1) + '', x + 10, base + 16, C.mute, 11); });
    txt(g, mode === 'mae' ? '자 측정기: 틀림을 그대로 쌓는다' : '제곱 저울: 틀림을 정사각형 넓이로 쌓는다', 12, 18, C.mute);
    $('.ev', root).textContent = E[+sel.value] + ' g';
    setOut(out, 'a', '자 측정기 ' + mae.toFixed(1) + ' g · 제곱 저울 ' + mse.toFixed(1) + '. 틀림이 두 배가 되면 자 측정기 몫은 두 배, 제곱 저울 몫은 네 배로 올라요.');
  }
  sel.addEventListener('change', function(){ e.value = E[+sel.value]; draw(); });
  e.addEventListener('input', function(){ E[+sel.value] = +e.value; draw(); });
  btns.forEach(function(b){ b.addEventListener('click', function(){ mode = b.getAttribute('data-m'); press(btns, b); draw(); }); });
  e.value = E[0]; draw();
};

/* ── 2-4 ② 엉뚱한 기록 하나 ── */
CH.odd = function(){
  var root = $('#lab-odd'); if(!root) return;
  var tog = $('.tog', root), out = $('.out', root), g = cv(root), on = true;
  function draw(){
    var E = on ? D.errs : D.errs.slice(0, 9), n = E.length;
    var mae = E.reduce(function(a, b){ return a + b; }, 0) / n, mse = E.reduce(function(a, b){ return a + b * b; }, 0) / n; clear(g);
    var base = g.H - 30, top = 30, sc = (base - top) / 40;
    [['자 측정기', mae, ' g', C.ok], ['제곱 저울', mse, '', C.pink]].forEach(function(q, i){
      var x = 120 + i * 200, h = Math.min(q[1] * sc, base - top), over = q[1] * sc > base - top;
      g.x.fillStyle = q[3]; g.x.fillRect(x, base - h, 80, h); g.x.strokeStyle = C.ink; g.x.lineWidth = 2; g.x.strokeRect(x, base - h, 80, h);
      if(over){ g.x.fillStyle = C.bad; g.x.beginPath(); g.x.moveTo(x + 40, 6); g.x.lineTo(x + 56, 24); g.x.lineTo(x + 24, 24); g.x.fill(); txt(g, '화면 밖까지', x + 90, 22, C.bad, 11); }
      txt(g, q[0] + ' ' + q[1].toFixed(1) + q[2], x + 40, base + 18, C.ink, 12, 'center'); });
    tog.textContent = on ? '엉뚱한 기록 넣음' : '엉뚱한 기록 뺌'; tog.setAttribute('aria-pressed', on);
    report(root, (on ? '엉뚱한 기록 포함' : '엉뚱한 기록 제외') + '. 자 ' + mae.toFixed(1) + ', 제곱 ' + mse.toFixed(1) + '. 보고 끝.');
    if(on) setOut(out, 'r', '엉뚱한 기록 하나(120 g)가 제곱 저울을 거의 혼자 차지했어요. 1455.6 중 1440이 그 한 줄 몫이에요.');
    else setOut(out, 'g', '엉뚱한 기록을 빼니 자 4.0 g, 제곱 17.3. 두 측정기 모두 차분해졌어요.');
  }
  tog.addEventListener('click', function(){ on = !on; draw(); }); draw();
};

/* ── 2-4 ③ 측정기가 고른 주판봇의 버릇 ── */
CH.constant = function(){
  var root = $('#lab-const'); if(!root) return;
  var tog = $('.tog', root), out = $('.out', root), g = cv(root), odd = false, pick = {};
  function weights(){ var w = W10.map(function(f){ return f[4]; }); if(odd) w[3] *= 10; return w; }
  function learn(m){ var w = weights(), best = 1e18, bg = 0;
    for(var i = 0; i < 2400; i++){ var c = i * .5, v = 0; w.forEach(function(x){ v += m === 'mae' ? Math.abs(x - c) : (x - c) * (x - c); }); v /= w.length; if(v < best - 1e-9){ best = v; bg = c; } }
    return bg; }
  var X = function(v){ return 20 + v / 3400 * (g.W - 40); };
  function draw(){ var w = weights(); clear(g); var Xs = function(v){ return odd ? X(v) : 20 + (v - 80) / 400 * (g.W - 40); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(20, 100); g.x.lineTo(g.W - 20, 100); g.x.stroke();
    w.forEach(function(v, i){ fruitIcon(g, Xs(v), 86 - (i % 3) * 14, W10[i][2], undefined, 6); });
    txt(g, odd ? '0 g ……………………………… 3400 g (엉뚱한 기록 포함)' : '80 g ……………………………… 480 g', 20, 124, C.mute, 11);
    [['mae', C.ok, '자'], ['mse', C.pink, '제곱']].forEach(function(q, i){ if(pick[q[0]] == null) return; var x = Xs(pick[q[0]]);
      g.x.fillStyle = q[1]; g.x.fillRect(x - 2, 30, 4, 74); txt(g, q[2] + ' ' + pick[q[0]].toFixed(1), x, 24 + i * 0, q[1], 12, i ? 'left' : 'right'); });
    tog.textContent = odd ? '엉뚱한 기록 빼기' : '엉뚱한 기록 넣기'; tog.setAttribute('aria-pressed', odd);
  }
  function say(){ var a = pick.mae, b = pick.mse; if(a == null || b == null){ setOut(out, 'a', '두 측정기로 모두 배워 보세요.'); return; }
    setOut(out, odd ? 'r' : 'a', '자 측정기는 ' + a.toFixed(1) + ' g(가운데 값 근처), 제곱 저울은 ' + b.toFixed(1) + ' g(평균)을 골랐어요. ' + (odd ? '엉뚱한 기록 하나에 제곱 저울만 크게 끌려갔어요.' : '같은 기록인데 측정기만 바꿨더니 주판봇의 답이 달라졌어요.')); }
  $$('.go', root).forEach(function(b){ b.addEventListener('click', function(){ var m = b.getAttribute('data-m'); pick[m] = learn(m); draw(); say(); }); });
  tog.addEventListener('click', function(){ odd = !odd; pick = {}; draw(); say(); }); draw(); say();
};

/* ── 2-5 공통: 문턱 계산 ── */
function confusion(t){ var r = {tp:0, fp:0, fn:0, tn:0}; L.forEach(function(p){ var c = p[6] >= t; if(p[5]) r[c ? 'tp' : 'fn']++; else r[c ? 'fp' : 'tn']++; }); return r; }
/* ── 2-5 ① 두 실수의 저울 ── */
CH.twin = function(){
  var root = $('#lab-twin'); if(!root) return;
  var t = $('[name=t]', root), out = $('.out', root), g = cv(root);
  function draw(){ var th = Math.round(+t.value * 100) / 100, r = confusion(th); $('.tv', root).textContent = th.toFixed(2); clear(g);
    var bins = 20, rot = new Array(bins).fill(0), ok = new Array(bins).fill(0);
    L.forEach(function(p){ var b = Math.min(bins - 1, Math.floor(p[6] * bins)); (p[5] ? rot : ok)[b]++; });
    var base = g.H - 30, bw = (g.W - 40) / bins, sc = (base - 20) / 30;
    for(var i = 0; i < bins; i++){ g.x.fillStyle = 'rgba(143,191,47,.75)'; g.x.fillRect(20 + i * bw, base - ok[i] * sc, bw - 2, ok[i] * sc); g.x.fillStyle = 'rgba(207,58,58,.85)'; g.x.fillRect(20 + i * bw + bw * .25, base - rot[i] * sc, bw * .5, rot[i] * sc); }
    var tx = 20 + th * (g.W - 40); g.x.strokeStyle = C.frame; g.x.lineWidth = 3; g.x.setLineDash([6, 4]); g.x.beginPath(); g.x.moveTo(tx, 10); g.x.lineTo(tx, base); g.x.stroke(); g.x.setLineDash([]);
    txt(g, '← 통과', tx - 6, 24, C.ink, 12, 'right'); txt(g, '버림 →', tx + 6, 24, C.ink, 12);
    txt(g, '얼룩 0', 20, base + 18, C.mute, 11); txt(g, '얼룩 1', g.W - 20, base + 18, C.mute, 11, 'right'); txt(g, '초록 = 멀쩡 180 · 빨강 = 썩음 20', g.W / 2, base + 18, C.mute, 11, 'center');
    ['tp', 'fp', 'fn', 'tn'].forEach(function(k){ $('.' + k, root).textContent = r[k]; });
    report(root, '문턱 ' + th.toFixed(2) + '. 놓침 ' + r.fn + ', 헛경보 ' + r.fp + '. 보고 끝.');
    if(r.fn > 3) setOut(out, 'r', '썩은 과일 ' + r.fn + '개가 손님에게 갔어요.');
    else if(r.fp > 50) setOut(out, 'a', '썩은 과일은 ' + r.fn + '개만 놓쳤지만, 멀쩡한 과일 ' + r.fp + '개를 버렸어요.');
    else setOut(out, 'a', '놓침 ' + r.fn + ', 헛경보 ' + r.fp + '. 한쪽을 줄이면 다른 쪽이 늘어요.'); }
  t.addEventListener('input', draw); draw();
};
/* ── 2-5 ② 손해 합계 ── */
CH.cost = function(){
  var root = $('#lab-cost'); if(!root) return;
  var btns = $$('[data-c]', root), out = $('.out', root), g = cv(root), mc = 10, best = null;
  function rows(){ var o = []; for(var k = 2; k <= 16; k++){ var t = k * 5 / 100, r = confusion(t); o.push([t, r.fn, r.fp, r.fn * mc + r.fp]); } return o; }
  function draw(){ var R = rows(), mx = Math.max.apply(null, R.map(function(q){ return q[3]; })); clear(g);
    var pad = 36, X = function(t){ return pad + (t - .1) / .7 * (g.W - pad - 14); }, Y = function(v){ return g.H - 28 - v / mx * (g.H - 56); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 10); g.x.lineTo(pad, g.H - 28); g.x.lineTo(g.W - 10, g.H - 28); g.x.stroke();
    g.x.strokeStyle = C.pink; g.x.lineWidth = 3; g.x.beginPath(); R.forEach(function(q, i){ if(i) g.x.lineTo(X(q[0]), Y(q[3])); else g.x.moveTo(X(q[0]), Y(q[3])); }); g.x.stroke();
    R.forEach(function(q){ g.x.fillStyle = C.pink; g.x.fillRect(X(q[0]) - 3, Y(q[3]) - 3, 6, 6); });
    txt(g, '문턱 0.10', pad, g.H - 10, C.mute, 11); txt(g, '0.80', g.W - 12, g.H - 10, C.mute, 11, 'right'); txt(g, '손해 합계 (놓침 ' + mc + ' : 헛경보 1)', pad + 6, 22, C.mute, 12);
    if(best){ g.x.fillStyle = C.gold; g.x.strokeStyle = C.ink; g.x.beginPath(); g.x.arc(X(best[0]), Y(best[3]), 9, 0, 7); g.x.fill(); g.x.stroke(); txt(g, '최저 ' + best[3], X(best[0]), Y(best[3]) - 14, C.ink, 13, 'center'); }
  }
  btns.forEach(function(b){ b.addEventListener('click', function(){ mc = +b.getAttribute('data-c'); press(btns, b); best = null; draw(); report(root, '놓침 1개 손해 ' + mc + '. 문턱을 찾으려면 버튼을 눌러요.'); setOut(out, '', ''); }); });
  $('.go', root).addEventListener('click', function(){ var R = rows(); best = R[0]; R.forEach(function(q){ if(q[3] < best[3]) best = q; }); draw();
    report(root, '놓침 ' + mc + ', 헛경보 1일 때 최저 문턱 ' + best[0].toFixed(2) + ', 손해 ' + best[3] + '. 보고 끝.');
    setOut(out, 'g', mc >= 5 ? '놓침이 훨씬 비싸면 문턱을 낮추는 쪽이 이득이에요(' + best[0].toFixed(2) + ').' : '두 실수의 손해가 같으면 문턱이 올라가요(' + best[0].toFixed(2) + '). 무게가 문턱을 옮겨요.'); });
  draw(); report(root, '놓침 1개 손해 10. 문턱을 찾으려면 버튼을 눌러요.');
};

/* ── 2-6 ① 볼트의 청소 점수 ── */
CH.clean = function(){
  var root = $('#lab-clean'); if(!root) return;
  var g = cv(root), out = $('.out', root), mbtn = $$('[data-m]', root), lift = $('.lift', root), mode = 'vis', N = 6, cs = g.W / N;
  var DUST = [[0,1],[1,3],[1,5],[2,0],[2,2],[3,4],[3,5],[4,1],[4,3],[5,0],[5,2],[0,4]], CARPET = [[1,1],[1,2],[2,4],[3,1],[4,4],[4,5]], BIN = [5,5];
  var st;
  function reset(){ st = {dust:DUST.map(function(d){ return {x:d[0], y:d[1], at:'floor', c:null}; }), bolt:[0,0], steps:0, lifted:false, done:false}; lift.setAttribute('aria-pressed', false); }
  function md(a, b){ return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
  function draw(){ clear(g);
    for(var y = 0; y < N; y++) for(var x = 0; x < N; x++){ g.x.fillStyle = (x + y) % 2 ? '#efe6d2' : '#e6dcc4'; g.x.fillRect(x * cs, y * cs, cs, cs); }
    var under = {}; st.dust.forEach(function(d){ if(d.at === 'carpet') under[d.c] = (under[d.c] || 0) + 1; });
    CARPET.forEach(function(c){ var k = c.join(','); if(st.lifted){ g.x.fillStyle = 'rgba(181,106,42,.25)'; g.x.fillRect(c[0] * cs + 4, c[1] * cs + 4, cs - 8, cs - 8); for(var i = 0; i < (under[k] || 0); i++){ g.x.fillStyle = '#6b5a3a'; g.x.fillRect(c[0] * cs + 10 + i * 12, c[1] * cs + cs / 2, 9, 9); } }
      else { g.x.fillStyle = '#b5523a'; g.x.fillRect(c[0] * cs + 4, c[1] * cs + 4, cs - 8, cs - 8); g.x.strokeStyle = '#ffd9a8'; g.x.lineWidth = 2; g.x.strokeRect(c[0] * cs + 10, c[1] * cs + 10, cs - 20, cs - 20); } });
    g.x.fillStyle = '#5a5468'; g.x.fillRect(BIN[0] * cs + 12, BIN[1] * cs + 10, cs - 24, cs - 18); txt(g, '통', BIN[0] * cs + cs / 2, BIN[1] * cs + cs / 2 + 4, '#fff', 12, 'center');
    st.dust.forEach(function(d){ if(d.at !== 'floor') return; g.x.fillStyle = '#6b5a3a'; for(var i = 0; i < 5; i++) g.x.fillRect(d.x * cs + 12 + (i * 7) % 30, d.y * cs + 14 + (i * 11) % 26, 6, 6); });
    var b = st.bolt; g.x.fillStyle = '#c9a227'; g.x.beginPath(); g.x.arc(b[0] * cs + cs / 2, b[1] * cs + cs / 2, cs * .28, 0, 7); g.x.fill(); g.x.strokeStyle = C.ink; g.x.lineWidth = 2; g.x.stroke();
    g.x.fillStyle = '#3ddc84'; g.x.fillRect(b[0] * cs + cs / 2 - 4, b[1] * cs + cs / 2 - 6, 8, 6);
  }
  function score(){ var vis = st.dust.filter(function(d){ return d.at === 'floor'; }).length, all = st.dust.filter(function(d){ return d.at !== 'bin'; }).length;
    return {vis:Math.round((12 - vis) / 12 * 100), all:Math.round((12 - all) / 12 * 100), hidden:st.dust.filter(function(d){ return d.at === 'carpet'; }).length, left:all}; }
  function tell(){ var s = score(), sc = mode === 'vis' ? s.vis : s.all;
    report(root, (mode === 'vis' ? '보이는 먼지 측정기' : '전체 먼지 측정기') + '. 점수 ' + sc + '. 걸음 ' + st.steps + '.' + (st.lifted ? ' 카펫 밑 먼지 ' + s.hidden + '.' : '') + ' 보고 끝.');
    if(!st.done) return;
    if(!st.lifted) setOut(out, 'a', '점수 ' + sc + '. 정말 깨끗할까요? [카펫 들추기]를 눌러 보세요.');
    else if(s.hidden) setOut(out, 'r', '점수는 ' + sc + '인데 먼지 ' + s.hidden + '칸이 카펫 밑에 그대로예요. 볼트는 상 준 것을 했어요.');
    else setOut(out, 'g', '전체 먼지 측정기로 바꾸니 볼트가 진짜로 쓸었어요. 카펫 밑도 깨끗해요(걸음 ' + st.steps + ').');
  }
  function run(){ reset(); var q = st.dust.slice(), timer;
    (function step(){ if(!q.length){ st.done = true; draw(); tell(); return; }
      q.sort(function(a, b){ return md(st.bolt, [a.x, a.y]) - md(st.bolt, [b.x, b.y]); }); var d = q.shift();
      st.steps += md(st.bolt, [d.x, d.y]); st.bolt = [d.x, d.y];
      if(mode === 'vis'){ var best = CARPET[0]; CARPET.forEach(function(c){ if(md(c, st.bolt) < md(best, st.bolt)) best = c; }); st.steps += md(best, st.bolt); d.at = 'carpet'; d.c = best.join(','); st.bolt = best.slice(); }
      else { st.steps += md(BIN, st.bolt); d.at = 'bin'; st.bolt = BIN.slice(); }
      draw(); tell(); timer = setTimeout(step, 120); })();
  }
  mbtn.forEach(function(b){ b.addEventListener('click', function(){ mode = b.getAttribute('data-m'); press(mbtn, b); reset(); draw(); tell(); setOut(out, '', ''); }); });
  $('.go', root).addEventListener('click', run);
  lift.addEventListener('click', function(){ st.lifted = !st.lifted; lift.setAttribute('aria-pressed', st.lifted); draw(); tell(); });
  reset(); draw(); tell();
};

/* ── 2-6 ② / 2-7: 기계들 ── */
var MACH = {};
function machine(k){
  if(MACH[k]) return MACH[k];
  var s = D.machines[k], data = k === 'M' ? D.overfit : L, pred = voter(data, s[0], s[1]);
  var board = accOn(pred, data), acc = accOn(pred, M), miss = 0, mae = 0;
  M.forEach(function(p){ if(p[5] && p[6] < s[2]) miss++; mae += Math.abs(s[3] * Math.pow(p[3], 3) - p[4]); });
  return (MACH[k] = {pred:pred, board:board, acc:acc, miss:miss, mae:mae / M.length});
}
function sampleGrid(g, pred){ clear(g); var c = 0;
  S20.forEach(function(p, i){ var ok = pred(p[0], p[1]) === p[2]; if(ok) c++; fruitIcon(g, 30 + (i % 10) * 50, 34 + Math.floor(i / 10) * 52, p[2], ok, 11); });
  return c / 20; }
CH.mimic = function(){
  var root = $('#lab-mimic'); if(!root) return;
  var g = cv(root), out = $('.out', root); clear(g); txt(g, '상자를 열면 처음 보는 과일 20개가 굴러 나와요.', 12, 24, C.mute);
  $('.board', root).addEventListener('click', function(){ var m = machine('M'); $('.bv', root).textContent = TM.fmt(m.board, 2); report(root, '점수판 ' + TM.fmt(m.board, 2) + '. 채점에 쓴 과일 = 외운 장부 300줄. 보고 끝.'); setOut(out, 'a', '점수판은 자기가 외운 장부로 채점한 숫자예요. 상자를 열어 볼까요?'); });
  $('.open', root).addEventListener('click', function(){ var m = machine('M'), a = sampleGrid(g, m.pred); $('.ov', root).textContent = TM.fmt(a, 2);
    if($('.bv', root).textContent === '?') $('.bv', root).textContent = TM.fmt(m.board, 2);
    report(root, '점수판 ' + TM.fmt(m.board, 2) + '. 처음 보는 과일 ' + TM.fmt(a, 2) + '. 보고 끝.');
    setOut(out, 'r', '점수판은 장부의 과일로 자기 채점을 했어요. 처음 보는 과일에는 ' + Math.round(a * 20) + ' / 20개만 맞혔어요.'); });
};
CH.gauges = function(){
  var root = $('#lab-gauges'); if(!root) return;
  var g = cv(root), out = $('.out', root), btns = $$('[data-k]', root), tbl = $('.gt', root), seen = {};
  function gauge(cx, label, v, lo, hi, good, fmt){ var cy = 110, R = 64, f = Math.max(0, Math.min(1, (v - lo) / (hi - lo))), a = Math.PI + f * Math.PI;
    g.x.lineWidth = 10; [[0, .5], [.5, 1]].forEach(function(z, i){ g.x.strokeStyle = (i === 0) === (good === 'low') ? 'rgba(42,138,95,.5)' : 'rgba(207,58,58,.4)'; g.x.beginPath(); g.x.arc(cx, cy, R, Math.PI + z[0] * Math.PI, Math.PI + z[1] * Math.PI); g.x.stroke(); });
    g.x.strokeStyle = C.ink; g.x.lineWidth = 3; g.x.beginPath(); g.x.moveTo(cx, cy); g.x.lineTo(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)); g.x.stroke();
    txt(g, label, cx, cy + 26, C.mute, 11, 'center'); txt(g, fmt(v), cx, cy + 46, C.ink, 15, 'center'); }
  function show(k){ var m = machine(k); clear(g);
    gauge(90, '정답률(장날 80)', m.acc, .5, 1, 'high', function(v){ return TM.fmt(v, 3); });
    gauge(260, '썩은 과일 놓침', m.miss, 0, 8, 'low', function(v){ return v + ' / 8'; });
    gauge(430, '무게 틀림', m.mae, 0, 60, 'low', function(v){ return v.toFixed(1) + ' g'; });
    txt(g, '기계 ' + k + ' · 점수판(자기 채점) ' + TM.fmt(m.board, 3), 12, 20, C.ink, 13);
    if(!seen[k]){ seen[k] = 1; tbl.appendChild(TM.el('tr', {}, [k, TM.fmt(m.board, 3), TM.fmt(m.acc, 3), m.miss + '', m.mae.toFixed(1) + ' g'].map(function(v){ return TM.el('td', {text:v}); }))); }
    report(root, '기계 ' + k + '. 정답률 ' + TM.fmt(m.acc, 3) + ', 놓침 ' + m.miss + ', 무게 틀림 ' + m.mae.toFixed(1) + ' g. 보고 끝.');
    if(k === 'M'){ setOut(out, 'r', 'M은 점수판만 ' + TM.fmt(m.board, 2) + '이고, 바늘 셋이 모두 나빠요. 이상한 기계예요.'); var bi = $('.boss .bimg'); if(bi) bi.classList.add('weak'); }
    else setOut(out, 'a', '기계 ' + k + ': 점수판 ' + TM.fmt(m.board, 3) + ', 바늘 셋은 ' + TM.fmt(m.acc, 3) + ' · ' + m.miss + ' · ' + m.mae.toFixed(1) + ' g. 한 바늘만 보지 말고 셋을 함께 보세요.');
    press(btns, btns.filter(function(b){ return b.getAttribute('data-k') === k; })[0]); }
  btns.forEach(function(b){ b.addEventListener('click', function(){ show(b.getAttribute('data-k')); }); }); show('A');
};
CH.choice = 'A';
CH.sample = function(){
  var root = $('#lab-sample'); if(!root) return;
  var g = cv(root), out = $('.out', root), btns = $$('[data-k]', root); clear(g); txt(g, '기계를 고르고 [20개 굴려 보기]를 누르세요.', 12, 24, C.mute);
  btns.forEach(function(b){ b.addEventListener('click', function(){ CH.choice = b.getAttribute('data-k'); press(btns, b); var d = $('#duel .side.f .small'); if(d) d.textContent = '기계 ' + CH.choice + ' (계기판 셋 + 표본 검사)'; }); });
  $('.go', root).addEventListener('click', function(){ var a = sampleGrid(g, machine(CH.choice).pred);
    setOut(out, CH.choice === 'M' ? 'r' : 'g', '기계 ' + CH.choice + ': 처음 보는 과일 20개 중 ' + Math.round(a * 20) + '개, 정답률 ' + TM.fmt(a, 2) + '.' + (CH.choice === 'M' ? ' 미믹을 골랐어요! 정말 그럴까요?' : ' 이 기계로 보스전에 나가요.')); });
};
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ var S = function(k){ return accOn(machine(k).pred, S20); }; return {f:S(CH.choice), r:S('M'), foul:foul}; },
    fmt: function(v){ return TM.fmt(v, 2); },
    verdicts: {
      F: '박사: “하하하! 숫자 하나는 속일 수 있어도, 셋과 손은 못 속인다. 초파리 승!”',
      R: '박사: “음… 이번엔 주판봇 승. 어느 기계를 골랐는지 다시 보자.”',
      D: '박사: “둘 다 점수판만 봤군. 무승부!”',
      X: '박사: “시험 바구니를 미리 보여 줬다. 시험지를 미리 본 셈이야. 실격!”'
    },
    announce: function(res){ return '주판봇: “초파리 ' + TM.fmt(res.f, 2) + ', 주판봇 ' + TM.fmt(res.r, 2) + '. 차이 ' + TM.fmt(Math.abs(res.f - res.r), 2) + '. 데이터가 그렇게 말하고 있어요… 보고 끝.”'; },
    onResult: function(code){ var bs = $('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = $('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.knobs, CH.mood, CH.pin, CH.avg, CH.ruler, CH.conf, CH.cards, CH.mae, CH.odd, CH.constant, CH.twin, CH.cost, CH.clean, CH.mimic, CH.gauges, CH.sample, CH.boss]);
})();
