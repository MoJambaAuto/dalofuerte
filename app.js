(function () {
  'use strict';
  var cfg = JSON.parse(document.getElementById('cfg').textContent);

  // Dalo spricht
  var dalo = document.getElementById('dalo');
  var bubble = document.getElementById('bubble');
  var said = 0;
  if (dalo) dalo.addEventListener('click', function () {
    said = (said + 1) % cfg.say.length;
    bubble.textContent = cfg.say[said];
    dalo.classList.remove('hop');
    void dalo.offsetWidth;
    dalo.classList.add('hop');
  });

  // Nüsse knacken
  var cards = document.querySelectorAll('.nut-card');
  var counter = document.getElementById('counter');
  var opened = 0;
  document.documentElement.classList.add('js');
  cards.forEach(function (card) {
    var btn = card.querySelector('.nut');
    btn.addEventListener('click', function () {
      if (card.classList.contains('open')) return;
      card.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      card.querySelector('.reveal').hidden = false;
      opened += 1;
      if (opened >= cards.length) {
        counter.textContent = cfg.allOpen;
        counter.classList.add('done');
      } else {
        counter.textContent = cfg.counter.replace('{n}', opened).replace('{m}', cards.length);
      }
    });
  });

  // Geheimnuss oben auf dem Berg
  var secret = document.getElementById('secret');
  var dlg = document.getElementById('secret-dlg');
  function found() {
    secret.classList.add('found');
    if (dlg && typeof dlg.showModal === 'function') { dlg.showModal(); }
    else if (dlg) { dlg.setAttribute('open', ''); }
  }
  secret.addEventListener('click', found);
  secret.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); found(); }
  });

  // Teilen
  var share = document.getElementById('share');
  var msg = document.getElementById('share-msg');
  share.addEventListener('click', function () {
    if (navigator.share) {
      navigator.share({ title: 'DaloFuerte', text: cfg.shareText, url: cfg.url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(cfg.shareText + ' ' + cfg.url).then(function () { msg.textContent = cfg.copied; }, function () { msg.textContent = cfg.url; });
    } else {
      msg.textContent = cfg.url;
    }
  });
})();
