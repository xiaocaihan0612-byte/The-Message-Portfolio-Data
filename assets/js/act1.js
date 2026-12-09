/* ============================================================
   ACT I · 第一幕 — 滚动驱动的档案袋展开
   滚动逐帧推进开袋视频，白纸将露出时衔接原有档案页。
   无 JS 时 act1.css 中的默认值即为「完全展开」状态。
   ============================================================ */
(function () {
  "use strict";

  var section = document.getElementById("act1");
  if (!section) return;
  var openingVideo = section.querySelector(".archive-opening");

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /* smoothstep：让各元素的出现有柔和的起止，不出现突然跳变 */
  function smooth(start, end, value) {
    var t = clamp((value - start) / (end - start), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function set(name, value) {
    section.style.setProperty(name, value);
  }

  /* 视频先开袋，纸张先升起，照片和回形针稍后落位。 */
  function render(progress) {
    var spread = smooth(0.46, 0.66, progress);
    var sheet = smooth(0.46, 0.72, progress);
    var photo = smooth(0.64, 0.88, progress);
    var sheetClip = smooth(0.62, 0.78, progress);
    var photoClip = smooth(0.80, 0.94, progress);
    var stamp = smooth(0.89, 0.99, progress);

    set("--video-opacity", (1 - smooth(0.48, 0.72, progress)).toFixed(3));
    set("--dossier-opacity", spread.toFixed(3));
    set("--folder-scale", (0.96 + 0.04 * spread).toFixed(3));
    set("--sheet-y", ((1 - sheet) * 110).toFixed(1) + "px");
    set("--sheet-op", sheet.toFixed(3));
    set("--photo-y", ((1 - photo) * 120).toFixed(1) + "px");
    set("--photo-op", photo.toFixed(3));
    set("--sheet-clip-op", sheetClip.toFixed(3));
    set("--photo-clip-op", photoClip.toFixed(3));
    set("--clip-y", ((1 - sheetClip) * -16).toFixed(1) + "px");
    set("--stamp-op", stamp.toFixed(3));
    set("--stamp-scale", (1.35 - 0.35 * stamp).toFixed(3));

    if (openingVideo && openingVideo.readyState >= 1 && !reduceMotion) {
      var duration = Math.min(openingVideo.duration || 5, 5);
      var time = Math.min(duration - 0.04, duration * clamp(progress / 0.72, 0, 1));
      if (Math.abs(openingVideo.currentTime - time) > 1 / 30) {
        openingVideo.currentTime = time;
      }
    }
  }

  function currentProgress() {
    var rect = section.getBoundingClientRect();
    var travel = section.offsetHeight - window.innerHeight;
    if (travel <= 0) return 1;
    return clamp(-rect.top / travel, 0, 1);
  }

  var ticking = false;
  function update() {
    ticking = false;
    render(reduceMotion ? 1 : currentProgress());
  }
  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  if (!reduceMotion) {
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("load", requestUpdate);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(requestUpdate);
    }
    if (openingVideo) {
      openingVideo.addEventListener("loadedmetadata", requestUpdate);
      openingVideo.pause();
    }
  }

  /* 初始渲染：页面顶部时显示开袋视频的首帧。 */
  update();

  /* 开始滚动后立即收起「向下滚动解开封线」提示，避免与档案袋上的
     FILE 01 标签重叠；滚回页面顶部时恢复显示。独立于上方动画逻辑，
     prefers-reduced-motion 下也同样生效。 */
  var scrollHint = section.querySelector(".act1-hint");
  if (scrollHint) {
    var hintTicking = false;
    function updateHint() {
      hintTicking = false;
      /* 4px 容差，规避触控板/缩放带来的亚像素抖动 */
      scrollHint.classList.toggle("is-hidden", window.scrollY > 4);
    }
    function requestHintUpdate() {
      if (hintTicking) return;
      hintTicking = true;
      window.requestAnimationFrame(updateHint);
    }
    window.addEventListener("scroll", requestHintUpdate, { passive: true });
    window.addEventListener("resize", requestHintUpdate);
    window.addEventListener("load", requestHintUpdate);
    updateHint();
  }
})();
