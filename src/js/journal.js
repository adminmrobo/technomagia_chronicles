/* 모험 일지 — 레벨·경험치·능력치·퀘스트 현황·스킬 카드 (기록은 이 브라우저의 localStorage) */
(function(){
'use strict';
var SITE = JSON.parse(document.getElementById('tm-site').textContent);
function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }
function render(){
  var s = TM.xp(), P = TM.progress(), I = TM.levelInfo(s.xp);
  /* 상태창 */
  var por = TM.$('#jpor'); por.innerHTML = '';
  var img = TM.el('img', {src:'art/gen/rank_' + TM.rankOf(I.lv) + '.webp', alt:'하루 — ' + I.title});
  img.onerror = function(){ por.innerHTML = '<div class="pf pf-haru-E13" aria-hidden="true"></div>'; };
  por.appendChild(img);
  TM.$('#jlv').textContent = 'Lv.' + I.lv; TM.$('#jttl').textContent = I.title;
  setTimeout(function(){ TM.$('#jbar').style.width = Math.round(I.frac * 100) + '%'; }, 60);
  TM.$('#jnext').textContent = '경험치 ' + s.xp + (I.next ? ' · 다음 칭호 「' + I.next + '」까지 ' + I.toNext + ' XP' : ' · 최고 칭호');
  var tot = {r:0, l:0, q:0}, got = {r:0, l:0, q:0, qa:0, qt:0, b:0, k:0};
  SITE.chapters.forEach(function(c){
    c.pages.forEach(function(p){
      var pid = c.dir + '/' + p.id; tot.r++; tot.l += p.l; tot.q += p.q;
      if(s.got['read:' + pid]) got.r++;
      for(var i = 0; i < 8; i++) if(s.got['lab:' + pid + ':' + i]) got.l++;
      for(var j = 1; j <= p.q; j++){ var v = s.quiz[pid + ':q' + j]; if(v != null){ got.qt++; if(v) got.qa++; } if(s.got['quiz:' + pid + ':q' + j]) got.q++; }
      if(s.boss[pid] === 'F') got.b++;
    });
    if(s.got['skill:' + c.skill.id]) got.k++;
  });
  var N = SITE.chapters.length;
  var stats = [['방 탐험', got.r + ' / ' + tot.r], ['실습', got.l + ' / ' + tot.l], ['맞힌 퀴즈', got.q + ' / ' + tot.q], ['처음 답 정답률', got.qt ? Math.round(got.qa / got.qt * 100) + '%' : '—'], ['보스 격파', got.b + ' / ' + N], ['스킬 카드', got.k + ' / ' + N]];
  TM.$('#jstats').innerHTML = stats.map(function(x){ return '<div class="stat"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('');
  /* 능력치 그래프 */
  var A = [['탐험', got.r / tot.r], ['실습', got.l / Math.max(1, tot.l)], ['지식', got.q / Math.max(1, tot.q)], ['정확', got.qt ? got.qa / got.qt : 0], ['전투', got.b / N], ['수집', got.k / N]];
  var cv = TM.$('#jradar'), x = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) / 2 - 52;
  x.clearRect(0, 0, W, H);
  function pt(i, r){ var a = -Math.PI / 2 + i * Math.PI * 2 / A.length; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
  for(var g = 1; g <= 4; g++){ x.beginPath(); A.forEach(function(_, i){ var p = pt(i, R * g / 4); if(i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.strokeStyle = 'rgba(141,155,232,' + (g === 4 ? .6 : .25) + ')'; x.lineWidth = g === 4 ? 2 : 1; x.stroke(); }
  x.beginPath(); A.forEach(function(a, i){ var p = pt(i, R * Math.max(.03, a[1])); if(i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath();
  x.fillStyle = 'rgba(242,201,76,.35)'; x.fill(); x.strokeStyle = '#f2c94c'; x.lineWidth = 3; x.stroke();
  x.font = '13px Galmuri11, monospace'; x.textAlign = 'center';
  A.forEach(function(a, i){ var p = pt(i, R + 22); x.fillStyle = '#e7e9f3'; x.fillText(a[0], p[0], p[1]); x.fillStyle = '#f2c94c'; x.fillText(Math.round(a[1] * 100), p[0], p[1] + 15); });
  /* 퀘스트 현황 */
  var rows = '<tr><th>장</th><th>보스</th><th>읽은 방</th><th>퀴즈</th><th>결과</th></tr>';
  var NAMES = {F:'격파', D:'무승부', C:'조건부', R:'패배', X:'실격'};
  SITE.chapters.forEach(function(c){
    var rd = 0, qa = 0, qt = 0, res = null, bp = null;
    c.pages.forEach(function(p){ var pid = c.dir + '/' + p.id; if(s.got['read:' + pid]) rd++; for(var j = 1; j <= p.q; j++){ qt++; if(s.got['quiz:' + pid + ':q' + j]) qa++; } if(s.boss[pid]){ res = s.boss[pid]; } if(p.id === c.pages[c.pages.length - 1].id) bp = p; });
    var bimg = 'art/gen/boss_' + c.bkey + '_' + (res === 'F' ? 'down' : 'appear') + '.webp';
    rows += '<tr><td><a href="' + c.dir + '/' + c.pages[0].slug + '.html">' + c.n + '장 ' + esc(c.title) + '</a></td>'
      + '<td><div style="display:flex;gap:6px;align-items:center"><div class="bimg" style="background-image:url(' + bimg + ')"></div><span class="small">' + esc(c.boss) + '</span></div></td>'
      + '<td><div class="mini"><i style="width:' + Math.round(rd / c.pages.length * 100) + '%"></i></div><span class="small">' + rd + '/' + c.pages.length + '</span></td>'
      + '<td><div class="mini"><i style="width:' + Math.round(qa / Math.max(1, qt) * 100) + '%;background:var(--quiz)"></i></div><span class="small">' + qa + '/' + qt + '</span></td>'
      + '<td><a class="badge ' + (res || 'none') + '" href="' + c.dir + '/' + bp.slug + '.html#boss">' + (res ? NAMES[res] : '도전 전') + '</a></td></tr>';
  });
  TM.$('#jboard').innerHTML = rows;
  /* 스킬 카드 */
  TM.$('#jcards').innerHTML = SITE.chapters.map(function(c){
    var on = !!s.got['skill:' + c.skill.id] || !!P.chapters[c.skill.id];
    return '<div class="cardc' + (on ? '' : ' lock') + '"><img src="art/gen/skill_ch' + (c.n < 10 ? '0' : '') + c.n + '.webp" alt="" onerror="this.style.visibility=\'hidden\'">'
      + '<b>' + (on ? esc(c.skill.name) : '??? (' + c.n + '장)') + '</b><p>' + (on ? esc(c.skill.front) : esc(c.boss) + '를 쓰러뜨리고 카드를 얻자') + '</p>'
      + (on ? '<p class="small" style="color:var(--gold)">필살기 「' + esc(c.finish) + '」</p>' : '') + '</div>';
  }).join('');
  /* 특전 갤러리 */
  var gal = TM.$('#jgal'), gh = '', opened = 0;
  SITE.chapters.forEach(function(c){
    if(!TM.bonusOpen(c.n)) return; opened++;
    (c.bonus || []).forEach(function(t, k){ if(!c.bonusImg[k]) return; gh += '<figure class="bn-f"><img src="art/gen/bonus_ch' + (c.n < 10 ? '0' : '') + c.n + '_' + (k + 1) + '.webp" alt="' + esc(t) + '" loading="lazy"><figcaption>' + c.n + '장 · ' + esc(t) + '</figcaption></figure>'; });
  });
  gal.innerHTML = gh || '<p class="small">아직 열린 특전이 없다. 첫 보스를 쓰러뜨려 보자!</p>';
  var figs = TM.$$('.bn-f', gal); figs.forEach(function(f, i){ f.addEventListener('click', function(){ TM.lightbox(figs, i); }); });
  /* 핵심 노트 */
  TM.$('#jnotes').innerHTML = SITE.chapters.map(function(c){
    return '<details class="appx"><summary>' + c.n + '장 · ' + esc(c.title) + '</summary><div class="in">' + c.pages.map(function(p){
      return '<h3 style="font-size:17px"><a href="' + c.dir + '/' + p.slug + '.html">' + p.id + ' ' + esc(p.title) + '</a></h3><ol>' + (p.three || []).map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>'
        + (p.moa ? '<p class="small">모아의 한 줄 — ' + esc(p.moa) + '</p>' : '');
    }).join('') + '</div></details>';
  }).join('');
  /* 최근 기록 */
  TM.$('#jlog').innerHTML = s.log.length ? s.log.slice(0, 15).map(function(e){ var d = new Date(e.t); return '<li><b>+' + e.a + ' XP</b> ' + esc(e.l) + ' <span class="small">· ' + esc(e.p) + ' · ' + d.toLocaleString('ko-KR', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'}) + '</span></li>'; }).join('') : '<li class="small">아직 기록이 없다. 세계지도에서 첫 퀘스트를 시작하자.</li>';
}
function init(){
  render();
  var msg = TM.$('#jmsg');
  TM.$('#jexp').addEventListener('click', function(){ TM.download('technomagia_save.json', JSON.stringify({xp:TM.xp(), progress:TM.progress()}, null, 1), 'application/json'); msg.textContent = '내려받았어요.'; });
  TM.$('#jimp').addEventListener('change', function(e){
    var f = e.target.files[0]; if(!f) return; var r = new FileReader();
    r.onload = function(){ try{ var d = JSON.parse(r.result); if(!d.xp || typeof d.xp.xp !== 'number') throw 0; TM.store.set('tm-xp', d.xp); if(d.progress) TM.store.set('tm-progress', d.progress); msg.textContent = '불러왔어요.'; render(); }catch(err){ msg.textContent = '이 파일은 모험 일지 기록이 아니에요.'; } };
    r.readAsText(f);
  });
  var arm = false, rb = TM.$('#jreset');
  rb.addEventListener('click', function(){
    if(!arm){ arm = true; rb.textContent = '정말 지울까요? 한 번 더 누르기'; setTimeout(function(){ arm = false; rb.textContent = '기록 지우기'; }, 4000); return; }
    try{ localStorage.removeItem('tm-xp'); localStorage.removeItem('tm-progress'); }catch(err){}
    arm = false; rb.textContent = '기록 지우기'; msg.textContent = '지웠어요.'; render();
  });
}
window.TM_INIT = (window.TM_INIT || []).concat([init]);
})();
