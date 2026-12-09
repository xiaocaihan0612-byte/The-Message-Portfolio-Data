/* ============================================================
   ACT III · 第三幕 — 成长足迹交互
   拔木塞 → 取药壳 → 掰开一分为二 → 展开毛笔字条 → 字条旁浮出证书影像
   数据来源：assets/js/data.js 中的 window.PORTFOLIO_GROWTH
   ============================================================ */
(function () {
  "use strict";

  var jars = window.PORTFOLIO_GROWTH;
  var shelf = document.getElementById("jar-shelf");
  var overlay = document.getElementById("pill-overlay");
  var table = document.getElementById("pill-stage-table");
  if (!jars || !shelf || !overlay || !table) return;

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c];
    });
  }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function cut(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n) + "…" : s; }

  /* 平铺索引：所有瓶子的药壳按 瓶 → 枚 顺序串成一条，可连续切换 */
  var flat = [];
  jars.forEach(function (jar, ji) {
    jar.items.forEach(function (item, ii) {
      flat.push({ jar: jar, ji: ji, item: item, ii: ii });
    });
  });
  if (!flat.length) return;

  var state = { idx: 0, cracked: false, origin: null };
  var timers = [];
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  /* ---------- 示例证书影像（无真实图片时生成 SVG） ----------
     items[].cert 填上真实图片路径后，这里自动让位给真实图片。 */
  function specimenCert(item) {
    var title = esc(cut(item.certTitle || "荣誉证书", 14));
    var award = esc(cut(item.title || item.brush || "", 26));
    var org = esc(cut(item.certOrg || "北京体育大学", 18));
    var date = esc(item.certDate || "2026");
    var corner = function (x, y, sx, sy) {
      return '<g transform="translate(' + x + ',' + y + ') scale(' + sx + ',' + sy + ')" fill="none" stroke="#B18C55" stroke-width="1.4">' +
        '<path d="M0 28 V8 Q0 0 8 0 H28"/><path d="M6 28 V12 Q6 6 12 6 H28"/><circle cx="16" cy="16" r="2.4" fill="#A32B2B" stroke="none"/></g>';
    };
    var svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560">',
      '<defs>',
      '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">',
      '<stop offset="0" stop-color="#F7ECD2"/><stop offset="0.55" stop-color="#EFE0BC"/><stop offset="1" stop-color="#DDC398"/>',
      '</linearGradient>',
      '<pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse">',
      '<path d="M1 1h1M5 3h1M3 6h1" stroke="#B79A6C" stroke-width="0.45" opacity="0.35"/>',
      '</pattern></defs>',
      '<rect width="800" height="560" fill="url(#bg)"/>',
      '<rect width="800" height="560" fill="url(#grain)" opacity="0.55"/>',
      '<rect x="24" y="24" width="752" height="512" fill="none" stroke="#8B6537" stroke-width="3"/>',
      '<rect x="34" y="34" width="732" height="492" fill="none" stroke="#B18C55" stroke-width="1"/>',
      corner(34, 34, 1, 1), corner(766, 34, -1, 1),
      corner(34, 526, 1, -1), corner(766, 526, -1, -1),
      '<text x="400" y="126" text-anchor="middle" font-family="SimSun, Songti SC, serif" font-size="46" letter-spacing="16" fill="#4A2A18">荣誉证书</text>',
      '<text x="400" y="157" text-anchor="middle" font-family="Georgia, serif" font-size="12.5" letter-spacing="6" fill="#8B6537">CERTIFICATE OF HONOR</text>',
      '<path d="M248 178 H552" stroke="#B18C55" stroke-width="1"/><circle cx="400" cy="178" r="4" fill="#A32B2B"/>',
      '<text x="400" y="238" text-anchor="middle" font-family="SimSun, serif" font-size="20" fill="#5A3A22">兹证明　肖彩涵　同学</text>',
      '<text x="400" y="293" text-anchor="middle" font-family="SimSun, serif" font-size="30" font-weight="bold" fill="#3A1E12">' + title + '</text>',
      '<text x="400" y="337" text-anchor="middle" font-family="SimSun, serif" font-size="17" fill="#5A3A22">' + award + '</text>',
      '<text x="400" y="375" text-anchor="middle" font-family="SimSun, serif" font-size="15" fill="#7A5736">特发此证，以资鼓励</text>',
      '<g transform="rotate(-14 646 424)" opacity="0.82">',
      '<circle cx="646" cy="424" r="52" fill="none" stroke="#A32B2B" stroke-width="4"/>',
      '<circle cx="646" cy="424" r="43" fill="none" stroke="#A32B2B" stroke-width="1"/>',
      '<text x="646" y="417" text-anchor="middle" font-family="SimSun, serif" font-size="17" fill="#A32B2B">成长足迹</text>',
      '<text x="646" y="443" text-anchor="middle" font-family="SimSun, serif" font-size="13" fill="#A32B2B">档案专用</text>',
      '</g>',
      '<text x="110" y="470" font-family="SimSun, serif" font-size="17" fill="#4A2A18">' + org + '</text>',
      '<text x="110" y="500" font-family="Georgia, serif" font-size="15" fill="#7A5736">' + date + '</text>',
      '<text x="400" y="430" transform="rotate(-20 400 430)" text-anchor="middle" font-family="Georgia, serif" font-size="62" letter-spacing="10" fill="#A32B2B" opacity="0.09">SPECIMEN</text>',
      '<text x="400" y="518" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" letter-spacing="3.5" fill="#8B6537" opacity="0.75">SAMPLE CERTIFICATE · REPLACE WITH REAL IMAGE IN data.js</text>',
      '</svg>'
    ].join("");
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- 陈列台：生成三只玻璃瓶 ---------- */
  var slots = [
    ["25%", "94px"], ["51%", "94px"], ["38%", "132px"],
    ["25%", "168px"], ["51%", "168px"], ["38%", "200px"]
  ];

  jars.forEach(function (jar, ji) {
    var caps = jar.items.map(function (item, i) {
      var s = slots[i % slots.length];
      return '<button type="button" class="capsule" data-item="' + i + '" ' +
        'style="--cx:' + s[0] + ';--cy:' + s[1] + ';--delay:' + (i * 0.38).toFixed(2) + 's" ' +
        'aria-label="取出药壳：' + esc(item.brush) + '"></button>';
    }).join("");

    var el = document.createElement("div");
    el.className = "jar";
    el.dataset.jar = String(ji);
    el.innerHTML =
      '<div class="jar-shadow" aria-hidden="true"></div>' +
      '<button type="button" class="jar-cork" aria-expanded="false" aria-label="拔开「' + esc(jar.label) + '」玻璃瓶的木塞">' +
        '<span class="cork-top" aria-hidden="true"></span>' +
        '<span class="cork-body" aria-hidden="true"></span>' +
        '<span class="jar-cork-label" aria-hidden="true">PULL</span>' +
      '</button>' +
      '<div class="jar-neck" aria-hidden="true"></div>' +
      '<div class="jar-rim" aria-hidden="true"></div>' +
      '<div class="jar-glass">' +
        '<div class="jar-glass__shine" aria-hidden="true"></div>' +
        '<div class="jar-glass__shine2" aria-hidden="true"></div>' +
        '<div class="jar-glass__bottom" aria-hidden="true"></div>' +
        '<div class="jar-capsules">' + caps + '</div>' +
        '<div class="jar-label">' +
          '<span class="jar-label__no">NO. ' + esc(pad(jar.no)) + '</span>' +
          '<span class="jar-label__zh">' + esc(jar.label) + '</span>' +
          '<span class="jar-label__en">' + esc(jar.en) + '</span>' +
        '</div>' +
      '</div>' +
      '<p class="jar-caption">' + esc(jar.note || "") +
        ' · <span class="jar-caption__count">' + jar.items.length + '</span> 枚</p>';
    shelf.appendChild(el);
  });

  /* ---------- 展示台内部结构 ---------- */
  table.innerHTML =
    '<div class="pill-scene">' +
      '<div class="pill-scene__inner">' +
        '<div class="note-strip" id="note-strip">' +
          '<div class="note-strip__content">' +
            '<p class="note-strip__no" id="note-no"></p>' +
            '<p class="note-strip__brush" id="note-brush"></p>' +
            '<p class="note-strip__title" id="note-title"></p>' +
            '<p class="note-strip__meta" id="note-meta"></p>' +
            '<p class="note-strip__desc" id="note-desc"></p>' +
          '</div>' +
          '<span class="note-strip__seal" aria-hidden="true">成长<br>足迹</span>' +
        '</div>' +
        '<div class="pill-shell" id="pill-shell">' +
          '<button type="button" class="pill-half pill-half--l" aria-label="掰开药壳"></button>' +
          '<button type="button" class="pill-half pill-half--r" aria-label="掰开药壳"></button>' +
        '</div>' +
        '<p class="pill-scene__hint" aria-hidden="true">↓ 点击药壳 · 一分为二</p>' +
      '</div>' +
    '</div>' +
    '<figure class="cert-figure">' +
      '<div class="cert-figure__frame">' +
        '<span class="cert-figure__tape" aria-hidden="true"></span>' +
        '<img id="cert-img" alt="证书影像">' +
      '</div>' +
      '<figcaption id="cert-caption">CERTIFICATE · 证书影像</figcaption>' +
      '<span class="cert-figure__specimen" id="cert-specimen">SPECIMEN · 示例影像</span>' +
    '</figure>';

  var elKicker = document.getElementById("pill-stage-kicker");
  var elTitle = document.getElementById("pill-stage-title");
  var elTip = document.getElementById("pill-stage-tip");
  var elNo = document.getElementById("note-no");
  var elBrush = document.getElementById("note-brush");
  var elSubTitle = document.getElementById("note-title");
  var elMeta = document.getElementById("note-meta");
  var elDesc = document.getElementById("note-desc");
  var elCertImg = document.getElementById("cert-img");
  var elCertCaption = document.getElementById("cert-caption");
  var elSpecimen = document.getElementById("cert-specimen");
  var shell = document.getElementById("pill-shell");
  var closeBtn = overlay.querySelector(".pill-close");

  /* ---------- 填充当前条目 ---------- */
  function render() {
    var cur = flat[state.idx];
    var it = cur.item;
    elKicker.textContent = "ACT III · FOOTPRINTS / " + cur.jar.en + " / NO." + pad(cur.jar.no);
    elTitle.textContent = cur.jar.label + " · 第 " + (cur.ii + 1) + " / " + cur.jar.items.length + " 枚";
    elNo.textContent = "NO. " + pad(cur.jar.no) + "-" + pad(cur.ii + 1) + " / " + cur.jar.en;
    elBrush.textContent = it.brush || "";
    elSubTitle.textContent = it.title || "";
    elMeta.textContent = it.meta || "";
    elDesc.textContent = it.desc || "";

    var real = !!it.cert;
    var isPhoto = cur.jar.id === "campus";       /* 校园活动瓶展示的是活动照片 */
    elCertImg.src = real ? it.cert : specimenCert(it);
    elCertImg.alt = (isPhoto ? "活动影像" : "证书影像") + " · " + (it.title || "");
    elCertCaption.textContent =
      (isPhoto ? "PHOTO · 活动影像" : "CERTIFICATE · 证书影像") +
      (real ? "" : "（示例）") + (it.redacted ? " · 已脱敏" : "");
    elSpecimen.style.display = real ? "none" : "inline-block";
  }

  /* ---------- 动画序列 ---------- */
  function crack() {
    if (state.cracked) return;
    state.cracked = true;
    clearTimers();
    table.classList.add("is-cracked");
    elTip.textContent = "字条已展开 · 点击药壳可重播";
    later(function () { table.classList.add("is-cert"); }, 360);
  }

  function runSequence(autoCrackDelay) {
    clearTimers();
    table.className = "pill-stage__table";
    void table.offsetWidth;                    /* 强制重排，保证动画可重播 */
    table.classList.add("is-entering", "is-ready");
    state.cracked = false;
    elTip.textContent = "点击药壳 · 一分为二";
    later(crack, autoCrackDelay);              /* 未操作时自动掰开，避免卡住 */
  }

  /* ---------- 打开 / 关闭 / 切换 ---------- */
  function openPill(idx, origin) {
    state.idx = idx;
    state.origin = origin || null;
    overlay.classList.remove("is-closing");   /* 关闭动画途中再次打开时，撤销收起 */
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    render();
    void overlay.offsetWidth;
    overlay.classList.add("is-visible");
    runSequence(2600);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closePill() {
    if (overlay.hidden) return;
    clearTimers();
    overlay.classList.remove("is-visible");
    overlay.classList.add("is-closing");
    setTimeout(function () {
      if (!overlay.classList.contains("is-closing")) return;  /* 期间被重新打开 */
      overlay.hidden = true;
      overlay.classList.remove("is-closing");
      table.className = "pill-stage__table";
      document.body.style.overflow = "";
      if (state.origin && document.contains(state.origin)) {
        state.origin.focus({ preventScroll: true });
      }
    }, 430);
  }

  function nav(step) {
    state.idx = (state.idx + step + flat.length) % flat.length;
    render();
    runSequence(620);                          /* 切换时快一点，直接展示结果 */
  }

  /* ---------- 事件：陈列台 ---------- */
  function setJarOpen(jarEl, open) {
    jarEl.classList.toggle("is-open", open);
    var cork = jarEl.querySelector(".jar-cork");
    if (cork) cork.setAttribute("aria-expanded", open ? "true" : "false");
  }

  /* ---------- 密令门禁：右上角香烟字条未读完前，锁定拔塞与掰壳 ---------- */
  function cipherDone() {
    return document.body.getAttribute("data-cipher-done") === "1";
  }
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      t.classList.remove("show");
    }, 2600);
  }

  shelf.addEventListener("click", function (e) {
    if (!cipherDone()) {
      toast("右上角的香烟里藏着一封密令 · 先向下滚动启封");
      return;
    }
    var cork = e.target.closest(".jar-cork");
    if (cork) {
      var jarEl = cork.closest(".jar");
      setJarOpen(jarEl, !jarEl.classList.contains("is-open"));
      return;
    }
    var cap = e.target.closest(".capsule");
    if (cap) {
      var jar = cap.closest(".jar");
      if (!jar.classList.contains("is-open")) return;
      var ji = parseInt(jar.dataset.jar, 10);
      var ii = parseInt(cap.dataset.item, 10);
      var idx = flat.findIndex(function (f) { return f.ji === ji && f.ii === ii; });
      if (idx >= 0) openPill(idx, cap);
      return;
    }
    var glass = e.target.closest(".jar-glass");
    if (glass) {
      var j = glass.closest(".jar");
      if (!j.classList.contains("is-open")) setJarOpen(j, true);
    }
  });

  /* ---------- 事件：展示台 ---------- */
  overlay.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { closePill(); return; }
    if (e.target === overlay.querySelector(".pill-overlay__backdrop")) { closePill(); return; }
    if (e.target.closest(".pill-shell")) {
      if (state.cracked) runSequence(620);     /* 已展开时点击 = 重播 */
      else crack();
    }
  });

  document.getElementById("pill-prev").addEventListener("click", function () { nav(-1); });
  document.getElementById("pill-next").addEventListener("click", function () { nav(1); });

  document.addEventListener("keydown", function (e) {
    if (overlay.hidden) return;
    if (e.key === "Escape") { closePill(); return; }
    if (e.key === "ArrowLeft") { nav(-1); return; }
    if (e.key === "ArrowRight") { nav(1); return; }
    if (e.key !== "Tab") return;
    /* 焦点限制在浮层内 */
    var focusables = Array.prototype.slice.call(
      overlay.querySelectorAll("button:not([disabled])")
    ).filter(function (n) { return n.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
