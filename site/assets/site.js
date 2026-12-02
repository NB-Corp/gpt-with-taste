/* ==========================================================================
   GPT with Taste v2.1 — Editorial Red-Pen Geometry & Interactive Controls
   Zero animation loops · Zero scroll listeners · Full no-JS fallback
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var isZh = (docEl.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var params = new URLSearchParams(window.location.search);

  // Legacy ?lang=zh bookmark redirect on EN route only
  if (!isZh && params.get('lang') === 'zh') {
    params.delete('lang');
    var q = params.toString();
    window.location.replace('./zh/' + (q ? '?' + q : '') + (window.location.hash || ''));
    return;
  }

  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var settledMode = params.get('settled') === '1' || reducedMotion;

  // Preserve query & hash when switching languages
  document.querySelectorAll('.lang-link').forEach(function (link) {
    link.addEventListener('click', function () {
      var baseHref = link.getAttribute('href') || (isZh ? '../' : './zh/');
      var cleanBase = baseHref.split('?')[0].split('#')[0];
      var cur = new URLSearchParams(window.location.search);
      cur.delete('lang');
      var qs = cur.toString();
      link.setAttribute('href', cleanBase + (qs ? '?' + qs : '') + (window.location.hash || ''));
    });
  });

  // In-page hash links also open a targeted <details> tool card if needed
  function openTargetDetails(id) {
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var details = el.tagName === 'DETAILS' ? el : el.closest('details');
    if (details && !details.open) {
      details.open = true;
    }
  }

  if (window.location.hash) {
    openTargetDetails(window.location.hash.slice(1));
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = (anchor.getAttribute('href') || '').slice(1);
      if (!targetId) return;
      openTargetDetails(targetId);
      var targetEl = document.getElementById(targetId);
      if (targetEl && !anchor.classList.contains('skip-link')) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        if (window.history && window.history.pushState) {
          window.history.pushState(null, '', '#' + targetId);
        }
      }
    });
  });

  // =========================================================================
  // Editorial Red-Pen SVG Geometry (per-line client rects, behind glyphs)
  // =========================================================================
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var sheet = document.getElementById('comparison-sheet');

  function mergeLineRects(rects) {
    var lines = [];
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r.width < 1 || r.height < 1) continue;
      var matched = null;
      for (var j = 0; j < lines.length; j++) {
        var ln = lines[j];
        var sameRow = Math.abs((r.top + r.height * 0.5) - (ln.top + ln.height * 0.5)) < Math.max(r.height, ln.height) * 0.55;
        if (sameRow) {
          matched = ln;
          break;
        }
      }
      if (matched) {
        matched.left = Math.min(matched.left, r.left);
        matched.right = Math.max(matched.right, r.right);
        matched.top = Math.min(matched.top, r.top);
        matched.bottom = Math.max(matched.bottom, r.bottom);
        matched.height = matched.bottom - matched.top;
      } else {
        lines.push({
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          height: r.height
        });
      }
    }
    lines.sort(function (a, b) {
      return a.top - b.top || a.left - b.left;
    });
    return lines;
  }

  function renderPenStrokes(panel, animate) {
    if (!panel || panel.hidden) return;
    var stage = panel.querySelector('.pen-stage');
    var svg = panel.querySelector('.pen-layer');
    if (!stage || !svg) return;

    var stageRect = stage.getBoundingClientRect();
    if (stageRect.width < 10 || stageRect.height < 10) return;

    svg.setAttribute('viewBox', '0 0 ' + stageRect.width.toFixed(1) + ' ' + stageRect.height.toFixed(1));
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var marks = stage.querySelectorAll('.pen-mark');
    var paths = [];

    for (var m = 0; m < marks.length; m++) {
      var range = document.createRange();
      range.selectNodeContents(marks[m]);
      var rawRects = range.getClientRects();
      var lines = mergeLineRects(rawRects);

      for (var k = 0; k < lines.length; k++) {
        var ln = lines[k];
        var x1 = Math.max(0, ln.left - stageRect.left - 2);
        var x2 = Math.min(stageRect.width + 6, ln.right - stageRect.left + 5);
        // Slightly rising stroke through the lower middle of the line
        var y1 = (ln.bottom - stageRect.top) - ln.height * 0.30;
        var y2 = (ln.bottom - stageRect.top) - ln.height * 0.39;
        var mx = (x1 + x2) * 0.52;
        var my = (y1 + y2) * 0.5 + 0.7;

        var path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute(
          'd',
          'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
          ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) +
          ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1)
        );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#E85530');
        path.setAttribute('stroke-width', '1.6');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-opacity', '0.78');
        svg.appendChild(path);
        paths.push(path);
      }
    }

    if (sheet) {
      sheet.setAttribute('data-pen-svg', 'true');
    }

    if (animate && !settledMode && sheet && sheet.getAttribute('data-marks-hidden') !== 'true') {
      paths.forEach(function (path, idx) {
        if (typeof path.getTotalLength !== 'function' || typeof path.animate !== 'function') return;
        var len = path.getTotalLength();
        if (!len || !isFinite(len)) return;
        path.style.strokeDasharray = len.toFixed(1);
        path.animate(
          [
            { strokeDashoffset: len },
            { strokeDashoffset: 0 }
          ],
          {
            duration: 200,
            delay: idx * 45,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'both'
          }
        );
      });
    }
  }

  function renderActivePanel(animate) {
    if (!sheet) return;
    var activePanel = sheet.querySelector('.example-panel:not([hidden])');
    if (activePanel) {
      renderPenStrokes(activePanel, animate);
    }
  }

  // Example Tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.sheet-tab'));
  function activateExample(targetTab, animate, moveFocus) {
    tabs.forEach(function (tab) {
      var selected = tab === targetTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      var panelId = tab.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      if (panel) {
        panel.hidden = !selected;
      }
    });
    if (moveFocus) {
      targetTab.focus();
    }
    renderActivePanel(animate);
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      if (tab.getAttribute('aria-selected') === 'true') return;
      activateExample(tab, true, false);
    });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var nextIdx = e.key === 'ArrowRight'
          ? (index + 1) % tabs.length
          : (index - 1 + tabs.length) % tabs.length;
        activateExample(tabs[nextIdx], true, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateExample(tabs[0], true, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateExample(tabs[tabs.length - 1], true, true);
      }
    });
  });

  // Optional ?example=redis deep link
  var reqExample = params.get('example');
  if (reqExample) {
    var matchedTab = tabs.find(function (t) {
      return t.getAttribute('data-example') === reqExample;
    });
    if (matchedTab) {
      activateExample(matchedTab, false, false);
    }
  }

  // Hide/Show Marks Toggle
  var marksToggle = document.getElementById('marks-toggle');
  if (marksToggle && sheet) {
    var hideLabel = marksToggle.getAttribute('data-label-hide') || (isZh ? '隐藏划线' : 'Hide marks');
    var showLabel = marksToggle.getAttribute('data-label-show') || (isZh ? '显示划线' : 'Show marks');
    marksToggle.addEventListener('click', function () {
      var nowHidden = sheet.getAttribute('data-marks-hidden') !== 'true';
      sheet.setAttribute('data-marks-hidden', String(nowHidden));
      marksToggle.setAttribute('aria-pressed', String(nowHidden));
      marksToggle.textContent = nowHidden ? showLabel : hideLabel;
    });
  }

  // Initial synchronous stroke draw (zero opacity fade, instant on first paint)
  renderActivePanel(false);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      renderActivePanel(false);
    });
  }

  if (typeof ResizeObserver !== 'undefined' && sheet) {
    var ro = new ResizeObserver(function () {
      renderActivePanel(false);
    });
    ro.observe(sheet);
  } else {
    window.addEventListener('resize', function () {
      renderActivePanel(false);
    });
  }

  // =========================================================================
  // Clipboard Copy Buttons
  // =========================================================================
  var liveRegion = document.getElementById('copy-live');
  var defaultCopyLabel = isZh ? '复制命令' : 'Copy command';
  var doneCopyLabel = isZh ? '已复制' : 'Copied';

  function copyCommand(text, btn) {
    function finish() {
      btn.classList.add('is-copied');
      btn.textContent = doneCopyLabel;
      if (liveRegion) {
        liveRegion.textContent = isZh ? '已复制命令到剪贴板' : 'Command copied to clipboard';
      }
      window.setTimeout(function () {
        btn.classList.remove('is-copied');
        btn.textContent = btn.getAttribute('data-label') || defaultCopyLabel;
      }, 1700);
    }

    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (_) {}
      document.body.removeChild(ta);
      if (ok) {
        finish();
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(finish).catch(fallback);
    } else {
      fallback();
    }
  }

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var row = btn.closest('.cmd-row');
      var codeEl = row ? row.querySelector('code') : null;
      var text = btn.getAttribute('data-copy') || (codeEl ? codeEl.textContent : '');
      if (!text) return;
      copyCommand(text.trim(), btn);
    });
  });
})();
