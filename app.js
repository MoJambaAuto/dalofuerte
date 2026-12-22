(function () {
  'use strict';
  var cfg = JSON.parse(document.getElementById('cfg').textContent);

  // Inselzeit und der nächste Sonnenauf- oder -untergang über Puerto del Rosario (NOAA-Näherung, auf etwa eine Minute genau).
  var now = document.getElementById('island-now');
  if (now) {
    var LAT = 28.5, LON = -13.86, RAD = Math.PI / 180;
    var sunEvent = function (date, rising) {
      var day = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
      var n = Math.round((day - Date.UTC(2000, 0, 1, 12)) / 864e5);
      var transit = n - LON / 360;
      var anomaly = (357.5291 + 0.98560028 * transit) % 360;
      var center = 1.9148 * Math.sin(anomaly * RAD) + 0.02 * Math.sin(2 * anomaly * RAD) + 0.0003 * Math.sin(3 * anomaly * RAD);
      var ecliptic = (anomaly + center + 282.9372) % 360;
      var noon = 2451545 + transit + 0.0053 * Math.sin(anomaly * RAD) - 0.0069 * Math.sin(2 * ecliptic * RAD);
      var decl = Math.asin(Math.sin(ecliptic * RAD) * Math.sin(23.4397 * RAD));
      var hour = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(LAT * RAD) * Math.sin(decl)) / (Math.cos(LAT * RAD) * Math.cos(decl))) / RAD;
      return new Date((noon + (rising ? -hour : hour) / 360 - 2440587.5) * 864e5);
    };
    var clockFormat = new Intl.DateTimeFormat(cfg.lang, { hour: 'numeric', minute: '2-digit', timeZone: 'Atlantic/Canary' });
    var show = function () {
      var t = new Date();
      var sunrise = sunEvent(t, true), sunset = sunEvent(t, false);
      // Tagsüber zählt der Untergang, sonst der nächste Aufgang (vor Mitternacht der von morgen).
      var day = t >= sunrise && t < sunset;
      var sun = day ? sunset : t < sunrise ? sunrise : sunEvent(new Date(t.getTime() + 864e5), true);
      var text = cfg.now[day ? 0 : 1];
      now.textContent = text.replace('{time}', clockFormat.format(t)).replace('{sun}', clockFormat.format(sun));
      now.hidden = false;
    };
    show();
    setInterval(show, 30000);
  }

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
// On Android a tap on a Play link opens the Play Store app instead of the store's web page. Browsers that keep https
// links to themselves (Firefox, for example) still hand an intent: link to the app. Without the Play Store the browser
// loads the https address from browser_fallback_url. In-app browsers (WebView) may not know intent:, so they keep https.
// Loaded by AppCard.astro and, through landing/build.py, by the home pages and /app/.
(function () {
  var agent = navigator.userAgent;
  if (!/Android/i.test(agent) || /; wv\)|FBAN|FBAV|Instagram/.test(agent)) return;
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="https://play.google.com/store/apps/details?"]');
    if (!link) return;
    link.href = 'intent://details' + new URL(link.href).search +
      '#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=' + encodeURIComponent(link.href) + ';end';
  }, true);
})();
