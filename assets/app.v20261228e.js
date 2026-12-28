/* Nori 介绍站 · v15 —— 菜单、复制、画廊、灯箱 + 点睛动效（无第三方库） */
(function () {
  'use strict';
  var doc = document;
  var rootEl = doc.documentElement;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(reduceMq && reduceMq.matches);

  // 0. 动画开关：根元素已在内联脚本（首帧绘制前）加上 js + anim；所有动画统一由下方单一 IntersectionObserver 驱动
  if (reduceMotion) rootEl.classList.remove('anim');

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

  // 4. 单一状态机：进视野（>=0.38）加完成类触发 CSS animation；完全出视野立即无动画移除完成类，下次再进重播
  var allHls = Array.prototype.slice.call(doc.querySelectorAll('.hl'));
  var rules = Array.prototype.slice.call(doc.querySelectorAll('[data-rule]'));
  var tracked = allHls.concat(rules);

  function doneClsOf(el) {
    return el.classList.contains('hl') ? 'hl-done' : 'is-inview';
  }

  function resetOut(el) {
    el.classList.add('is-resetting');
    el.classList.remove(doneClsOf(el)); // 无 transition，立即静态回到初始态
    el._inView = false;
  }

  function playIn(el, firstTime) {
    el.classList.remove('is-resetting');
    el.classList.toggle('replay', !firstTime);
    el.classList.remove(doneClsOf(el));
    void el.offsetWidth; // 强制重排，确保同名 CSS animation 从头重启
    el.classList.add(doneClsOf(el));
    el._inView = true;
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    allHls.forEach(function (el) { el.classList.add('hl-done'); });
    rules.forEach(function (el) { el.classList.add('is-inview'); });
  } else {
    // 首帧所有元素已由 CSS 静态隐藏（未加完成类）；由 IO 首次回调决定播放
    tracked.forEach(function (el) { el._inView = false; });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (!entry.isIntersecting) {
          resetOut(el); // 完全离开视口：立即复位
        } else if (entry.intersectionRatio >= 0.38 && !el._inView) {
          playIn(el, !el._playedOnce); // 首次播保留延迟节奏，再次进视野 0 延迟利落重播
          el._playedOnce = true;
        }
      });
    }, { threshold: [0, 0.4] });
    tracked.forEach(function (el) { io.observe(el); });

    // bfcache 前进/后退快照恢复：把当前在视口内的元素重播一遍（去抖防与 IO 重叠）
    var lastReplay = 0;
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted || reduceMotion) return;
      var now = Date.now();
      if (now - lastReplay < 600) return;
      lastReplay = now;
      tracked.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          el._inView = false;
          playIn(el, false);
          el._playedOnce = true;
        } else {
          resetOut(el);
        }
      });
    });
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
