/* 표지 대체 그림: GPT 그림(art/gen/cover_chNN.webp)이 오기 전까지 픽셀 풍경을 그린다 */
(function(){
'use strict';
function paint(cv){
  var n = +cv.getAttribute('data-cover'), W = cv.width, H = cv.height, x = cv.getContext('2d'), r = TM.rng(1000 + n);
  var part = n === 0 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : 3;
  var sky = [['#f4b37a', '#f7d7a0', '#a8d4f0'], ['#f4b37a', '#f7d7a0', '#a8d4f0'], ['#0b1630', '#152a4d', '#1f3d5c'], ['#2a1f4a', '#3d2f6b', '#6a5aa0']][part];
  for(var i = 0; i < 3; i++){ x.fillStyle = sky[i]; x.fillRect(0, i * H / 6, W, H / 6 + 1); }
  x.fillStyle = sky[2]; x.fillRect(0, H / 2, W, H / 2);
  /* 해 둘 (이세계) */
  if(part !== 2){ x.fillStyle = '#fff3c4'; x.fillRect(W * .72, H * .12, 14, 14); x.fillStyle = '#ffd6a0'; x.fillRect(W * .8, H * .2, 8, 8); }
  else { for(var s = 0; s < 40; s++){ x.fillStyle = '#ffffff' + (r() > .5 ? 'cc' : '66'); x.fillRect(Math.floor(r() * W), Math.floor(r() * H * .4), 1, 1); } x.fillStyle = '#e8f0ff'; x.fillRect(W * .15, H * .1, 10, 10); }
  /* 먼 산 */
  var hill = function(base, amp, col, step){ x.fillStyle = col; var y = base; for(var px = 0; px < W; px += step){ y += (r() - .5) * amp; y = Math.max(H * .25, Math.min(H * .8, y)); x.fillRect(px, Math.floor(y), step, H - Math.floor(y)); } };
  if(part === 1 || part === 0){ hill(H * .45, 10, '#7a6b8f', 4); hill(H * .58, 8, '#5b7a52', 3); }
  if(part === 2){ hill(H * .5, 6, '#14301f', 3); for(var t = 0; t < 26; t++){ var tx = Math.floor(r() * W), th = 20 + r() * 40; x.fillStyle = '#0d2417'; x.fillRect(tx, H - th - 10, 6, th); x.fillStyle = '#1c4a2c'; x.fillRect(tx - 8, H - th - 22, 22, 18); } for(var v = 0; v < 30; v++){ x.fillStyle = r() > .5 ? '#7fd1a8' : '#c8ffe4'; x.fillRect(Math.floor(r() * W), Math.floor(H * .45 + r() * H * .5), 2, 2); } }
  if(part === 3){ hill(H * .62, 4, '#2c2546', 3); for(var b = 0; b < 14; b++){ var bx = Math.floor(b * W / 14 + r() * 6), bh = 30 + r() * (H * .45), bw = 12 + r() * 10; x.fillStyle = '#1b1636'; x.fillRect(bx, H - bh, bw, bh); x.fillStyle = '#c9a227'; for(var wy = H - bh + 6; wy < H - 8; wy += 9) if(r() > .45) x.fillRect(bx + 3, wy, 3, 4); } }
  /* 강 + 물레방아 (1장 계열) */
  if(part === 1 || part === 0){ x.fillStyle = '#4f8fc0'; x.fillRect(0, H * .78, W, H * .1); x.fillStyle = '#8fd0ff'; for(var w = 0; w < 30; w++) x.fillRect(Math.floor(r() * W), Math.floor(H * .8 + r() * H * .06), 4, 1);
    var cx = W * .3, cy = H * .7, R = H * .14; x.fillStyle = '#6b4a2b'; x.fillRect(cx - 2, cy - R, 4, R * 2); x.fillRect(cx - R, cy - 2, R * 2, 4);
    x.strokeStyle = '#8b5a2b'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#9b6b3a'; x.fillRect(cx + R * .3, cy - R * 1.2, R * 1.4, R * .9); x.fillStyle = '#c0392b'; x.fillRect(cx + R * .2, cy - R * 1.45, R * 1.6, R * .3); }
  /* 바닥 */
  x.fillStyle = part === 3 ? '#3a3352' : part === 2 ? '#0a1a10' : '#6f8f4a'; x.fillRect(0, H * .9, W, H * .1);
  /* 장 번호 깃발 */
  if(n > 0){ x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(8, 8, 74, 18); x.fillStyle = '#f1c84a'; x.font = '12px Galmuri11, monospace'; x.fillText('CHAPTER ' + n, 13, 21); }
}
window.TM_INIT = (window.TM_INIT || []).concat([function(){ TM.$$('canvas[data-cover]').forEach(paint); }]);
})();
