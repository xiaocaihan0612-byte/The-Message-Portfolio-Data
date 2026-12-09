/* ============================================================
   ACT II — 项目档案袋渲染与筛选
   依赖：assets/js/data.js（window.PORTFOLIO_PROJECTS）
   ============================================================ */
(function () {
  "use strict";

  var projects = window.PORTFOLIO_PROJECTS || [];
  var cats = window.PORTFOLIO_CATEGORIES || ["全部"];
  var grid = document.getElementById("works-grid");
  var filter = document.getElementById("works-filter");
  if (!grid || !filter) return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- 渲染档案袋卡片（精选项目排前） ---------- */
  var sorted = projects.slice().sort(function (a, b) {
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });

  grid.innerHTML = sorted.map(function (p) {
    var catAttr = p.cats.join("|");
    return '<a class="folder-card" href="projects/' + esc(p.id) + '.html" data-cats="' + esc(catAttr) + '">' +
      (p.featured ? '<span class="folder-badge">精选 / FEATURED</span>' : "") +
      '<div class="folder-paper">' +
        '<span class="paper-no">NO. ' + esc(p.no) + ' · ' + esc(p.year) + '</span>' +
        '<div class="paper-cover">项目封面占位<br>PROJECT VISUAL</div>' +
        '<div class="paper-name">' + esc(p.name) + '</div>' +
        '<div class="paper-summary">' + esc(p.summary) + '</div>' +
        '<div class="paper-tags">' + esc(p.tags.slice(0, 3).join(" / ")) + '</div>' +
      '</div>' +
      '<img class="folder-img" src="assets/img/folder-string.png" alt="" loading="lazy">' +
      '<div class="folder-label">' +
        '<span class="folder-no">' + esc(p.no) + '</span>' +
        '<span class="folder-title">' + esc(p.name) + '</span>' +
        '<span class="folder-en">' + esc(p.en) + '</span>' +
      '</div>' +
    '</a>';
  }).join("");

  /* ---------- 分类筛选 ---------- */
  var countEl = document.createElement("span");
  countEl.className = "filter-count";

  function applyFilter(cat) {
    var cards = grid.querySelectorAll(".folder-card");
    var n = 0;
    cards.forEach(function (card) {
      var show = cat === "全部" || card.dataset.cats.split("|").indexOf(cat) !== -1;
      card.classList.toggle("hidden", !show);
      if (show) n++;
    });
    countEl.textContent = "ARCHIVES · " + String(n).padStart(2, "0");
  }

  cats.forEach(function (cat, i) {
    var btn = document.createElement("button");
    btn.className = "filter-btn" + (i === 0 ? " active" : "");
    btn.type = "button";
    btn.textContent = cat;
    btn.addEventListener("click", function () {
      filter.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      applyFilter(cat);
    });
    filter.appendChild(btn);
  });
  filter.appendChild(countEl);
  applyFilter("全部");

  /* ---------- 移动端：第一次点击展开预览，第二次进入详情 ---------- */
  grid.addEventListener("click", function (ev) {
    var card = ev.target.closest(".folder-card");
    if (!card) return;
    var touchMode = window.matchMedia("(hover: none)").matches;
    if (touchMode && !card.classList.contains("is-open")) {
      ev.preventDefault();
      grid.querySelectorAll(".folder-card.is-open").forEach(function (c) { c.classList.remove("is-open"); });
      card.classList.add("is-open");
    }
  });
})();
