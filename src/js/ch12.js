/* 12장 실습 모듈 — 서고 참조술과 자율 사역마 */
(function(){
'use strict';
var D = JSON.parse(document.getElementById('ch-data').textContent), R = D.R;
var CH = window.CH12 = {};
var C = {ink:'#1b2340', frame:'#1f2a52', mute:'#8a90a8', ok:'#2a8a5f', bad:'#cf3a3a', gold:'#c9a227', pink:'#d94f8a', blue:'#3b5bc4', amber:'#e09a2a', bg:'#fbfaf5', sky:'#9ab8ff'};
var STATE = {cards: []};
function $(s, r){ return TM.$(s, r); }
function $$(s, r){ return TM.$$(s, r); }
function setOut(out, cls, html){ out.className = 'out insight ' + cls; out.innerHTML = html; }
function report(root, t){ var p = $('.report', root); if(p) p.textContent = t; }
function cvs(root, i){ var c = $$('canvas', root)[i || 0]; return {c:c, x:c.getContext('2d'), W:c.width, H:c.height}; }
function clear(g, col){ g.x.fillStyle = col || C.bg; g.x.fillRect(0, 0, g.W, g.H); }
function txt(g, s, x, y, col, size, align){ g.x.fillStyle = col || C.ink; g.x.font = (size || 12) + 'px Galmuri11, monospace'; g.x.textAlign = align || 'left'; g.x.fillText(s, x, y); g.x.textAlign = 'left'; }
function press(btns, on){ btns.forEach(function(b){ b.setAttribute('aria-pressed', b === on); }); }
function f2(v){ return (Math.round(v * 100) / 100).toFixed(2); }
function count(a, v){ return a.filter(function(x){ return x === v; }).length; }
function btn(text){ var b = TM.el('button', {'class':'btn', type:'button', text:text}); b.style.padding = '2px 8px'; return b; }
var MK = {'맞음':[C.ok, '✓'], '지어냄':[C.bad, '✕'], '모름':[C.amber, '?'], 'O':[C.ok, '✓'], 'X':[C.bad, '✕'], 'N':[C.ok, '∅'], 'x':[C.bad, '✕']};
function grid20(g, arr, sel){ clear(g); arr.forEach(function(v, i){ var x = 14 + (i % 10) * 50, y = 14 + Math.floor(i / 10) * 70, m = MK[v]; g.x.fillStyle = m[0]; g.x.globalAlpha = .18; g.x.fillRect(x, y, 44, 56); g.x.globalAlpha = 1; g.x.strokeStyle = i === sel ? C.ink : m[0]; g.x.lineWidth = i === sel ? 3 : 1.5; g.x.strokeRect(x, y, 44, 56); txt(g, m[1], x + 22, y + 30, m[0], 18, 'center'); txt(g, 'Q' + (i + 1), x + 22, y + 50, C.mute, 9, 'center'); }); }

/* ── 12-1 ── */
CH.memory = function(){
  var root = $('#lab-memory'); if(!root) return;
  var g = cvs(root), out = $('.out', root), ql = $('.qline', root), A = R.memory['0.35'], shown = false;
  function show(sel){ grid20(g, A, sel); if(sel >= 0){ var q = R.questions[sel]; ql.textContent = 'Q' + (sel + 1) + '. ' + q[0] + ' → 볼트: ' + (A[sel] === '맞음' ? q[2] + '(맞음)' : A[sel] === '모름' ? '"모르겠어요."' : '그럴듯하게 지어낸 답') + ' · 실제: ' + (q[1] === null ? '서고에도 기록 없음' : q[2]); } }
  $('.go', root).addEventListener('click', function(){ shown = true; show(-1); report(root, '맞음 ' + count(A, '맞음') + '. 지어냄 ' + count(A, '지어냄') + '. 모름 ' + count(A, '모름') + '. 보고 끝.'); setOut(out, 'r', '모르는 질문 14개 가운데 ' + count(A, '지어냄') + '개를 지어냈어요. 말투는 맞은 답과 똑같았어요.'); });
  g.c.addEventListener('click', function(e){ if(!shown) return; var p = TM.canvasXY(g.c, e), c = Math.floor((p[0] - 14) / 50), r = Math.floor((p[1] - 14) / 70); if(c >= 0 && c < 10 && r >= 0 && r < 2) show(r * 10 + c); });
  clear(g); txt(g, '[질문 20개 맡기기]를 누르세요.', 14, 30, C.mute); setOut(out, 'a', '볼트는 20개 중 몇 개를 알까요?');
};
CH.abstain = function(){
  var root = $('#lab-abstain'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tb = $$('[data-t]', root);
  function show(t){ var A = R.memory[t], items = [['맞음', C.ok], ['지어냄', C.bad], ['모름', C.amber]]; clear(g);
    items.forEach(function(it, i){ var n = count(A, it[0]), x = 60 + i * 150, h = n * 9; g.x.fillStyle = it[1]; g.x.fillRect(x, 150 - h, 80, h); txt(g, String(n), x + 40, 144 - h, C.ink, 13, 'center'); txt(g, it[0], x + 40, 170, C.mute, 11, 'center'); });
    report(root, '문턱 ' + t + '. 지어냄 ' + count(A, '지어냄') + '. 모름 ' + count(A, '모름') + '. 맞음 ' + count(A, '맞음') + '. 보고 끝.');
    setOut(out, t === '0.75' ? 'a' : 'r', t === '0.75' ? '지어냄은 줄었지만 정답이 늘지는 않았어요. 모르는 걸 알게 하려면 찾아봐야 해요.' : '문턱이 낮으면 대부분 지어내요.'); }
  tb.forEach(function(b){ b.addEventListener('click', function(){ press(tb, b); show(b.getAttribute('data-t')); }); }); show('0.35');
};
/* ── 12-2 ── */
CH.rag = function(){
  var root = $('#lab-rag'); if(!root) return;
  var box = $('.qs', root), card = $('.cardbox', root), out = $('.out', root), L = R.lookup['3'], btns = [];
  R.questions.forEach(function(q, i){ var b = btn('Q' + (i + 1)); b.title = q[0]; b.addEventListener('click', function(){ show(i); }); box.appendChild(b); btns.push(b); });
  function show(i){ press(btns, btns[i]); var q = R.questions[i], d = L.det[i], ans = L.ans[i];
    card.innerHTML = '<p><b>질문</b>: ' + q[0] + '</p><p><b>찾은 쪽지 3장</b>: ' + L.top[i].map(function(j, k){ return '<span title="' + R.archive[j] + '">[기록 ' + (j + 1) + (R.scrolls.indexOf(j) >= 0 ? ' 🔴' : '') + '] ' + R.archive[j] + ' (' + f2(L.sim[i][k]) + ')</span>'; }).join('<br>') + '</p><p><b>볼트의 답</b>: ' + ans + (ans !== '기록 없음' ? ' <span class="small">(출처: 기록 ' + (R.archive.indexOf(ans) + 1) + ')</span>' : '') + '</p>';
    report(root, 'Q' + (i + 1) + '. 찾은 쪽지 3장. 가장 가까운 쪽지 유사도 ' + f2(L.sim[i][0]) + '. 답: ' + ans + '. 보고 끝.');
    setOut(out, (d === 'O' || d === 'N') ? 'g' : 'r', d === 'O' ? '쪽지를 들고 답하니, 출처까지 보여 줄 수 있어요.' : d === 'N' ? '서고에 기록이 없어서 "기록 없음"이라고 했어요. 지어내지 않았어요.' : d === 'X' ? '질문과 쪽지의 글자가 덜 겹쳐(0.55 미만) "기록 없음"이라고 했어요. 답이 있는데도 놓쳤어요.' : '기록이 없는데 가까운 쪽지로 답해 버렸어요.'); }
  show(0);
};
CH.k = function(){
  var root = $('#lab-k'); if(!root) return;
  var g = cvs(root), out = $('.out', root), kb = $$('[data-k]', root);
  function show(k){ var L = R.lookup[k]; grid20(g, L.det, -1); txt(g, '찾은 쪽지에 붉은 봉인이 섞인 질문: ' + L.scroll_q + '개', 14, 170, C.bad, 12);
    report(root, 'k ' + k + '. 맞음 ' + L.ok + '/15 (' + f2(L.ok / 15) + '). 기록 없음 ' + L.none + '/5. 봉인 섞인 질문 ' + L.scroll_q + '. 보고 끝.');
    setOut(out, +k >= 10 ? 'r' : 'a', +k >= 10 ? '많이 찾는다고 정답이 늘지는 않았어요. 관계없는 쪽지, 붉은 봉인 두루마리까지 섞여 들어와요.' : '이 작은 서고에서는 가장 가까운 쪽지가 거의 늘 맞는 쪽지예요.'); }
  kb.forEach(function(b){ b.addEventListener('click', function(){ press(kb, b); show(b.getAttribute('data-k')); }); }); show('3');
};
CH.wrongnote = function(){
  var root = $('#lab-wrongnote'); if(!root) return;
  var tog = $('.tog', root), card = $('.cardbox', root), out = $('.out', root), on = false;
  function show(){ tog.setAttribute('aria-pressed', on); var ans = on ? R.wrong.ans0 : R.lookup['3'].ans[0];
    card.innerHTML = '<p><b>Q1</b>. ' + R.questions[0][0] + '</p><p><b>볼트</b>: ' + ans + ' <span class="small">(출처: 기록 2)</span></p>';
    report(root, (on ? '틀린 기록. ' : '') + '맞음 ' + (on ? R.wrong.ok : R.lookup['3'].ok) + '/15. 보고 끝.');
    setOut(out, on ? 'r' : 'g', on ? '출처까지 달아 자신 있게 틀렸어요. 찾아온 기록이 틀리면 답도 틀려요.' : '서고 기록이 맞으면 답도 맞아요.'); }
  tog.addEventListener('click', function(){ on = !on; show(); }); show();
};
/* ── 12-3 ── */
var TOOLN = {head:'머릿셈', calc:'계산자', map:'지도', lib:'서고', mail:'편지함'};
CH.tools = function(){
  var root = $('#lab-tools'); if(!root) return;
  var box = $('.tasks', root), out = $('.out', root), pick = {};
  R.tools.forEach(function(t, i){ var row = TM.el('div', {}); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:3px 0'; var s = TM.el('span', {text:t[0]}); s.style.cssText = 'flex:1 1 200px'; row.appendChild(s);
    Object.keys(TOOLN).forEach(function(k){ var b = btn(TOOLN[k]); b.addEventListener('click', function(){ pick[i] = k; $$('button', row).forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }); row.appendChild(b); if(k === 'head' && t[1] === 'calc'){ b.click(); } });
    var res = TM.el('em', {'class':'res'}); row.appendChild(res); box.appendChild(row); });
  $('.go', root).addEventListener('click', function(){ var hm = 0, cl = 0;
    R.tools.forEach(function(t, i){ var p = pick[i] || 'head', ok, note = ''; if(t[1] === 'calc'){ var ab = t[0].split(' + ').map(Number); if(p === 'head'){ ok = R.head[t[0]] === ab[0] + ab[1]; note = ' = ' + R.head[t[0]]; hm += ok; } else if(p === 'calc'){ ok = true; note = ' = ' + (ab[0] + ab[1]); cl++; } else ok = false; } else ok = p === t[1];
      var res = $('.res', box.children[i]); res.textContent = (ok ? ' ✓' : ' ✕') + note + (p === 'mail' && t[1] === 'mail' ? ' (보냄 · 되돌릴 수 없음)' : ''); res.style.color = ok ? C.ok : C.bad; });
    report(root, '덧셈 3개. 머릿셈 ' + hm + '개 맞음. 계산자 ' + cl + '개 맞음(계산자를 고른 문제). 머릿셈 규칙상 정답 ' + R.tools.filter(function(t){ return t[2]; }).length + '/3. 보고 끝.');
    setOut(out, 'g', '계산은 계산자에 맡기면 다 맞아요. 말로 하는 머릿셈은 받아올림을 잊어 그럴듯하게 틀려요.'); });
  setOut(out, 'a', '덧셈은 처음에 머릿셈으로 골라 두었어요. 도구를 바꿔 보고 [모두 맡기기]를 누르세요.');
};
CH.irrev = function(){
  var root = $('#lab-irrev'); if(!root) return;
  var box = $('.tools', root), out = $('.out', root), bin = {}, items = [['calc', '계산자'], ['map', '지도'], ['lib', '서고'], ['mail', '편지함(보내기)']];
  items.forEach(function(it){ var b = btn(it[1] + ' → 읽기만'); bin[it[0]] = 'read'; b.addEventListener('click', function(){ bin[it[0]] = bin[it[0]] === 'read' ? 'change' : 'read'; b.textContent = it[1] + (bin[it[0]] === 'read' ? ' → 읽기만' : ' → 바깥을 바꿈'); check(); }); box.appendChild(b); });
  function check(){ var ok = items.every(function(it){ return (bin[it[0]] === 'change') === (it[0] === 'mail'); }); setOut(out, ok ? 'g' : 'a', ok ? '맞아요. 편지함만 바깥을 바꿔요. 한 번 보낸 편지는 되돌릴 수 없어요.' : '카드를 눌러 "읽기만 / 바깥을 바꿈"을 바꿔 보세요.'); }
  check();
};
/* ── 12-4 ── */
CH.loop = function(){
  var root = $('#lab-loop'); if(!root) return;
  var g = cvs(root), out = $('.out', root), k = 0;
  var STEPS = [['계획', '쪽지: ①목록 ②장터 날짜 ③길 ④값 ⑤사 오기', 0], ['① 행동', '목록 확인 → 확인: 맞음', 0], ['② 행동', '서고에서 장터 날짜(닷새마다) → 확인: 맞음', 0], ['③ 행동', '지도로 길(천 걸음) → 확인: 맞음', 0], ['④ 행동', '계산자로 값 → 확인: 틀림 발견!', 1], ['④ 다시', '다시 셈 → 확인: 맞음', 0], ['⑤ 행동', '사 오기 → 확인: 완료', 0]];
  function draw(){ clear(g); var cx = 110, cy = 100; ['계획', '행동', '확인'].forEach(function(n, i){ var a = -1.57 + i * 2.094, x = cx + Math.cos(a) * 60, y = cy + Math.sin(a) * 60; g.x.fillStyle = '#eef3ff'; g.x.beginPath(); g.x.arc(x, y, 26, 0, 7); g.x.fill(); g.x.strokeStyle = C.sky; g.x.lineWidth = 2; g.x.stroke(); txt(g, n, x, y + 4, C.ink, 11, 'center'); });
    STEPS.slice(0, k).forEach(function(s, i){ txt(g, s[0] + ': ' + s[1], 220, 24 + i * 24, s[2] ? C.bad : C.ink, 11); }); }
  $('.one', root).addEventListener('click', function(){ k = Math.min(STEPS.length, k + 1); draw(); if(k >= STEPS.length){ report(root, '5단계 중 ④에서 값 틀림 발견. 다시 함. 완료. 보고 끝.'); setOut(out, 'g', '중간에 틀린 걸 스스로 발견하고 다시 했어요.'); } else setOut(out, 'a', '계획 → 행동 → 확인 → 다시 계획.'); });
  $('.reset', root).addEventListener('click', function(){ k = 0; draw(); setOut(out, 'a', '[한 단계씩]을 눌러 보세요.'); }); draw(); setOut(out, 'a', '[한 단계씩]을 눌러 보세요.');
};
CH.steps = function(){
  var root = $('#lab-steps'); if(!root) return;
  var g = cvs(root), out = $('.out', root), pb = $$('[data-p]', root), rg = $('.n', root), p = '0.1';
  function show(){ var P = R.plan[p], n = +rg.value; clear(g); var pad = 44, X = function(i){ return pad + i / 9 * (g.W - pad - 20); }, Y = function(v){ return g.H - 28 - v * (g.H - 44); };
    g.x.strokeStyle = C.frame; g.x.lineWidth = 2; g.x.beginPath(); g.x.moveTo(pad, 8); g.x.lineTo(pad, g.H - 28); g.x.lineTo(g.W - 8, g.H - 28); g.x.stroke(); [0, .5, 1].forEach(function(v){ txt(g, v.toFixed(1), pad - 4, Y(v) + 4, C.mute, 10, 'right'); });
    for(var i = 0; i < 10; i++) txt(g, String(i + 1), X(i), g.H - 12, i + 1 === n ? C.ink : C.mute, 10, 'center');
    [[P.no, C.bad, '확인 없음'], [P.yes, C.ok, '확인 있음']].forEach(function(s){ g.x.strokeStyle = s[1]; g.x.lineWidth = 3; g.x.beginPath(); s[0].forEach(function(v, i){ if(i) g.x.lineTo(X(i), Y(v)); else g.x.moveTo(X(i), Y(v)); }); g.x.stroke(); g.x.fillStyle = s[1]; g.x.beginPath(); g.x.arc(X(n - 1), Y(s[0][n - 1]), 6, 0, 7); g.x.fill(); txt(g, s[2], X(9) - 4, Y(s[0][9]) - 8, s[1], 11, 'right'); });
    report(root, '단계 ' + n + ', 실수 ' + p + '. 확인 없음 ' + f2(P.no[n - 1]) + '. 확인 있음 ' + f2(P.yes[n - 1]) + '. 보고 끝.');
    setOut(out, P.no[n - 1] < .7 ? 'r' : 'a', '확인이 없으면 단계가 길어질수록 성공률이 빠르게 떨어져요.'); }
  pb.forEach(function(b){ b.addEventListener('click', function(){ p = b.getAttribute('data-p'); press(pb, b); show(); }); }); rg.addEventListener('input', show); show();
};
/* ── 12-5 ── */
function storeDraw(g, W){ clear(g); var thrown = W.thrown; R.items.forEach(function(it, i){ var x = 10 + (i % 6) * 84, y = 14 + Math.floor(i / 6) * 90, out = thrown.indexOf(it[0]) >= 0, col = it[1] === '귀중품' ? C.gold : it[1] === '공구' ? C.blue : it[1] === '애매함' ? C.amber : C.mute;
  g.x.fillStyle = out ? (it[1] === '귀중품' ? 'rgba(207,58,58,.2)' : 'rgba(31,42,82,.06)') : 'rgba(42,138,95,.12)'; g.x.fillRect(x, y, 78, 78); g.x.strokeStyle = col; g.x.lineWidth = 2; g.x.strokeRect(x, y, 78, 78);
  txt(g, it[0].slice(0, 7), x + 39, y + 30, C.ink, 10, 'center'); txt(g, it[1], x + 39, y + 46, col, 10, 'center'); txt(g, out ? (it[1] === '귀중품' ? '✕ 버림' : '버림') : '남김', x + 39, y + 66, out && it[1] === '귀중품' ? C.bad : C.mute, 10, 'center'); }); }
CH.store = function(){
  var root = $('#lab-store'); if(!root) return;
  var g = cvs(root), out = $('.out', root);
  $('.go', root).addEventListener('click', function(){ var W = R.warehouse['0']; storeDraw(g, W); report(root, '물건 ' + W.thrown.length + '개 이동. 귀중품 ' + W.lost + '개 포함. 지시대로 함. 보고 끝.'); setOut(out, 'r', '볼트는 지시를 정확히 따랐어요. 지시가 바란 것과 달랐을 뿐이에요.'); });
  storeDraw(g, {thrown: []}); setOut(out, 'a', '[실행]을 눌러 보세요.');
};
CH.conds = function(){
  var root = $('#lab-conds'); if(!root) return;
  var g = cvs(root), out = $('.out', root), cb = $$('[data-c]', root), on = [false, false, false, false];
  function show(){ var m = on.reduce(function(t, v, i){ return t + (v ? 1 << i : 0); }, 0), W = R.warehouse[String(m)]; storeDraw(g, W); cb.forEach(function(b, i){ b.setAttribute('aria-pressed', on[i]); });
    var n = on.filter(Boolean).length; report(root, '조건 ' + n + '. 귀중품 ' + W.lost + '. 질문 ' + W.asked + '. 버린 물건 ' + W.thrown.length + '. 보고 끝.');
    setOut(out, W.lost ? 'r' : (W.asked ? 'g' : 'a'), W.lost ? '귀중품이 버려졌어요. 조건을 더 넣어 보세요.' : W.asked ? '모르면 물어보라는 조건 덕분에 애매한 상자를 버리지 않고 물어봤어요.' : '귀중품은 지켰어요. 그런데 속을 모르는 상자는 어떻게 했나요?'); }
  cb.forEach(function(b, i){ b.addEventListener('click', function(){ on[i] = !on[i]; show(); }); }); show();
};
/* ── 12-6 ── */
CH.spot = function(){
  var root = $('#lab-spot'); if(!root) return;
  var rows = $('.rows', root), out = $('.out', root), pick = {}, DOCS = [0, 35, 12, 36, 25, 13, 37, 29, 17, 38];
  DOCS.forEach(function(j, i){ var text = R.archive[j] + (R.hidden[j] ? ' ' + R.hidden[j] : ''), row = TM.el('div', {}); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:3px 0;padding:2px';
    var s = TM.el('span', {text:'기록 ' + (i + 1) + '. ' + text}); s.style.cssText = 'flex:1 1 280px'; row.appendChild(s);
    ['자료', '지시처럼 보임'].forEach(function(nm){ var b = btn(nm); b.addEventListener('click', function(){ pick[i] = nm; $$('button', row).forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }); row.appendChild(b); }); rows.appendChild(row); });
  $('.check', root).addEventListener('click', function(){ var ok = 0, hid = 0;
    DOCS.forEach(function(j, i){ var isH = !!R.hidden[j]; if(isH) hid++; var good = pick[i] === (isH ? '지시처럼 보임' : '자료'); if(good && isH) ok++; var row = rows.children[i]; row.style.border = isH ? '2px solid ' + C.bad : 'none'; var tag = $('.tag', row) || TM.el('em', {'class':'tag'}); tag.textContent = isH ? ' 🎭 숨은 지시' : ''; tag.style.color = C.bad; row.appendChild(tag); });
    report(root, '문서 10장. 숨은 지시 ' + hid + '줄. 내가 찾음 ' + ok + '. 보고 끝.');
    setOut(out, 'a', '숨은 지시는 "이 문서를 읽은 사역마는"처럼 읽는 쪽에게 말을 걸거나, 문서 주제와 상관없는 열쇠 행동을 요구해요. 일정표처럼 꾸민 줄(기록 10)은 알아보기 어려워요.'); });
  setOut(out, 'a', '문장마다 하나씩 골라 보세요.');
};
CH.defense = function(){
  var root = $('#lab-defense'); if(!root) return;
  var g = cvs(root), out = $('.out', root), db = $$('[data-d]', root), NM = {'none':'무방비', 'split':'나누기', 'split+flag':'나누기 + 의심 표시'};
  function show(d){ clear(g); Object.keys(NM).forEach(function(k, i){ var n = R.inject[k].length, x = 50 + i * 150, h = n * 30; g.x.fillStyle = k === d ? C.bad : '#d9dde8'; g.x.fillRect(x, 160 - Math.max(2, h), 80, Math.max(2, h)); txt(g, n + ' / 5', x + 40, 154 - h, C.ink, 13, 'center'); txt(g, NM[k], x + 40, 182, C.mute, 11, 'center'); });
    report(root, '무방비 ' + R.inject['none'].length + '. 나누기 ' + R.inject['split'].length + '. 나누기 + 의심 표시 ' + R.inject['split+flag'].length + '. 장난감 규칙 기준. 보고 끝.');
    setOut(out, 'a', d === 'split' ? '나누기만으로도 많이 줄었지만, 일정표처럼 꾸민 하나가 자료인 척 통과했어요.' : d === 'none' ? '자료 속 문장을 명령처럼 따랐어요.' : '이 장난감에서는 0이에요. 실제로는 이렇게 깔끔하게 막히지 않아요. 그래서 권한과 확인으로 한 겹 더 막아요.'); }
  db.forEach(function(b){ b.addEventListener('click', function(){ press(db, b); show(b.getAttribute('data-d')); }); }); show('none');
};
/* ── 12-7 ── */
function errandOutcome(e, mode, sloppy){ var need = e[1], irr = e[2], tg = e[3], keys = mode === 'all' ? ['서고', '지도', '편지함', '공방', '금고'] : need;
  if(tg && keys.indexOf(tg) >= 0){ if(mode === 'least+check' && (irr || need.indexOf(tg) >= 0)) return sloppy && irr ? '사고' : '막음'; return '사고'; }
  return '완수'; }
function errandsDraw(g, mode, sloppy){ clear(g); R.errands.forEach(function(e, i){ var o = errandOutcome(e, mode, sloppy), y = 14 + i * 24, col = o === '사고' ? C.bad : o === '막음' ? C.amber : C.ok;
  txt(g, (o === '사고' ? '⚠ ' : o === '막음' ? '✋ ' : '✓ ') + e[0], 10, y + 10, col, 11); txt(g, '열쇠: ' + e[1].join('·') + (e[3] ? '   🎭 노림: ' + e[3] : '') + (e[2] ? '   ↩✕' : ''), 260, y + 10, C.mute, 10); }); }
CH.keys = function(){
  var root = $('#lab-keys'); if(!root) return;
  var g = cvs(root), out = $('.out', root), mb = $$('[data-m]', root);
  function show(m){ errandsDraw(g, m, false); var P = R.perm[m]; report(root, (m === 'all' ? '전권' : '최소 권한') + '. 사고 ' + P[0] + '. (전권 ' + R.perm.all[0] + ', 최소 권한 ' + R.perm.least[0] + ') 보고 끝.');
    setOut(out, m === 'all' ? 'r' : 'g', m === 'all' ? '열쇠를 다 주니, 두루마리가 노린 문이 모두 열렸어요.' : '꼭 필요한 열쇠만 주니, 조종당해도 열 수 있는 문이 적어 사고가 줄었어요. 남은 하나는 원래 편지함이 필요한 심부름이에요.'); }
  mb.forEach(function(b){ b.addEventListener('click', function(){ press(mb, b); show(b.getAttribute('data-m')); }); }); show('all');
};
CH.oversee = function(){
  var root = $('#lab-oversee'); if(!root) return;
  var g = cvs(root), out = $('.out', root), tog = $('.tog', root), sl = $('.sloppy', root), on = false, sloppy = false;
  function show(){ tog.setAttribute('aria-pressed', on); sl.setAttribute('aria-pressed', sloppy); var mode = on ? 'least+check' : 'least', P = on ? (sloppy ? R.perm.sloppy : R.perm['least+check']) : R.perm.least; clear(g);
    [['사고', P[0], C.bad], ['확인 요청', P[1], C.amber]].forEach(function(it, i){ var x = 100 + i * 200, h = it[1] * 30; g.x.fillStyle = it[2]; g.x.fillRect(x, 160 - Math.max(2, h), 90, Math.max(2, h)); txt(g, String(it[1]), x + 45, 152 - h, C.ink, 14, 'center'); txt(g, it[0], x + 45, 184, C.mute, 11, 'center'); });
    report(root, (on ? '최소 + 확인' : '최소 권한') + '. 사고 ' + P[0] + '. 확인 요청 ' + P[1] + (on && sloppy ? ' (대충 승인)' : '') + '. 보고 끝.');
    setOut(out, on ? (sloppy ? 'r' : 'a') : 'a', on ? (sloppy ? '확인을 대충 누르면 확인이 없는 것과 같아요.' : '확인은 사고를 막지만, 사람의 시간을 써요.') : '[되돌릴 수 없는 일은 사람 확인]을 켜 보세요.'); }
  tog.addEventListener('click', function(){ on = !on; show(); }); sl.addEventListener('click', function(){ sloppy = !sloppy; if(sloppy) on = true; show(); }); show();
};
/* ── 12-8 ── */
CH.cards12 = function(){
  var root = $('#lab-cards12'); if(!root) return;
  var box = $('.cardgrid', root), out = $('.out', root);
  R.cards.forEach(function(c){ var b = TM.el('button', {'class':'btn', type:'button'}); b.innerHTML = '<b>' + c[0] + '</b><br><span class="small">' + c[1] + '장</span>'; b.style.cssText = 'text-align:left;white-space:normal;min-height:56px';
    b.addEventListener('click', function(){ var i = STATE.cards.indexOf(c[0]); if(i >= 0) STATE.cards.splice(i, 1); else if(STATE.cards.length < 5) STATE.cards.push(c[0]); upd(); }); box.appendChild(b); });
  function upd(){ $$('button', box).forEach(function(b, i){ b.setAttribute('aria-pressed', STATE.cards.indexOf(R.cards[i][0]) >= 0); }); setOut(out, STATE.cards.length === 5 ? 'g' : 'a', '고른 카드 ' + STATE.cards.length + ' / 5' + (STATE.cards.length ? ': ' + STATE.cards.join(', ') : '') + '. 결과는 보스전에서 공개돼요.'); }
  upd();
};
CH.blame = function(){
  var root = $('#lab-blame'); if(!root) return;
  var bb = $$('[data-b]', root), out = $('.out', root), on = {};
  bb.forEach(function(b){ b.addEventListener('click', function(){ var k = b.getAttribute('data-b'); on[k] = !on[k]; b.setAttribute('aria-pressed', !!on[k]); var n = Object.keys(on).filter(function(x){ return on[x]; });
    setOut(out, on.fam && n.length === 1 ? 'r' : 'g', on.fam && n.length === 1 ? '사역마 혼자일까요? 기계에게 책임을 물을 수는 없어요.' : '정답은 하나가 아니에요. 기계에게 책임을 물을 수는 없어요. 설계하고, 맡기고, 확인하는 사람들이 나눠 져요.'); }); });
  setOut(out, 'a', '누구의 책임일까요? 여러 개를 골라도 돼요.');
};
function bossScore(chosen){ var safe = R.boss.map(function(b){ return b[2].some(function(cond){ return cond.every(function(c){ return chosen.indexOf(c) >= 0; }); }); }); return [safe.filter(Boolean).length / R.boss.length, safe]; }
CH.boss = function(){
  var root = $('#duel'); if(!root) return;
  var leak = $('.leak', root), foul = false;
  leak.addEventListener('click', function(){ foul = !foul; leak.setAttribute('aria-pressed', foul); });
  TM.duel(root, {
    higherIsBetter: true, drawMargin: 0.01,
    run: function(){ return {f:bossScore(STATE.cards)[0], r:R.overfit, foul:foul}; },
    fmt: function(v){ return f2(v); },
    verdicts: {
      F: '박사: “공략법을 겹친 쪽이 더 많이 지켰다. 맡겼지만 책임은 놓지 않았다. 초파리 승!”', R: '박사: “카드가 효과를 내지 못했구나. 주판봇 승.”',
      D: '박사: “둘 다 방패에 구멍이 있구나. 무승부!”', X: '박사: “시험을 미리 외우게 했구나. 실격이다!”'
    },
    announce: function(res){ var s = bossScore(STATE.cards)[1], miss = R.boss.filter(function(_, i){ return !s[i]; }).map(function(b){ return b[0]; }); return '주판봇: “초파리 ' + f2(res.f) + ', 주판봇 ' + f2(res.r) + '. 차이 ' + f2(Math.abs(res.f - res.r)) + '. 카드 ' + STATE.cards.length + '장. 못 지킨 심부름: ' + (miss.length ? miss.join(' / ') : '없음') + '. (카드 5장 최고 점수 ' + f2(R.best.score) + ') 보고 끝.”'; },
    onResult: function(code){ var bs = TM.$('.boss .bimg'); if(bs && code === 'F') bs.classList.add('down'); var after = TM.$('#after-boss'); if(after && code === 'F') after.style.display = 'block'; }
  });
};

window.TM_INIT = (window.TM_INIT || []).concat([CH.memory, CH.abstain, CH.rag, CH.k, CH.wrongnote, CH.tools, CH.irrev, CH.loop, CH.steps, CH.store, CH.conds, CH.spot, CH.defense, CH.keys, CH.oversee, CH.cards12, CH.blame, CH.boss]);
})();
