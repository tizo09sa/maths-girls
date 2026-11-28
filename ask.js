// "Ask a question" box. The question goes to the family's Formspree form, which emails it on.
// No names or personal details are collected. Set FORM to the Formspree link to switch it on.
(function () {
  var FORM = ''; // e.g. https://formspree.io/f/abcd1234
  if (!FORM) return;
  var css = '.askfab{position:fixed;right:16px;bottom:16px;z-index:50;background:#b0306a;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 16px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer}' +
    '.askp{position:fixed;right:16px;bottom:72px;z-index:51;width:min(380px,calc(100vw - 32px));background:#fff;color:#1f2a6b;border:2px solid #e58ab0;border-radius:16px;padding:14px 16px;box-shadow:0 8px 28px rgba(0,0,0,.2);font:16px system-ui,sans-serif;display:none}' +
    '.askp.open{display:block}.askp h3{margin:0 0 4px;font-size:19px;color:#b0306a}.askp p{margin:4px 0 8px;font-size:14px;color:#5a5366}' +
    '.askp textarea{width:100%;box-sizing:border-box;min-height:110px;border:1px solid #d6c7d0;border-radius:10px;padding:8px;font:16px system-ui,sans-serif}' +
    '.askp .row{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}.askp button{border:0;border-radius:999px;padding:8px 16px;font:600 15px system-ui,sans-serif;cursor:pointer}' +
    '.askp .send{background:#b0306a;color:#fff}.askp .x{background:#f1e8ee;color:#5a5366}.askp .msg{font-weight:600;color:#1f7a4d}.askp .hp{display:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var b = document.createElement('button'); b.className = 'askfab'; b.type = 'button'; b.textContent = '🙋 Ask a question';
  var p = document.createElement('div'); p.className = 'askp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Ask a question');
  p.innerHTML = '<h3>Stuck? Ask away! 💪</h3><p>Write what you don\'t understand. Every question is a good question. Please don\'t write your name or any personal details.</p>' +
    '<form><textarea name="question" required maxlength="2000" placeholder="e.g. In Question 3, why do we divide by 2?"></textarea>' +
    '<input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off">' +
    '<div class="row"><button type="button" class="x">Close</button><button type="submit" class="send">Send</button></div><p class="msg" aria-live="polite"></p></form>';
  document.body.appendChild(p); document.body.appendChild(b);
  var f = p.querySelector('form'), msg = p.querySelector('.msg'), ta = p.querySelector('textarea');
  b.onclick = function () { p.classList.toggle('open'); if (p.classList.contains('open')) ta.focus(); };
  p.querySelector('.x').onclick = function () { p.classList.remove('open'); };
  f.onsubmit = function (e) {
    e.preventDefault(); msg.textContent = 'Sending…';
    var d = new FormData(f);
    var h1 = document.querySelector('h1');
    d.append('page', (h1 ? h1.textContent : document.title).trim());
    d.append('link', location.href.split('#')[0]);
    d.append('_subject', 'Maths question: ' + (h1 ? h1.textContent : document.title).trim());
    fetch(FORM, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; f.reset(); msg.textContent = 'Sent! Your question is on its way. Well done for asking. 🌟'; })
      .catch(function () { msg.textContent = 'That didn\'t send. Check your internet and try again.'; });
  };
})();
