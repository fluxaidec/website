(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || !window.matchMedia ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = document.querySelectorAll('.project,.another,.steps>div,.contact');
  var once = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      once.unobserve(entry.target);
      entry.target.classList.add('rise');
    });
  }, {rootMargin:'0px 0px 22px 0px',threshold:0});
  for(var i=0;i<items.length;i++)once.observe(items[i]);
}());
