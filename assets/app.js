/* Nori 介绍站 · v14 —— 极简交互：移动菜单、代码复制、画廊切换、大图预览 */
(function () {
  'use strict';
  var doc = document;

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

  // 3. 首页界面画廊切换（最多 3 张精选图）
  var galleryImg = doc.getElementById('gallery-img');
  var galleryTitle = doc.getElementById('gallery-title');
  var galleryDesc = doc.getElementById('gallery-desc');
  if (galleryImg) {
    var tabs = doc.querySelectorAll('.gallery-tab');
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
      });
    });
  }

  // 4. 简单黑底大图灯箱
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
