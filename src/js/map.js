/* 세계지도: 시드 고정 픽셀 타일로 그리는 테크노마기아 대륙 + 12개 퀘스트 지점 */
(function(){
'use strict';
function init(){
  var wrap = TM.$('#world'); if(!wrap) return;
  var DATA = JSON.parse(document.getElementById('map-data').textContent);
  var cv = TM.$('canvas', wrap), x = cv.getContext('2d'), T = 12, CW = cv.width / T, CH = cv.height / T, r = TM.rng(2026);
  /* 값 잡음 */
  var G = []; for(var i = 0; i < 12 * 12; i++) G.push(r());
  function vn(u, v){ var gx = u * 10, gy = v * 10, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    var g = function(a, b){ return G[((a % 12) + 12) % 12 + (((b % 12) + 12) % 12) * 12]; };
    var s = function(t){ return t * t * (3 - 2 * t); };
    var a = g(x0, y0) + (g(x0 + 1, y0) - g(x0, y0)) * s(fx), b = g(x0, y0 + 1) + (g(x0 + 1, y0 + 1) - g(x0, y0 + 1)) * s(fx); return a + (b - a) * s(fy); }
  var tile = [];
  for(var ty = 0; ty < CH; ty++){ tile.push([]); for(var tx = 0; tx < CW; tx++){
    var u = tx / CW, v = ty / CH, dx = (u - .5) / .52, dy = (v - .5) / .56, d = Math.sqrt(dx * dx + dy * dy) + (vn(u, v) - .5) * .35;
    var t = d > 1 ? 'sea' : d > .93 ? 'sand' : 'grass';
    if(t === 'grass'){
      if(v < .56 && u < .47){ var m = vn(u * 1.7 + 3, v * 1.7); t = m > .58 ? 'mount' : m > .5 ? 'hill' : 'grass'; }
      else if(v < .56 && u >= .5){ var f = vn(u * 1.9 + 7, v * 1.9 + 2); t = f > .42 ? 'tree' : 'grass'; }
      else if(v >= .6){ var c = vn(u * 2.2 + 5, v * 2.2 + 9); t = c > .55 ? 'house' : 'stone'; }
    }
    tile[ty].push(t);
  } }
  /* 강 하나 (산맥 → 바다) */
  var rx = Math.floor(CW * .1), ry = 0;
  for(var k = 0; k < CH; k++){ ry = k; rx += Math.round((r() - .45) * 2); if(rx >= 0 && rx < CW && tile[ry][rx] !== 'sea') tile[ry][rx] = 'river'; }
  var COL = {sea:['#1d4f86','#2a62a0'], sand:['#d8c48a','#c9b373'], grass:['#5d9b3f','#6aa84a'], hill:['#7f9a4a','#8ca957'], mount:['#7a7488','#8e889c'], tree:['#2f6b3a','#245a2f'], stone:['#76708a','#827c96'], house:['#76708a','#827c96'], river:['#3f86c8','#5aa0de']};
  for(ty = 0; ty < CH; ty++) for(tx = 0; tx < CW; tx++){
    var tt = tile[ty][tx], px = tx * T, py = ty * T, cc = COL[tt];
    x.fillStyle = cc[(tx + ty) % 2]; x.fillRect(px, py, T, T);
    if(tt === 'sea' && r() < .08){ x.fillStyle = '#7fb6e8'; x.fillRect(px + 3, py + 5, 5, 1); }
    if(tt === 'grass' && r() < .2){ x.fillStyle = '#4c8a30'; x.fillRect(px + 4, py + 6, 1, 2); x.fillRect(px + 7, py + 4, 1, 2); }
    if(tt === 'mount'){ x.fillStyle = '#5a5468'; x.beginPath(); x.moveTo(px, py + T); x.lineTo(px + T / 2, py + 1); x.lineTo(px + T, py + T); x.fill(); x.fillStyle = '#f2f2f8'; x.fillRect(px + T / 2 - 2, py + 2, 4, 3); }
    if(tt === 'tree'){ x.fillStyle = '#163d20'; x.fillRect(px + 2, py + 2, 8, 7); x.fillStyle = '#4a2e1a'; x.fillRect(px + 5, py + 9, 2, 3); if(r() < .05){ x.fillStyle = '#c8ffe4'; x.fillRect(px + 5, py + 4, 2, 2); } }
    if(tt === 'house'){ x.fillStyle = '#c4b8a0'; x.fillRect(px + 2, py + 5, 8, 6); x.fillStyle = '#3a4f8a'; x.fillRect(px + 1, py + 2, 10, 4); x.fillStyle = '#ffd166'; x.fillRect(px + 5, py + 7, 2, 2); }
    if(tt === 'stone' && r() < .3){ x.fillStyle = '#625d75'; x.fillRect(px, py + 6, T, 1); }
  }
  /* 길 */
  x.strokeStyle = '#d9b77a'; x.lineWidth = 4; x.setLineDash([6, 5]); x.beginPath();
  DATA.chapters.forEach(function(c, i){ var X = c.x * cv.width, Y = c.y * cv.height; if(i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.stroke(); x.setLineDash([]);
  /* 지역 이름 */
  DATA.regions.forEach(function(g){ wrap.appendChild(TM.el('div', {'class':'rlabel', style:'left:' + (g.x * 100) + '%;top:' + (g.y * 100) + '%', text:g.name})); });
  /* 퀘스트 지점 */
  var prog = TM.progress(), panel = TM.$('#qpanel'), last = 0;
  DATA.chapters.forEach(function(c){
    var done = !!prog.chapters['ch' + (c.n < 10 ? '0' : '') + c.n]; if(done) last = c.n;
    var b = TM.el('button', {'class':'node boss' + (done ? ' done' : ''), type:'button', style:'left:' + (c.x * 100) + '%;top:' + (c.y * 100) + '%', 'aria-label': c.n + '장 ' + c.title, text:c.n});
    b.addEventListener('click', function(){ select(c, b); });
    wrap.appendChild(b); c.btn = b;
  });
  var party = TM.el('div', {'class':'party pf pf-haru-E13', 'aria-hidden':'true'}); wrap.appendChild(party);
  function moveParty(c){ party.style.left = (c.x * 100) + '%'; party.style.top = (c.y * 100) + '%'; }
  function select(c, b){
    TM.$$('.node', wrap).forEach(function(n){ n.classList.remove('sel'); }); b.classList.add('sel'); moveParty(c);
    var done = !!prog.chapters['ch' + (c.n < 10 ? '0' : '') + c.n];
    var stars = ''; for(var s = 0; s < c.star; s++) stars += '★';
    var links = c.url ? '<a class="btn gold" href="' + c.url + '">퀘스트 시작 ▶</a>' : '<span class="btn" aria-disabled="true">준비 중 — 곧 열려요</span>';
    var pages = c.pages.map(function(p){ return c.url ? '<a href="' + c.dir + '/' + p[0] + '.html">' + p[0].split('_')[0] + ' ' + p[1] + '</a>' : '<span>' + p[0].split('_')[0] + ' ' + p[1] + '</span>'; }).join(' · ');
    panel.innerHTML = '<div class="kicker">' + c.guild + ' · ' + c.spot + (done ? ' · <b style="color:var(--ok)">CLEAR</b>' : '') + '</div>' +
      '<h2>' + c.n + '장 ' + c.title + '</h2><p class="small">난이도 <b style="color:var(--gold)">' + stars + '</b> · 보스 <b style="color:var(--bad)">' + c.boss + '</b> · ' + c.pages.length + '개 방</p>' +
      '<p class="lead">' + c.q + '</p><p class="small">' + pages + '</p><p>' + links + '</p>';
  }
  var cur = DATA.chapters[Math.min(last, DATA.chapters.length - 1)];
  select(cur, cur.btn);
  var cl = TM.$('#clearCount'); if(cl) cl.textContent = Object.keys(prog.chapters).length;
  /* 캐릭터 표정 버튼 */
  TM.$$('.cast .ex button').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.closest('.c').querySelector('.pf'); TM.face(p, btn.getAttribute('data-who'), btn.getAttribute('data-e')); }); });
}
window.TM_INIT = (window.TM_INIT || []).concat([init]);
})();
