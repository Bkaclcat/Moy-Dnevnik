(function () {
  'use strict';
  var REPO = 'Bkaclcat/Moy-Dnevnik';
  var API = 'https://api.github.com/repos/' + REPO + '/releases/latest';

  function setLatest(rel) {
    if (!rel || !rel.tag_name) return;
    var ver = String(rel.tag_name).replace(/^v/i, '');
    var chip = document.getElementById('verChip');
    if (chip) chip.textContent = 'Версия ' + ver;
    var btn = document.getElementById('downloadBtn');
    if (btn) {
      var apk = (rel.assets || []).filter(function (a) { return /\.apk$/i.test(a.name || ''); })[0];
      if (apk && apk.browser_download_url) btn.href = apk.browser_download_url;
      else if (rel.html_url) btn.href = rel.html_url;
    }
    var list = document.getElementById('versionsList');
    if (list && ver && !list.querySelector('[data-ver="' + ver + '"]')) {
      var card = document.createElement('article');
      card.className = 'ver-card current';
      card.setAttribute('data-ver', ver);
      var body = String(rel.body || '').trim().split(/\r?\n/).filter(function (l) { return l.trim(); }).map(function (l) {
        return '<li>' + l.replace(/^[-*•]\s*/, '').replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }) + '</li>';
      }).join('');
      card.innerHTML = '<div class="ver-head"><b>' + ver + '</b><span class="tag">последняя</span>' +
        '<a href="' + (rel.html_url || ('https://github.com/' + REPO + '/releases')) + '" target="_blank" rel="noopener">Release ↗</a></div>' +
        (body ? '<ul>' + body + '</ul>' : '');
      var old = list.querySelectorAll('.ver-card.current');
      for (var i = 0; i < old.length; i++) old[i].classList.remove('current');
      list.insertBefore(card, list.firstChild);
    }
  }

  fetch(API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(setLatest)
    .catch(function () { /* статический контент остаётся */ });

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.style.opacity = '1'; e.target.style.transform = 'none'; io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.card, .step, .ver-card, .stat, .callout').forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(14px)';
      el.style.transition = 'opacity .5s ease, transform .5s ease';
      io.observe(el);
    });
  }
})();
