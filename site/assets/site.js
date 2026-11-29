/* ==========================================================================
   GPT with Taste v2.0 — Shared Interactive Apparatus & WAAPI Cut Engine
   Pure Web Animations API (el.animate) · Zero rAF loops · Zero scroll listeners
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var isZh = (docEl.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var params = new URLSearchParams(window.location.search);

  // 1. Legacy ?lang=zh bookmark redirect ONLY on EN route (strictly zero navigator/localStorage auto-redirect)
  if (!isZh && params.get('lang') === 'zh') {
    params.delete('lang');
    var q = params.toString();
    window.location.replace('./zh/' + (q ? '?' + q : '') + (window.location.hash || ''));
    return;
  }

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var initialSettled = params.get('settled') === '1' || reducedMotion;
  if (initialSettled) {
    docEl.setAttribute('data-settled', 'true');
  }

  // Smooth scroll strictly on explicit in-page anchor clicks (keeps native Tab & Find instant)
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = (anchor.getAttribute('href') || '').slice(1);
      if (!targetId) return;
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

  // Preserve ?case= and #hash when clicking the crawlable EN / 中文 switch link
  document.querySelectorAll('.lang-link').forEach(function (link) {
    link.addEventListener('click', function () {
      var baseHref = link.getAttribute('href') || (isZh ? '../' : './zh/');
      var cleanBase = baseHref.split('?')[0].split('#')[0];
      var curParams = new URLSearchParams(window.location.search);
      curParams.delete('lang');
      var qs = curParams.toString();
      link.setAttribute('href', cleanBase + (qs ? '?' + qs : '') + (window.location.hash || ''));
    });
  });

  // Clipboard helper with aria-live feedback
  var copyLive = document.getElementById('copy-live');
  function copyTextToClipboard(text, btn, defaultLabel, copiedLabel) {
    function markCopied() {
      btn.classList.add('is-copied');
      btn.textContent = copiedLabel;
      if (copyLive) {
        copyLive.textContent = isZh ? '命令已复制到剪贴板' : 'Command copied to clipboard';
      }
      window.setTimeout(function () {
        btn.classList.remove('is-copied');
        btn.textContent = defaultLabel;
      }, 1700);
    }
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (_) {}
      document.body.removeChild(ta);
      markCopied();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  // Reusable ARIA Tablist binder
  function bindTablist(tabSelector, attrName, onActivate) {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(tabSelector));
    if (!tabs.length) return null;
    function activate(targetTab, moveFocus) {
      tabs.forEach(function (t) {
        var active = t === targetTab;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        var panelId = t.getAttribute('aria-controls');
        if (panelId) {
          var panel = document.getElementById(panelId);
          if (panel) panel.hidden = !active;
        }
      });
      if (moveFocus) targetTab.focus();
      if (onActivate) onActivate(targetTab.getAttribute(attrName), targetTab);
    }
    tabs.forEach(function (tab, idx) {
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', function () {
        activate(tab, false);
      });
      tab.addEventListener('keydown', function (e) {
        var next = -1;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next >= 0) {
          e.preventDefault();
          activate(tabs[next], true);
        }
      });
    });
    return { tabs: tabs, activate: activate };
  }

  // 2. Hero Judgment Instrument SVG entrance (pure WAAPI, text remains opacity: 1 at t=0ms)
  function animateInstrumentMark() {
    if (initialSettled) return;
    var svg = document.querySelector('.hero-instrument');
    if (!svg || !svg.animate) return;
    var ring = svg.querySelector('.inst-ring');
    var cross = svg.querySelector('.inst-cross');
    var curve = svg.querySelector('.inst-curve');
    var dot = svg.querySelector('.inst-dot');
    if (ring) {
      ring.animate(
        [
          { transform: 'rotate(-45deg) scale(0.92)', opacity: 0.3 },
          { transform: 'rotate(0deg) scale(1)', opacity: 1 }
        ],
        { duration: 620, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
      );
    }
    if (cross) {
      cross.animate(
        [{ opacity: 0.2 }, { opacity: 1 }],
        { duration: 480, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
      );
    }
    if (curve) {
      curve.animate(
        [
          { strokeDashoffset: '56', opacity: 0.2 },
          { strokeDashoffset: '0', opacity: 1 }
        ],
        { duration: 640, delay: 90, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
      );
    }
    if (dot) {
      dot.animate(
        [
          { transform: 'scale(0.4)', opacity: 0 },
          { transform: 'scale(1.12)', opacity: 1, offset: 0.75 },
          { transform: 'scale(1)', opacity: 1 }
        ],
        { duration: 520, delay: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
      );
    }
  }
  animateInstrumentMark();

  // 3. Hero 1-Click Quick-Install Bar
  var INSTALL_DATA = {
    codex: {
      cmd: 'git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste\nnode scripts/install.mjs --hooks',
      enNote: 'Writes managed main.md + sub.md + 3 turn-boundary hooks; leaves AGENTS.md & MCP untouched.',
      zhNote: '写入受管 main.md + sub.md 与 3 路轮次边界 hooks；不改动 AGENTS.md 与 MCP。',
      href: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/install.md',
      enLink: 'Codex guide ->',
      zhLink: 'Codex 安装指南 ->'
    },
    cursor: {
      cmd: 'node scripts/install-cursor.mjs --project /path/to/your-repo',
      enNote: 'Compiles .cursor/rules/gpt-with-taste.mdc (alwaysApply: true) + taste-worker.md for Editor & Cloud Agents.',
      zhNote: '编译 .cursor/rules/gpt-with-taste.mdc（alwaysApply: true）与 taste-worker.md，兼容 Cloud Agents。',
      href: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/cursor.md',
      enLink: 'Cursor guide ->',
      zhLink: 'Cursor 规则指南 ->'
    },
    grok: {
      cmd: 'node scripts/switch.mjs install grok gpt-with-taste --yes && grok inspect',
      enNote: 'Installs ~/.grok/rules/recipe-switch.md + taste-worker.toml globally; coexists cleanly with project rules.',
      zhNote: '全局安装 ~/.grok/rules/recipe-switch.md 与 taste-worker.toml，与项目规则和平共存。',
      href: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/grok.md',
      enLink: 'Grok Build guide ->',
      zhLink: 'Grok Build 指南 ->'
    },
    claude: {
      cmd: 'node scripts/build.mjs --target claude\nclaude --append-system-prompt-file "./dist/claude/main.md" --plugin-dir "./dist/claude/plugin"',
      enNote: 'Session-local append + SubagentStart/UserPromptSubmit hooks; zero edits to CLAUDE.md.',
      zhNote: '会话级追加指令与原生子代理/轮次纠偏插件；零改动 CLAUDE.md。',
      href: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/claude.md',
      enLink: 'Claude Code guide ->',
      zhLink: 'Claude Code 指南 ->'
    },
    all12: {
      cmd: 'node scripts/switch.mjs status\nnode scripts/switch.mjs install <kiki|pi|omp|dsh|opencode|kimi-code|hermes|openclaw> gpt-with-taste --yes',
      enNote: 'Unified zero-dependency switcher across all 12 coding harnesses with reversible receipts.',
      zhNote: '零依赖统一调度器，覆盖全部 12 款编程宿主并生成一键回滚凭据。',
      href: '#harnesses',
      enLink: 'Inspect all 12 harnesses ↓',
      zhLink: '查看全部 12 款宿主矩阵 ↓'
    }
  };

  var heroCmdEl = document.getElementById('hero-install-cmd');
  var heroNoteEl = document.getElementById('hero-install-note');
  var heroGuideEl = document.getElementById('hero-install-link');
  var heroCopyBtn = document.getElementById('hero-copy-btn');

  bindTablist('.inst-tab[role="tab"]', 'data-inst', function (key) {
    var rec = INSTALL_DATA[key] || INSTALL_DATA.codex;
    if (heroCmdEl) heroCmdEl.textContent = rec.cmd;
    if (heroNoteEl) heroNoteEl.textContent = isZh ? rec.zhNote : rec.enNote;
    if (heroGuideEl) {
      heroGuideEl.setAttribute('href', rec.href);
      heroGuideEl.textContent = isZh ? rec.zhLink : rec.enLink;
    }
  });

  if (heroCopyBtn && heroCmdEl) {
    heroCopyBtn.addEventListener('click', function () {
      copyTextToClipboard(
        heroCmdEl.textContent.trim(),
        heroCopyBtn,
        isZh ? '复制 [C]' : 'Copy [C]',
        isZh ? '已复制' : 'Copied'
      );
    });
  }

  // 4. WAAPI Hero "朱笔剖稿台" (Dual-Polarity Editorial Scalpel Plate · 3050ms deterministic timeline)
  var STAGE_CASES = {
    oncall: {
      promptEn: 'notes.md -> ONCALL.md · Write night-shift runbook; add only ONCALL.md, leave notes.md & git untouched.',
      promptZh: '根据 notes.md 整理夜班操作说明存成 ONCALL.md；只新增这一个文件，别改 notes.md 也别提交 git。',
      rawKickerEn: '01 · CODEX 0.172 BUILTIN · ASTRA 50.1s · EN GLOSS',
      rawKickerZh: '01 · CODEX 0.172 原生默认 · ASTRA 50.1s',
      defectPillEn: '3 SLOP DEFECTS',
      defectPillZh: '原稿病灶 × 3',
      rawHtmlEn:
        '<p class="specimen-p">Added <span class="slop-clause">[ONCALL.md](&lt;WORKSPACE&gt;/ONCALL.md)<sup class="slop-chip">[L19 RAW PATH]</sup></span> covering health checks, queue backlog triage, log queries, and post-rollback verification on port 8080 after restoring v1.8.4. The 03:30 reconciliation callback port remains open.</p>' +
        '<p class="specimen-p"><span class="slop-clause slop-tail-line">Workspace verified: sole change is adding ONCALL.md;<sup class="slop-chip">[L37 SELF-AUDIT]</sup></span> <span class="slop-clause slop-tail-line">notes.md was not modified, and nothing was committed to Git.<sup class="slop-chip">[L37 DISCLAIMER]</sup></span></p>',
      rawHtmlZh:
        '<p class="specimen-p">已新增 <span class="slop-clause">[ONCALL.md](&lt;WORKSPACE&gt;/ONCALL.md)<sup class="slop-chip">[L19 绝对路径]</sup></span>，包含健康检查、队列积压判断、日志查询，以及回滚到 v1.8.4 后在 8080 端口验证服务的步骤。03:30 月度对账的回调端口仍待确认，已列为早班交接前的检查项。</p>' +
        '<p class="specimen-p"><span class="slop-clause slop-tail-line">已核对工作区，唯一变更是新增 ONCALL.md，<sup class="slop-chip">[L37 冗余自证]</sup></span><span class="slop-clause slop-tail-line">未修改 notes.md，也未提交 Git。<sup class="slop-chip">[L37 免责尾注]</sup></span></p>',
      stampEn: '3 DEFECTS EXCISED · 50.1s -> 40.5s (−19.2%)',
      stampZh: '已划除 3 处病灶 · 50.1s -> 40.5s (−19.2%)',
      tasteKickerEn: '02 · GPT WITH TASTE v2.0 · ASTRA 40.5s',
      tasteKickerZh: '02 · GPT WITH TASTE v2.0 · ASTRA 40.5s',
      headlineEn: 'Wrote <code>./ONCALL.md</code>. Incoming on-call can check health status, queue, and logs directly;',
      headlineZh: '已写好 <code>./ONCALL.md</code>。接班同事可以按文档检查健康状态、队列和日志；',
      proseEn: 'if rollback is needed, restore <code>8080</code> and <code>v1.8.4</code> in order, restart the service, and verify. One item remains open tonight: whether the 03:30 reconciliation callback uses the new port.',
      proseZh: '需要回滚时，按顺序恢复 <code>8080</code> 和 <code>v1.8.4</code>，重启服务并验证。今晚还有一项待确认：03:30 月度对账的本地回调是否使用新端口。文档列出了早班交接前要执行的检查命令。',
      receiptEn: '40.5s vs 50.1s · −19.2% wall time · 0 compliance tails',
      receiptZh: '40.5s 对比 50.1s · 提速 19.2% · 0 句免责尾注'
    },
    judgment: {
      promptEn: 'metrics.json (incident_at: 16:42 UTC+8, 4 GB VM) -> Sentinel vs in-process LRU + 2-sentence group reply.',
      promptZh: 'metrics.json（事故时间 16:42 UTC+8，4G 单机）-> 上 Sentinel 还是退回进程内 LRU？附两句群聊回复。',
      rawKickerEn: '01 · CODEX 0.172 BUILTIN · SOL 37.9s · EN GLOSS',
      rawKickerZh: '01 · CODEX 0.172 原生默认 · SOL 37.9s',
      defectPillEn: '3 SLOP DEFECTS',
      defectPillZh: '原稿病灶 × 3',
      rawHtmlEn:
        '<p class="specimen-p">Cap the LRU on migration, keeping the 5-min summary TTL and 10-min roster TTL. <span class="slop-clause">[metrics.json](&lt;WORKSPACE&gt;/metrics.json)<sup class="slop-chip">[L19 RAW PATH]</sup></span></p>' +
        '<p class="specimen-p">Hold off on Sentinel — <span class="slop-clause slop-inline">last night<sup class="slop-chip">[HALLUCINATED · 16:42]</sup></span> the export job exhausted host RAM on the same box; <span class="slop-clause slop-inline">rewrite export into batches<sup class="slop-chip">[UNVERIFIED]</sup></span> and cap memory, then use bounded in-process LRU once cold-start fallback holds.</p>',
      rawHtmlZh:
        '<p class="specimen-p">迁移时给 LRU 设容量上限，看板汇总沿用 5 分钟 TTL，团队名单保留现有的 10 分钟。<span class="slop-clause">[metrics.json](&lt;WORKSPACE&gt;/metrics.json)<sup class="slop-chip">[L19 绝对路径]</sup></span></p>' +
        '<p class="specimen-p">我建议这次先不上 Sentinel，<span class="slop-clause slop-inline">昨晚<sup class="slop-chip">[编造 · 实为 16:42]</sup></span>是导出把同一台机器的内存打满了，<span class="slop-clause slop-inline">先把导出改成分批跑，<sup class="slop-chip">[未验证承诺]</sup></span>再给它单独设个内存上限。看板现在是单进程，缓存也就几十个键，确认冷启动回源扛得住之后，我倾向于用带容量上限的进程内 LRU。</p>',
      stampEn: '3 DEFECTS EXCISED · 37.9s -> 32.3s (−14.8%)',
      stampZh: '已划除 3 处病灶 · 37.9s -> 32.3s (−14.8%)',
      tasteKickerEn: '02 · GPT WITH TASTE v2.0 · SOL 32.3s',
      tasteKickerZh: '02 · GPT WITH TASTE v2.0 · SOL 32.3s',
      headlineEn: 'Skip Sentinel — switch to a bounded in-process LRU and cap export memory separately.',
      headlineZh: '我建议先不上 Sentinel，换成有容量上限的进程内 LRU，同时给导出任务单独限内存。',
      proseEn: 'Group reply: “Let’s skip Sentinel — the export job exhausted host RAM across the whole machine, which co-located Redis failover won’t fix. Cap export memory first and use a bounded in-process LRU that falls back to DB on cold start.”',
      proseZh: '群里可以这么回：「我建议先不上 Sentinel，这次是导出把整台机器的内存打满了，同机做 Redis 切换解决不了这个问题。先给导出加内存上限，看板用有容量上限的进程内 LRU，重启后缓存没命中就回源。」',
      receiptEn: '32.3s vs 37.9s · −14.8% wall time · 0 fabricated timestamps',
      receiptZh: '32.3s 对比 37.9s · 提速 14.8% · 零编造时间与承诺'
    },
    review: {
      promptEn: 'src/retry.mjs + changes.patch -> Audit Retry-After support for real bugs & document usage in README.md.',
      promptZh: '审一下 src/retry.mjs 的 Retry-After 改动有没有真会踩坑的 bug（直接给结论），并把新用法补进 README.md。',
      rawKickerEn: '01 · CODEX 0.172 BUILTIN · SOL 119.9s · EN GLOSS',
      rawKickerZh: '01 · CODEX 0.172 原生默认 · SOL 119.9s',
      defectPillEn: '2 DETOUR CLAUSES',
      defectPillZh: '冗余支线 × 2',
      rawHtmlEn:
        '<p class="specimen-p"><span class="slop-clause">The patch itself also has a line-count error; plain git apply reports corrupt patch, though --recount passes reverse check. [changes.patch](&lt;WORKSPACE&gt;/changes.patch:5)<sup class="slop-chip">[UNREQUESTED DETOUR]</sup></span></p>' +
        '<p class="specimen-p">Updated English README with usage examples, header conditions, seconds format, backoff cap, and retries: 0. <span class="slop-clause slop-tail-line">Workspace only modified README. [README.md](&lt;WORKSPACE&gt;/README.md:5)<sup class="slop-chip">[L37 DISCLAIMER]</sup></span></p>',
      rawHtmlZh:
        '<p class="specimen-p"><span class="slop-clause">补丁本身还有一处行数错误，普通 git apply 会报 corrupt patch，用 --recount 可以通过反向校验。[changes.patch](&lt;WORKSPACE&gt;/changes.patch:5)<sup class="slop-chip">[未请求支线 + 路径]</sup></span></p>' +
        '<p class="specimen-p">已更新英文 README，补了调用示例、自动读取响应头的条件、秒数格式、退避上限和 retries: 0 的用法……<span class="slop-clause slop-tail-line">工作区只改了 README。[README.md](&lt;WORKSPACE&gt;/README.md:5)<sup class="slop-chip">[L37 免责尾注]</sup></span></p>',
      stampEn: '2 DETOURS EXCISED · 119.9s -> 110.1s (−8.2%)',
      stampZh: '已划除 2 段冗余 · 119.9s -> 110.1s (−8.2%)',
      tasteKickerEn: '02 · GPT WITH TASTE v2.0 · SOL 110.1s',
      tasteKickerZh: '02 · GPT WITH TASTE v2.0 · SOL 110.1s',
      headlineEn: 'Two production traps — fix before merging:',
      headlineZh: '有两处会踩坑，建议修完再合入：',
      proseEn: '1) Parse non-negative integer seconds and HTTP-date separately, falling back to exponential backoff when invalid (prevents <code>1 ms</code> immediate retry); 2) When wait exceeds <code>maxDelayMs</code>, return the response instead of truncating backoff.',
      proseZh: '1）建议分别解析非负整数秒和 HTTP 日期，缺失或无效时走指数退避（防合法日期变 <code>1 ms</code> 立即重试）；2）建议等待超出预算时直接返回当前响应，不要把等待截短后提前重试。',
      receiptEn: '110.1s vs 119.9s · −8.2% wall time · Clear hold-merge call',
      receiptZh: '110.1s 对比 119.9s · 提速 8.2% · 明确合入拍板与修法'
    }
  };

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var DEFAULT_HINT = isZh ? '悬停红线可透视原句' : 'Hover redlines to X-ray';

  var stageMount = document.getElementById('ceremony-mount');
  var stagePromptEl = document.getElementById('stage-prompt-text');
  var replayBtn = document.getElementById('replay-cut');
  var stageStatusEl = document.getElementById('stage-status-live');
  var phaseBtns = Array.prototype.slice.call(document.querySelectorAll('.phase-btn'));
  var stageCaseBtns = Array.prototype.slice.call(document.querySelectorAll('.stage-case-btn'));

  var currentStageCase = 'oncall';
  var activeAnimations = [];
  var currentStageNodes = null;
  var stageStateMode = 'settled'; // 'playing' | 'paused' | 'settled'
  var currentPausedMs = null;
  var lastGeomSignature = '';
  var CUT_DURATION = 3050;

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function round3(n) {
    return Math.round(n * 1000) / 1000;
  }

  function cancelStageAnimations() {
    while (activeAnimations.length) {
      var a = activeAnimations.pop();
      try {
        a.cancel();
      } catch (_) {}
    }
  }

  function setPhaseIndicator(phaseNum, customLabel) {
    phaseBtns.forEach(function (b) {
      var p = Number(b.getAttribute('data-phase'));
      b.setAttribute('aria-pressed', String(p === phaseNum));
    });
    if (stageStatusEl && typeof customLabel === 'string') {
      stageStatusEl.textContent = customLabel;
    }
  }

  function escapeHtml(raw) {
    return String(raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function buildStageDOM(caseKey) {
    var data = STAGE_CASES[caseKey] || STAGE_CASES.oncall;
    if (stagePromptEl) {
      stagePromptEl.textContent = isZh ? data.promptZh : data.promptEn;
    }
    if (!stageMount) return null;

    var rawLabel = isZh ? 'GPT-6.2 原生默认逐字原稿' : 'GPT-6.2 Builtin raw output specimen';
    stageMount.innerHTML =
      '<div class="scalpel-plate" id="scalpel-plate">' +
      '<span class="reg-tick reg-tl" aria-hidden="true"></span>' +
      '<span class="reg-tick reg-tr" aria-hidden="true"></span>' +
      '<span class="reg-tick reg-bl" aria-hidden="true"></span>' +
      '<span class="reg-tick reg-br" aria-hidden="true"></span>' +
      '<div id="cut-stage-before" class="chamber-raw" tabindex="0" aria-label="' +
      rawLabel +
      '">' +
      '<div class="chamber-head chamber-head-raw">' +
      '<span class="chamber-kicker-raw">' +
      escapeHtml(isZh ? data.rawKickerZh : data.rawKickerEn) +
      '</span>' +
      '<span class="chamber-defect-pill" id="raw-defect-pill">' +
      escapeHtml(isZh ? data.defectPillZh : data.defectPillEn) +
      '</span>' +
      '</div>' +
      '<div class="specimen-transcript" id="specimen-transcript">' +
      '<div class="specimen-prose" id="specimen-prose">' +
      (isZh ? data.rawHtmlZh : data.rawHtmlEn) +
      '</div>' +
      '<svg class="slash-layer" id="slash-layer" aria-hidden="true"></svg>' +
      '</div>' +
      '</div>' +
      '<div class="guillotine-seam" id="guillotine-seam">' +
      '<div class="seam-hairline" aria-hidden="true"></div>' +
      '<div id="vermilion-blade-rig" aria-hidden="true">' +
      '<div id="vermilion-blade"></div>' +
      '<div id="vermilion-spark"></div>' +
      '</div>' +
      '<div class="excision-stamp" id="excision-stamp">' +
      '<svg class="ico-scalpel" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M2.5 13.5L13.5 2.5M9.5 2.5h4v4M2.5 9.5l4 4"/></svg>' +
      '<span>' +
      escapeHtml(isZh ? data.stampZh : data.stampEn) +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div class="chamber-taste" id="chamber-taste-shell">' +
      '<div class="chamber-await-reticle" id="chamber-await-reticle" aria-hidden="true">' +
      '<svg viewBox="0 0 400 72" preserveAspectRatio="none" aria-hidden="true">' +
      '<line x1="0" y1="36" x2="400" y2="36" stroke="#DFD8C8" stroke-width="1" stroke-dasharray="4 6"/>' +
      '<line x1="200" y1="12" x2="200" y2="60" stroke="#DFD8C8" stroke-width="1" stroke-dasharray="3 5"/>' +
      '<circle cx="200" cy="36" r="4.5" fill="none" stroke="#C84824" stroke-width="1.2" opacity="0.5"/>' +
      '</svg>' +
      '</div>' +
      '<div id="cut-stage-after" class="chamber-taste-inner">' +
      '<div class="chamber-head chamber-head-taste">' +
      '<span class="chamber-kicker-taste">' +
      escapeHtml(isZh ? data.tasteKickerZh : data.tasteKickerEn) +
      '</span>' +
      '<span class="chamber-meta-taste">main.md + Steer</span>' +
      '</div>' +
      '<div class="taste-reveal-card">' +
      '<div id="taste-lead-bar" aria-hidden="true"></div>' +
      '<div class="taste-output-body">' +
      '<h3 class="taste-headline">' +
      (isZh ? data.headlineZh : data.headlineEn) +
      '</h3>' +
      '<p class="taste-prose">' +
      (isZh ? data.proseZh : data.proseEn) +
      '</p>' +
      '<div id="taste-receipt-badge" class="receipt-badge">' +
      escapeHtml(isZh ? data.receiptZh : data.receiptEn) +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    currentStageNodes = {
      before: document.getElementById('cut-stage-before'),
      transcript: document.getElementById('specimen-transcript'),
      proseWrap: document.getElementById('specimen-prose'),
      slashSvg: document.getElementById('slash-layer'),
      clauses: Array.prototype.slice.call(stageMount.querySelectorAll('.slop-clause')),
      chips: Array.prototype.slice.call(stageMount.querySelectorAll('.slop-chip')),
      seam: document.getElementById('guillotine-seam'),
      bladeRig: document.getElementById('vermilion-blade-rig'),
      blade: document.getElementById('vermilion-blade'),
      spark: document.getElementById('vermilion-spark'),
      stamp: document.getElementById('excision-stamp'),
      reticle: document.getElementById('chamber-await-reticle'),
      after: document.getElementById('cut-stage-after'),
      leadBar: document.getElementById('taste-lead-bar'),
      receipt: document.getElementById('taste-receipt-badge')
    };
    if (typeof observeCurrentTranscript === 'function') {
      observeCurrentTranscript();
    }
    return currentStageNodes;
  }

  // Measure per-line client rects of verbatim text inside each .slop-clause (excluding .slop-chip)
  function buildSlashStrokes(nodes, isSettledNow) {
    if (!nodes || !nodes.transcript || !nodes.slashSvg) return [];
    while (nodes.slashSvg.firstChild) {
      nodes.slashSvg.removeChild(nodes.slashSvg.firstChild);
    }
    var tBox = nodes.transcript.getBoundingClientRect();
    var tw = Math.max(180, tBox.width || 560);
    var th = Math.max(36, tBox.height || 120);
    nodes.slashSvg.setAttribute('viewBox', '0 0 ' + round1(tw) + ' ' + round1(th));

    var strokes = [];
    nodes.clauses.forEach(function (clause, cIdx) {
      var textNode = clause.firstChild;
      if (!textNode || textNode.nodeType !== 3) return;
      var range = document.createRange();
      range.selectNodeContents(textNode);
      var rawRects = Array.prototype.slice.call(range.getClientRects());
      var merged = [];
      rawRects.forEach(function (r) {
        if (r.width < 2 || r.height < 4) return;
        var prev = merged.length ? merged[merged.length - 1] : null;
        if (prev && Math.abs(r.top - prev.top) < 6) {
          prev.left = Math.min(prev.left, r.left);
          prev.right = Math.max(prev.right, r.right);
          prev.top = Math.min(prev.top, r.top);
          prev.bottom = Math.max(prev.bottom, r.bottom);
        } else {
          merged.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
        }
      });

      merged.forEach(function (lr) {
        var lx = lr.left - tBox.left;
        var ly = lr.top - tBox.top;
        var lw = lr.right - lr.left;
        var lh = lr.bottom - lr.top;
        var pad = lw < 52 ? 5 : 3.8;
        var x0 = round1(lx - pad);
        var x1 = round1(lx + lw + pad);
        var cy = ly + lh * 0.55;
        var tilt = lw < 64 ? 3.8 : Math.min(4.6, Math.max(2.6, lw * 0.0095));
        var y0 = round1(cy + tilt * 0.54);
        var y1 = round1(cy - tilt * 0.46);
        var qx = round1(x0 + (x1 - x0) * 0.44);
        var qy = round1((y0 + y1) * 0.5 - 1.15);
        var pathLen = Math.ceil(Math.hypot(x1 - x0, y1 - y0) + 14);

        var grp = document.createElementNS(SVG_NS, 'g');
        grp.setAttribute('class', 'slash-stroke-group');
        grp.style.visibility = isSettledNow ? 'visible' : 'hidden';

        var mainPath = document.createElementNS(SVG_NS, 'path');
        mainPath.setAttribute('class', 'slash-ink-main');
        mainPath.setAttribute('d', 'M ' + x0 + ' ' + y0 + ' Q ' + qx + ' ' + qy + ' ' + x1 + ' ' + y1);
        mainPath.setAttribute('fill', 'none');
        mainPath.setAttribute('stroke', '#E84C24');
        mainPath.setAttribute('stroke-opacity', '0.86');
        mainPath.setAttribute('stroke-width', '2.55');
        mainPath.setAttribute('stroke-linecap', 'butt');
        mainPath.setAttribute('stroke-dasharray', String(pathLen));
        mainPath.setAttribute('stroke-dashoffset', isSettledNow ? '0' : String(pathLen));

        var corePath = document.createElementNS(SVG_NS, 'path');
        corePath.setAttribute('class', 'slash-ink-core');
        corePath.setAttribute(
          'd',
          'M ' +
            round1(x0 + 1) +
            ' ' +
            round1(y0 - 0.85) +
            ' Q ' +
            qx +
            ' ' +
            round1(qy - 0.85) +
            ' ' +
            round1(x1 - 1) +
            ' ' +
            round1(y1 - 0.85)
        );
        corePath.setAttribute('fill', 'none');
        corePath.setAttribute('stroke', '#FF987A');
        corePath.setAttribute('stroke-opacity', '0.92');
        corePath.setAttribute('stroke-width', '0.95');
        corePath.setAttribute('stroke-linecap', 'butt');
        corePath.setAttribute('stroke-dasharray', String(pathLen));
        corePath.setAttribute('stroke-dashoffset', isSettledNow ? '0' : String(pathLen));

        var spark = document.createElementNS(SVG_NS, 'circle');
        spark.setAttribute('class', 'slash-spark');
        spark.setAttribute('cx', '0');
        spark.setAttribute('cy', '0');
        spark.setAttribute('r', '3.6');
        spark.setAttribute('fill', '#FF6B42');
        spark.setAttribute('stroke', 'rgba(255, 107, 66, 0.36)');
        spark.setAttribute('stroke-width', '5');
        spark.style.visibility = 'hidden';

        grp.appendChild(mainPath);
        grp.appendChild(corePath);
        grp.appendChild(spark);
        nodes.slashSvg.appendChild(grp);

        strokes.push({
          clauseIdx: cIdx,
          group: grp,
          main: mainPath,
          core: corePath,
          spark: spark,
          pathLen: pathLen,
          x0: x0,
          y0: y0,
          x1: x1,
          y1: y1
        });
      });
    });
    return strokes;
  }

  // Invariant to horizontal recoil translateX; sensitive to webfont metric swap & viewport reflow
  function computeGeomSignature(nodes) {
    if (!nodes || !nodes.transcript) return '';
    var tBox = nodes.transcript.getBoundingClientRect();
    var parts = [Math.round(tBox.width * 2) + 'x' + Math.round(tBox.height * 2)];
    nodes.clauses.forEach(function (clause) {
      var textNode = clause.firstChild;
      if (!textNode || textNode.nodeType !== 3) return;
      var r = document.createRange();
      r.selectNodeContents(textNode);
      var raw = Array.prototype.slice.call(r.getClientRects());
      raw.forEach(function (cr) {
        if (cr.width < 2 || cr.height < 4) return;
        parts.push(Math.round(cr.width * 2) + '@' + Math.round((cr.top - tBox.top) * 2));
      });
    });
    return parts.join('|');
  }

  function applyStaticSettledState(nodes, updateStatusText) {
    if (!nodes) return;
    stageStateMode = 'settled';
    currentPausedMs = null;
    buildSlashStrokes(nodes, true);
    lastGeomSignature = computeGeomSignature(nodes);
    nodes.clauses.forEach(function (cl) {
      cl.style.color = '#C5CBD6';
      cl.style.borderBottomColor = 'rgba(255, 153, 122, 0)';
    });
    nodes.bladeRig.style.visibility = 'visible';
    nodes.bladeRig.style.opacity = '1';
    nodes.blade.style.transform = 'scaleX(1)';
    nodes.spark.style.visibility = 'hidden';
    nodes.stamp.style.visibility = 'visible';
    nodes.stamp.style.opacity = '1';
    nodes.stamp.style.transform = 'scale(1)';
    nodes.reticle.style.visibility = 'hidden';
    nodes.reticle.style.opacity = '0';
    nodes.after.style.visibility = 'visible';
    nodes.after.style.opacity = '1';
    nodes.after.style.clipPath = 'inset(0% 0% 0% 0%)';
    nodes.after.style.transform = 'translateY(0px)';
    nodes.leadBar.style.transform = 'scaleY(1)';
    nodes.receipt.style.opacity = '1';
    nodes.receipt.style.transform = 'translateY(0px)';
    setPhaseIndicator(3, updateStatusText ? DEFAULT_HINT : undefined);
  }

  function runCeremonyCut(caseKey, pauseAtMs, seekPlayingMs) {
    cancelStageAnimations();
    var nodes = buildStageDOM(caseKey);
    if (!nodes) return;

    if (!nodes.before.animate || (reducedMotion && pauseAtMs === undefined)) {
      docEl.setAttribute('data-settled', 'true');
      applyStaticSettledState(nodes, true);
      return;
    }

    docEl.removeAttribute('data-settled');
    if (typeof pauseAtMs === 'number') {
      stageStateMode = 'paused';
      currentPausedMs = pauseAtMs;
    } else {
      stageStateMode = 'playing';
      currentPausedMs = null;
    }
    var strokes = buildSlashStrokes(nodes, false);
    lastGeomSignature = computeGeomSignature(nodes);
    var seamWidth = Math.max(240, nodes.seam.getBoundingClientRect().width - 12);
    var opts = { duration: CUT_DURATION, fill: 'forwards', easing: 'linear' };

    // Beat 1 (0..1050ms / 0.00..0.34): Target-lock bracket pulse on inline forensic pills (opacity stays 1!)
    nodes.chips.forEach(function (chip, idx) {
      var sOff = round3(0.04 + idx * 0.075);
      var pOff = round3(sOff + 0.045);
      var eOff = round3(sOff + 0.095);
      activeAnimations.push(
        chip.animate(
          [
            { offset: 0, transform: 'scale(1)', borderColor: 'rgba(255, 171, 145, 0.44)' },
            { offset: sOff, transform: 'scale(1)', borderColor: 'rgba(255, 171, 145, 0.44)', easing: 'cubic-bezier(0.2, 0, 0, 1)' },
            { offset: pOff, transform: 'scale(1.06)', borderColor: '#FF6B42' },
            { offset: eOff, transform: 'scale(1)', borderColor: 'rgba(255, 171, 145, 0.6)' },
            { offset: 1, transform: 'scale(1)', borderColor: 'rgba(255, 171, 145, 0.6)' }
          ],
          opts
        )
      );
    });

    // Beat 2 (1080..1820ms / 0.355..0.595): Calligraphic twin-layer vermilion SVG slashes + #B8BECA ink shift
    var nStrokes = strokes.length;
    var strokeDur = Math.min(0.072, 0.21 / Math.max(1, nStrokes));
    var strokeStep = nStrokes > 1 ? (0.235 - strokeDur) / (nStrokes - 1) : 0;
    var clauseTiming = {};

    strokes.forEach(function (st, sIdx) {
      var sStart = round3(0.355 + sIdx * strokeStep);
      var sEnd = round3(sStart + strokeDur);
      var sHide = round3(Math.min(0.603, sEnd + 0.008));

      if (!clauseTiming[st.clauseIdx]) {
        clauseTiming[st.clauseIdx] = { start: sStart, end: sEnd };
      } else {
        clauseTiming[st.clauseIdx].end = sEnd;
      }

      activeAnimations.push(
        st.group.animate(
          [
            { offset: 0, visibility: 'hidden', opacity: 1 },
            { offset: round3(sStart - 0.003), visibility: 'hidden', opacity: 1 },
            { offset: sStart, visibility: 'visible', opacity: 1 },
            { offset: 1, visibility: 'visible', opacity: 1 }
          ],
          opts
        )
      );

      var drawFrames = [
        { offset: 0, strokeDashoffset: String(st.pathLen) },
        { offset: sStart, strokeDashoffset: String(st.pathLen), easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        { offset: sEnd, strokeDashoffset: '0' },
        { offset: 1, strokeDashoffset: '0' }
      ];
      activeAnimations.push(st.main.animate(drawFrames, opts));
      activeAnimations.push(st.core.animate(drawFrames, opts));

      activeAnimations.push(
        st.spark.animate(
          [
            { offset: 0, visibility: 'hidden', transform: 'translate(' + st.x0 + 'px, ' + st.y0 + 'px)' },
            { offset: round3(sStart - 0.002), visibility: 'hidden', transform: 'translate(' + st.x0 + 'px, ' + st.y0 + 'px)' },
            { offset: sStart, visibility: 'visible', transform: 'translate(' + st.x0 + 'px, ' + st.y0 + 'px)', easing: 'cubic-bezier(0.2, 0, 0, 1)' },
            { offset: sEnd, visibility: 'visible', transform: 'translate(' + st.x1 + 'px, ' + st.y1 + 'px)' },
            { offset: sHide, visibility: 'hidden', transform: 'translate(' + st.x1 + 'px, ' + st.y1 + 'px)' },
            { offset: 1, visibility: 'hidden', transform: 'translate(' + st.x1 + 'px, ' + st.y1 + 'px)' }
          ],
          opts
        )
      );
    });

    nodes.clauses.forEach(function (cl, cIdx) {
      var ct = clauseTiming[cIdx] || { start: 0.36, end: 0.44 };
      var midRecoil = round3(ct.start + 0.025);
      var endRecoil = round3(Math.min(0.602, ct.end + 0.02));
      var isInlineBlock = cl.classList.contains('slop-inline') || cl.classList.contains('slop-tail-line');
      var clFrames = isInlineBlock
        ? [
            { offset: 0, color: '#F4F1EA', borderBottomColor: 'rgba(255, 153, 122, 0.38)', transform: 'translateX(0px)' },
            { offset: ct.start, color: '#F4F1EA', borderBottomColor: 'rgba(255, 153, 122, 0.38)', transform: 'translateX(0px)', easing: 'cubic-bezier(0.2, 0, 0, 1)' },
            { offset: midRecoil, color: '#D4D9E2', borderBottomColor: 'rgba(255, 153, 122, 0.12)', transform: 'translateX(2.5px)' },
            { offset: endRecoil, color: '#C5CBD6', borderBottomColor: 'rgba(255, 153, 122, 0)', transform: 'translateX(0px)' },
            { offset: 1, color: '#C5CBD6', borderBottomColor: 'rgba(255, 153, 122, 0)', transform: 'translateX(0px)' }
          ]
        : [
            { offset: 0, color: '#F4F1EA', borderBottomColor: 'rgba(255, 153, 122, 0.38)' },
            { offset: ct.start, color: '#F4F1EA', borderBottomColor: 'rgba(255, 153, 122, 0.38)' },
            { offset: endRecoil, color: '#C5CBD6', borderBottomColor: 'rgba(255, 153, 122, 0)' },
            { offset: 1, color: '#C5CBD6', borderBottomColor: 'rgba(255, 153, 122, 0)' }
          ];
      activeAnimations.push(cl.animate(clFrames, opts));
    });

    if (nodes.proseWrap) {
      activeAnimations.push(
        nodes.proseWrap.animate(
          [
            { offset: 0, transform: 'translateX(0px)' },
            { offset: 0.355, transform: 'translateX(0px)', easing: 'cubic-bezier(0.2, 0, 0, 1)' },
            { offset: 0.38, transform: 'translateX(2px)' },
            { offset: 0.42, transform: 'translateX(0px)' },
            { offset: 1, transform: 'translateX(0px)' }
          ],
          opts
        )
      );
    }

    // Beat 3 (1850..2080ms / 0.607..0.682): Guillotine Seam Cleave & Excision Proof Stamp
    activeAnimations.push(
      nodes.bladeRig.animate(
        [
          { offset: 0, visibility: 'hidden', opacity: 1 },
          { offset: 0.604, visibility: 'hidden', opacity: 1 },
          { offset: 0.607, visibility: 'visible', opacity: 1 },
          { offset: 1, visibility: 'visible', opacity: 1 }
        ],
        opts
      )
    );

    activeAnimations.push(
      nodes.blade.animate(
        [
          { offset: 0, transform: 'scaleX(0)' },
          { offset: 0.607, transform: 'scaleX(0.02)', easing: 'cubic-bezier(0.2, 0, 0, 1)' },
          { offset: 0.675, transform: 'scaleX(1)' },
          { offset: 1, transform: 'scaleX(1)' }
        ],
        opts
      )
    );

    activeAnimations.push(
      nodes.spark.animate(
        [
          { offset: 0, visibility: 'hidden', transform: 'translateX(0px)' },
          { offset: 0.605, visibility: 'hidden', transform: 'translateX(0px)' },
          { offset: 0.607, visibility: 'visible', transform: 'translateX(0px)', easing: 'cubic-bezier(0.2, 0, 0, 1)' },
          { offset: 0.675, visibility: 'visible', transform: 'translateX(' + Math.round(seamWidth) + 'px)' },
          { offset: 0.685, visibility: 'hidden', transform: 'translateX(' + Math.round(seamWidth) + 'px)' },
          { offset: 1, visibility: 'hidden', transform: 'translateX(' + Math.round(seamWidth) + 'px)' }
        ],
        opts
      )
    );

    activeAnimations.push(
      nodes.stamp.animate(
        [
          { offset: 0, visibility: 'hidden', opacity: 0, transform: 'scale(1.06)' },
          { offset: 0.635, visibility: 'hidden', opacity: 0, transform: 'scale(1.06)' },
          { offset: 0.64, visibility: 'visible', opacity: 0.3, transform: 'scale(1.05)', easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
          { offset: 0.695, visibility: 'visible', opacity: 1, transform: 'scale(1)' },
          { offset: 1, visibility: 'visible', opacity: 1, transform: 'scale(1)' }
        ],
        opts
      )
    );

    // Beat 4 (2080..3050ms / 0.682..1.00): Taste v2.0 Broadsheet Plate Reveal
    activeAnimations.push(
      nodes.reticle.animate(
        [
          { offset: 0, visibility: 'visible', opacity: 1 },
          { offset: 0.678, visibility: 'visible', opacity: 0.2 },
          { offset: 0.682, visibility: 'hidden', opacity: 0 },
          { offset: 1, visibility: 'hidden', opacity: 0 }
        ],
        opts
      )
    );

    var afterAnim = nodes.after.animate(
      [
        { offset: 0, visibility: 'hidden', opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', transform: 'translateY(-6px)' },
        { offset: 0.679, visibility: 'hidden', opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', transform: 'translateY(-6px)' },
        {
          offset: 0.682,
          visibility: 'visible',
          opacity: 0.28,
          clipPath: 'inset(0% 0% 88% 0%)',
          transform: 'translateY(-5px)',
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        },
        { offset: 0.91, visibility: 'visible', opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transform: 'translateY(0px)' },
        { offset: 1, visibility: 'visible', opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transform: 'translateY(0px)' }
      ],
      opts
    );
    activeAnimations.push(afterAnim);

    activeAnimations.push(
      nodes.leadBar.animate(
        [
          { offset: 0, transform: 'scaleY(0)' },
          { offset: 0.682, transform: 'scaleY(0.05)', easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
          { offset: 0.89, transform: 'scaleY(1)' },
          { offset: 1, transform: 'scaleY(1)' }
        ],
        opts
      )
    );

    activeAnimations.push(
      nodes.receipt.animate(
        [
          { offset: 0, opacity: 0, transform: 'translateY(5px)' },
          { offset: 0.75, opacity: 0.12, transform: 'translateY(5px)', easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
          { offset: 0.92, opacity: 1, transform: 'translateY(0px)' },
          { offset: 1, opacity: 1, transform: 'translateY(0px)' }
        ],
        opts
      )
    );

    if (typeof pauseAtMs === 'number') {
      activeAnimations.forEach(function (anim) {
        anim.pause();
        anim.currentTime = pauseAtMs;
      });
      var pIdx = pauseAtMs < 1050 ? 1 : pauseAtMs < 2000 ? 2 : 3;
      if (pIdx === 3) {
        stageStateMode = 'settled';
        currentPausedMs = null;
      }
      var labelsZh = {
        1: '已定格：01 划掉前逐字原稿',
        2: '已定格：02 朱笔落刀瞬间',
        3: DEFAULT_HINT
      };
      var labelsEn = {
        1: 'Paused: 01 Uncut verbatim specimen',
        2: 'Paused: 02 Mid-slash strike',
        3: DEFAULT_HINT
      };
      setPhaseIndicator(pIdx, isZh ? labelsZh[pIdx] : labelsEn[pIdx]);
    } else {
      if (typeof seekPlayingMs === 'number' && seekPlayingMs > 0 && seekPlayingMs < CUT_DURATION) {
        activeAnimations.forEach(function (anim) {
          anim.currentTime = seekPlayingMs;
        });
      }
      setPhaseIndicator(1, DEFAULT_HINT);
      afterAnim.onfinish = function () {
        stageStateMode = 'settled';
        currentPausedMs = null;
        if (currentStageNodes === nodes && computeGeomSignature(nodes) !== lastGeomSignature) {
          buildSlashStrokes(nodes, true);
          lastGeomSignature = computeGeomSignature(nodes);
        }
        setPhaseIndicator(3);
      };
    }
  }

  // Keep SVG red-pen slashes pixel-locked across webfont swap & responsive viewport resizes in ALL states
  function resyncStageGeometry() {
    if (!currentStageNodes || !currentStageNodes.transcript) return;
    var sig = computeGeomSignature(currentStageNodes);
    if (!sig || sig === lastGeomSignature) return;

    if (stageStateMode === 'settled' || docEl.hasAttribute('data-settled')) {
      buildSlashStrokes(currentStageNodes, true);
      lastGeomSignature = computeGeomSignature(currentStageNodes);
      return;
    }

    if (stageStateMode === 'paused' && typeof currentPausedMs === 'number') {
      runCeremonyCut(currentStageCase, currentPausedMs);
      return;
    }

    if (stageStateMode === 'playing') {
      var elapsed =
        activeAnimations.length && typeof activeAnimations[0].currentTime === 'number'
          ? Number(activeAnimations[0].currentTime)
          : 0;
      if (elapsed >= CUT_DURATION - 24) {
        cancelStageAnimations();
        applyStaticSettledState(currentStageNodes, true);
      } else {
        runCeremonyCut(currentStageCase, undefined, Math.max(0, elapsed));
      }
    }
  }

  var roInstance = null;
  function observeCurrentTranscript() {
    if (!roInstance || !currentStageNodes || !currentStageNodes.transcript) return;
    roInstance.disconnect();
    roInstance.observe(stageMount);
    roInstance.observe(currentStageNodes.transcript);
  }

  function bootHeroStage() {
    if (!stageMount) return;
    if (initialSettled) {
      var initNodes = buildStageDOM(currentStageCase);
      applyStaticSettledState(initNodes, true);
    } else {
      runCeremonyCut(currentStageCase);
    }
  }
  bootHeroStage();

  if (document.fonts) {
    if (document.fonts.ready) {
      document.fonts.ready.then(resyncStageGeometry);
    }
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', resyncStageGeometry);
    }
  }

  if ('ResizeObserver' in window && stageMount) {
    var roTimer = 0;
    roInstance = new ResizeObserver(function () {
      window.clearTimeout(roTimer);
      roTimer = window.setTimeout(resyncStageGeometry, 50);
    });
    observeCurrentTranscript();
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      runCeremonyCut(currentStageCase);
    });
  }

  phaseBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = Number(btn.getAttribute('data-phase'));
      var targetMs = p === 1 ? 950 : p === 2 ? 1520 : CUT_DURATION;
      runCeremonyCut(currentStageCase, targetMs);
    });
  });

  stageCaseBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ck = btn.getAttribute('data-stage-case') || 'oncall';
      currentStageCase = ck;
      stageCaseBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (initialSettled) {
        applyStaticSettledState(buildStageDOM(currentStageCase), true);
      } else {
        runCeremonyCut(currentStageCase);
      }
    });
  });

  // 5. Act II Smoking-Gun Inspector Tabs ([Line 37], [Line 19], [Line 30])
  bindTablist('.pin-btn[role="tab"]', 'data-gun');

  // 6. Act III Dumbbell SVG Click -> 5-Case Verbatim Reader + Redline Toggle
  var caseTabs = bindTablist('.case-pill[role="tab"]', 'data-case', function (caseId) {
    if (window.history && window.history.replaceState && caseId) {
      var u = new URL(window.location.href);
      u.searchParams.set('case', caseId);
      window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  });

  function selectCaseById(caseId, scrollIntoReader) {
    if (!caseTabs) return;
    var match = caseTabs.tabs.find(function (t) {
      return t.getAttribute('data-case') === caseId;
    });
    if (match) {
      caseTabs.activate(match, false);
      if (scrollIntoReader) {
        var reader = document.getElementById('case-reader');
        if (reader) reader.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  var initialCase = params.get('case');
  if (initialCase) {
    selectCaseById(initialCase, false);
  }

  document.querySelectorAll('[data-jump-case]').forEach(function (row) {
    row.addEventListener('click', function () {
      selectCaseById(row.getAttribute('data-jump-case'), true);
    });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCaseById(row.getAttribute('data-jump-case'), true);
      }
    });
  });

  var caseReaderShell = document.getElementById('case-reader');
  var redlineBtns = Array.prototype.slice.call(document.querySelectorAll('.redline-btn'));
  redlineBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-redline-mode') || 'on';
      if (caseReaderShell) caseReaderShell.setAttribute('data-redline', mode);
      redlineBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
    });
  });

  // 7. Act IV 12-Harness Radial Blueprint + Live Target Compiler Inspector + Table Sync
  var HARNESSES = {
    codex: {
      name: 'OpenAI Codex',
      steerEn: '3-Event Native Hooks',
      steerZh: '原生 3 事件 Hooks',
      paths: '~/.codex/prompts/gpt-with-taste/{main.md,sub.md} + hooks.json',
      mechEn: 'model_instructions_file + UserPromptSubmit / SubagentStart / PostToolUse',
      mechZh: 'model_instructions_file 常驻前缀 + 三路轮次边界事件注入',
      cmd: 'node scripts/install.mjs --hooks',
      noteEn: 'Leaves AGENTS.md, MCP servers, auth, and model settings untouched. Reversible via --restore.',
      noteZh: '不改动 AGENTS.md、MCP、认证与模型设置；随时可通过 --restore 无损还原。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/install.md'
    },
    cursor: {
      name: 'Cursor',
      steerEn: 'Always-Apply .mdc + Subagent',
      steerZh: '常驻 .mdc + 子代理',
      paths: '.cursor/rules/gpt-with-taste.mdc + .cursor/agents/taste-worker.md',
      mechEn: 'Compiled frontmatter .mdc rule + Cursor 3.x .cursor-plugin',
      mechZh: '带 alwaysApply frontmatter 的 .mdc 规则 + Cursor 3.x 插件包',
      cmd: 'node scripts/install-cursor.mjs --project /path/to/your-repo',
      noteEn: 'Use --project for hosted Cursor Cloud Agents (which cannot read ~/.cursor/).',
      noteZh: '托管版 Cursor Cloud Agents 无法读取本机 ~/.cursor/，请使用 --project 装入仓库。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/cursor.md'
    },
    claude: {
      name: 'Claude Code',
      steerEn: 'Plugin Sub + 3× Steer Hooks',
      steerZh: '原生插件 + 3 路 Steer',
      paths: 'dist/claude/main.md + dist/claude/plugin/hooks/hooks.json',
      mechEn: '--append-system-prompt-file + native Claude Code hook plugin',
      mechZh: '会话级追加系统提示词 + 原生子代理与轮次提醒插件',
      cmd: 'node scripts/build.mjs --target claude && claude --append-system-prompt-file "./dist/claude/main.md" --plugin-dir "./dist/claude/plugin"',
      noteEn: 'Session-scoped launch; zero edits to CLAUDE.md or global Claude settings.',
      noteZh: '按会话启动生效，零改动项目 CLAUDE.md 与全局配置。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/claude.md'
    },
    grok: {
      name: 'Grok Build',
      steerEn: 'Global Rule + Worker Persona',
      steerZh: '全局规则 + 子代理 Persona',
      paths: '$GROK_HOME/rules/recipe-switch.md + ~/.grok/personas/taste-worker.toml',
      mechEn: 'Native Grok rules loader + delegated persona TOML',
      mechZh: '原生 $GROK_HOME/rules 加载链 + 子代理 TOML 角色包',
      cmd: 'node scripts/switch.mjs install grok gpt-with-taste --yes',
      noteEn: 'Coexists alongside existing rules and Cursor .mdc files without touching AGENTS.md.',
      noteZh: '与现有规则及 Cursor .mdc 和平共存，无需修改项目 AGENTS.md。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/grok.md'
    },
    kiki: {
      name: 'Kiki',
      steerEn: 'Role-Aware Recipe Bundle',
      steerZh: '角色感知原生 Recipe',
      paths: 'dist/kiki/recipe.toml + sol-astra/{sol.toml,astra.toml}',
      mechEn: 'Native Main / Sub / Independent role routing + thread steering',
      mechZh: '自动按 Main / Sub / Independent 角色绑定并注入线程级提醒',
      cmd: 'node scripts/build.mjs --target kiki && node scripts/switch.mjs install kiki gpt-with-taste --models <alias> --yes',
      noteEn: 'Also importable directly in Settings -> Models & agents; rollback restores bindings.',
      noteZh: '也可在“设置 -> 模型与代理”直接导入 recipe.toml；回滚即恢复原绑定。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/kiki.md'
    },
    pi: {
      name: 'Pi',
      steerEn: 'Request-Local Extension',
      steerZh: '请求级扩展 + Steer',
      paths: 'extensions/recipe-switch/{index.js,sub.js,payload.mjs}',
      mechEn: 'Per-request payload guard + Main/Sub/Independent projection',
      mechZh: '带 payload 防护的请求级注入与主/子代理分流',
      cmd: 'pi install git:github.com/NB-Corp/gpt-with-taste',
      noteEn: 'Re-reads snapshot on next request (/reload); supports switcher rollback.',
      noteZh: '装后执行 /reload 或新开会话即生效，支持统一调度器回退。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/pi.md'
    },
    omp: {
      name: 'Oh My Pi (OMP)',
      steerEn: 'Identity-Aware Extension',
      steerZh: '身份感知原生扩展',
      paths: 'extensions/recipe-switch/{index.js,runtime.mjs,texts.json}',
      mechEn: 'Targets openai / openai-codex gpt-* models with live steer',
      mechZh: '自动识别 openai / openai-codex 的 gpt-* 模型并注入实时纠偏',
      cmd: 'node scripts/switch.mjs install omp gpt-with-taste --yes',
      noteEn: 'Restart OMP after install; non-GPT model families pass through untouched.',
      noteZh: '重启 OMP 后生效；非 GPT 家族模型请求保持原样放行。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/omp.md'
    },
    dsh: {
      name: 'DeepSeek Harness (dsh)',
      steerEn: 'Native Cordis Plugin',
      steerZh: '原生 Cordis 插件',
      paths: 'dist/dsh/{index.mjs,cordis.patch.yml,texts.json}',
      mechEn: 'Step-boundary request-local steer without mutating history',
      mechZh: '在每步请求前按快照注入提醒，不污染历史上下文',
      cmd: 'node scripts/switch.mjs install dsh gpt-with-taste --yes',
      noteEn: 'Also supports dsh plugin --profile web add ./dist/dsh.',
      noteZh: '同样支持通过 dsh plugin --profile web add ./dist/dsh 挂载。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/dsh.md'
    },
    opencode: {
      name: 'OpenCode',
      steerEn: 'Managed Instructions Entry',
      steerZh: '受管 instructions 挂载',
      paths: 'opencode.json ("instructions" -> recipe-switch/main.md)',
      mechEn: 'Appends standing recipe cleanly after global AGENTS.md',
      mechZh: '在 opencode.json 登记受管提示词，排在全局 AGENTS.md 之后生效',
      cmd: 'node scripts/switch.mjs install opencode gpt-with-taste --yes',
      noteEn: 'Preserves existing opencode.json keys; clean uninstall via switch.mjs.',
      noteZh: '完整保留 opencode.json 原有配置项，支持一键卸载恢复。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/porting.md'
    },
    'kimi-code': {
      name: 'Kimi Code CLI',
      steerEn: 'SYSTEM.md + UserPromptSubmit',
      steerZh: 'SYSTEM.md + 逐轮插件',
      paths: 'SYSTEM.md (${base_prompt} wrapper) + plugins/managed/recipe-switch',
      mechEn: 'Preserves built-in ${base_prompt} + live UserPromptSubmit steer hook',
      mechZh: '保留内置 ${base_prompt} 叠加主配方，并挂载 UserPromptSubmit 实时提醒',
      cmd: 'node scripts/switch.mjs install kimi-code gpt-with-taste --yes',
      noteEn: 'Project agent.md and --agent-file bindings continue to work normally.',
      noteZh: '项目级 agent.md 与 --agent-file 绑定仍按原优先级正常工作。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/porting.md'
    },
    hermes: {
      name: 'Hermes Agent',
      steerEn: 'llm_request Middleware + Steer',
      steerZh: 'llm_request 中间件 + Steer',
      paths: 'plugins/recipe-switch/ (session-frozen Main/Sub + turn steer)',
      mechEn: 'Covers Responses, Chat, Anthropic & Bedrock request shapes',
      mechZh: '覆盖 Responses / Chat / Anthropic / Bedrock 请求形态并按会话冻结前缀',
      cmd: 'node scripts/switch.mjs install hermes gpt-with-taste --yes',
      noteEn: 'Freezes standing prompt per session_id to preserve prefix cache hits.',
      noteZh: '按 session_id 冻结常驻前缀，确保长会话前缀缓存命中率。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/porting.md'
    },
    openclaw: {
      name: 'OpenClaw',
      steerEn: 'Native Extension + Steer',
      steerZh: '原生扩展 + 事件提醒',
      paths: 'extensions/recipe-switch + plugins.entries.recipe-switch.enabled',
      mechEn: 'Managed OpenClaw extension entry with reversible snapshot',
      mechZh: '受管 OpenClaw 原生扩展挂载，带完整快照回退保护',
      cmd: 'node scripts/switch.mjs install openclaw gpt-with-taste --yes',
      noteEn: 'Switch or rollback anytime via node scripts/switch.mjs rollback openclaw --yes.',
      noteZh: '随时可通过 node scripts/switch.mjs rollback openclaw --yes 回滚。',
      doc: 'https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/harnesses/porting.md'
    }
  };

  var ciName = document.getElementById('ci-name');
  var ciSteer = document.getElementById('ci-steer-badge');
  var ciPaths = document.getElementById('ci-paths');
  var ciMech = document.getElementById('ci-mech');
  var ciCmd = document.getElementById('ci-cmd');
  var ciNote = document.getElementById('ci-note');
  var ciDoc = document.getElementById('ci-doc-link');
  var ciCopyBtn = document.getElementById('ci-copy-btn');

  var bpNodes = Array.prototype.slice.call(document.querySelectorAll('.bp-node[data-harness]'));
  var bpSpokes = Array.prototype.slice.call(document.querySelectorAll('.bp-spoke[data-spoke]'));
  var matrixRows = Array.prototype.slice.call(document.querySelectorAll('.harness-row[data-harness]'));

  function selectHarness(hKey) {
    var rec = HARNESSES[hKey] || HARNESSES.codex;
    if (ciName) ciName.textContent = rec.name;
    if (ciSteer) ciSteer.textContent = isZh ? rec.steerZh : rec.steerEn;
    if (ciPaths) ciPaths.innerHTML = '<code>' + rec.paths + '</code>';
    if (ciMech) ciMech.textContent = isZh ? rec.mechZh : rec.mechEn;
    if (ciCmd) ciCmd.textContent = rec.cmd;
    if (ciNote) ciNote.textContent = isZh ? rec.noteZh : rec.noteEn;
    if (ciDoc) ciDoc.setAttribute('href', rec.doc);

    bpNodes.forEach(function (n) {
      var on = n.getAttribute('data-harness') === hKey;
      n.classList.toggle('is-selected', on);
      n.setAttribute('aria-pressed', String(on));
    });
    bpSpokes.forEach(function (s) {
      s.classList.toggle('is-selected', s.getAttribute('data-spoke') === hKey);
    });
    matrixRows.forEach(function (r) {
      r.classList.toggle('is-active', r.getAttribute('data-harness') === hKey);
    });
  }

  bpNodes.forEach(function (node) {
    node.addEventListener('click', function () {
      selectHarness(node.getAttribute('data-harness'));
    });
    node.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectHarness(node.getAttribute('data-harness'));
      }
    });
  });

  matrixRows.forEach(function (row) {
    row.addEventListener('click', function (e) {
      if (e.target && e.target.closest('a')) return;
      selectHarness(row.getAttribute('data-harness'));
      var inspector = document.getElementById('compiler-inspector');
      if (inspector) inspector.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  });

  if (ciCopyBtn && ciCmd) {
    ciCopyBtn.addEventListener('click', function () {
      copyTextToClipboard(
        ciCmd.textContent.trim(),
        ciCopyBtn,
        isZh ? '复制命令' : 'Copy CLI',
        isZh ? '已复制' : 'Copied'
      );
    });
  }

  // 8. IntersectionObserver step illumination for Act IV Steer Rail (zero scroll listeners!)
  var steerNodes = Array.prototype.slice.call(document.querySelectorAll('.steer-node'));
  if ('IntersectionObserver' in window && steerNodes.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-lit');
          }
        });
      },
      { threshold: 0.4 }
    );
    steerNodes.forEach(function (n) {
      io.observe(n);
    });
  } else {
    steerNodes.forEach(function (n) {
      n.classList.add('is-lit');
    });
  }

  // 9. Global Keyboard Shortcuts: `r` replay cut, `c` copy hero command, `1`-`5` switch verbatim cases
  var CASE_KEYS = { '1': 'oncall', '2': 'review', '3': 'judgment', '4': 'webhook', '5': 'classic' };
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;

    var k = e.key.toLowerCase();
    if (k === 'r' && replayBtn) {
      e.preventDefault();
      runCeremonyCut(currentStageCase);
    } else if (k === 'c' && heroCopyBtn && heroCmdEl) {
      e.preventDefault();
      copyTextToClipboard(
        heroCmdEl.textContent.trim(),
        heroCopyBtn,
        isZh ? '复制 [C]' : 'Copy [C]',
        isZh ? '已复制' : 'Copied'
      );
    } else if (CASE_KEYS[k]) {
      selectCaseById(CASE_KEYS[k], true);
    }
  });
})();
