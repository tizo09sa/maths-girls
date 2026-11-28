// Lays out the study plan week by week around the mock exam date. Ticks and the date are kept on this device only.
(function () {
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function D(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function monday(d) { var x = new Date(d); var g = (x.getUTCDay() + 6) % 7; x.setUTCDate(x.getUTCDate() - g); return x; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nice(d) { return d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; }
  function split(items, n) { var out = []; for (var i = 0; i < n; i++) out.push(items.slice(Math.floor(i * items.length / n), Math.floor((i + 1) * items.length / n))); return out; }
  function merge(bs) { return { t: bs.map(function (b) { return b.t; }).join(' + '), l: bs.map(function (b) { return b.l; }).filter(Boolean).join(' · '), tip: bs.map(function (b) { return b.tip; }).join(' ') }; }

  var weeks = []; for (var d = D(PD.start); d <= D(PD.end); d = new Date(d.getTime() + 7 * 864e5)) weeks.push(iso(d));
  var inp = document.getElementById('mockdate');
  inp.value = get('mg-mock', PD.mock); inp.min = weeks[3]; inp.max = weeks[weeks.length - 3];
  var ticks = {}; try { ticks = JSON.parse(get('mg-plan2', '{}')) || {}; } catch (e) {}
  var quiz = {}; try { quiz = JSON.parse(get('mg-done', '{}')) || {}; } catch (e) {}

  function build() {
    var mk = iso(monday(D(inp.value || PD.mock)));
    var mi = weeks.indexOf(mk); if (mi < 3) mi = 3; if (mi > weeks.length - 3) mi = weeks.length - 3;
    var plan = [];
    // Part 1: topic weeks, then two run-in weeks, then the mock week
    var p1 = weeks.slice(0, mi - 2), full = p1.filter(function (w) { return !PD.light[w]; });
    var chunks = split(PD.p1, Math.max(full.length, 1)), ci = 0;
    p1.forEach(function (w) {
      if (PD.light[w] && full.length) plan.push({ w: w, b: PD.catch, tag: PD.light[w], ph: 1 });
      else { var c = chunks[ci++] || []; plan.push({ w: w, b: c.length ? merge(c) : PD.catch, tag: PD.light[w], ph: 1 }); }
    });
    if (!full.length && p1.length) plan[plan.length - 1].b = merge(PD.p1);
    plan.push({ w: weeks[mi - 2], b: PD.run[0], cls: 'run', tag: 'Run-in', ph: 1 });
    plan.push({ w: weeks[mi - 1], b: PD.run[1], cls: 'run', tag: 'Run-in', ph: 1 });
    plan.push({ w: weeks[mi], b: PD.mock_b, cls: 'mock', ph: 1 });
    // Part 2: after the mocks to June
    var p2 = weeks.slice(mi + 1, weeks.length - 1), items = PD.p2.slice();
    while (items.length < p2.length) items.splice(items.length - 2, 0, PD.weak);
    var c2 = split(items, Math.max(p2.length, 1));
    p2.forEach(function (w, i) { plan.push({ w: w, b: merge(c2[i]), tag: PD.light[w], ph: 2 }); });
    plan.push({ w: weeks[weeks.length - 1], b: PD.fin, cls: 'mock', ph: 2 });

    var now = iso(monday(new Date())), h = '', ph = 0;
    plan.forEach(function (x) {
      if (x.ph !== ph) { ph = x.ph; h += (ph === 2 ? '</ol>' : '') + '<h2 class="phase">' + (ph === 1 ? 'Part 1: the whole course before the mocks' : 'Part 2: from the mocks to June') + '</h2><ol class="plan">'; }
      h += '<li class="wk ' + (x.cls || '') + (x.w === now ? ' cur' : '') + (ticks[x.w] ? ' done' : '') + '" data-w="' + x.w + '"><label><input type="checkbox" class="wkc"' + (ticks[x.w] ? ' checked' : '') + '> <b>Week of ' + nice(D(x.w)) + '</b>: <span class="wt">' + x.b.t + '</span></label>' +
        (x.tag ? '<span class="bdg">' + x.tag + '</span>' : '') + (x.w === now ? '<span class="bdg">This week</span>' : '') +
        (x.b.l ? '<div class="pl">' + x.b.l + '</div>' : '') + '<div class="tip">💡 ' + x.b.tip + '</div></li>';
    });
    document.getElementById('plan').innerHTML = h + '</ol>';
    document.querySelectorAll('.ptopic').forEach(function (a) { if (quiz[a.dataset.slug]) a.classList.add('ok'); });
    document.querySelectorAll('.wkc').forEach(function (c) {
      c.onchange = function () { var li = c.closest('.wk'), w = li.dataset.w; if (c.checked) ticks[w] = 1; else delete ticks[w]; put('mg-plan2', JSON.stringify(ticks)); li.classList.toggle('done', c.checked); prog(); };
    });
    var wl = Math.round((D(weeks[mi]) - monday(new Date())) / (7 * 864e5));
    document.getElementById('mcount').textContent = wl > 1 ? wl + ' weeks to go until the mocks. You can do this! 💪' : wl === 1 ? 'The mocks are next week. Stay calm and keep going! 💪' : wl === 0 ? 'Mock week! Best of luck! 🍀' : 'Mocks done. On to June! 🚀';
    prog();
  }
  function prog() { var n = document.querySelectorAll('.wk.done').length, t = document.querySelectorAll('.wk').length; document.getElementById('pprog').textContent = n ? '⭐ ' + n + ' of ' + t + ' weeks done. Keep it up!' : ''; }
  inp.onchange = function () { put('mg-mock', inp.value); build(); };
  build();
})();
