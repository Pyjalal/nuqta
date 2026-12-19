(function () {
  'use strict';
  // The arch art is static SVG that already shows its finished state; CSS animates the draw-in.
  document.documentElement.classList.add('js');

  // Open-the-app links: on GitHub Pages the built app is not served, so point to the repository.
  var onPages = location.protocol === 'https:' && /github\.io$/i.test(location.hostname);
  if (onPages) {
    var links = document.querySelectorAll('a[data-fallback]');
    for (var i = 0; i < links.length; i++) links[i].setAttribute('href', links[i].getAttribute('data-fallback'));
  }

  // Pause the slow rotation while the hero is off screen.
  var art = document.getElementById('art');
  if (art && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      art.style.setProperty('animation-play-state', es[0].isIntersecting ? 'running' : 'paused');
      var g = art.querySelectorAll('.rot, .breathe');
      for (var j = 0; j < g.length; j++) g[j].style.animationPlayState = es[0].isIntersecting ? 'running' : 'paused';
    }).observe(art);
  }
})();
