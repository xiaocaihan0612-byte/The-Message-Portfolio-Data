/* ============================================================
   THE PERSONAL ARCHIVE — 全站交互脚本
   导航状态 / 章节高亮 / 黑胶唱片音乐开关 / 占位资源检测
   ============================================================ */
(function () {
  "use strict";

  var nav = document.getElementById("site-nav");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  /* ---------- 提示条 ---------- */
  function showToast(msg, ms) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, ms || 2600);
  }

  /* ---------- 导航（常黑固定，无需滚动状态切换） ---------- */

  /* ---------- 章节高亮（IntersectionObserver） ---------- */
  var sections = document.querySelectorAll("main .act");
  var navLinks = document.querySelectorAll(".nav-links a");
  var currentSec = null;

  function setActive(id) {
    if (currentSec === id) return;
    currentSec = id;
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.dataset.sec === id);
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    sections.forEach(function (sec) { io.observe(sec); });
  }

  /* ---------- 黑胶唱片音乐开关 ---------- */
  var musicBtn = document.getElementById("music-toggle");
  var audio = null;
  var audioReady = false;
  var musicHinted = false;

  function initAudio() {
    audio = new Audio("assets/audio/music.mp3");
    audio.loop = true;
    audio.volume = 0.45;
    audio.addEventListener("canplaythrough", function () {
      audioReady = true;
    });
    audio.addEventListener("error", function () {
      audioReady = false;
    });
    audio.load();
  }
  initAudio();

  musicBtn.addEventListener("click", function () {
    var playing = musicBtn.classList.toggle("playing");

    if (playing) {
      if (audioReady || audio.readyState >= 2) {
        audio.play().catch(function () { /* 自动播放受限时忽略 */ });
      } else {
        /* 音频文件缺失：唱片仅作视觉旋转，并提示一次 */
        musicBtn.classList.add("playing");
        if (!musicHinted) {
          musicHinted = true;
          showToast("背景音乐待上传（assets/audio/music.mp3）");
        }
      }
    } else {
      if (audio) audio.pause();
    }
  });

  /* ---------- 查看简历：PDF 已落地，链接原生在新标签用浏览器内置阅读器打开 ----------
     不设 download 属性、不做点击拦截，浏览器 PDF 阅读器自带下载按钮可供保存。 */

  /* ---------- 入场视频结束后显示下一幕提示；每次重新进入序章从头再播 ---------- */
  var entranceVideo = document.querySelector(".prologue-entrance");
  var prologue = document.getElementById("prologue");
  var nextWave = document.querySelector(".next-wave");
  if (entranceVideo && prologue && nextWave) {
    /* 不用 once：重播结束后需要再次把「下一幕」提示放开 */
    entranceVideo.addEventListener("ended", function () {
      prologue.classList.add("ready-for-next");
      nextWave.tabIndex = 0;
    });

    /* 首次加载交给 video 自身的 autoplay；此后每次从别的章节回到序章重播一次。
       离开以「完全移出视口」为准，回到视口一半以上才算进入，避免滚动途中反复触发。 */
    if ("IntersectionObserver" in window) {
      var entranceLeft = false;
      var entranceIO = new IntersectionObserver(function (entries) {
        var entry = entries[0];
        if (!entry.isIntersecting) {
          entranceLeft = true;
          return;
        }
        if (!entranceLeft || entry.intersectionRatio < 0.5) return;
        entranceLeft = false;
        prologue.classList.remove("ready-for-next");
        nextWave.tabIndex = -1;
        entranceVideo.currentTime = 0;
        var playPromise = entranceVideo.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () { /* 自动播放受限时忽略 */ });
        }
      }, { threshold: [0, 0.5] });
      entranceIO.observe(prologue);
    }
  }

  /* ---------- 工牌点击轻推彩蛋（克制的物理质感） ---------- */
  var badgeWrap = document.querySelector(".badge-wrap");
  if (badgeWrap) {
    badgeWrap.addEventListener("click", function () {
      badgeWrap.style.animation = "none";
      /* 强制重排后重新启动摆动 */
      void badgeWrap.offsetWidth;
      badgeWrap.style.animation = "";
    });
  }

  /* ============================================================
     工牌顶边中心（悬挂点）对齐标题副标题中的 "archive"
     —— 尺寸不变，仅水平定位；DOM 测量动态计算，字体/窗口变化重算
     ============================================================ */
  var badgeColumn = document.getElementById("badge-column");
  var heroSub = document.querySelector(".prologue-hero-sub");

  function alignBadgeToArchive() {
    if (!badgeColumn || !heroSub) return;
    var node = heroSub.firstChild;
    if (!node || node.nodeType !== 3) return;
    var idx = node.textContent.indexOf("archive");
    if (idx < 0) return;

    var range = document.createRange();
    range.setStart(node, idx);
    range.setEnd(node, idx + "archive".length);
    var word = range.getBoundingClientRect();

    var rect = badgeColumn.getBoundingClientRect();
    var currentCenter = rect.left + rect.width / 2;
    var targetX = word.left + word.width / 2;

    /* 期望的左边界；限制不越出屏幕左侧（留 8px 呼吸位） */
    var desiredLeft = rect.left + (targetX - currentCenter);
    var newLeft = Math.max(8, desiredLeft);
    var currentLeft = parseFloat(getComputedStyle(badgeColumn).left) || 0;
    badgeColumn.style.left = (currentLeft + (newLeft - rect.left)) + "px";
  }

  if (badgeColumn && heroSub) {
    alignBadgeToArchive();
    window.addEventListener("resize", alignBadgeToArchive);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(alignBadgeToArchive);
    }
    /* 本地字体加载完成后再校正一次 */
    window.addEventListener("load", alignBadgeToArchive);
  }

  /* ============================================================
     读完当前页仍继续向下滚动 → 顶部导航「下一页」标签弹出鼠标点击提示
     - 当前页由 URL 判定（不受章节高亮影响）；下一页 = 导航顺序中的下一个
     - 尾声（最后一页）循环回「首页」，呼应「最后一页也是下一章的开头」
     - 尾声额外要求滚动驱动视频已播完：body[data-epilogue-complete="1"]
     ============================================================ */
  (function () {
    /* 是否对所有页面启用翻页引导；设为 false 则只在尾声（联系）页启用 */
    var ALL_PAGES = true;
    /* 不显示翻页引导的页面：第三幕有滚动密令，翻页提示会打扰，予以跳过 */
    var SKIP_PAGES = ["act4.html"];

    var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
    if (links.length < 2) return;

    var here = (location.pathname.split("/").pop() || "index.html")
      .split("?")[0].split("#")[0];
    if (SKIP_PAGES.indexOf(here) >= 0) return;
    var idx = -1;
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute("href") || "").split("#")[0].split("?")[0];
      if (href === here) { idx = i; break; }
    }
    if (idx < 0) {
      for (var j = 0; j < links.length; j++) {
        if (links[j].classList.contains("active")) { idx = j; break; }
      }
    }
    if (idx < 0) return;

    var nextLink = links[(idx + 1) % links.length];
    var loopBack = idx === links.length - 1;
    var nextName = nextLink.textContent.trim();
    var navList = document.querySelector(".nav-links");

    /* 气泡挂在 body 上并 fixed 定位，避免被窄屏 .nav-links 的 overflow 裁剪 */
    var bubble = document.createElement("div");
    bubble.className = "nav-next-hint";
    bubble.setAttribute("aria-hidden", "true");
    bubble.innerHTML =
      '<span class="nnh-icon">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
          'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="6.5" y="2.5" width="11" height="19" rx="5.5"/>' +
          '<path d="M12 2.5v6.5M9.6 9h4.8"/>' +
        '</svg>' +
        '<i class="nnh-ripple"></i>' +
      '</span>' +
      '<span class="nnh-text">点击这里 · ' + (loopBack ? "回到" : "前往") +
        '「' + nextName + '」</span>';
    document.body.appendChild(bubble);

    var visible = false;
    var hideTimer = null;
    var HOLD = 4200;

    function place() {
      /* 窄屏导航可横向滚动：先把目标标签滚进可视范围 */
      if (navList && navList.scrollWidth > navList.clientWidth + 1) {
        var lr = nextLink.getBoundingClientRect();
        var cr = navList.getBoundingClientRect();
        if (lr.left < cr.left + 6 || lr.right > cr.right - 6) {
          navList.scrollLeft += (lr.left + lr.width / 2) - (cr.left + cr.width / 2);
        }
      }
      var r = nextLink.getBoundingClientRect();
      var half = (bubble.offsetWidth || 190) / 2;
      var anchor = r.left + r.width / 2;
      var x = Math.max(half + 10, Math.min(window.innerWidth - half - 10, anchor));
      bubble.style.left = x + "px";
      bubble.style.top = (r.bottom + 12) + "px";
      /* 小三角始终指向目标标签中心（即使气泡因靠边被钳制） */
      bubble.style.setProperty("--nnh-arrow", (half + anchor - x) + "px");
    }

    function hide() {
      if (!visible) return;
      visible = false;
      bubble.classList.remove("show");
      nextLink.classList.remove("is-next-hint");
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    }

    function show() {
      if (visible) {                       /* 重复滚动只续时，不重播动画 */
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(hide, HOLD);
        return;
      }
      visible = true;
      place();
      nextLink.classList.add("is-next-hint");
      requestAnimationFrame(function () { bubble.classList.add("show"); });
      hideTimer = setTimeout(hide, HOLD);
    }

    function atPageEnd() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      return window.scrollY >= max - 3;
    }
    /* 尾声页：视频（或降级图）必须已播完；其他页面无此限制 */
    function sceneFinished() {
      if (!document.getElementById("epilogue-scroll")) return true;
      return document.body.dataset.epilogueComplete === "1" ||
             !!document.querySelector("#epilogue-scene.is-fallback");
    }
    function wantsNext() {
      if (!ALL_PAGES && here !== "epilogue.html") return false;
      return atPageEnd() && sceneFinished();
    }

    /* 滚轮 / 触控板上继续向下 */
    window.addEventListener("wheel", function (e) {
      if (e.deltaY > 0 && wantsNext()) show();
    }, { passive: true });

    /* 移动端：到底后继续上滑 */
    var touchStartY = null;
    window.addEventListener("touchstart", function (e) {
      touchStartY = e.touches[0] ? e.touches[0].clientY : null;
    }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (touchStartY === null || !e.touches[0]) return;
      if (touchStartY - e.touches[0].clientY > 24 && wantsNext()) show();
    }, { passive: true });
    window.addEventListener("touchend", function () { touchStartY = null; }, { passive: true });

    /* 键盘翻页键 */
    var NEXT_KEYS = { ArrowDown: 1, PageDown: 1, End: 1, " ": 1, Spacebar: 1 };
    window.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (NEXT_KEYS[e.key] && wantsNext()) show();
    });

    /* 反向滚动离开底部 → 收起；窗口变化 → 重新贴合标签 */
    window.addEventListener("scroll", function () {
      if (!visible) return;
      if (!atPageEnd()) hide();
      else place();
    }, { passive: true });
    window.addEventListener("resize", function () { if (visible) place(); });
    nextLink.addEventListener("mouseenter", hide);
  })();
})();
