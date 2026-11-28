// First year plan: one Active Maths 1 chapter a week from the chapter the class is on. Kept on this device only.
(function () {
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function D(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function monday(d) { var x = new Date(d); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nice(d) { return d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CH = JP.ch, sel = document.getElementById('startch');
  CH.forEach(function (c) { if (c.n <= 22) sel.insertAdjacentHTML('beforeend', '<option value="' + c.n + '">Chapter ' + c.n + ': ' + esc(c.name) + '</option>'); });
  sel.value = get('mg-j-start', String(JP.start));
  var ticks = {}; try { ticks = JSON.parse(get('mg-jplan', '{}')) || {}; } catch (e) {}
  var quiz = {}; try { quiz = JSON.parse(get('mg-done', '{}')) || {}; } catch (e) {}
  function link(c) {
    return '<a class="ptopic" data-slug="' + c.slug + '" href="questions/' + c.slug + '.html">Questions and quiz</a> · <a href="./#year-1/' + c.vid + '">Video</a>';
  }
  function chLine(c) { return '<div class="chl"><b>Ch ' + c.n + '</b> ' + esc(c.name) + ' <span class="cn">' + esc(c.note) + '</span><div class="pl">' + link(c) + '</div></div>'; }
  function revLinks(list) {
    var seen = {}, out = [];
    list.forEach(function (c) { if (!seen[c.slug]) { seen[c.slug] = 1; out.push('<a class="ptopic" data-slug="' + c.slug + '" href="questions/' + c.slug + '.html#quiz">Ch ' + c.n + '</a>'); } });
    return out.join(' · ');
  }
  function build() {
    var start = +sel.value, weeks = [];
    for (var d = D(JP.from); d <= D(JP.to); d = new Date(d.getTime() + 7 * 864e5)) weeks.push(iso(d));
    var normal = weeks.filter(function (w) { return !JP.special[w]; });
    var todo = CH.filter(function (c) { return c.n >= start; });
    var first = todo.filter(function (c) { return c.n <= 22; }), extra = todo.filter(function (c) { return c.n > 22; });
    var list = first.slice(); var hs = 0; while (list.length < normal.length && extra.length && hs < 2) { list.push(extra.shift()); hs++; }
    var per = [], L = list.length, N = Math.max(normal.length, 1);
    for (var i = 0; i < N; i++) per.push(list.slice(Math.ceil(i * L / N), Math.ceil((i + 1) * L / N)));
    var done = CH.filter(function (c) { return c.n < start; }), ni = 0, h = '<ol class="plan">', now = iso(monday(new Date()));
    weeks.forEach(function (w) {
      var sp = JP.special[w], body = '', title = '', cls = '', tip = '';
      if (!sp) {
        var cs = per[ni++] || [];
        if (cs.length) { title = cs.map(function (c) { return c.n > 22 ? 'Head start: ' + c.name : c.name; }).join(' + '); body = cs.map(chLine).join(''); tip = cs.length > 1 ? 'Two chapters this week: one early in the week, one later.' : 'Watch the video, do the questions in your copy, then the quiz.'; done = done.concat(cs); }
        else { title = 'Catch-up week'; tip = 'Redo any quiz that has no ✓ yet.'; body = done.length ? '<div class="pl">' + revLinks(done) + '</div>' : ''; }
      } else {
        title = sp.t; tip = sp.tip; cls = sp.cls || '';
        if (sp.rev) {
          var pool = done.length ? done : CH.filter(function (c) { return c.n < start; });
          if (sp.rev === 'a') pool = pool.slice(0, Math.ceil(pool.length / 2)); else if (sp.rev === 'b') pool = pool.slice(Math.ceil(pool.length / 2));
          if (pool.length) body = '<div class="pl">Quizzes: ' + revLinks(pool) + '</div>';
        }
      }
      h += '<li class="wk ' + cls + (w === now ? ' cur' : '') + (ticks[w] ? ' done' : '') + '" data-w="' + w + '"><label><input type="checkbox" class="wkc"' + (ticks[w] ? ' checked' : '') + '> <b>Week of ' + nice(D(w)) + '</b>: <span class="wt">' + esc(title) + '</span></label>' +
        (sp && sp.tag ? '<span class="bdg">' + sp.tag + '</span>' : '') + (w === now ? '<span class="bdg">This week</span>' : '') + body + '<div class="tip">💡 ' + esc(tip) + '</div></li>';
    });
    document.getElementById('plan').innerHTML = h + '</ol>';
    document.querySelectorAll('.ptopic').forEach(function (a) { if (quiz[a.dataset.slug]) a.classList.add('ok'); });
    document.querySelectorAll('.wkc').forEach(function (c) {
      c.onchange = function () { var li = c.closest('.wk'), w = li.dataset.w; if (c.checked) ticks[w] = 1; else delete ticks[w]; put('mg-jplan', JSON.stringify(ticks)); li.classList.toggle('done', c.checked); prog(); };
    });
    prog();
  }
  function prog() { var n = document.querySelectorAll('.wk.done').length, t = document.querySelectorAll('.wk').length; document.getElementById('pprog').textContent = n ? '⭐ ' + n + ' of ' + t + ' weeks done. Keep it up!' : ''; }
  sel.onchange = function () { put('mg-j-start', sel.value); build(); };
  build();
})();
