(function () {
  'use strict';
  // The arch art is static SVG that already shows its finished state; CSS animates the draw-in.
  document.documentElement.classList.add('js');

  // Preserve app bookmarks and desktop companion shortcuts.
  function followRoute() {
    if (location.hash.startsWith('#/')) location.replace('./app.html' + location.hash);
  }
  followRoute();
  window.addEventListener('hashchange', followRoute);

  // Pause the slow rotation while the hero is off screen.
  var art = document.getElementById('art');
  if (art && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      art.style.setProperty('animation-play-state', es[0].isIntersecting ? 'running' : 'paused');
      var g = art.querySelectorAll('.rot, .breathe');
      for (var j = 0; j < g.length; j++) g[j].style.animationPlayState = es[0].isIntersecting ? 'running' : 'paused';
    }).observe(art);
  }
  // Offline support for the landing page. It is stateless, so a waiting build can take over and reload safely.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloaded || !hadController) return;
      reloaded = true;
      location.reload();
    });
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      function activate(w) { if (w && hadController) w.postMessage('SKIP_WAITING'); }
      activate(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (w) w.addEventListener('statechange', function () { if (w.state === 'installed') activate(reg.waiting); });
      });
      reg.update().catch(function () {});
    }).catch(function () {});
  }})();

