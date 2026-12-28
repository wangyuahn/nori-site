/* Nori 介绍站 · v15 —— 菜单、复制、画廊、灯箱 + 点睛动效（无第三方库） */
(function () {
  'use strict';
  var doc = document;
  var rootEl = doc.documentElement;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(reduceMq && reduceMq.matches);

  // 0. 动画开关：仅 JS 可用且未要求减少动态时启用，1.2s 兜底全部终态可见
  var heroHl = doc.querySelector('.hl-hero');
  if (!reduceMotion) {
    rootEl.classList.add('anim');
    void rootEl.offsetHeight; // 强制 reflow 固化初始态，确保 transition 一定执行
    setTimeout(function () { rootEl.classList.add('is-loaded'); }, 40);
    setTimeout(function () {
      if (heroHl) heroHl.classList.add('hl-done');
    }, 60);
    setTimeout(function () {
      rootEl.classList.add('is-loaded');
      if (heroHl && heroHl.getBoundingClientRect().bottom > 0 && heroHl.getBoundingClientRect().top < window.innerHeight) heroHl.classList.add('hl-done');
    }, 1200);
  }

  // 1. 移动端导航菜单
  var menuBtn = doc.getElementById('menu-btn');
  var mobileNav = doc.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    function closeMenu() {
      mobileNav.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', '打开导航菜单');
    }
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    });
    Array.prototype.forEach.call(mobileNav.querySelectorAll('a'), function (a) {
      a.addEventListener('click', closeMenu);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && !mobileNav.hidden) closeMenu();
    });
  }

  // 2. 代码复制（兼容 file://）
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.top = '-999px';
        doc.body.appendChild(ta);
        ta.select();
        var ok = doc.execCommand('copy');
        doc.body.removeChild(ta);
        ok ? resolve() : reject();
      } catch (e) { reject(e); }
    });
  }
  Array.prototype.forEach.call(doc.querySelectorAll('.copy-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.codebox');
      var pre = box && box.querySelector('pre');
      if (!pre) return;
      copyText(pre.textContent).then(function () {
        btn.textContent = '已复制';
        setTimeout(function () { btn.textContent = '复制'; }, 1500);
      }).catch(function () {
        btn.textContent = '请手动复制';
        setTimeout(function () { btn.textContent = '复制'; }, 1500);
      });
    });
  });

  // 3. 首页界面画廊：淡入 + 底部 2px 指示条平滑移动
  var galleryImg = doc.getElementById('gallery-img');
  var galleryTitle = doc.getElementById('gallery-title');
  var galleryDesc = doc.getElementById('gallery-desc');
  var tabsWrap = doc.querySelector('.gallery-tabs-wrap');
  var indicator = tabsWrap && tabsWrap.querySelector('.tab-indicator');
  function moveIndicator(tab, animate) {
    if (!indicator || !tab) return;
    var left = tab.offsetLeft;
    var width = tab.offsetWidth;
    indicator.style.transition = animate === false ? 'none' : '';
    indicator.style.transform = 'translateX(' + left + 'px) scaleX(' + (width / 100) + ')';
    if (animate === false) {
      void indicator.offsetWidth;
      indicator.style.transition = '';
    }
  }
  if (galleryImg) {
    var tabs = doc.querySelectorAll('.gallery-tab');
    moveIndicator(doc.querySelector('.gallery-tab.is-active') || tabs[0], false);
    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener('click', function () {
        Array.prototype.forEach.call(tabs, function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        galleryImg.src = tab.getAttribute('data-src');
        galleryImg.alt = tab.getAttribute('data-title');
        galleryTitle.textContent = tab.getAttribute('data-title');
        galleryDesc.textContent = tab.getAttribute('data-desc');
        moveIndicator(tab, true);
        if (!reduceMotion) {
          galleryImg.classList.remove('is-entering');
          void galleryImg.offsetWidth;
          galleryImg.classList.add('is-entering');
        }
      });
    });
    window.addEventListener('resize', function () {
      moveIndicator(doc.querySelector('.gallery-tab.is-active'), false);
    });
    window.addEventListener('load', function () {
      moveIndicator(doc.querySelector('.gallery-tab.is-active'), false);
    });
  }

  // 4. 滚入视野重播、完全出视野立即无过渡复位：.hl 绿底扫出 + 分节发线生长
  var allHls = Array.prototype.slice.call(doc.querySelectorAll('.hl'));
  var rules = Array.prototype.slice.call(doc.querySelectorAll('[data-rule]'));

  function playNow(el) {
    var doneCls = el.classList.contains('hl') ? 'hl-done' : 'is-inview';
    el.classList.remove('is-resetting');
    el.classList.remove(doneCls);
    void el.offsetWidth; // 强制 reflow：先无过渡回到初始态
    el.classList.add(doneCls);
  }

  function resetNow(el) {
    var doneCls = el.classList.contains('hl') ? 'hl-done' : 'is-inview';
    el.classList.add('is-resetting'); // 关闭 transition
    el.classList.remove(doneCls);     // 立即复位，不播反向动画
    void el.offsetWidth;             // 固化复位状态
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    allHls.forEach(function (el) { el.classList.remove('is-resetting'); el.classList.add('hl-done'); });
    rules.forEach(function (el) { el.classList.remove('is-resetting'); el.classList.add('is-inview'); });
  } else {
    var belowHls = allHls.filter(function (el) { return !el.classList.contains('hl-hero'); });
    var tracked = belowHls.concat(rules);
    tracked.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) resetNow(el);
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (!entry.isIntersecting) {
          resetNow(el);
        } else if (entry.intersectionRatio >= 0.38) {
          if (!el.classList.contains('is-inview') && !el.classList.contains('hl-done')) playNow(el);
          else if (el.classList.contains('is-resetting')) playNow(el);
        }
      });
    }, { threshold: [0, 0.2, 0.4] });
    tracked.forEach(function (el) { io.observe(el); });

    // 首屏 .hl-hero：初次按原加载时间轴播放；真正离开过视口后回来重播
    if (heroHl) {
      var heroLeftView = false;
      var heroIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            heroLeftView = true;
            resetNow(heroHl);
          } else if (heroLeftView) {
            heroLeftView = false;
            heroHl.style.setProperty('--hl-delay', '0s');
            playNow(heroHl);
          }
        });
      }, { threshold: [0, 0.4] });
      heroIo.observe(heroHl);
    }
  }

  // 5. 简单黑底大图灯箱
  var lb = doc.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbP = lb.querySelector('p');
    var lbClose = lb.querySelector('.lightbox-close');
    Array.prototype.forEach.call(doc.querySelectorAll('[data-zoom]'), function (frame) {
      frame.addEventListener('click', function () {
        var img = frame.querySelector('img');
        var cap = frame.parentElement.querySelector('figcaption');
        if (!img) return;
        lbImg.src = img.getAttribute('src');
        lbImg.alt = img.alt || '';
        lbP.textContent = cap ? (cap.textContent || '') : '';
        lb.hidden = false;
        doc.body.style.overflow = 'hidden';
        if (lbClose) lbClose.focus();
      });
    });
    function closeLb() {
      lb.hidden = true;
      doc.body.style.overflow = '';
    }
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lb.hidden) closeLb();
    });
  }
})();
