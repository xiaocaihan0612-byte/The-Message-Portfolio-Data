/* ============================================================
   ACT III · 右上角香烟木盒密令（滚动驱动）
   滚动进度连续映射四段动效：
   --pA 烟盒自木盒托盘取出 → --pB 香烟自烟盒抽出
   → --pC 烟头断裂露出纸捻 → --pD 字条展开浮字
   进度 ≥ 阈值时解锁「拔瓶塞 · 剖药丸」交互（body[data-cipher-done]）
   ============================================================ */
(function () {
  "use strict";

  var scrollEl = document.getElementById("cipher-scroll");
  var stickyEl = scrollEl ? scrollEl.querySelector(".cipher-sticky") : null;
  var scene = document.getElementById("cipher-scene");
  var hint = document.getElementById("cipher-hint");
  if (!scrollEl || !stickyEl || !scene) return;

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 提示条（与 main.js 的 toast 同样式） ---------- */
  function showToast(msg, ms) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      t.classList.remove("show");
    }, ms || 3000);
  }

  /* ---------- 动画参数 ---------- */
  var UNLOCK_AT = 0.97;                    /* 进度到达即解锁瓶塞/药壳 */
  var STAGES = [
    [0.04, 0.30],                          /* A 烟盒取出 */
    [0.34, 0.56],                          /* B 香烟抽出 */
    [0.58, 0.76],                          /* C 烟头断裂 */
    [0.78, 0.985]                          /* D 字条展开 */
  ];
  var LERP = 0.16;                         /* 平滑插值系数 */

  var target = 0;
  var current = -1;
  var unlocked = false;

  /* 全局进度 → 单段局部进度（smoothstep 缓动） */
  function localProgress(p, i) {
    var t = (p - STAGES[i][0]) / (STAGES[i][1] - STAGES[i][0]);
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function computeTarget() {
    var rect = scrollEl.getBoundingClientRect();
    var range = scrollEl.offsetHeight - stickyEl.offsetHeight;
    if (range <= 0) { target = rect.top < 0 ? 1 : 0; return; }
    var p = (stickyEl.getBoundingClientRect().top - rect.top) / range;
    if (p < 0) p = 0;
    else if (p > 1) p = 1;
    target = p;
  }

  function apply(p) {
    var s = scene.style;
    s.setProperty("--pA", localProgress(p, 0).toFixed(4));
    s.setProperty("--pB", localProgress(p, 1).toFixed(4));
    s.setProperty("--pC", localProgress(p, 2).toFixed(4));
    s.setProperty("--pD", localProgress(p, 3).toFixed(4));
    if (hint) hint.classList.toggle("is-hidden", p > 0.04);

    /* 解锁：一次性、向下滚回也不撤销 */
    if (!unlocked && p >= UNLOCK_AT) {
      unlocked = true;
      document.body.setAttribute("data-cipher-done", "1");
      showToast("密令已启 · 「拔瓶塞 · 剖药丸」已解锁");
    }
  }

  function tick() {
    computeTarget();
    if (current < 0 || reduceMotion) current = target;
    else current += (target - current) * LERP;
    if (Math.abs(target - current) < 0.0005) current = target;
    apply(current);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
