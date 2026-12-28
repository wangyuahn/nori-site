/* Nori 介绍站 · v15 —— 菜单、复制、画廊、灯箱 + 点睛动效（无第三方库） */
(function () {
  'use strict';
  var doc = document;
  var rootEl = doc.documentElement;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(reduceMq && reduceMq.matches);

  // 0. 首屏入场（用原生 Web Animations API 直接驱动合成器动画，杜绝缓存加载时 CSS transition 同帧合并偶发不播）
  var heroHl = doc.querySelector('.hl-hero');
  var EASE_LINE = 'cubic-bezier(.16,1,.3,1)';
  var EASE_HL = 'cubic-bezier(.3,.7,.2,1)';

  function playHeroWaapi() {
    if (reduceMotion) return;
    if (!('animate' in Element.prototype)) {
      rootEl.classList.add('is-loaded');
      if (heroHl) heroHl.classList.add('hl-done');
      return;
    }
    rootEl.classList.add('waapi-hero');
    if (heroHl) { var hf = heroHl.querySelector('.hl-fill'); if (hf && hf._wa) { hf._wa.cancel(); hf._wa = null; } heroHl._heroStarted = false; }
    // 取消上一轮未播完的动画，保证每次回来都从头干净播放
    if (heroAnims.length) heroAnims.forEach(function (a) { a.cancel(); });
    heroAnims = [];
    var lines = rootEl.querySelectorAll('.hero-title .line-in, .page-head h1 .line-in');
    Array.prototype.forEach.call(lines, function (el, idx) {
      var a = el.animate(
        [{ transform: 'translateY(112%)' }, { transform: 'translateY(0)' }],
        { duration: 750, delay: idx * 70, easing: EASE_LINE, fill: 'both' }
      );
      heroAnims.push(a);
    });
    // 配套副标等轻淡入仍走 CSS 类
    rootEl.classList.remove('is-loaded');
    void rootEl.offsetWidth;
    rootEl.classList.add('is-loaded');
  }

  var heroAnims = [];
  if (!reduceMotion) {
    rootEl.classList.add('anim');
    playHeroWaapi();
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) playHeroWaapi();
    });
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

  // 4. 统一入场/重播状态机：进视野（>=0.38）播放一次；完全出视野立即无过渡复位，下次再进重播
  var allHls = Array.prototype.slice.call(doc.querySelectorAll('.hl'));
  var rules = Array.prototype.slice.call(doc.querySelectorAll('[data-rule]'));
  var tracked = allHls.concat(rules);

  function setDone(el, done) {
    if (el.classList.contains('hl')) {
      if (done) el.classList.add('hl-done'); else el.classList.remove('hl-done');
    } else {
      if (done) el.classList.add('is-inview'); else el.classList.remove('is-inview');
    }
  }

  function isDone(el) {
    return el.classList.contains('hl') ? el.classList.contains('hl-done') : el.classList.contains('is-inview');
  }

  function commitInit(el) {
    var target = el.classList.contains('hl') ? el.querySelector('.hl-fill') : el;
    if (target) getComputedStyle(target)[target === el ? 'transform' : 'clipPath'];
    void el.offsetWidth;
  }

  function resetInstant(el) {
    el._playing = false;
    if (el.classList.contains('hl-hero')) {
      el._heroStarted = false;
      var fill = el.querySelector('.hl-fill');
      if (fill && fill._wa) { fill._wa.cancel(); fill._wa = null; }
    }
    el.classList.add('is-resetting'); // transition: none !important
    setDone(el, false);
    commitInit(el);
  }

  function startPlay(el) {
    el._playing = true;
    // 先无过渡定格初始态并提交给浏览器，下一帧恢复 transition 并进入完成态，100% 触发过渡
    el.classList.add('is-resetting');
    setDone(el, false);
    commitInit(el);
    el.classList.remove('is-resetting');
    // 强制读取一次处于初始态且有 transition 的计算样式，确保过渡起点已入引擎
    commitInit(el);
    setDone(el, true);
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    allHls.forEach(function (el) { el.classList.remove('is-resetting'); setDone(el, true); });
    rules.forEach(function (el) { el.classList.remove('is-resetting'); setDone(el, true); });
  } else {
    // 初始在视口外的元素立即无过渡置为未播态
    tracked.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) resetInstant(el);
    });

    tracked.forEach(function (el) {
      el._playing = false;
      el._heroStarted = false;
      el._inView = false;
    });

    var cleanIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (!entry.isIntersecting) {
          resetInstant(el); // 完全出视野：立即无过渡复位
        } else if (entry.intersectionRatio >= 0.38 && !el._playing) {
          if (el.classList.contains('hl-hero')) {
            if (!el._heroStarted) {
              el._heroStarted = true;
              var fill = el.querySelector('.hl-fill');
              if (fill && fill.animate && !reduceMotion) {
                el._playing = true;
                el.classList.remove('is-resetting');
                el.classList.add('hl-done');
                fill._wa = fill.animate(
                  [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
                  { duration: 500, delay: el._heroEverPlayed ? 0 : 420, easing: EASE_HL, fill: 'both' }
                );
                el._heroEverPlayed = true;
                fill._wa.onfinish = function () { el._playing = false; };
              } else {
                startPlay(el);
              }
            }
          } else {
            startPlay(el);
          }
        }
      });
    }, { threshold: [0, 0.4] });
    tracked.forEach(function (el) { cleanIo.observe(el); });

    // 前进/后退走 bfcache 快照恢复时，pageshow 把当前在视口内的元素从头播一遍
    window.addEventListener('pageshow', function (e) {
      if (!reduceMotion && e.persisted) {
        tracked.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) startPlay(el);
        });
      }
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
