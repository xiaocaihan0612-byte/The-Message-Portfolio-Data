/* ============================================================
   04 INTERLUDE · 幕间 — 技术之外
   基辅-30 相机：按下快门 → 展开复古照片拼贴 → 点击查看完整作品
   照片素材：assets/img/interlude/p01–p10（本地自包含）
   ============================================================ */
(function () {
  "use strict";

  var PHOTO_BASE = "assets/img/interlude/";

  /* 拼贴照片：tilt 散落倾角 / drop 垂直错落 / film 胶片相框变体 / portrait 竖版 */
  var PHOTOS = [
    {
      src: "p01.jpg",
      title: "她对此感到厌烦",
      sub: "MUSICAL · STAGE",
      desc: "音乐剧《她对此感到厌烦》——灯光亮起的那一刻，舞台就是整个世界。",
      tilt: -2.4
    },
    {
      src: "p02.jpg",
      title: "《风声》谢幕",
      sub: "MUSICAL · CURTAIN CALL",
      desc: "北京风声大末！我抢了很久才抢到，有《心跳的回声》双玉姐特返！。",
      tilt: 1.8,
      film: true
    },
    {
      src: "p03.jpg",
      title: "又一张《风声》谢幕",
      sub: "MUSICAL · FINALE",
      desc: "《风声》集体谢幕，中国音乐剧演员太棒了！徐瑶和蒋倩如你们是最棒的。",
      tilt: -1.2
    },
    {
      src: "p04.jpg",
      title: "鼓楼西剧场",
      sub: "THEATRE · NIGHT",
      desc: "演出散场后的鼓楼西。每块发光招牌背后，都是一个刚讲完的故事。",
      tilt: 2.6
    },
    {
      src: "p05.jpg",
      title: "话剧谢幕",
      sub: "THEATRE · BOW",
      desc: "话剧谢幕。每一次谢幕都是神圣的，演员和观众一起享受这个时刻。",
      tilt: -3
    },
    {
      src: "p06.jpg",
      title: "《初步举证》",
      sub: "THEATRE · MONOLOGUE",
      desc: "话剧《初步举证》现场。一方舞台、一个人，撑起两个小时的独白。",
      tilt: 1.4,
      film: true
    },
    {
      src: "p07.jpg",
      title: "校园吸猫",
      sub: "CAT · CAMPUS",
      desc: "疲惫地从图书馆走出来，看到萌萌的猫咪，心情瞬间好了起来。",
      tilt: -2.8,
      portrait: true
    },
    {
      src: "p08.jpg",
      title: "看球的日子",
      sub: "TENNIS · LIVE",
      desc: "跟这大家一起喊“let's go XXX，let's go”的日子真的太快乐了。运动是很纯粹的，享受就够了。",
      tilt: 2.2,
      portrait: true,
      film: true
    },
    {
      src: "p09.jpg",
      title: "赛场边缘",
      sub: "TENNIS · SIDE COURT",
      desc: "离场地很近的位置。连运动员擦汗的节奏都看得清清楚楚。",
      tilt: -1.6,
      portrait: true
    },
    {
      src: "p10.jpg",
      title: "我的小红书",
      sub: "REDBOOK · WAYLL-_-",
      desc: "没事喜欢经营自己的小红书：100+粉丝，1.9 万获赞与收藏。「用微小的视角感知幸福。」",
      tilt: 1.1
    }
  ];

  var stage = document.getElementById("interlude-stage");
  var camera = document.getElementById("kiev-camera");
  var collage = document.getElementById("interlude-collage");
  var board = document.getElementById("collage-board");
  var rewind = document.getElementById("collage-rewind");
  var countEl = document.getElementById("collage-count");
  var overlay = document.getElementById("photo-overlay");
  var overlayImg = document.getElementById("photo-overlay-img");
  var overlayTitle = document.getElementById("photo-overlay-title");
  var overlayDesc = document.getElementById("photo-overlay-desc");
  if (!stage || !camera || !collage || !board || !overlay) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- 渲染拼贴（懒渲染：首次按快门才建 DOM） ---------- */
  var rendered = false;
  function renderCollage() {
    if (rendered) return;
    rendered = true;
    var html = "";
    PHOTOS.forEach(function (ph, i) {
      var cls = "collage-item" +
        (ph.film ? " collage-item--film" : "") +
        (ph.portrait ? " collage-item--portrait" : "");
      var ar = ph.portrait ? "3 / 4" : "4 / 3";
      var tapeRot = (i % 2 === 0 ? -3 : 3.5) + (i % 3) * 0.8;
      html += '<button type="button" class="' + cls + '"' +
        ' style="--tilt:' + ph.tilt + 'deg;--drop:' + ((i % 3) * 14 - 7) + 'px;' +
        '--d:' + (0.12 + i * 0.09).toFixed(2) + 's;--tape-rot:' + tapeRot.toFixed(1) + 'deg;--ar:' + ar + '"' +
        ' data-idx="' + i + '" aria-label="查看大图：' + esc(ph.title) + '">' +
        '<span class="tape" aria-hidden="true"></span>' +
        '<span class="photo-img"><img src="' + PHOTO_BASE + ph.src + '" alt="' + esc(ph.title) + '" loading="lazy"></span>' +
        '<span class="photo-note">' + esc(ph.title) + '</span>' +
        '<span class="photo-sub">' + esc(ph.sub) + '</span>' +
        '</button>';
    });
    board.innerHTML = html;
    if (countEl) countEl.textContent = "ROLL 01 · " + PHOTOS.length + " FRAMES";
  }

  /* ---------- 按快门：闪光 → 相机收缩消失 → 照片从相机原点飞散展开 ---------- */
  var switching = false;
  var camOrigin = { x: 0, y: 0 };
  var inner = document.querySelector("#interlude .act-inner");

  /* 相机中心相对 act-inner 的坐标：拼贴展开前后都以此点为照片的出发点 */
  function measureCamOrigin() {
    if (!inner) return { x: 0, y: 0 };
    var ir = inner.getBoundingClientRect();
    var cr = camera.getBoundingClientRect();
    return {
      x: cr.left + cr.width / 2 - ir.left,
      y: cr.top + cr.height / 2 - ir.top
    };
  }

  /* 每张照片相对「相机原点」的位移，供 CSS 飞散动画使用 */
  function setPhotoOrigins() {
    if (!inner) return;
    var ir = inner.getBoundingClientRect();
    board.querySelectorAll(".collage-item").forEach(function (el) {
      var r = el.getBoundingClientRect();
      var px = r.left + r.width / 2 - ir.left;
      var py = r.top + r.height / 2 - ir.top;
      el.style.setProperty("--from-x", (camOrigin.x - px).toFixed(1) + "px");
      el.style.setProperty("--from-y", (camOrigin.y - py).toFixed(1) + "px");
    });
  }

  /* 每次展开都重新触发入场动画（卷回胶卷后可以再拍一次） */
  function replayBurst() {
    var items = board.querySelectorAll(".collage-item");
    items.forEach(function (el) { el.style.animation = "none"; });
    void board.offsetWidth;
    items.forEach(function (el) { el.style.animation = ""; });
  }

  function openCollage() {
    if (switching || !collage.hidden) return;
    switching = true;
    camOrigin = measureCamOrigin();
    camera.classList.add("is-shot");
    setTimeout(function () {
      stage.classList.add("is-vanishing");
      setTimeout(function () {
        stage.hidden = true;
        stage.classList.remove("is-vanishing");
        renderCollage();
        collage.classList.remove("is-closing");
        collage.hidden = false;
        setPhotoOrigins();
        replayBurst();
        switching = false;
      }, 440);
    }, 340);
  }

  function closeCollage() {
    if (switching || collage.hidden) return;
    switching = true;
    collage.classList.add("is-closing");
    setTimeout(function () {
      collage.hidden = true;
      collage.classList.remove("is-closing");
      stage.hidden = false;
      stage.classList.add("is-returning");
      camera.classList.remove("is-shot");
      setTimeout(function () {
        stage.classList.remove("is-returning");
        switching = false;
      }, 520);
    }, 460);
  }

  camera.addEventListener("click", openCollage);
  camera.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openCollage();
    }
  });
  if (rewind) rewind.addEventListener("click", closeCollage);

  /* ---------- 灯箱：点击照片查看完整作品 ---------- */
  var lastFocus = null;
  function openLightbox(idx) {
    var ph = PHOTOS[idx];
    if (!ph) return;
    lastFocus = document.activeElement;
    overlayImg.src = PHOTO_BASE + ph.src;
    overlayImg.alt = ph.title;
    overlayTitle.textContent = ph.title;
    overlayDesc.textContent = ph.desc;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = overlay.querySelector(".photo-close");
    if (closeBtn) closeBtn.focus();
  }
  function closeLightbox() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  board.addEventListener("click", function (e) {
    var item = e.target.closest ? e.target.closest(".collage-item") : null;
    if (!item) return;
    openLightbox(parseInt(item.getAttribute("data-idx"), 10));
  });
  overlay.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]") || e.target === overlay) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !overlay.hidden) closeLightbox();
  });
})();
