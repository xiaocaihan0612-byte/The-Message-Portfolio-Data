/* ============================================================
   05 EPILOGUE · 尾声 — 期待相遇
   滚动驱动视频动画（Scroll-driven Video Animation）：
   - 滚动距离 ↔ 视频播放进度连续映射（rAF 平滑插值更新 currentTime）
   - 进入章节停在第一帧，不自动播放、不循环
   - 第 9 秒起信纸文字（标题 / 正文 / 签名 / 联系方式）依次柔和淡入
   - 视频加载失败：降级显示最后一帧静态图 + 完整信件
   信纸文案与联系方式集中在下方 LETTER 配置对象，直接修改即可。
   ============================================================ */
(function () {
  "use strict";

  /* ============================================================
     信纸内容配置（改这里即可，无需动 HTML/CSS）
     书信格式：抬头 → 称呼 → 正文段落（首行缩进两字）→ 结语 → 落款 → 联系方式
     ============================================================ */
  var LETTER = {
    kicker: "写在最后",
    title: "A Letter to You",
    /* 称呼（顶格） */
    salutation: "致屏幕前的你：",
    /* 正文：一段一个字符串，直接增删/替换即可 */
    paragraphs: [
      "很高兴，你愿意花一些时间，读到这里。",
      "比起前面那些关于技术、项目与成果的介绍，我更想在这封信里，与你聊聊我所期待的未来。",
      "我很庆幸，自己在一个充满变化的时代里学习和成长。AI让我看到了许多过去不曾想象的可能，也让我开始重新思考，人与技术之间究竟可以建立怎样的关系。",
      "从最初的好奇与尝试，到后来将一个个天马行空的想法变成真实可用的产品，我逐渐发现，比起单纯使用一项技术，我更享受探索它的边界、理解人的需求，并思考如何让技术真正服务于人。这也是我渴望成为一名AI产品经理的原因。",
      "我相信，AI将带来一场深远的变革。未来或许充满不确定性，但我并不畏惧变化。我愿意保持好奇，主动学习，拥抱新的事物，跟上AI发展的节奏，在不断变化的世界里寻找属于自己的方向。",
      "技术可以日新月异，但对人的关怀、对创造的热情，以及认真做好一件事的初心，始终值得珍惜。",
      "期待有一天，我们能够成为同行者，一起探索那些尚未被定义的可能，一起创造有价值、有温度的产品。",
      "最后，想借用我很喜欢的音乐剧《风声》中的一句歌词来结尾：“逆风而上用梦做翅膀，去翱翔！”",
      "愿你我都有奔赴未知的勇气，也始终保有热爱生活的能力。"
    ],
    /* 结语（独立成段） */
    closing: "期待相遇，后会有期。",
    /* 落款（右下角） */
    signature: "—— 肖彩涵",
    contacts: {
      email: {
        label: "MAIL",
        value: "xiaocaihan1228@163.com",
        action: "mailto"   /* "mailto" = 提供 mailto 链接；置空则仅可复制 */
      },
      phone: {
        label: "TEL",
        value: "15006225666",
        action: "tel"      /* "tel" = 提供拨打链接（移动端可拨打）；置空则仅可复制 */
      },
      wechat: {
        label: "WECHAT",
        value: "xcq170525",
        qrcode: ""         /* 填入二维码图片路径（如 "assets/img/wechat-qrcode.png"）即显示二维码 */
      }
    }
  };

  /* ---------- 动画参数 ---------- */
  var REVEAL_START = 9;                          /* 第 9 秒开始浮现 */
  /* 衬底/标题/正文/签名/联系方式 依次错峰延迟（秒） */
  var REVEAL_ITEMS = [0, 0.1, 0.3, 0.5, 0.7];
  var REVEAL_FADE = 0.3;                         /* 单项淡入时长（秒），10 秒前全部就位 */
  var FALLBACK_DURATION = 10.017;                /* 视频元数据加载失败时的兜底时长 */

  var scrollEl = document.getElementById("epilogue-scroll");
  var stickyEl = scrollEl ? scrollEl.querySelector(".epilogue-sticky") : null;
  var sceneEl = document.getElementById("epilogue-scene");
  var video = document.getElementById("envelope-video");
  var overlay = document.getElementById("letter-overlay");
  var hint = document.getElementById("epilogue-scroll-hint");
  var toastEl = document.getElementById("toast");
  if (!scrollEl || !stickyEl || !sceneEl || !overlay) return;

  var duration = FALLBACK_DURATION;
  var paperEl = document.querySelector(".lo-paper");
  var revealEls = [];
  var fallbackMode = false;
  var inView = true;
  var target = 0;
  var current = -1;
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 画面是否真正播完：供 main.js 的「下一页导航点击提示」判断，
     只有滚动到底且插值收敛到最后一帧才置 1，反向滚动会撤销。 */
  var completed = false;
  document.body.dataset.epilogueComplete = "0";
  function setCompleted(v) {
    if (completed === v) return;
    completed = v;
    document.body.dataset.epilogueComplete = v ? "1" : "0";
  }

  /* ---------- 轻量 toast ---------- */
  var toastTimer = null;
  function showToast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, ms || 2200);
  }

  /* ---------- 点击处就地浮出「已复制」 ---------- */
  function showCopied(item) {
    if (!item) return;
    var tag = item.querySelector(".lc-copied");
    if (!tag) {
      tag = document.createElement("span");
      tag.className = "lc-copied";
      tag.textContent = "已复制 ✓";
      item.appendChild(tag);
    }
    tag.classList.remove("show");
    void tag.offsetWidth;                 /* 重排，保证连续点击也能重播淡入 */
    tag.classList.add("show");
    if (tag._timer) clearTimeout(tag._timer);
    tag._timer = setTimeout(function () { tag.classList.remove("show"); }, 1800);
  }

  /* ---------- 复制到剪贴板（clipboard API + execCommand 降级） ---------- */
  function copyText(text, label, item) {
    function done() {
      showToast("已复制 · " + (label || "联系方式") + "：" + text);
      showCopied(item);
    }
    function fail() {
      var ok = false;
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.top = "0";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) { ok = false; }
      if (ok) done();
      else showToast("请长按选中后复制：" + text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(text).then(done, fail);
      } catch (e) { fail(); }
    } else {
      fail();
    }
  }

  /* 整个联系项（图标 / MAIL·TEL·WECHAT 标签 / 号码）都可点击复制；
     「写邮件 / 拨打 / 二维码」等操作链接保留各自行为，不触发复制。 */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest(".lc-action, .lc-qrcode")) return;
    var item = e.target.closest(".lo-contacts li[data-copy]");
    if (!item) return;
    copyText(item.getAttribute("data-copy"),
             item.getAttribute("data-copy-label") || "",
             item);
  });

  /* ============================================================
     渲染信纸文字图层
     ============================================================ */
  var ICONS = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m22 7-10 5L2 7"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    wechat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
  };

  function buildContactItem(cfg, iconKey, copyLabel) {
    var li = document.createElement("li");
    li.setAttribute("data-copy", cfg.value);
    li.setAttribute("data-copy-label", copyLabel);
    li.title = "点击复制" + copyLabel + "：" + cfg.value;

    var icon = document.createElement("span");
    icon.className = "lc-icon";
    icon.innerHTML = ICONS[iconKey] || "";
    li.appendChild(icon);

    var label = document.createElement("span");
    label.className = "lc-label";
    label.textContent = cfg.label;
    li.appendChild(label);

    var row = document.createElement("span");
    row.className = "lc-value-row";

    var copy = document.createElement("button");
    copy.type = "button";
    copy.className = "lc-copy";
    copy.setAttribute("aria-label", "复制" + copyLabel + "：" + cfg.value);
    copy.textContent = cfg.value;
    row.appendChild(copy);

    if (cfg.action === "mailto") {
      var mail = document.createElement("a");
      mail.className = "lc-action";
      mail.href = "mailto:" + cfg.value;
      mail.textContent = "写邮件";
      row.appendChild(mail);
    } else if (cfg.action === "tel") {
      var tel = document.createElement("a");
      tel.className = "lc-action";
      tel.href = "tel:" + cfg.value;
      tel.textContent = "拨打";
      row.appendChild(tel);
    } else if (cfg.qrcode) {
      var qrBtn = document.createElement("button");
      qrBtn.type = "button";
      qrBtn.className = "lc-action";
      qrBtn.textContent = "二维码";
      qrBtn.addEventListener("click", function () {
        var qr = li.querySelector(".lc-qrcode");
        if (qr) qr.classList.toggle("is-open");
      });
      row.appendChild(qrBtn);

      var qr = document.createElement("span");
      qr.className = "lc-qrcode";
      var img = document.createElement("img");
      img.src = cfg.qrcode;
      img.alt = "微信二维码";
      qr.appendChild(img);
      li.appendChild(qr);
    }

    li.appendChild(row);
    return li;
  }

  function renderOverlay() {
    var head = document.createElement("div");
    head.className = "lo-head";
    var kicker = document.createElement("span");
    kicker.className = "lo-kicker";
    kicker.textContent = LETTER.kicker;
    var title = document.createElement("span");
    title.className = "lo-title";
    title.textContent = LETTER.title;
    var rule = document.createElement("span");
    rule.className = "lo-rule";
    head.appendChild(kicker);
    head.appendChild(title);
    head.appendChild(rule);
    overlay.appendChild(head);

    /* 正文容器：称呼 + 各段落 + 结语，整体随第 9 秒一起淡入 */
    var body = document.createElement("div");
    body.className = "lo-body";

    var salutation = document.createElement("p");
    salutation.className = "lo-salutation";
    salutation.textContent = LETTER.salutation;
    body.appendChild(salutation);

    LETTER.paragraphs.forEach(function (text) {
      var p = document.createElement("p");
      p.className = "lo-para";
      p.textContent = text;
      body.appendChild(p);
    });

    var closing = document.createElement("p");
    closing.className = "lo-para lo-closing";
    closing.textContent = LETTER.closing;
    body.appendChild(closing);

    overlay.appendChild(body);

    var sign = document.createElement("p");
    sign.className = "lo-sign";
    sign.textContent = LETTER.signature;
    overlay.appendChild(sign);

    var list = document.createElement("ul");
    list.className = "lo-contacts";
    list.appendChild(buildContactItem(LETTER.contacts.email, "mail", "邮箱"));
    list.appendChild(buildContactItem(LETTER.contacts.phone, "tel", "电话"));
    list.appendChild(buildContactItem(LETTER.contacts.wechat, "wechat", "微信号"));
    overlay.appendChild(list);

    revealEls = [paperEl, head, body, sign, list];
  }
  renderOverlay();

  function setReveal(t) {
    for (var i = 0; i < revealEls.length; i++) {
      var start = REVEAL_START + REVEAL_ITEMS[i];
      var p = (t - start) / REVEAL_FADE;
      if (p <= 0) p = 0;
      else if (p >= 1) p = 1;
      /* 缓出曲线，柔和淡入 */
      var eased = 1 - (1 - p) * (1 - p);
      revealEls[i].style.opacity = String(eased);
      revealEls[i].style.transform = "translateY(" + ((1 - eased) * 8).toFixed(2) + "px)";
    }
  }

  /* ============================================================
     滚动驱动视频
     ============================================================ */
  function videoError() {
    if (fallbackMode) return;
    fallbackMode = true;
    sceneEl.classList.add("is-fallback");
    target = 1;
    current = 1;
    setCompleted(true);
    for (var i = 0; i < revealEls.length; i++) {
      revealEls[i].style.opacity = "1";
      revealEls[i].style.transform = "none";
    }
  }

  if (video) {
    video.addEventListener("loadedmetadata", function () {
      if (video.duration && isFinite(video.duration)) {
        duration = video.duration;
      }
      /* 进入章节停在第一帧 */
      try { video.currentTime = 0; } catch (e) { /* 忽略 */ }
    });
    video.addEventListener("error", videoError);
    video.querySelectorAll("source").forEach(function (s) {
      s.addEventListener("error", videoError);
    });
  } else {
    videoError();
  }

  function computeTarget() {
    if (fallbackMode) return;
    var rect = scrollEl.getBoundingClientRect();
    var stickyRect = stickyEl.getBoundingClientRect();
    var range = scrollEl.offsetHeight - stickyEl.offsetHeight;
    if (range <= 0) { target = rect.top < 0 ? 1 : 0; return; }
    /* sticky 固定期间顶边始终贴着导航栏下沿；用「sticky 顶边 − 滚动区顶边」
       做映射，页面滚到最底部时进度恰好为 1 —— 视频能播到最后一帧，
       第 9 秒起的联系方式淡入也能完整走完。 */
    var p = (stickyRect.top - rect.top) / range;
    if (p < 0) p = 0;
    else if (p > 1) p = 1;
    target = p;
    /* 滚动提示：开始滚动后淡出 */
    if (hint) hint.classList.toggle("is-hidden", p > 0.02);
    /* 反向滚动离开末尾 → 撤销「已播完」标记，提示随之收起 */
    if (p < 0.98) setCompleted(false);
  }

  window.addEventListener("scroll", computeTarget, { passive: true });
  window.addEventListener("resize", computeTarget);

  /* 仅在章节附近时做逐帧工作（性能优化） */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
    }, { rootMargin: "20% 0px 20% 0px" }).observe(scrollEl);
  }

  function tick() {
    if (!fallbackMode && inView && video && video.readyState >= 1) {
      /* rAF 平滑插值：滚动停止后画面也缓缓稳定在当前位置 */
      var diff = target - current;
      if (Math.abs(diff) > 0.0005) {
        current = reduceMotion ? target : current + diff * 0.16;
        if (Math.abs(target - current) < 0.0008) current = target;
        var t = current * duration;
        var max = duration - 0.02;
        if (t > max) t = max;
        if (t < 0) t = 0;
        if (Math.abs(video.currentTime - t) > 0.004) {
          try { video.currentTime = t; } catch (e) { /* 忽略 seek 异常 */ }
        }
        setReveal(t);
      }
    }
    /* 画面真正播完（插值收敛到最后一帧）才标记完成 */
    if (fallbackMode) setCompleted(true);
    else if (target >= 0.995 && current >= 0.995) setCompleted(true);
    else if (target < 0.98) setCompleted(false);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  computeTarget();
  setReveal(0);

  window.addEventListener("pagehide", function () {
    if (toastTimer) clearTimeout(toastTimer);
  });
})();
