/* Nori 介绍站 · v7
   仅本地运行：无外部请求、无依赖、无构建。
   交互：滚动渐显、滚动时导航底色、导航当前分区高亮、
        代码复制、回到顶部（键盘焦点可见）。 */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 滚动渐显 ---- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- 导航底色 ---- */
  var nav = doc.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- 导航当前分区高亮 ---- */
  var links = Array.prototype.slice.call(doc.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = links.map(function (a) {
    return doc.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        visible[e.target.id] = e.isIntersecting;
      });
      var currentId = null;
      sections.forEach(function (s) { if (visible[s.id]) currentId = s.id; });
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + currentId;
        a.classList.toggle('is-active', on);
        if (on) { a.setAttribute('aria-current', 'true'); }
        else { a.removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---- 代码复制 ---- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        doc.body.appendChild(ta);
        ta.select();
        var ok = doc.execCommand('copy');
        doc.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (err) { reject(err); }
    });
  }

  Array.prototype.forEach.call(doc.querySelectorAll('.codewrap'), function (wrap) {
    var btn = wrap.querySelector('.copy');
    var pre = wrap.querySelector('pre');
    if (!btn || !pre) return;
    var label = btn.textContent;
    var timer = null;
    btn.addEventListener('click', function () {
      var text = pre.innerText.replace(/\n+$/, '');
      copyText(text).then(function () {
        btn.textContent = '已复制';
        btn.classList.add('is-done');
      }).catch(function () {
        btn.textContent = '复制失败';
      }).then(function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.textContent = label;
          btn.classList.remove('is-done');
        }, 1800);
      });
    });
  });

  /* ---- 键盘可达：点击导航链接后把焦点交给目标标题 ---- */
  Array.prototype.forEach.call(doc.querySelectorAll('.nav-links a[href^="#"], .skip'), function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href').slice(1);
      var target = doc.getElementById(id);
      if (!target) return;
      // 平滑滚动由 CSS scroll-behavior 负责；这里只把标题设为可聚焦
      var h = target.querySelector('h1,h2,h3');
      if (h) {
        h.setAttribute('tabindex', '-1');
        setTimeout(function () { h.focus({ preventScroll: true }); }, reduce ? 0 : 480);
      }
    });
  });
})();
