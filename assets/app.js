/* ==========================================================================
   Nori 介绍站 · v12
   纯本地脚本：不使用 ES module，兼容 file:// 与 GitHub Pages 子路径。
   功能：主题（浅/深/跟随系统 + localStorage + View Transitions）、
        移动端抽屉、滚动入场、聚光灯、磁吸按钮、数字滚动、3D 视差、
        截图灯箱、滚动进度与四步点亮、子页目录高亮、代码复制、
        上下文文件模拟器、插件插槽交互图、Manager 自主契约切换。
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  function isReduce() { return !!reduceMq.matches; }

  /* ---------------- 1. 主题管理 ---------------- */
  var THEME_KEY = 'nori-theme';
  var themeBtn = doc.getElementById('theme-toggle');
  var themeLabel = doc.getElementById('theme-label');
  var themeMeta = doc.querySelector('meta[name="theme-color"]');

  function safeGet(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) { /* file:// 受限时静默降级 */ }
  }

  function resolveTheme(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function labelForPref(pref) {
    if (pref === 'light') return '浅色';
    if (pref === 'dark') return '深色';
    return '自动';
  }

  function applyTheme(pref, useVt) {
    var resolved = resolveTheme(pref);
    var applyDom = function () {
      root.setAttribute('data-theme', resolved);
      root.setAttribute('data-theme-pref', pref);
      if (themeMeta) themeMeta.setAttribute('content', resolved === 'light' ? '#f5f5f5' : '#090909');
      if (themeLabel) themeLabel.textContent = labelForPref(pref);
      if (themeBtn) {
        var text = pref === 'auto' ? '跟随系统' : (pref === 'light' ? '浅色' : '深色');
        themeBtn.setAttribute('aria-label', '切换主题（当前：' + text + '）');
        themeBtn.setAttribute('title', '当前：' + text + ' · 点击切换');
      }
    };

    if (useVt && !isReduce() && typeof doc.startViewTransition === 'function') {
      root.classList.add('theme-vt');
      var vt = doc.startViewTransition(applyDom);
      vt.finished.then(function () { root.classList.remove('theme-vt'); }).catch(function () { root.classList.remove('theme-vt'); });
    } else {
      applyDom();
    }
  }

  // 初始化按钮文字（HTML 头内脚本已设置 data-theme）
  (function initTheme() {
    var saved = safeGet(THEME_KEY);
    var pref = (saved === 'light' || saved === 'dark' || saved === 'auto') ? saved : 'auto';
    applyTheme(pref, false);
    if (window.matchMedia) {
      var sysMq = window.matchMedia('(prefers-color-scheme: light)');
      var onSys = function () {
        var cur = root.getAttribute('data-theme-pref') || 'auto';
        if (cur === 'auto') applyTheme('auto', false);
      };
      if (sysMq.addEventListener) sysMq.addEventListener('change', onSys);
      else if (sysMq.addListener) sysMq.addListener(onSys);
    }
  })();

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var curPref = root.getAttribute('data-theme-pref') || 'auto';
      var curShown = root.getAttribute('data-theme') || 'dark';
      var sysPref = (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
      var next;
      if (curPref === 'auto') {
        next = curShown === 'dark' ? 'light' : 'dark';
      } else if (curPref === sysPref) {
        next = 'auto';
      } else {
        next = sysPref;
      }
      safeSet(THEME_KEY, next);
      applyTheme(next, true);
    });
  }

  /* ---------------- 2. 页面载入入场 ---------------- */
  function markLoaded() { root.classList.add('loaded'); }
  if (doc.readyState === 'complete' || doc.readyState === 'interactive') {
    setTimeout(markLoaded, 20);
  } else {
    doc.addEventListener('DOMContentLoaded', function () { setTimeout(markLoaded, 20); });
  }
  // 兜底：确保任何情况下都显示内容
  setTimeout(markLoaded, 600);

  /* ---------------- 3. 吸顶导航 / 顶部进度 / 移动端抽屉 ---------------- */
  var nav = doc.getElementById('nav');
  var progressBar = doc.getElementById('page-progress-bar');
  function onNavScroll() {
    if (nav) nav.classList.toggle('is-stuck', window.scrollY > 18);
    if (progressBar) {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }
  }
  window.addEventListener('scroll', onNavScroll, { passive: true });
  onNavScroll();

  var menuBtn = doc.getElementById('menu-toggle');
  var drawer = doc.getElementById('mobile-drawer');
  function setDrawer(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    drawer.hidden = !open;
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      setDrawer(drawer.hidden);
    });
    Array.prototype.forEach.call(drawer.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        setDrawer(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && !drawer.hidden) setDrawer(false);
    });
  }

  /* ---------------- 4. 滚动入场（默认可见，reduced-motion 直接全部显示） ---------------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll('.reveal-up, .reveal-mask'));
  if (isReduce() || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var sweepPending = false;
    var lastSweepY = window.scrollY || 0;
    function revealSweep() {
      sweepPending = false;
      var vh = window.innerHeight || doc.documentElement.clientHeight || 800;
      var curY = window.scrollY || 0;
      var jumped = Math.abs(curY - lastSweepY) > vh * 0.85;
      lastSweepY = curY;
      revealEls = revealEls.filter(function (el) {
        if (el.classList.contains('is-in')) return false;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.95 || r.bottom < 0) {
          if ((r.bottom < 0 || jumped) && !isReduce()) {
            // 拖动滚动条大幅瞬跳或已越过的元素直接落定，不留下半透明淡入残影
            el.style.transition = 'none';
            el.classList.add('is-in');
            void el.offsetHeight;
            el.style.transition = '';
          } else {
            el.classList.add('is-in');
          }
          io.unobserve(el);
          return false;
        }
        return true;
      });
    }
    function scheduleSweep() {
      if (!sweepPending) { sweepPending = true; requestAnimationFrame(revealSweep); }
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 });
    revealEls.forEach(function (el) { io.observe(el); });
    window.addEventListener('scroll', scheduleSweep, { passive: true });
    document.addEventListener('scroll', scheduleSweep, { capture: true, passive: true });
    window.addEventListener('resize', scheduleSweep, { passive: true });
    window.addEventListener('hashchange', function () { setTimeout(revealSweep, 50); });
    setTimeout(revealSweep, 60);
    var revealTimer = setInterval(function () {
      if (!revealEls.length) { clearInterval(revealTimer); return; }
      revealSweep();
    }, 700);
  }
  reduceMq.addEventListener && reduceMq.addEventListener('change', function (e) {
    if (e.matches) {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    }
  });

  /* ---------------- 5. 聚光灯卡片 ---------------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.spot-card'), function (card) {
    card.addEventListener('pointermove', function (e) {
      if (isReduce() || e.pointerType === 'touch') return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------- 6. 磁吸按钮 ---------------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.magnetic'), function (btn) {
    btn.addEventListener('pointermove', function (e) {
      if (isReduce() || e.pointerType === 'touch' || window.innerWidth < 900) return;
      var r = btn.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
      btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
    });
    btn.addEventListener('pointerleave', function () {
      btn.style.transform = '';
    });
  });

  /* ---------------- 7. 数字滚动计数 ---------------- */
  function runCount(el) {
    if (el.getAttribute('data-counted') === '1') return;
    el.setAttribute('data-counted', '1');
    var to = parseFloat(el.getAttribute('data-to') || '0');
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    if (isReduce()) { el.textContent = to.toFixed(dec); return; }
    var start = null;
    var dur = 1100;
    function tick(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (to * eased).toFixed(dec);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var countEls = doc.querySelectorAll('.count');
  if (countEls.length) {
    if ('IntersectionObserver' in window && !isReduce()) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      Array.prototype.forEach.call(countEls, function (el) { cio.observe(el); });
    } else {
      Array.prototype.forEach.call(countEls, runCount);
    }
  }

  /* ---------------- 8. 首屏 3D 视差 + 光泽 ---------------- */
  var tiltStage = doc.getElementById('hero-tilt');
  if (tiltStage) {
    var tiltCard = tiltStage.querySelector('.tilt-card');
    var rafTilt = null;
    var lastEv = null;
    function resetTilt() {
      if (!tiltCard) return;
      tiltCard.style.setProperty('--rx', '0deg');
      tiltCard.style.setProperty('--ry', '0deg');
      tiltCard.style.setProperty('--sheen', '0');
    }
    tiltStage.addEventListener('pointermove', function (e) {
      if (isReduce() || e.pointerType === 'touch' || window.innerWidth < 900) return;
      lastEv = e;
      if (rafTilt) return;
      rafTilt = requestAnimationFrame(function () {
        rafTilt = null;
        if (!lastEv || !tiltCard) return;
        var r = tiltStage.getBoundingClientRect();
        var px = (lastEv.clientX - r.left) / r.width;
        var py = (lastEv.clientY - r.top) / r.height;
        var ry = (px - 0.5) * 11;
        var rx = (0.5 - py) * 9;
        tiltCard.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        tiltCard.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        tiltCard.style.setProperty('--sx', (px * 100).toFixed(1) + '%');
        tiltCard.style.setProperty('--sy', (py * 100).toFixed(1) + '%');
        tiltCard.style.setProperty('--sheen', '1');
      });
    });
    tiltStage.addEventListener('pointerenter', function () {
      if (tiltCard && !isReduce()) tiltCard.style.transition = 'transform 0.16s ease-out';
    });
    tiltStage.addEventListener('pointerleave', function () {
      if (tiltCard) {
        tiltCard.style.transition = '';
        resetTilt();
      }
    });
  }

  /* ---------------- 9. 截图灯箱 ---------------- */
  var lb = doc.getElementById('shot-lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lb-cap');
    var lbClose = lb.querySelector('.lb-close');
    var lastTrigger = null;
    function openLb(src, alt, cap) {
      lastTrigger = doc.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || '';
      lbCap.textContent = cap || '';
      lb.hidden = false;
      doc.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    }
    function closeLb() {
      lb.hidden = true;
      doc.body.style.overflow = '';
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
    }
    Array.prototype.forEach.call(doc.querySelectorAll('.shot .shot-frame img'), function (img) {
      img.parentElement.setAttribute('tabindex', '0');
      img.parentElement.setAttribute('role', 'button');
      img.parentElement.setAttribute('aria-label', '放大查看截图：' + (img.alt || ''));
      var go = function () {
        var fig = img.closest('.shot');
        var capEl = fig ? fig.querySelector('figcaption') : null;
        openLb(img.getAttribute('src'), img.alt, capEl ? capEl.textContent : '');
      };
      img.parentElement.addEventListener('click', go);
      img.parentElement.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
  }

  /* ---------------- 10. 代码复制 ---------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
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
    btn.addEventListener('click', function () {
      var text = pre.textContent.replace(/\n+$/, '');
      copyText(text).then(function () {
        btn.textContent = '已复制';
        btn.classList.add('is-done');
        setTimeout(function () { btn.textContent = '复制'; btn.classList.remove('is-done'); }, 1800);
      }).catch(function () {
        btn.textContent = '请手动选择';
        setTimeout(function () { btn.textContent = '复制'; }, 1800);
      });
    });
  });

  /* ---------------- 11. 上下文生命周期四步 + 子页目录高亮 ---------------- */
  var loopBox = doc.getElementById('loop-scroll');
  if (loopBox) {
    var loopFill = doc.getElementById('loop-line-fill');
    var loopSteps = Array.prototype.slice.call(loopBox.querySelectorAll('.loop-step'));
    var onLoop = function () {
      if (isReduce()) {
        loopSteps.forEach(function (s) { s.classList.add('is-lit'); });
        if (loopFill) loopFill.style.height = '100%';
        return;
      }
      var r = loopBox.getBoundingClientRect();
      var anchor = window.innerHeight * 0.62;
      var ratio = (anchor - r.top) / Math.max(1, r.height);
      ratio = Math.min(1, Math.max(0, ratio));
      if (loopFill) loopFill.style.height = (ratio * 100).toFixed(1) + '%';
      loopSteps.forEach(function (s, i) {
        var sr = s.getBoundingClientRect();
        s.classList.toggle('is-lit', sr.top < window.innerHeight * 0.82);
      });
    };
    window.addEventListener('scroll', onLoop, { passive: true });
    onLoop();
  }

  var tocLinks = Array.prototype.slice.call(doc.querySelectorAll('.sub-toc a[href^="#"]'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var secMap = {};
    tocLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = doc.getElementById(id);
      if (sec) secMap[id] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
          var link = secMap[e.target.id];
          if (link) link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    Object.keys(secMap).forEach(function (id) {
      spy.observe(doc.getElementById(id));
    });
  }

  /* ==========================================================================
     12. 交互组件 A：「上下文，就是一个文件」状态机模拟器
     事实依据 docs/context.md：
     - 每轮开始检查磁盘文件哈希 / 解析；repair_tool_pairs 补齐缺失 tool 结果、
       清理孤儿结果、把夹在 tool 批次中间的非 tool 条目挪到整批之后。
     - 取消时 finish_cancelled 为未返回结果的工具补齐关闭结果，再追加已完成工具的插入项。
     - JSON 解析失败时保持文件原样、坏原文进 log/broken/，用内存中上一份有效条目继续并加 [harness] 说明。
     ========================================================================== */
  (function initContextSim() {
    var box = doc.getElementById('ctx-demo');
    if (!box) return;

    var listEl = doc.getElementById('ctx-list');
    var badgeEl = doc.getElementById('ctx-badge');
    var pairEl = doc.getElementById('ctx-pair-check');
    var titleEl = doc.getElementById('ctx-title');
    var descEl = doc.getElementById('ctx-desc');
    var fileStateEl = doc.getElementById('ctx-file-state');
    var lastGoodEl = doc.getElementById('ctx-lastgood');
    var openCallsEl = doc.getElementById('ctx-open-calls');
    var tokensEl = doc.getElementById('ctx-tokens');
    var usageFill = doc.getElementById('ctx-usage-fill');
    var hashEl = doc.getElementById('ctx-hash');

    var bRun = doc.getElementById('ctx-run');
    var bInterrupt = doc.getElementById('ctx-interrupt');
    var bCorrupt = doc.getElementById('ctx-corrupt');
    var bRepair = doc.getElementById('ctx-repair');
    var bReset = doc.getElementById('ctx-reset');

    var state = {};

    function initialItems() {
      return [
        { role: 'user', content: '帮我修复登录页在窄屏下的横向溢出，并跑一遍测试。', tag: '初始请求' }
      ];
    }

    function makeHash(seed) {
      var h = 2166136261;
      var s = JSON.stringify(state.items || []);
      for (var i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return (h >>> 0).toString(16).slice(0, 8);
    }

    function checkPairs() {
      // 检查：每个 assistant.tool_calls 后紧跟全部对应 tool 结果；无孤儿 tool。
      var calls = {};
      var orphan = [];
      var misordered = false;
      var pending = [];
      for (var i = 0; i < state.items.length; i++) {
        var it = state.items[i];
        if (it.role === 'assistant' && it.toolCalls && it.toolCalls.length) {
          for (var k = 0; k < it.toolCalls.length; k++) {
            var cid = it.toolCalls[k].id;
            calls[cid] = true;
            pending.push(cid);
          }
        } else if (it.role === 'tool') {
          var idx = pending.indexOf(it.toolCallId);
          if (idx === -1) {
            orphan.push(it);
          } else {
            // 若 pending 前面还有其他未闭合调用，说明顺序被插队打断
            if (idx > 0) misordered = true;
            pending.splice(idx, 1);
          }
        } else {
          if (pending.length) misordered = true;
        }
      }
      return {
        openIds: pending.slice(),
        orphanCount: orphan.length,
        misordered: misordered,
        ok: pending.length === 0 && orphan.length === 0 && !misordered
      };
    }

    function repairPairs(reasonLabel) {
      var added = 0, removed = 0, moved = 0;
      var out = [];
      var i = 0;
      while (i < state.items.length) {
        var it = state.items[i];
        if (it.role === 'assistant' && it.toolCalls && it.toolCalls.length) {
          out.push(it);
          var ids = it.toolCalls.map(function (t) { return t.id; });
          var found = {};
          var wedged = [];
          var j = i + 1;
          while (j < state.items.length) {
            var nx = state.items[j];
            if (nx.role === 'tool') {
              if (ids.indexOf(nx.toolCallId) !== -1 && !found[nx.toolCallId]) {
                found[nx.toolCallId] = true;
                out.push(nx);
              } else {
                // 孤儿结果：对应调用不存在
                wedged.push(nx);
                removed++;
              }
            } else if (nx.role === 'assistant' && nx.toolCalls && nx.toolCalls.length) {
              break;
            } else {
              // 检查是不是后面还有属于本批的 tool 结果；若有则先收集为非 tool 插入项，稍后挪到整批之后
              var moreTool = false;
              for (var m = j + 1; m < state.items.length; m++) {
                var mm = state.items[m];
                if (mm.role === 'tool' && ids.indexOf(mm.toolCallId) !== -1 && !found[mm.toolCallId]) { moreTool = true; break; }
                if (mm.role === 'assistant' && mm.toolCalls && mm.toolCalls.length) break;
              }
              if (moreTool) {
                wedged.push(nx);
                moved++;
                j++;
                continue;
              } else {
                break;
              }
            }
            j++;
          }
          // 补齐缺失的 tool 关闭结果（保持全部 tool 连续）
          ids.forEach(function (cid) {
            if (!found[cid]) {
              added++;
              out.push({
                role: 'tool',
                toolCallId: cid,
                content: 'Error: tool execution was interrupted before returning a result.（修补补齐的关闭结果）',
                isError: true,
                synth: true
              });
            }
          });
          // 再追加被夹在中间的插入项
          wedged.forEach(function (w) { out.push(w); });
          i = j;
          continue;
        }
        if (it.role === 'tool') {
          // 孤儿 tool（无对应 assistant tool_call）
          var exists = false;
          for (var p = 0; p < out.length; p++) {
            var prev = out[p];
            if (prev.role === 'assistant' && prev.toolCalls) {
              for (var q = 0; q < prev.toolCalls.length; q++) {
                if (prev.toolCalls[q].id === it.toolCallId) exists = true;
              }
            }
          }
          if (!exists) { removed++; i++; continue; }
        }
        out.push(it);
        i++;
      }
      state.items = out;
      state.repairedCount = (state.repairedCount || 0) + added + removed + moved;
      return { added: added, removed: removed, moved: moved, label: reasonLabel || '' };
    }

    function setExplain(title, desc, badge, stateKey) {
      state.title = title;
      state.desc = desc;
      state.badge = badge;
      state.stateKey = stateKey;
    }

    function render(opts) {
      opts = opts || {};
      box.setAttribute('data-state', state.stateKey);
      box.setAttribute('data-step', String(state.step));
      badgeEl.textContent = state.badge;
      titleEl.textContent = state.title;
      descEl.textContent = state.desc;

      var check = checkPairs();
      if (!state.brokenJson && !check.ok && !state.damaged && !check.misordered && check.orphanCount === 0) {
        box.setAttribute('data-state', 'open');
      }
      if (state.brokenJson) {
        pairEl.textContent = 'JSON 未闭合 · 需修复';
        fileStateEl.textContent = '非法 JSON · 已备份原文';
        hashEl.textContent = 'sha 未更新';
      } else {
        pairEl.textContent = check.ok ? '配对校验 ✓' : (check.misordered || check.orphanCount ? '批次顺序异常' : '未闭合 tool_call · ' + check.openIds.length);
        fileStateEl.textContent = check.ok ? '有效 JSON · 已同步' : '有效 JSON · 配对待修补';
        hashEl.textContent = 'sha ' + makeHash() + '…';
      }
      openCallsEl.textContent = check.openIds.length + ' 个';
      lastGoodEl.textContent = state.lastGood ? '已记录基线' : '无（待首次接受）';

      // 估算 token 占用（演示用估算值）
      var chars = 0;
      state.items.forEach(function (it) {
        chars += (it.content || '').length;
        if (it.toolCalls) chars += JSON.stringify(it.toolCalls).length;
      });
      var estTokens = Math.round(chars * 1.4 + 680);
      tokensEl.textContent = estTokens.toLocaleString('en-US') + ' tokens';
      usageFill.style.width = Math.min(100, Math.max(3, (estTokens / 128000) * 100 * 4)).toFixed(2) + '%';

      listEl.innerHTML = '';
      if (state.brokenJson) {
        var liB = doc.createElement('li');
        liB.className = 'json-broken-box';
        liB.innerHTML =
          '<h4>✕ parse_transcript 失败：EOF while parsing an array</h4>' +
          '<pre>[{"role":"user","content":"帮我修复登录页…"},\n {"role":"assistant","cont</pre>' +
          '<p>核心不拿半解析的条目去调模型：坏原文备份到 <code>log/broken/</code>，内存继续用上一份有效条目，并追加 <code>[harness]</code> 说明告知模型。点「立即修补」恢复可解析的合法 JSON。</p>';
        listEl.appendChild(liB);
        return;
      }

      state.items.forEach(function (it, idx) {
        var li = doc.createElement('li');
        li.className = 'ctx-item role-' + it.role + (it.inject ? ' is-inject' : '') + (it.synth ? ' is-synth' : '');
        if (opts.highlightLast && idx === state.items.length - 1) li.classList.add('is-new-flash');
        if (it.toolCalls) {
          var hasOpen = it.toolCalls.some(function (tc) { return check.openIds.indexOf(tc.id) !== -1; });
          if (hasOpen) li.classList.add('is-flagged');
        }
        if (opts.flagIds && it.toolCallId && opts.flagIds.indexOf(it.toolCallId) !== -1) li.classList.add('is-flagged');
        if (it.inject && check.misordered) li.classList.add('is-flagged');
        if (opts.flagOrphans && it.role === 'tool' && opts.flagOrphans.indexOf(it.toolCallId) !== -1) li.classList.add('is-flagged');

        var meta = '';
        if (it.toolCallId) meta = '<span class="ci-meta">tool_call_id: ' + escapeHtml(it.toolCallId) + '</span>';
        if (it.isError) meta += '<span class="flag-tag">is_error: true</span>';
        if (it.synth) meta += '<span class="ci-meta">synthesized</span>';
        if (it.inject) meta += '<span class="ci-meta">name: ' + escapeHtml(it.inject) + '</span>';

        var body = escapeHtml(it.content || '');
        if (it.toolCalls) {
          body += '<div class="tool-chips">';
          it.toolCalls.forEach(function (tc) {
            body += '<span class="tool-chip">' + escapeHtml(tc.name) + ' · id: ' + escapeHtml(tc.id) + '</span>';
          });
          body += '</div>';
        }
        li.innerHTML =
          '<span class="ci-idx">' + (idx + 1) + '</span>' +
          '<div><div class="ci-head"><span class="ci-role">' + it.role + '</span>' + meta + '</div>' +
          '<div class="ci-body">' + body + '</div></div>';
        listEl.appendChild(li);
      });

      // 未闭合调用的「缺口占位」提示（虚线框表示它尚未在文件中，不是伪造条目）
      if (check.openIds.length) {
        check.openIds.forEach(function (cid) {
          var gl = doc.createElement('li');
          gl.className = 'ctx-item ctx-ghost';
          gl.setAttribute('data-ghost-id', cid);
          gl.innerHTML =
            '<span class="ci-idx">?</span>' +
            '<div><div class="ci-head"><span class="ci-role">tool</span><span class="flag-tag">缺口 · 不在文件中</span><span class="ci-meta">tool_call_id: ' + escapeHtml(cid) + '</span></div>' +
            '<div class="ci-body">这里没有对应的 role="tool" 结果。直接发给供应商会因配对不完整被拒；点「立即修补」或「运行一步」补齐。</div></div>';
          listEl.appendChild(gl);
        });
      }

      // 按钮可用性提示（保持全部可点击，但修补在健康且完整时给出提示）
      bRepair.disabled = false;
    }

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function reset() {
      state = {
        items: initialItems(),
        step: 0,
        round: 1,
        lastGood: true,
        brokenJson: false,
        damaged: false,
        scriptIdx: 0
      };
      seqCounter = 100;
      setExplain(
        '一份干净的上下文文件',
        '里面只有一条用户消息。点击「运行一步」，看模型回复、工具调用与工具结果怎样一条条写回这个文件。',
        '就绪',
        'idle'
      );
      render();
    }

    // 脚本化单步：每一步都根据 transcript.json 里真实的最后一条与配对状态推导
    var seqCounter = 100;
    function runStep() {
      // 情况 1：磁盘文件 JSON 损坏 -> 先恢复合法 JSON（内存保留上一份有效条目）
      if (state.brokenJson) {
        state.brokenJson = false;
        state.damaged = false;
        setExplain(
          '已恢复合法 JSON（沿用上一份有效条目）',
          'JSON 解析失败后核心不会把坏文件发给模型：坏原文在 log/broken/，内存里的有效条目继续可用。现在文件重新合法了，但中断留下的配对缺口还在——点「立即修补」或直接再点「运行一步」触发 repair_tool_pairs。',
          'JSON 已恢复 · 待修配对',
          'unpaired'
        );
        render();
        return;
      }

      var check = checkPairs();
      // 情况 2：存在中断/手改留下的残缺（标记 damaged、批次夹杂物或孤儿结果）-> 下轮开头 repair_tool_pairs
      if (state.damaged || check.misordered || check.orphanCount > 0) {
        var rep = repairPairs('auto-turn');
        state.damaged = false;
        state.step++;
        state.items.push({
          role: 'user',
          content: '[harness] 工具调用配对已修补：补齐缺失关闭结果、移除孤儿结果并整理插入顺序后，继续当前任务。',
          inject: 'tool_pairs_repaired'
        });
        setExplain(
          '回合开始：repair_tool_pairs 自动修补',
          '新一轮开始发现磁盘 transcript.json 有残缺配对：补齐了 ' + rep.added + ' 条缺失 tool 结果、清理 ' + rep.removed + ' 条孤儿结果、把 ' + rep.moved + ' 条夹在中间的插入项挪到整批之后，并写入 name: "tool_pairs_repaired" 的说明条目。再点「运行一步」继续模型推理。',
          '自动修补完成 ✓',
          'repaired'
        );
        render({ highlightLast: true });
        return;
      }

      var last = state.items[state.items.length - 1];

      // 情况 3：上一条是 assistant(tool_calls) 且没有中断 -> 正常执行工具，连续写回所有未闭合的 role=tool
      if (last && last.role === 'assistant' && last.toolCalls && last.toolCalls.length) {
        var open = checkPairs().openIds;
        open.forEach(function (cid) {
          var tname = '';
          for (var k = 0; k < last.toolCalls.length; k++) {
            if (last.toolCalls[k].id === cid) tname = last.toolCalls[k].name;
          }
          var out, isErr = false;
          if (tname === 'bash') {
            out = 'Running 3 tests (390×844)\n  ✘ login 页面无横向溢出（scrollWidth 408 > 390）\n[exit 1, 2.8s]\n完整输出已写入 log/outputs/' + cid + '.txt';
            isErr = true;
          } else {
            out = '已替换 src/login.css：为 .login-shell 添加 min-width: 0（1 处替换）';
          }
          state.items.push({ role: 'tool', toolCallId: cid, content: out, isError: isErr, toolStage: tname });
        });
        state.step++;
        setExplain(
          '第 ③④ 步 · 工具结果连续写回 transcript.json',
          '所有 role="tool" 结果紧跟着对应调用连续写入（失败的测试带 is_error: true，回合继续）。配对恢复完整！再点「运行一步」看模型如何根据这个结果决定下一步。',
          '配对完整 ✓',
          'step-tool'
        );
        render({ highlightLast: true });
        return;
      }

      // 情况 4：上一条是 tool -> 模型根据结果决定：修 edit 或给最终答复
      if (last && last.role === 'tool') {
        var cid = 'call_' + (++seqCounter);
        if (last.isError || last.toolStage === 'bash') {
          state.items.push({
            role: 'assistant',
            content: '测试发现 390px 宽度下横向溢出 18px，原因是 flex 子项没有 min-width: 0。我来改掉它。',
            toolCalls: [{ id: cid, name: 'edit', arguments: { path: 'src/login.css', old_string: '.login-shell {', new_string: '.login-shell {\n  min-width: 0;' } }]
          });
          state.step++;
          setExplain(
            '模型读到 is_error 结果，继续发起 edit 调用',
            '工具失败（测试没过）不会中断回合——错误结果作为普通 tool 条目进入上下文，模型看到原因后决定调用 edit 修复。现在又有 1 个待返回的调用（可以点「运行一步」执行它，或「模拟中断」打断它）。',
            '等待 edit 返回',
            'open'
          );
        } else {
          state.items.push({
            role: 'assistant',
            content: '修好了：.login-shell 加上 min-width: 0 后，390px 下 scrollWidth 与 clientWidth 均为 390，3 个登录页测试全部通过。'
          });
          state.lastGood = true;
          state.step++;
          setExplain(
            '最终回复落盘 · 更新 last_good 基线',
            '这条 assistant 不带任何 tool_calls，回合干净结束。只有经过模型供应商接受的干净结果才会写进 .state/transcript.last_good.json。再点「运行一步」会模拟用户发来下一条新指令。',
            '本轮完成 · 已记基线',
            'done'
          );
        }
        render({ highlightLast: true });
        return;
      }

      // 情况 5a：上一轮已以最终回复结束 -> 新用户消息写入文件开启新回合
      if (last && last.role === 'assistant') {
        state.items.push({ role: 'user', content: '再帮我确认一下 375px 小屏下也没有横向溢出。' });
        state.step++;
        setExplain('新一轮从一条 user 消息开始', '用户追加了一条新指令，作为 role="user" 追加进 transcript.json。再点「运行一步」看模型如何响应。', '新回合输入', 'new-input');
        render({ highlightLast: true });
        return;
      }

      // 情况 5b：上一条是 user（或注入说明） -> 模型发起首轮 bash 测试调用
      var cidB = 'call_' + (++seqCounter);
      state.items.push({
        role: 'assistant',
        content: '我先跑一遍登录页的端到端测试，复现一下问题。',
        toolCalls: [{ id: cidB, name: 'bash', arguments: { command: 'npm run test:e2e -- login.spec.ts', timeout_s: 120 } }]
      });
      state.step++;
      setExplain(
        '第 ② 步 · assistant(tool_calls) 写入文件',
        '模型决定调用内置 bash 工具，条目连同 tool_calls 一起写进 transcript.json。注意右侧「未闭合调用：1 个」：工具结果还没回来，这是正常执行中间态，不是损坏——再点「运行一步」就会执行工具并补回结果。',
        '工具执行中（未闭合 1）',
        'open'
      );
      render({ highlightLast: true });
    }

    function lastOpenId(items) {
      var pending = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.role === 'assistant' && it.toolCalls) {
          it.toolCalls.forEach(function (t) { pending.push(t.id); });
        } else if (it.role === 'tool') {
          var k = pending.indexOf(it.toolCallId);
          if (k !== -1) pending.splice(k, 1);
        }
      }
      return pending[0] || 'call_unknown';
    }

    function simulateInterrupt() {
      state.brokenJson = false;
      state._expectReply = null;
      var cur = checkPairs();

      if (!cur.ok && cur.openIds.length > 0 && cur.orphanCount === 0 && !cur.misordered) {
        // 当前已经有一条刚发出、尚未返回的调用：这次中断就直接发生在它身上，不凭空补别的工具
        state.damaged = true;
        var cidOpen = cur.openIds[0];
        state.step++;
        state.lastGood = false;
        setExplain(
          '刚才发出的调用被打断了（' + cidOpen + '）',
          '用户在你刚写入 assistant(tool_calls) 后点击了停止，这个调用永远没有返回 role="tool" 结果。你可以点「立即修补」，或直接点「运行一步」在下一轮开始时让 repair_tool_pairs 自动补齐关闭结果。',
          '已中断 · 配对损坏',
          'unpaired'
        );
        render({ flagIds: [cidOpen] });
        return;
      }

      // 当前已闭合（或无未闭合调用）：构造一次「并行 read 两个工具，中途取消」的干净现场
      state.damaged = true;
      var cidA = 'call_a' + String(state.items.length);
      var cidB = 'call_b' + String(state.items.length);
      state.items.push({
        role: 'assistant',
        content: '并行做两件事：读一下登录样式源码，同时看一张 390px 截图确认布局。',
        toolCalls: [
          { id: cidA, name: 'read', arguments: { path: 'src/login.css' } },
          { id: cidB, name: 'read', arguments: { path: 'shots/mobile.png', context_reason: '核对移动端布局' } }
        ]
      });
      state.items.push({ role: 'tool', toolCallId: cidA, content: '1  .login-shell { display: flex; }\n2  .btn-row { width: 100%; }' });
      state.items.push({ role: 'user', content: '（read 附带的截图条目，指向 attachments/…-mobile.png）', inject: 'read:image' });
      state.step++;
      state.lastGood = false;

      setExplain(
        '并行批次被取消：缺 1 条结果，图片插入还夹错了位置',
        '模型并行发出两个 read（' + cidA + '、' + cidB + '），用户中途点停止：第一个已返回，但它的图片附件条目夹进了 tool 批次中间；第二个永远没有返回结果。点「立即修补」或「运行一步」，看核心如何补齐 ' + cidB + ' 并把插入项挪到整批 tool 之后。',
        '已中断 · 配对损坏',
        'unpaired'
      );
      render({ flagIds: [cidB] });
    }

    function simulateCorrupt() {
      if (state.brokenJson) {
        // 再按一次损坏：注入更夸张的错位现场（孤儿 tool + 插中间 + 未闭合）
        injectStructuralChaos();
        return;
      }
      // 第一次点「模拟损坏」：手改 transcript.json 导致 JSON 不合法
      state.brokenJson = true;
      state.step++;
      setExplain(
        '你手改 transcript.json 时少写了一个括号',
        '核心在每轮开始和工具写回前重读这个文件，发现 JSON 解析失败。它不会把坏数据发给模型：坏原文留在 log/broken/，本轮继续用内存里上一份合法条目，并给模型加一条 [harness] 说明。点「立即修补」直接恢复合法文件并修好配对。',
        'JSON 损坏',
        'broken'
      );
      render();
    }

    function injectStructuralChaos() {
      state.brokenJson = false;
      state.damaged = true;
      var orphanId = 'call_orphan_' + state.items.length;
      state.items.splice(Math.min(2, state.items.length), 0, { role: 'tool', toolCallId: orphanId, content: '残留的旧工具结果（没有对应的 tool_call）' });
      setExplain(
        '手工编辑制造的「孤儿 tool 结果」',
        '文件语法上是合法 JSON，但多出一条找不到对应 assistant.tool_calls 的孤儿 tool 结果。DeepSeek / OpenAI / Anthropic 遇到这种顺序都会回 400。点「立即修补」调用 repair_tool_pairs 清理。',
        '配对结构异常',
        'unpaired'
      );
      render({ flagOrphans: [orphanId] });
    }

    function repairNow() {
      var wasBroken = state.brokenJson;
      state.brokenJson = false;
      state.damaged = false;
      state._expectReply = null;
      var rep = repairPairs('manual');
      state.step++;
      var detail = [];
      if (wasBroken) detail.push('恢复了损坏的 JSON 并回退到最后一份可解析状态');
      if (rep.added) detail.push('为 ' + rep.added + ' 个缺失调用补上了合成关闭结果（is_error: true）');
      if (rep.moved) detail.push('把 ' + rep.moved + ' 条夹在批次中间的插入项挪到整批 tool 结果之后');
      if (rep.removed) detail.push('清理了 ' + rep.removed + ' 条孤儿结果');
      if (!detail.length) detail.push('当前文件与配对本就健康，无需改动条目');
      setExplain(
        detail.length && (wasBroken || rep.added || rep.moved || rep.removed) ? '修补完成：配对校验 ✓' : '检查完毕：本来就健康',
        detail.join('；') + '。修复来源标记为 harness 条目写进上下文，现在文件可以直接发给任何严格的模型接口。',
        '修补完成 ✓',
        'repaired'
      );
      render({ highlightLast: (rep.added > 0) });
    }

    bRun.addEventListener('click', runStep);
    bInterrupt.addEventListener('click', simulateInterrupt);
    bCorrupt.addEventListener('click', simulateCorrupt);
    bRepair.addEventListener('click', repairNow);
    bReset.addEventListener('click', reset);

    reset();
  })();

  /* ==========================================================================
     13. 交互组件 B：插件插槽 / 架构交互图
     ========================================================================== */
  (function initPluginSlots() {
    Array.prototype.forEach.call(doc.querySelectorAll('.ps-demo'), function (box) {
      // 防重复初始化
      if (box.getAttribute('data-ps-init') === '1') return;
      box.setAttribute('data-ps-init', '1');

      // 在 info 面板补一个「启用/停用该插件」开关按钮
      var infoEl = box.querySelector('.ps-info');
      var powerRow = doc.createElement('div');
      powerRow.className = 'ps-power-row';
      powerRow.innerHTML = '<button type="button" class="btn btn-ghost btn-sm ps-power-btn">停用此插件</button><span class="ps-power-hint" style="font-size:12px;color:var(--muted)">实时预览界面变化</span>';
      var linkAnchor = infoEl.querySelector('[data-ps-field="link"]');
      if (linkAnchor && linkAnchor.parentNode === infoEl) infoEl.insertBefore(powerRow, linkAnchor);
      else infoEl.appendChild(powerRow);

      var tabs = Array.prototype.slice.call(box.querySelectorAll('.ps-tab'));
      var regions = Array.prototype.slice.call(box.querySelectorAll('[data-region]'));
      var nameEl = infoEl.querySelector('[data-ps-field="name"]');
      var pillEl = infoEl.querySelector('[data-ps-field="pill"]');
      var whereEl = infoEl.querySelector('[data-ps-field="where"]');
      var onEl = infoEl.querySelector('[data-ps-field="on"]');
      var offEl = infoEl.querySelector('[data-ps-field="off"]');
      var apiEl = infoEl.querySelector('[data-ps-field="api"]');
      var linkEl = infoEl.querySelector('[data-ps-field="link"]');
      var powerBtn = powerRow.querySelector('.ps-power-btn');

      // 真实源码核对后的映射（来源：plugins/*/ui、docs/plugin-api.md）
      var DATA = {
        markdown: {
          name: 'Markdown', ver: '0.2.1', pill: '纯 UI 插件 · 无进程',
          where: '挂载点：renderer (priority 110) + workspace <style>',
          on: '注册 markdown-reply（优先级 110，压过核心 reply 的 100）与 markdown-thinking：回复与思考按 CommonMark / GFM / KaTeX / 代码高亮渲染；不开原始 HTML，图片显示为链接。',
          off: '注销两个渲染器与注入的样式后，核心按优先级找到内置 reply 渲染器（100）——同样的文本退回为纯文本气泡，不会报错也不会丢内容。',
          api: ['host.ui.registerRenderer', 'id: markdown-reply', 'priority: 110', 'markdown-thinking'],
          hl: ['reply'],
          apiLink: 'plugins.html#anatomy'
        },
        changes: {
          name: 'changes', ver: '0.1.0', pill: '进程 + UI 插件',
          where: '挂载点：registerTurnFooter + registerPanel("changes-diff") + 进程钩子',
          on: '在 Python 进程里用 before_tool / turn 结束快照统计文件改动；UI 模块在每轮回复下方用 registerTurnFooter 渲染冻结改动卡片，点文件调 host.ui.openPanel("changes-diff") 打开右侧逐行 diff。',
          off: '停用后回合尾卡片和右侧 Diff 面板都会被注销（卡片连同组件一起从 DOM 移除），但这轮对话本身与核心工具照常运行。',
          api: ['registerTurnFooter', 'registerPanel', 'openPanel("changes-diff")'],
          hl: ['turnfoot', 'panel'],
          apiLink: 'plugins.html#bundled'
        },
        manager: {
          name: 'Manager', ver: '0.2.2', pill: '进程 + UI + profile',
          where: '挂载点：profile 身份 + 11 个管理工具 + settings 插槽 + registerBubbleColor',
          on: '声明了专属 profile（Manager），有自己的蓝色调气泡 manager-reply，在 settings 插槽（设置 → 扩展设置）放 RulesPanel 规则面板，并通过 Python 进程提供 11 个管理工具与规则引擎。',
          off: '停掉 Manager 插件后，专属身份、管理工具、规则面板与气泡颜色一起移除；普通的 Task 活动与核心工具完全不受影响，已派出去的 Task 也不会被连带取消。',
          api: ['profile: manager', 'registerSlot("settings")', 'registerBubbleColor'],
          hl: ['mgrBubble', 'mgrSettings'],
          apiLink: 'manager.html'
        },
        providers: {
          name: 'providers', ver: '0.2.0', pill: '进程 + UI 插件',
          where: '挂载点：modelSettings 插槽 + 自定义 RPC + plugin:// 模型地址',
          on: '在 modelSettings 插槽（设置 → 模型默认模型下方）渲染服务商管理表单，拉取 models.dev 预设并管理密钥，向核心提供 plugin://providers/<服务商>/<模型> 形式的模型选择。',
          off: '停用后 modelSettings 里的 providers 表单消失，已配置的 plugin://providers/… 模型不再可用；核心内置的 OpenAI 兼容模型（NORI_API_BASE / NORI_API_KEY / NORI_MODEL）仍然可用。',
          api: ['registerSlot("modelSettings")', 'plugin://providers/…', 'POST /api/plugins/providers/call'],
          hl: ['modelSettings', 'composer'],
          apiLink: 'plugins.html#bundled'
        },
        core: {
          name: '核心自带（nori-core）', ver: 'Rust', pill: '内置核心 · 非插件',
          where: '核心本体：会话骨架、输入框、顶栏与活动列表、reply 兜底渲染器',
          on: '顶栏、导航、活动列表、输入框与基础回复气泡由核心直接提供；它们构成插件插槽的「宿主」。注意核心是刻意留薄的，这些区域同样开放插槽追加或替换。',
          off: '核心不可停用——但你可以用插件换它的外壳：host.ui.setShell 换整个外框、overrideRoute 换路由、composer 插槽 placement: "replace" 换掉输入框、Tool 优先级换掉内置工具。',
          api: ['host.ui.setShell', 'overrideRoute', 'placement: "replace"', 'BUILTIN_PRIORITY -1000'],
          hl: ['topbar', 'nav', 'composer', 'usermsg'],
          apiLink: 'plugins.html#hooks'
        }
      };

      var curKey = 'markdown';
      var powered = {};

      function setActive(key) {
        if (!DATA[key]) return;
        curKey = key;
        var d = DATA[key];
        box.setAttribute('data-active', key);

        tabs.forEach(function (t) {
          var on = t.getAttribute('data-plugin') === key;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });

        regions.forEach(function (r) {
          var rid = r.getAttribute('data-region');
          r.classList.toggle('is-hl', d.hl.indexOf(rid) !== -1);
          r.classList.toggle('is-off-region', d.hl.indexOf(rid) !== -1 && !!powered[key]);
        });

        nameEl.textContent = d.name + ' · ' + d.ver;
        pillEl.textContent = d.pill;
        whereEl.textContent = d.where;
        onEl.textContent = d.on;
        offEl.textContent = d.off;
        apiEl.innerHTML = d.api.map(function (a) { return '<code>' + a.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</code>'; }).join('');
        if (linkEl) linkEl.setAttribute('href', d.apiLink);

        var isOff = !!powered[key];
        var canToggle = key !== 'core';
        box.classList.toggle('is-powered-off', isOff);
        powerBtn.disabled = !canToggle;
        powerBtn.textContent = canToggle ? (isOff ? '启用此插件' : '停用此插件') : '核心不可停用';
        powerRow.setAttribute('data-powered', isOff ? 'off' : 'on');
      }

      tabs.forEach(function (t) {
        t.addEventListener('click', function () { setActive(t.getAttribute('data-plugin')); });
      });
      regions.forEach(function (r) {
        r.addEventListener('click', function () {
          var rid = r.getAttribute('data-region');
          var order = ['markdown', 'changes', 'manager', 'providers', 'core'];
          for (var i = 0; i < order.length; i++) {
            if (DATA[order[i]].hl.indexOf(rid) !== -1) {
              setActive(order[i]);
              return;
            }
          }
        });
      });
      powerBtn.addEventListener('click', function () {
        if (curKey === 'core') return;
        powered[curKey] = !powered[curKey];
        setActive(curKey);
      });

      setActive(box.getAttribute('data-active') || 'markdown');
    });
  })();

  /* ---------------- 14. Manager 自主契约切换 ---------------- */
  (function initAutonomy() {
    var box = doc.getElementById('autonomy-box');
    if (!box) return;
    var DATA = {
      low: {
        tagline: '「用多参与几次，换取控制感与低返工风险。」',
        do: '围绕你已明确的意图做一次聚焦的调控批次（同一决策下并行发出的投递算一批），收齐结果并做相称核对后，把控制权交回你。',
        handback: '默认一批做完并核对后就把控制权交回你；遇到方向分叉时，带着核实过的事实、倾向和具体可选项来问你。若你本条消息明确说「连续做完」，它也会照做。',
        pitfall: '未经要求擅自开启新目标批次、替你做方向取舍，会让你失去控制感；但把「能自己查到的事实」拿去问你、或没核对就转发 Task 原话，同样是低效。',
        pct: '26%'
      },
      mid: {
        tagline: '「把明确目标的执行、跟进与纠偏交给我，只把方向与范围留给你。」',
        do: '收到第一批回复不当成终点：对照目标与验收条件找差距、未验证项与风险，在当前 Manager 回合内复用原活动纠偏、补约束、跑验证、解决 Task 提出的执行层问题。',
        handback: '①目标已达成且关键验收有证据；②出现真正的方向 / 范围 / 价值取舍，无法从原话或惯例推出；③外部硬阻塞、越权或不可逆事项。',
        pitfall: '第一批结束就把半成品或「要不要继续」转给你（退化成低档）；或者借自主之名悄悄改写目标、做大面积无关重构、在方向未明时硬赌高代价路线。',
        pct: '62%'
      },
      high: {
        tagline: '「尽量替你跑完整个监督闭环，最后拿回经过核对的结果。」',
        do: '在当前回合里连续完成监督闭环：核对真实证据、替 Task 回答执行层问题、把缺陷派回修正、必要时组织独立只读审查再综合取舍，然后再次验证。',
        handback: '①结果达成且关键验收有证据；②确实绕不开的外部阻塞、缺失凭据、不可逆 / 超授权动作、根本改变交付物的价值取舍；③多种实质不同的策略都无进展，预期收益为负。',
        pitfall: '「先派出去，跑完发你」（Manager 没有后台自唤醒）、把 Task 的自我汇报当验收直接转发、遇到提问就推回给你、或为了显得努力而无限审查打磨。',
        pct: '94%'
      }
    };
    var btns = Array.prototype.slice.call(box.querySelectorAll('.aut-btn'));
    var tagEl = doc.getElementById('aut-tagline');
    var doEl = doc.getElementById('aut-do');
    var hbEl = doc.getElementById('aut-handback');
    var pfEl = doc.getElementById('aut-pitfall');
    var fill = doc.getElementById('aut-meter-fill');
    var mainPanel = box.querySelector('.aut-main');

    function setLevel(lv) {
      var d = DATA[lv] || DATA.mid;
      box.setAttribute('data-level', lv);
      btns.forEach(function (b) {
        var on = b.getAttribute('data-level') === lv;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      tagEl.textContent = d.tagline;
      doEl.textContent = d.do;
      hbEl.textContent = d.handback;
      pfEl.textContent = d.pitfall;
      fill.style.width = d.pct;
      if (!isReduce() && mainPanel && typeof mainPanel.animate === 'function') {
        mainPanel.animate([{ opacity: 0.3, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
      }
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { setLevel(b.getAttribute('data-level')); });
    });
    setLevel('mid');
  })();
})();
