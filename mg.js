// Maths Girls: self-check quizzes and progress ticks.
// Progress is kept only in this browser (localStorage). No names, no accounts, nothing is sent anywhere.
(function () {
  var KEY = 'mg-done';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function setDone(slug, on) { var d = load(); if (on) d[slug] = Date.now(); else delete d[slug]; save(d); }
  function isDone(slug) { return !!load()[slug]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = '.quiz{background:#f3f7ff;border:2px solid #9db7ea;border-radius:16px;padding:8px 18px 14px;margin:30px 0}' +
    '.quiz h2{border:0!important;margin:8px 0 2px!important;padding:0!important;color:#2a4a9a}.quiz .qsub{margin:0 0 10px;font-size:15px;color:#4a5a7a}' +
    '.qq{background:#fff;border:1px solid #d3def5;border-radius:12px;padding:10px 14px;margin:10px 0;color:#1f2a4b}.qq p{margin:4px 0 8px}' +
    '.qq .hl{display:inline-block;font-size:12px;font-weight:700;background:#ffe3ef;color:#b0306a;border-radius:999px;padding:1px 8px;margin-left:6px}' +
    '.qq input[type=text]{font:17px system-ui,sans-serif;padding:7px 10px;border:1px solid #b9c8e8;border-radius:8px;width:min(240px,60vw)}' +
    '.qq label{display:block;padding:4px 0;cursor:pointer}.qq button{font:600 15px system-ui,sans-serif;border:0;border-radius:999px;padding:8px 16px;margin:6px 6px 0 0;cursor:pointer;background:#2a4a9a;color:#fff}' +
    '.qq button.sec{background:#e6edfb;color:#2a4a9a}.qq .res{font-weight:700;margin:8px 0 0}.qq .res.ok{color:#1f7a4d}.qq .res.no{color:#b0306a}' +
    '.qq .sol{display:none;margin-top:8px;font-family:"Patrick Hand","Comic Sans MS",cursive;font-size:21px;line-height:34px;color:#1f2a6b;background:#fffdf6 linear-gradient(#d7e3f5 1px,transparent 1px) 0 33px/100% 34px;border:1px solid #e6dcc8;border-radius:10px;padding:0 12px}' +
    '.qq .sol.show{display:block}.qq .sol .n{font-size:16px;color:#c2417a;margin-left:12px}' +
    '.quiz .score{font-weight:700;margin:12px 0 4px;color:#2a4a9a}.quiz .donebtn{font:600 15px system-ui,sans-serif;border:2px solid #1f7a4d;background:#fff;color:#1f7a4d;border-radius:999px;padding:7px 16px;cursor:pointer}' +
    '.quiz .donebtn.on{background:#1f7a4d;color:#fff}.donetag{display:inline-block;background:#e3f5ea;color:#1f7a4d;border-radius:999px;padding:2px 10px;font-weight:700;font-size:13px;margin-left:6px}' +
    '.mgprog{margin:10px 0 0;font-weight:600;color:#1f7a4d}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- answer checking ----------
  function num(s) {
    s = String(s).trim().replace(/−/g, '-').replace(/[€$£°%]|cm²|cm³|cm|km\/h|km|minutes|mins?|hours?|m\b/gi, '').replace(/\s+/g, '');
    s = s.replace(/^[a-z]=/i, '');
    if (!s) return NaN;
    var m = s.match(/^(-?\d+)(?:\s*)(\d+)\/(\d+)$/); // mixed like 1 1/2 (spaces already removed: "11/2" ambiguous, so skip)
    m = s.match(/^\(?(-?[\d.]+)\)?\/\(?(-?[\d.]+)\)?$/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    if (/^-?(\d+(,\d{3})+)(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    if (/^-?[\d.]+$/.test(s)) return parseFloat(s);
    return NaN;
  }
  function close(a, b) { return Math.abs(a - b) <= Math.max(0.011, Math.abs(b) * 0.0005); }
  function parts(s) {
    return String(s).replace(/−/g, '-').replace(/[()]/g, ' ').split(/\s*(?:,|;|\bor\b|\band\b|&)\s*/i).filter(function (x) { return x.trim(); }).map(num);
  }
  function check(q, el) {
    if (q.t === 'mc') { var r = el.querySelector('input:checked'); return r ? (+r.value === q.a) : null; }
    var v = el.querySelector('input[type=text]').value; if (!v.trim()) return null;
    if (q.t === 'num') return close(num(v), q.a);
    var got = parts(v); if (got.length !== q.a.length || got.some(isNaN)) return false;
    if (q.o) return q.a.every(function (x, i) { return close(got[i], x); });
    var left = q.a.slice();
    return got.every(function (g) { var i = left.findIndex(function (x) { return close(g, x); }); if (i < 0) return false; left.splice(i, 1); return true; });
  }

  // ---------- quiz ----------
  var box = document.getElementById('quiz');
  if (box) {
    var slug = box.getAttribute('data-slug'), Qs = JSON.parse(box.querySelector('script').textContent), right = {};
    var html = '<h2>Check yourself ✅</h2><p class="qsub">Try these on your own first, then press Check. If you get one wrong, look at the working and try again. Every mistake is how you learn!</p>';
    Qs.forEach(function (q, i) {
      html += '<div class="qq" data-i="' + i + '"><p><b>' + (i + 1) + '.</b> ' + esc(q.q) + (q.hl ? '<span class="hl">HL</span>' : '') + '</p>';
      if (q.t === 'mc') q.c.forEach(function (c, j) { html += '<label><input type="radio" name="q' + i + '" value="' + j + '"> ' + esc(c) + '</label>'; });
      else html += '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer" placeholder="Your answer">' + (q.u ? ' <span>' + esc(q.u) + '</span>' : '');
      html += '<div><button type="button" class="chk">Check</button><button type="button" class="sec shw">Show working</button></div><p class="res" aria-live="polite"></p><div class="sol">' +
        q.s.map(function (l) { var p = l.split(' | '); return '<div>' + esc(p[0]) + (p[1] ? '<span class="n">✏️ ' + esc(p[1]) + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
    });
    html += '<p class="score"></p><button type="button" class="donebtn"></button>';
    box.innerHTML = html;
    var score = box.querySelector('.score'), db = box.querySelector('.donebtn');
    function upd() {
      var n = Object.keys(right).length; score.textContent = n ? 'You have ' + n + ' out of ' + Qs.length + ' right so far.' : '';
      if (n === Qs.length) { score.textContent = '🎉 All ' + Qs.length + ' right! Brilliant work. This topic is ticked off.'; if (!isDone(slug)) setDone(slug, true); }
      var d = isDone(slug); db.textContent = d ? '✓ Topic done (tap to undo)' : 'Mark this topic as done'; db.classList.toggle('on', d);
    }
    db.onclick = function () { setDone(slug, !isDone(slug)); upd(); };
    box.querySelectorAll('.qq').forEach(function (el) {
      var i = +el.getAttribute('data-i'), q = Qs[i], res = el.querySelector('.res'), sol = el.querySelector('.sol');
      el.querySelector('.chk').onclick = function () {
        var ok = check(q, el);
        if (ok === null) { res.className = 'res no'; res.textContent = 'Type or pick an answer first.'; return; }
        if (ok) { res.className = 'res ok'; res.textContent = '✓ Correct! Well done.'; right[i] = 1; sol.classList.add('show'); }
        else { res.className = 'res no'; res.textContent = '✗ Not quite. Look at the working below, then try again.'; sol.classList.add('show'); }
        upd();
      };
      el.querySelector('.shw').onclick = function () { sol.classList.toggle('show'); };
      var inp = el.querySelector('input[type=text]'); if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') el.querySelector('.chk').click(); });
    });
    upd();
    var h1 = document.querySelector('article h1'); if (h1 && isDone(slug)) h1.insertAdjacentHTML('beforeend', '<span class="donetag">✓ Done</span>');
  }

  // ---------- ticks on the home page ----------
  var view = document.getElementById('view');
  if (view) {
    function tick() {
      var d = load(), cnt = 0;
      view.querySelectorAll('.row').forEach(function (row) {
        var a = row.querySelector('a.pill.q'); if (!a) return;
        var m = (a.getAttribute('href') || '').match(/questions\/([a-z0-9-]+)\.html/); if (!m) return;
        var b = row.querySelector('.t b'); var has = row.querySelector('.donetag');
        if (d[m[1]]) { cnt++; if (!has && b) b.insertAdjacentHTML('afterend', '<span class="donetag">✓ Done</span>'); }
        else if (has) has.remove();
      });
      var p = document.getElementById('mgprog');
      var total = Object.keys(d).length;
      if (!p) { p = document.createElement('p'); p.id = 'mgprog'; p.className = 'mgprog'; view.parentNode.insertBefore(p, view); }
      p.textContent = total ? '⭐ You have finished ' + total + ' topic' + (total === 1 ? '' : 's') + '. Keep going!' : '';
    }
    new MutationObserver(function (ms) { if (ms.some(function (m) { return m.addedNodes.length && !(m.addedNodes[0].className === 'donetag'); })) tick(); }).observe(view, { childList: true });
    tick();
  }
})();
