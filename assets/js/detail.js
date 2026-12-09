/* ============================================================
   项目详情页渲染 — 数据驱动（assets/js/data.js）
   每个独立页面 <body data-project="项目id"> 由本脚本填充
   ============================================================ */
(function () {
  "use strict";

  var projects = window.PORTFOLIO_PROJECTS || [];
  var id = document.body.dataset.project;
  var p = null;
  var index = -1;
  projects.forEach(function (item, i) {
    if (item.id === id) { p = item; index = i; }
  });

  /* 详情页位于 projects/ 下，data.js 中的资源路径按站点根目录书写 */
  var ASSET = "../";

  var root = document.getElementById("detail-root");
  if (!root) return;
  if (!p) {
    root.innerHTML = '<div class="detail-hero"><h1 class="detail-title">项目档案未找到</h1>' +
      '<p class="detail-summary">请返回项目档案重新选择。</p></div>';
    return;
  }

  document.title = p.name + " · 项目详情 — 个人作品集";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* 章节编号按实际渲染的板块自动顺延：某板块数据缺失时，后面的编号跟着前移 */
  var sectionIndex = 0;
  function nextNo() { sectionIndex += 1; return ("0" + sectionIndex).slice(-2); }
  function paras(arr) { return arr.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join(""); }
  function list(arr) {
    return '<ul class="detail-list">' + arr.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function section(no, en, title, inner, cls) {
    return '<section class="detail-section ' + (cls || "") + '">' +
      '<div class="detail-section-head">' +
        '<span class="detail-section-no">' + esc(no) + '</span>' +
        '<div><div class="detail-section-en">' + esc(en) + '</div>' +
        '<h2 class="detail-section-title">' + esc(title) + '</h2></div>' +
      '</div><div class="detail-body">' + inner + '</div></section>';
  }
  function mediaBox(tag, label, play) {
    return '<div class="media-box"><span class="media-tag">' + esc(tag) + '</span>' +
      '<div class="media-label">' + (play ? '<div class="media-play">▶</div>' : "") +
      label + '</div></div>';
  }
  /* 桌面效果演示：B 站嵌入播放器，沿用 .video-box 的 16:9 纸框样式；
     bvid 等参数写在 data.js 的 desktopDemo 里，换视频只改数据 */
  function bilibiliBox(project) {
    var d = project && project.desktopDemo;
    if (!d || !d.bvid) return "";
    var src = "https://player.bilibili.com/player.html?bvid=" + encodeURIComponent(d.bvid) +
      "&page=1&high_quality=1&danmaku=0&autoplay=0";
    return '<div class="video-box bilibili-box">' +
      '<span class="media-tag" style="pointer-events:none">' + esc(d.label || "DESKTOP PET") + '</span>' +
      '<iframe src="' + esc(src) + '" title="' + esc(d.title || "桌面效果演示") +
      '" scrolling="no" frameborder="no" framespacing="0" allowfullscreen="true" ' +
      'allow="autoplay; fullscreen; picture-in-picture"></iframe>' +
      '</div>' +
      '<div class="link-note">※ <a href="' + esc(d.url || ("https://www.bilibili.com/video/" + d.bvid + "/")) +
      '" target="_blank" rel="noopener noreferrer">在 B 站打开原视频 ↗</a></div>';
  }
  /* 自托管解说视频：封面静态渲染，点击后才创建 <video> 并赋 src，首屏不发任何视频请求 */
  function videoBox(project) {
    var v = project.video;
    if (!v) return "";
    var pending = !v.src;
    var poster = v.poster ? ASSET + v.poster : "";
    var coverStyle = poster
      ? ' style="background-image:url(\'' + esc(poster) + '\');background-size:cover;background-position:center"'
      : "";
    return '<div class="video-box' + (pending ? " video-box--pending" : "") +
      '" data-src="' + esc(v.src ? ASSET + v.src : "") +
      '" data-poster="' + esc(poster) + '">' +
      '<span class="media-tag">DEMO REEL</span>' +
      '<div class="video-cover"' + coverStyle + '>' +
        '<div class="media-play">▶</div>' +
        '<div class="video-cover-label">项目解说 · ' + esc(v.duration || "") + '</div>' +
        (pending ? '<div class="video-hint">视频链接待接入</div>' : "") +
      '</div></div>';
  }

  /* 架构主链：配置了真实执行链时优先渲染，否则回退到项目标签链（其余项目不受影响） */
  function archFlow(project) {
    if (project.architectureFlow && project.architectureFlow.length) {
      return '<div class="arch-diagram arch-flow">' +
        project.architectureFlow.map(function (n, i) {
          return (i ? '<span class="arch-arrow">→</span>' : "") +
            '<span class="arch-node' + (i === 2 || i === 3 ? " hl" : "") + '">' + esc(n) + "</span>";
        }).join("") + '</div>';
    }
    return '<div class="arch-diagram">' +
      '<span class="arch-node hl">' + esc(project.name) + '</span><span class="arch-arrow">→</span>' +
      project.tags.map(function (t) { return '<span class="arch-node">' + esc(t) + '</span>'; }).join('<span class="arch-arrow">·</span>') +
      '</div>';
  }

  /* 架构配图：仅在数据里配置了图片时渲染 */
  function figureGrid(project) {
    var figs = project.architectureFigures || [];
    if (!figs.length) return "";
    return '<div class="arch-figure-grid">' + figs.map(function (f) {
      return '<figure class="arch-figure">' +
        '<div class="arch-figure-frame"><img src="' + esc(ASSET + f.src) +
        '" alt="' + esc(f.alt || f.label) + '" loading="lazy"></div>' +
        '<figcaption><span class="arch-figure-label">' + esc(f.label) + '</span>' +
        '<span class="arch-figure-caption">' + esc(f.caption || "") + '</span></figcaption>' +
        '</figure>';
    }).join("") + '</div>';
  }

  /* 核心功能实机截图：竖屏卡片跨两行，点击可打开原图 */
  function screenGrid(project) {
    var shots = (project && project.featureScreens) || [];
    if (!shots.length) return "";
    var gridCls = "screen-grid" + (project.featureScreensStack ? " screen-grid--stack" : "");
    return '<p class="screen-note">实机截图 · 点击图片查看原图</p>' +
      '<div class="' + gridCls + '">' + shots.map(function (s) {
        var cls = "screen-card" + (s.portrait ? " screen-card--portrait" : "") +
          (s.wide ? " screen-card--wide" : "");
        var url = esc(ASSET + s.src);
        return '<figure class="' + cls + '">' +
          '<a class="screen-frame" href="' + url + '" target="_blank" rel="noopener" aria-label="查看原图">' +
            '<img src="' + url + '" alt="' + esc(s.alt || s.label) + '" loading="lazy">' +
          '</a>' +
          '<figcaption><span class="screen-label">' + esc(s.label) + '</span>' +
          '<span class="screen-caption">' + esc(s.caption || "") + '</span></figcaption>' +
        '</figure>';
      }).join("") + '</div>';
  }

  /* 核心功能演示视频：静态封面 + 点击才加载，复用 .video-box 的点击逻辑 */
  function featureVideoBox(project) {
    var v = project && project.featureVideo;
    if (!v || !v.src) return "";
    var poster = v.poster ? ASSET + v.poster : "";
    var coverStyle = poster
      ? ' style="background-image:url(\'' + esc(poster) + '\');background-size:cover;background-position:center"'
      : "";
    return '<div class="feature-video">' +
      '<div class="video-box" data-src="' + esc(ASSET + v.src) + '" data-poster="' + esc(poster) + '">' +
        '<span class="media-tag">' + esc(v.label || "DEMO") + '</span>' +
        '<div class="video-cover"' + coverStyle + '>' +
          '<div class="media-play">▶</div>' +
          '<div class="video-cover-label">' + esc(v.title || "演示视频") +
            (v.duration ? " · " + esc(v.duration) : "") + '</div>' +
        '</div>' +
      '</div>' +
      (v.caption ? '<p class="video-caption">' + esc(v.caption) + '</p>' : "") +
      '</div>';
  }

  /* ---------- 特色展示组件 ---------- */
  function waveSvg() {
    var d = "", i, y;
    for (i = 0; i <= 400; i++) {
      var t = i / 400;
      y = 55
        - 22 * Math.sin(t * Math.PI * 8) * Math.exp(-Math.pow((t - 0.32) * 3.2, 2))
        - 12 * Math.sin(t * Math.PI * 20) * Math.exp(-Math.pow((t - 0.68) * 4.5, 2))
        - 3 * Math.sin(t * Math.PI * 60);
      d += (i === 0 ? "M" : "L") + i + " " + y.toFixed(1) + " ";
    }
    var grid = "";
    for (i = 0; i <= 4; i++) grid += '<line class="wave-grid" x1="0" y1="' + (i * 27.5) + '" x2="400" y2="' + (i * 27.5) + '"/>';
    return '<div class="wave-box"><svg viewBox="0 0 400 110" preserveAspectRatio="none" aria-label="信号波形示意">' +
      grid + '<path class="wave-line" d="' + d + '"/></svg>' +
      '<div class="media-label">原始信号 / 滤波结果对照（示意，待替换为真实波形）</div></div>';
  }

  function featureBlock(type, project) {
    switch (type) {
      case "stellar":
        return screenGrid(project);

      case "courtside":
        return featureVideoBox(project) + screenGrid(project);

      case "signal":
        return waveSvg() +
          '<div class="media-grid" style="margin-top:18px">' +
            mediaBox("SETUP", "实验设备 / 数据采集过程<br>16:9 照片占位") +
            mediaBox("PROCESS", "动作分段与特征提取结果<br>16:9 图占位") +
          '</div>';

      case "hardware":
        /* 配置了 featureScreens 时用真实照片/截图替换占位框，未配置仍显示占位 */
        return '<div class="wiring">' +
            '<span class="chip">心率传感器</span><span class="wire">──</span>' +
            '<span class="chip">IMU</span><span class="wire">──</span>' +
            '<span class="chip">ESP32-C6</span><span class="wire">── Wi-Fi ──</span>' +
            '<span class="chip">上位机 / 云端</span>' +
          '</div>' +
          (screenGrid(project) ||
            '<div class="media-grid" style="margin-top:18px">' +
              mediaBox("HARDWARE", "硬件实物照片<br>16:9 占位") +
              mediaBox("DEMO", "软硬件联动演示<br>16:9 视频占位", true) +
            '</div>');

      case "pet":
        return '<div class="arch-diagram">' +
            '<span class="arch-node">待机 IDLE</span><span class="arch-arrow">↔</span>' +
            '<span class="arch-node hl">行走 WALK</span><span class="arch-arrow">↔</span>' +
            '<span class="arch-node">互动 INTERACT</span><span class="arch-arrow">↔</span>' +
            '<span class="arch-node">睡眠 SLEEP</span>' +
          '</div>' +
          bilibiliBox(project);

      case "web":
      default:
        return '<div class="device-row"><div class="device device-browser">' +
          '<div class="device-bar"><i></i><i></i><i></i></div>' +
          '<div class="device-screen">Web 应用 / 网站界面<br>（替换为真实实机截图）</div>' +
          '</div></div>' +
          '<div class="media-grid" style="margin-top:26px">' +
            mediaBox("VIEW 01", "核心界面截图<br>16:9 占位") +
            mediaBox("VIEW 02", "功能 / 数据界面<br>16:9 占位") +
          '</div>';
    }
  }

  /* ---------- 组装页面 ---------- */
  var prev = projects[(index - 1 + projects.length) % projects.length];
  var next = projects[(index + 1) % projects.length];

  var html = "";

  /* 首屏 */
  html += '<header class="detail-hero">' +
    '<div class="detail-no">' + esc(p.no) + '</div>' +
    '<div class="detail-hero-main">' +
      '<div class="detail-kicker">ACT II · PROJECT ARCHIVE / NO. ' + esc(p.no) + '</div>' +
      '<h1 class="detail-title">' + esc(p.name) + '</h1>' +
      '<div class="detail-en">' + esc(p.en) + '</div>' +
      '<p class="detail-summary">' + esc(p.summary) + '</p>' +
    '</div>' +
    '<div class="detail-meta">' +
      '<div>YEAR · ' + esc(p.year) + '</div>' +
      '<div>CATEGORIES · ' + esc(p.cats.join(" / ")) + '</div>' +
      '<div>TAGS · ' + esc(p.tags.slice(0, 3).join(" / ")) + '</div>' +
      '<span class="meta-stamp">' + (p.featured ? "精选档案" : "档案在册") + '</span>' +
    '</div>' +
  '</header>';

  /* 01 项目概况（含项目解说视频，若已配置） */
  html += section(nextNo(), "PROJECT OVERVIEW", "项目概况", paras(p.overview) + videoBox(p));

  /* 02 我的贡献 */
  html += section(nextNo(), "MY CONTRIBUTION", "我的贡献", list(p.contribution), "contrib");

  /* 03 技术架构：分层说明 + 真实执行链 + 项目流程图 */
  html += section(nextNo(), "TECHNICAL ARCHITECTURE", "技术架构",
    list(p.architecture) + archFlow(p) + figureGrid(p), "plain-list");

  /* 04 核心功能 + 实机截图 / 特色组件 */
  html += section(nextNo(), "CORE FEATURES", "核心功能",
    list(p.features) + featureBlock(p.featureType, p), "plain-list");

  /* 技术难点 / 项目成果 / 项目复盘：数据里配置了才渲染，缺失时不占编号 */
  if (p.challenges && p.challenges.length) {
    html += section(nextNo(), "TECHNICAL CHALLENGES", "技术难点",
      p.challenges.map(function (c) {
        return '<div class="qa-item"><div class="qa-q">' + esc(c.q) + '</div>' +
          '<div class="qa-a">' + esc(c.a) + '</div>' +
          (c.img ? '<figure class="qa-figure">' +
            '<img src="' + esc(ASSET + c.img) + '" alt="' + esc(c.imgAlt || c.q) + '" loading="lazy">' +
            (c.imgCaption ? '<figcaption>' + esc(c.imgCaption) + '</figcaption>' : "") +
          '</figure>' : "") +
        '</div>';
      }).join(""));
  }

  if (p.results && p.results.length) {
    html += section(nextNo(), "OUTCOMES", "项目成果", list(p.results));
  }

  /* 项目入口：链接按钮或小程序码（扫码体验）；外链新标签打开，避免离开作品集 */
  var links = p.links || [];
  if (links.length || p.qrCode) {
    var entryTitle = p.linksTitle || "项目入口";
    var entryEn = p.linksEn || "LINKS & RESOURCES";
    var entryInner;
    if (p.qrCode) {
      entryInner = '<div class="qr-block">' +
        '<img class="qr-img" src="' + esc(ASSET + p.qrCode.img) + '" alt="' + esc(p.qrCode.label || "小程序码") + '" loading="lazy">' +
        '<div class="qr-text">' +
          '<div class="qr-label">' + esc(p.qrCode.label || "") + '</div>' +
          '<div class="qr-caption">' + esc(p.qrCode.caption || "") + '</div>' +
        '</div></div>';
    } else {
      entryInner = '<div class="link-row">' + links.map(function (l) {
        var external = /^https?:\/\//.test(l.url);
        return '<a class="link-btn" href="' + esc(l.url) + '"' +
          (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
          '>' + esc(l.label) + ' ↗</a>';
      }).join("") + '</div>' +
      (p.linkNote
        ? '<div class="link-note link-note--access">' + esc(p.linkNote) + '</div>'
        : '<div class="link-note">※ 链接与截图均为占位，等待替换为真实项目成果。</div>');
    }
    html += section(nextNo(), entryEn, entryTitle, entryInner);
  }

  if (p.retrospective && p.retrospective.length) {
    html += section(nextNo(), "RETROSPECTIVE", "项目复盘", list(p.retrospective));
  }

  /* 项目间导航 */
  html += '<nav class="detail-pager">' +
    '<a href="' + esc(prev.id) + '.html">← ' + esc(prev.no) + ' ' + esc(prev.name) + '</a>' +
    '<a href="../act2.html">返回项目档案</a>' +
    '<a href="' + esc(next.id) + '.html">' + esc(next.no) + ' ' + esc(next.name) + ' →</a>' +
  '</nav>';

  root.innerHTML = html;

  /* 点击封面才创建播放器并加载视频；未配置 src 时保持占位、不响应 */
  root.addEventListener("click", function (e) {
    var box = e.target.closest ? e.target.closest(".video-box") : null;
    if (!box || box.querySelector("video")) return;
    var src = box.getAttribute("data-src");
    if (!src) return;
    var el = document.createElement("video");
    el.src = src;
    var posterUrl = box.getAttribute("data-poster");
    if (posterUrl) el.poster = posterUrl;
    el.setAttribute("controls", "");
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");
    el.setAttribute("preload", "auto");
    el.setAttribute("controlslist", "nodownload");
    el.setAttribute("disablepictureinpicture", "");
    el.autoplay = true;
    box.innerHTML = "";
    box.appendChild(el);
    var pr = el.play();
    if (pr && pr.catch) pr.catch(function () {});
  });
})();
