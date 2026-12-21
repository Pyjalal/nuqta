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
  // A second tab may have an active lesson. Let the app handle activation.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }
})();
