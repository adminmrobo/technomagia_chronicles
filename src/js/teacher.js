/* 교사용 집계 — 학생들이 내보낸 모험 일지 기록(JSON)을 브라우저 안에서만 읽어 표로 만든다 */
(function(){
'use strict';
var SITE = JSON.parse(document.getElementById('tm-site').textContent), LV = TM.LV, TITLES = TM.TITLES;
function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }
function level(x){ var l = 1; for(var i = 0; i < LV.length; i++) if(x >= LV[i]) l = i + 1; return l; }
function summarize(name, d){
  var s = d.xp || {}, got = s.got || {}, quiz = s.quiz || {}, boss = s.boss || {}, r = {name:name, xp:s.xp || 0, read:0, lab:0, q:0, qt:0, qa:0, f:0, ch:[]};
  SITE.chapters.forEach(function(c){
    var res = null;
    c.pages.forEach(function(p){
      var pid = c.dir + '/' + p.id;
      if(got['read:' + pid]) r.read++;
      for(var i = 0; i < 8; i++) if(got['lab:' + pid + ':' + i]) r.lab++;
      for(var j = 1; j <= p.q; j++){ if(got['quiz:' + pid + ':q' + j]) r.q++; var v = quiz[pid + ':q' + j]; if(v != null){ r.qt++; if(v) r.qa++; } }
      if(boss[pid]) res = boss[pid];
    });
    if(res === 'F') r.f++;
    r.ch.push(res);
  });
  r.lv = level(r.xp); return r;
}
var ROWS = [];
function render(){
  var tot = {r:0, q:0}; SITE.chapters.forEach(function(c){ c.pages.forEach(function(p){ tot.r++; tot.q += p.q; }); });
  var sym = function(x){ return x === 'F' ? '●' : (x === 'D' || x === 'C') ? '◐' : (x === 'R' || x === 'X') ? '○' : '·'; };
  var h = '<tr><th>학생</th><th>레벨</th><th>경험치</th><th>읽은 방</th><th>실습</th><th>맞힌 퀴즈</th><th>정답률</th><th>보스</th>' + SITE.chapters.map(function(c){ return '<th>' + c.n + '</th>'; }).join('') + '</tr>';
  ROWS.sort(function(a, b){ return a.name < b.name ? -1 : 1; }).forEach(function(r){
    h += '<tr><td><b>' + esc(r.name) + '</b></td><td>Lv.' + r.lv + ' <span class="small">' + TITLES[r.lv - 1] + '</span></td><td>' + r.xp + '</td><td>' + r.read + '/' + tot.r + '</td><td>' + r.lab + '</td><td>' + r.q + '/' + tot.q + '</td><td>' + (r.qt ? Math.round(r.qa / r.qt * 100) + '%' : '—') + '</td><td>' + r.f + '/12</td>'
      + r.ch.map(function(x){ return '<td title="' + (x || '도전 전') + '">' + sym(x) + '</td>'; }).join('') + '</tr>';
  });
  if(ROWS.length){
    var avg = function(k){ return Math.round(ROWS.reduce(function(t, r){ return t + r[k]; }, 0) / ROWS.length * 10) / 10; };
    h += '<tr><td><b>평균 (' + ROWS.length + '명)</b></td><td></td><td>' + avg('xp') + '</td><td>' + avg('read') + '</td><td>' + avg('lab') + '</td><td>' + avg('q') + '</td><td></td><td>' + avg('f') + '</td>'
      + SITE.chapters.map(function(c, i){ return '<td class="small">' + ROWS.filter(function(r){ return r.ch[i] === 'F'; }).length + '</td>'; }).join('') + '</tr>';
  }
  TM.$('#tt').innerHTML = h; TM.$('#tcsv').disabled = !ROWS.length;
}
function init(){
  var msg = TM.$('#tmsg');
  TM.$('#tf').addEventListener('change', function(e){
    var files = [].slice.call(e.target.files), left = files.length, bad = [];
    files.forEach(function(f){
      var rd = new FileReader();
      rd.onload = function(){
        try{ var d = JSON.parse(rd.result); if(!d.xp || typeof d.xp.xp !== 'number') throw 0;
          var nm = f.name.replace(/\.json$/i, ''); ROWS = ROWS.filter(function(r){ return r.name !== nm; }); ROWS.push(summarize(nm, d)); }
        catch(err){ bad.push(f.name); }
        if(--left === 0){ render(); msg.textContent = '학생 ' + ROWS.length + '명' + (bad.length ? ' · 읽지 못한 파일: ' + bad.join(', ') : ''); }
      };
      rd.readAsText(f);
    });
  });
  TM.$('#tcsv').addEventListener('click', function(){
    var head = ['학생', '레벨', '경험치', '읽은 방', '실습', '맞힌 퀴즈', '처음 답 정답(분자)', '처음 답 정답(분모)', '보스 격파'].concat(SITE.chapters.map(function(c){ return c.n + '장 보스'; }));
    var lines = [head].concat(ROWS.map(function(r){ return [r.name, r.lv, r.xp, r.read, r.lab, r.q, r.qa, r.qt, r.f].concat(r.ch.map(function(x){ return x || ''; })); }));
    TM.download('technomagia_class.csv', '﻿' + lines.map(function(l){ return l.map(function(v){ return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n'), 'text/csv');
  });
}
window.TM_INIT = (window.TM_INIT || []).concat([init]);
})();
