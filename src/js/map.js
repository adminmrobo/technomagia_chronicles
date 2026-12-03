/* 세계지도 → 지역 지도: 시드 고정 픽셀 타일 대륙, 안개, 랜드마크, 귀환의 문, 파티 말, 그림자 X1 */
(function(){
'use strict';
var REG = {1:{x:0, y:0, w:.55, name:'톱니 산맥', guild:'기계공방 길드', lx:.22, ly:.06},
           2:{x:.45, y:0, w:.55, name:'신경 숲', guild:'생명마법 학파', lx:.74, ly:.06},
           3:{x:.3, y:.42, w:.58, name:'대서고 도시', guild:'언어주문사 협회', lx:.5, ly:.95}};
var GATE = {x:.5, y:.52};
var FOG = {2:{x:.5, y:0, w:.5, h:.46}, 3:{x:0, y:.6, w:1, h:.4}};
function chid(n){ return 'ch' + (n < 10 ? '0' : '') + n; }

function paintWorld(cv, D){
  var x = cv.getContext('2d'), T = 12, CW = cv.width / T, CH = cv.height / T, r = TM.rng(2026);
  var G = []; for(var i = 0; i < 144; i++) G.push(r());
  function vn(u, v){ var gx = u * 10, gy = v * 10, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    var g = function(a, b){ return G[((a % 12) + 12) % 12 + (((b % 12) + 12) % 12) * 12]; }, s = function(t){ return t * t * (3 - 2 * t); };
    var a = g(x0, y0) + (g(x0 + 1, y0) - g(x0, y0)) * s(fx), b = g(x0, y0 + 1) + (g(x0 + 1, y0 + 1) - g(x0, y0 + 1)) * s(fx); return a + (b - a) * s(fy); }
  var tile = [], ty, tx;
  for(ty = 0; ty < CH; ty++){ tile.push([]); for(tx = 0; tx < CW; tx++){
    var u = tx / CW, v = ty / CH, dx = (u - .5) / .52, dy = (v - .5) / .56, d = Math.sqrt(dx * dx + dy * dy) + (vn(u, v) - .5) * .35;
    var t = d > 1 ? 'sea' : d > .93 ? 'sand' : 'grass';
    if(t === 'grass'){
      if(Math.abs(u - GATE.x) < .05 && Math.abs(v - GATE.y) < .06) t = 'plaza';
      else if(v < .56 && u < .47){ var m = vn(u * 1.7 + 3, v * 1.7); t = m > .58 ? 'mount' : m > .5 ? 'hill' : 'grass'; }
      else if(v < .56 && u >= .5){ t = vn(u * 1.9 + 7, v * 1.9 + 2) > .42 ? 'tree' : 'grass'; }
      else if(v >= .6){ t = vn(u * 2.2 + 5, v * 2.2 + 9) > .55 ? 'house' : 'stone'; }
    }
    tile[ty].push(t);
  } }
  var rx = Math.floor(CW * .1);
  for(var k = 0; k < CH; k++){ rx += Math.round((r() - .45) * 2); if(rx >= 0 && rx < CW && tile[k][rx] !== 'sea') tile[k][rx] = 'river'; }
  var COL = {sea:['#2a64a6','#3170b4'], sand:['#e6d39a','#dcc888'], grass:['#6fae4c','#79b856'], hill:['#8fae58','#99b862'], mount:['#8c86a0','#9a94ae'],
             tree:['#3d8048','#357540'], stone:['#9a94ab','#a49eb5'], house:['#9a94ab','#a49eb5'], river:['#4a92d6','#61a6e6'], plaza:['#cfc2a4','#d8cbae']};
  for(ty = 0; ty < CH; ty++) for(tx = 0; tx < CW; tx++){
    var tt = tile[ty][tx], px = tx * T, py = ty * T, cc = COL[tt];
    x.fillStyle = cc[(tx + ty) % 2]; x.fillRect(px, py, T, T);
    if(tt === 'sea' && r() < .08){ x.fillStyle = '#9cc8f0'; x.fillRect(px + 3, py + 5, 5, 1); }
    if(tt === 'grass' && r() < .2){ x.fillStyle = '#5a9a3a'; x.fillRect(px + 4, py + 6, 1, 2); x.fillRect(px + 7, py + 4, 1, 2); }
    if(tt === 'mount'){ x.fillStyle = '#6b6580'; x.beginPath(); x.moveTo(px, py + T); x.lineTo(px + T / 2, py + 1); x.lineTo(px + T, py + T); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(px + T / 2 - 2, py + 2, 4, 3); }
    if(tt === 'tree'){ x.fillStyle = '#1f5a2c'; x.fillRect(px + 2, py + 2, 8, 7); x.fillStyle = '#5a3a22'; x.fillRect(px + 5, py + 9, 2, 3); if(r() < .06){ x.fillStyle = '#c8ffe4'; x.fillRect(px + 5, py + 4, 2, 2); } }
    if(tt === 'house'){ x.fillStyle = '#efe6d2'; x.fillRect(px + 2, py + 5, 8, 6); x.fillStyle = '#3b5bc4'; x.fillRect(px + 1, py + 2, 10, 4); x.fillStyle = '#ffcc33'; x.fillRect(px + 5, py + 7, 2, 2); }
    if(tt === 'stone' && r() < .3){ x.fillStyle = '#857f97'; x.fillRect(px, py + 6, T, 1); }
  }
  /* 길: 1→12, 그리고 각 지역 끝 → 귀환의 문 */
  var W = cv.width, H = cv.height;
  x.strokeStyle = '#7a5a2a'; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath();
  D.chapters.forEach(function(c, i){ if(i) x.lineTo(c.x * W, c.y * H); else x.moveTo(c.x * W, c.y * H); }); x.stroke();
  x.strokeStyle = '#e6c88a'; x.lineWidth = 3; x.setLineDash([6, 4]); x.stroke(); x.setLineDash([]);
  x.strokeStyle = '#b48ae6'; x.lineWidth = 3; x.setLineDash([3, 5]); x.beginPath(); x.moveTo(D.chapters[11].x * W, D.chapters[11].y * H); x.lineTo(GATE.x * W, GATE.y * H); x.stroke(); x.setLineDash([]);
  /* 랜드마크 아이콘 (그림이 오기 전 대체) */
  D.chapters.forEach(function(c){ icon(x, c.n, c.x * W, c.y * H - 26); });
}
function icon(x, n, cx, cy){
  var P = function(c, a, b, w, h){ x.fillStyle = c; x.fillRect(Math.round(cx + a), Math.round(cy + b), w, h); };
  P('rgba(0,0,0,.25)', -11, 9, 24, 3);
  switch(n){
    case 1: x.strokeStyle = '#6b4a2b'; x.lineWidth = 3; x.beginPath(); x.arc(cx - 4, cy, 8, 0, 7); x.stroke(); P('#9b6b3a', 2, -8, 10, 9); P('#c0392b', 0, -11, 14, 4); break;
    case 2: P('#8b5a2b', -1, -9, 2, 16); P('#c9a227', -10, -6, 20, 2); P('#c9a227', -11, -4, 6, 3); P('#c9a227', 5, -2, 6, 3); break;
    case 3: P('#7a7488', -10, -2, 20, 10); P('#8e889c', -6, -8, 12, 7); P('#ffffff', -2, -10, 4, 3); P('rgba(255,255,255,.6)', -12, 2, 24, 3); break;
    case 4: P('#8b5a2b', -1, -6, 2, 14); P('#d9b77a', -6, -9, 12, 5); P('#c0392b', -3, -8, 6, 2); P('#8b5a2b', -8, -2, 16, 2); break;
    case 5: P('#a49eb5', -10, -6, 20, 14); P('#857f97', -10, -10, 4, 4); P('#857f97', 6, -10, 4, 4); P('#5b3a1a', -3, 2, 6, 6); P('#ffcc33', -1, -4, 2, 2); break;
    case 6: P('#2f6b3a', -9, -9, 18, 16); P('#c8ffe4', -6, -6, 2, 2); P('#c8ffe4', 3, -2, 2, 2); P('#7fd1a8', -2, 2, 2, 2); break;
    case 7: P('#5a5468', -11, -8, 22, 16); P('#1b1630', -5, -2, 10, 10); P('#b48ae6', -2, 1, 4, 2); break;
    case 8: P('#c9a227', -10, -9, 20, 16); P('#9cd2ff', -7, -6, 14, 10); P('#ffffff', -4, -4, 3, 2); break;
    case 9: P('#8b5a2b', -8, -4, 16, 11); P('#5b3a1a', -10, -9, 20, 5); P('#e04848', -12, 3, 24, 2); break;
    case 10: P('#efe6d2', -9, -9, 18, 16); P('#3b5bc4', -9, -9, 18, 4); P('#1b2340', -5, -2, 3, 2); P('#1b2340', 1, -2, 3, 2); P('#1b2340', -5, 2, 9, 1); break;
    case 11: P('#efe6d2', -11, -6, 22, 14); P('#3b5bc4', -13, -10, 26, 5); P('#ffcc33', -6, -2, 3, 8); P('#ffcc33', -1, -2, 3, 8); P('#ffcc33', 4, -2, 3, 8); break;
    case 12: P('#3a2f52', -10, -9, 20, 16); P('#c9a227', -10, -2, 20, 2); P('#c9a227', -1, -9, 2, 16); P('#ffcc33', -2, -3, 4, 4); break;
  }
}
function init(){
  var wrap = TM.$('#world'); if(!wrap) return;
  var D = JSON.parse(document.getElementById('map-data').textContent);
  var view = TM.$('canvas', wrap), vx = view.getContext('2d'), W = view.width, H = view.height;
  var off = document.createElement('canvas'); off.width = W; off.height = H; paintWorld(off, D);
  var prog = TM.progress(), done = function(n){ return !!prog.chapters[chid(n)]; };
  var open = {1:true, 2:done(5) || done(6), 3:done(9) || done(10)};
  var panel = TM.$('#qpanel'), crumbs = TM.$('#mapcrumbs'), cur = 0, selN = null;
  /* 랜드마크 그림(art/gen/landmark_chNN.webp)이 있으면 덧붙임 */
  var lmImgs = {}; (D.landmarks || []).forEach(function(l){ var im = new Image(); im.src = l.src; lmImgs[l.n] = im; im.onload = function(){ draw(); }; });
  function fog(ctx, box, sx, sy, sw, sh){
    for(var k in FOG){ if(open[k]) continue; var g = FOG[k];
      var X0 = (g.x - sx) / sw * W, Y0 = (g.y - sy) / sh * H, X1 = (g.x + g.w - sx) / sw * W, Y1 = (g.y + g.h - sy) / sh * H;
      ctx.fillStyle = 'rgba(236,240,248,.72)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      var rr = TM.rng(+k * 7); for(var i = 0; i < 260; i++){ ctx.fillStyle = 'rgba(255,255,255,' + (.25 + rr() * .4) + ')'; ctx.fillRect(X0 + rr() * (X1 - X0), Y0 + rr() * (Y1 - Y0), 6 + rr() * 18, 3 + rr() * 6); }
    }
  }
  function box(){ return cur ? {x:REG[cur].x, y:REG[cur].y, w:REG[cur].w, h:REG[cur].w} : {x:0, y:0, w:1, h:1}; }
  function draw(){
    var b = box(); vx.imageSmoothingEnabled = false;
    vx.clearRect(0, 0, W, H); vx.drawImage(off, b.x * W, b.y * H, b.w * W, b.h * H, 0, 0, W, H);
    vx.imageSmoothingEnabled = true; for(var n in lmImgs){ var im = lmImgs[n], c = D.chapters[n - 1]; if(im.complete && im.naturalWidth){ var s = W * .1 / Math.sqrt(b.w); vx.drawImage(im, (c.x - b.x) / b.w * W - s / 2, (c.y - b.y) / b.h * H - s * .82, s, s); } } vx.imageSmoothingEnabled = false;
    fog(vx, b, b.x, b.y, b.w, b.h);
    TM.$$('.node, .rlabel, .gate, .shadowx', wrap).forEach(function(e){
      var ex = +e.getAttribute('data-x'), ey = +e.getAttribute('data-y'), rg = +e.getAttribute('data-r') || 0;
      var vis = e.classList.contains('rlabel') ? !cur : e.classList.contains('gate') || e.classList.contains('shadowx') ? !cur : (!cur || rg === cur);
      e.style.display = vis ? '' : 'none';
      e.style.left = ((ex - b.x) / b.w * 100) + '%'; e.style.top = ((ey - b.y) / b.h * 100) + '%';
    });
    wrap.classList.toggle('zoomed', !!cur);
    crumbs.innerHTML = cur ? '<a href="#map">세계지도</a> › ' + REG[cur].name + ' · ' + REG[cur].guild + (open[cur] ? '' : ' <span class="small">(안개 속)</span>') : '세계지도 — 테크노마기아';
    TM.$$('[data-goto]').forEach(function(b2){ b2.setAttribute('aria-pressed', +b2.getAttribute('data-goto') === cur); });
    if(selN) moveParty(D.chapters[selN - 1]);
  }
  /* 지역 이름표 */
  for(var k in REG){ (function(k){ var g = REG[k];
    var lb = TM.el('button', {'class':'rlabel', type:'button', 'data-x':g.lx, 'data-y':g.ly, text:(open[k] ? '' : '☁ ') + g.name + ' ▸'});
    lb.addEventListener('click', function(){ go(+k); }); wrap.appendChild(lb); })(k); }
  /* 퀘스트 지점 */
  D.chapters.forEach(function(c){
    var cls = 'node' + (done(c.n) ? ' done' : '') + (open[c.part] ? '' : ' locked');
    var b = TM.el('button', {'class':cls, type:'button', 'data-x':c.x, 'data-y':c.y, 'data-r':c.part, 'aria-label':c.n + '장 ' + c.title}, [TM.el('span', {text:(done(c.n) ? '✓' : c.n)}), TM.el('span', {'class':'lm', text:c.spot})]);
    b.addEventListener('click', function(){ select(c); }); wrap.appendChild(b); c.btn = b;
  });
  /* 귀환의 문 */
  var all = D.chapters.every(function(c){ return done(c.n); });
  var gate = TM.el('button', {'class':'gate' + (all ? '' : ' lock'), type:'button', 'data-x':GATE.x, 'data-y':GATE.y, 'aria-label':'귀환의 문'});
  gate.addEventListener('click', function(){
    TM.$$('.node', wrap).forEach(function(n){ n.classList.remove('sel'); });
    panel.innerHTML = '<div class="kicker">대륙 한가운데 · 에필로그</div><h2>귀환의 문</h2><p class="lead">' + (all ? '열두 보스를 모두 넘었다. 문이 보랏빛으로 빛난다.' : '문은 아직 닫혀 있다. “스스로 배우는 마법 기계”를 완성해야 열린다.') +
      '</p><p class="small">클리어 ' + D.chapters.filter(function(c){ return done(c.n); }).length + ' / 12</p><p>' + (all ? '<span class="btn">에필로그 (준비 중)</span>' : '<span class="btn" aria-disabled="true">잠김 🔒</span>') + '</p>';
  }); wrap.appendChild(gate);
  /* 그림자 X1 */
  var rr = TM.rng(Date.now() % 9973), spots = [[.33, .56], [.62, .5], [.12, .62], [.86, .52], [.48, .3]], sp = spots[Math.floor(rr() * spots.length)];
  var sx = TM.el('button', {'class':'shadowx pf pf-x1-E13', type:'button', 'data-x':sp[0], 'data-y':sp[1], 'aria-label':'그림자'});
  sx.addEventListener('click', function(){ panel.innerHTML = '<div class="kicker">???</div><h2>그림자 방랑자</h2><p class="lead">……</p><p class="small">누군가 멀리서 파티를 지켜보고 있다. 다시 오면 다른 곳에 있을지도 모른다.</p>'; sx.remove(); });
  wrap.appendChild(sx);
  var party = TM.el('div', {'class':'party pf pf-haru-E13', 'aria-hidden':'true'}); wrap.appendChild(party);
  function moveParty(c){ var b = box(); party.style.display = (!cur || c.part === cur) ? '' : 'none'; party.style.left = ((c.x - b.x) / b.w * 100) + '%'; party.style.top = ((c.y - b.y) / b.h * 100) + '%'; }
  function select(c){
    selN = c.n; TM.$$('.node', wrap).forEach(function(n){ n.classList.remove('sel'); }); c.btn.classList.add('sel'); moveParty(c);
    var stars = ''; for(var s = 0; s < c.star; s++) stars += '★';
    var links = c.url ? '<a class="btn gold" href="' + c.url + '">퀘스트 시작 ▶</a>' : '<span class="btn" aria-disabled="true">준비 중 — 곧 열려요</span>';
    var pages = c.pages.map(function(p){ return c.url ? '<a href="' + c.dir + '/' + p[0] + '.html">' + p[0].split('_')[0] + ' ' + p[1] + '</a>' : '<span>' + p[0].split('_')[0] + ' ' + p[1] + '</span>'; }).join(' · ');
    panel.innerHTML = '<div class="kicker">' + c.guild + ' · ' + c.spot + (done(c.n) ? ' · <b style="color:var(--ok)">CLEAR ✓</b>' : '') + (open[c.part] ? '' : ' · ☁ 안개 속') + '</div>' +
      '<h2>' + c.n + '장 ' + c.title + '</h2><p class="small">난이도 <b style="color:var(--gold)">' + stars + '</b> · 보스 <b style="color:var(--bad)">' + c.boss + '</b> · 방 ' + c.pages.length + '개</p>' +
      '<p class="lead">' + c.q + '</p><p class="small">' + pages + '</p><p>' + links + '</p>' +
      (open[c.part] ? '' : '<p class="small">앞 지역을 다 돌기 전이라 안개가 끼어 있어요. 그래도 들어가 볼 수 있어요.</p>');
  }
  function go(r){ cur = r; draw(); if(r){ var first = D.chapters.filter(function(c){ return c.part === r; })[0]; select(first); } }
  TM.$$('[data-goto]').forEach(function(b2){ b2.addEventListener('click', function(){ var r = +b2.getAttribute('data-goto'); history.replaceState(null, '', r ? '#region-' + r : '#map'); go(r); }); });
  function fromHash(){ var m = location.hash.match(/region-(\d)/); go(m ? +m[1] : 0); }
  window.addEventListener('hashchange', fromHash);
  var last = 0; D.chapters.forEach(function(c){ if(done(c.n)) last = c.n; });
  fromHash(); select(D.chapters[Math.min(last, 11)]);
  var cl = TM.$('#clearCount'); if(cl) cl.textContent = Object.keys(prog.chapters).length;
  TM.$$('.cast .ex button').forEach(function(btn){ btn.addEventListener('click', function(){ var p = btn.closest('.c').querySelector('.pf'); TM.face(p, btn.getAttribute('data-who'), btn.getAttribute('data-e')); }); });
}
window.TM_INIT = (window.TM_INIT || []).concat([init]);
})();
