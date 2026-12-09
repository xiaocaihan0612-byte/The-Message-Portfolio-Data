# The Message Portfolio · 风声主题个人作品集

> 一封写给屏幕前你的信 —— 以音乐剧《风声》的复古美学为灵感，把个人档案、项目、成长与期待，编排成六幕可滚动探索的叙事作品集。

[![GitHub Pages](https://img.shields.io/badge/在线预览-GitHub%20Pages-9c2724?style=flat-square)](https://xiaocaihan0612-byte.github.io/The-Message-Portfolio-Data/)

**在线预览**：https://xiaocaihan0612-byte.github.io/The-Message-Portfolio-Data/

---

## 📖 关于本站

这不是一份传统的简历，而是一场按「幕」展开的叙事漫游。从序章到尾声，每一幕都是一种不同的交互实验：滚动驱动的视频动画、可拆解的档案袋、藏有密令的香烟盒、封着药丸的玻璃瓶……把「关于我」这件事，讲成一个可以亲手打开的故事。

纯静态站点，无任何构建步骤与外部 CDN 依赖，所有素材（图片、字体、视频）均本地化，可直接部署到 GitHub Pages。

---

## 🎬 六幕结构

| 幕 | 页面 | 内容 |
|---|---|---|
| 序章 · 初次见面 | `index.html` | 滚动驱动的入场视频，初次见面 |
| 第一幕 · 个人档案 | `act1.html` | 滚动拆封档案袋，展开个人档案 |
| 第二幕 · 项目档案 | `act2.html` | 精选项目索引，可进入各项目详情页 |
| 第三幕 · 成长足迹 | `act4.html` | 香烟密令解锁 → 拔瓶塞、剖药丸读字条 |
| 幕间 · 技术之外 | `interlude.html` | 剧场、书页与生活里的灵感 |
| 尾声 · 期待相遇 | `epilogue.html` | 滚动展开一封手写信，附联系方式 |

---

## 🗂 项目

五个独立详情页，位于 `projects/` 下：

- **恒星记**（Stellar Notes，2026）—— 面向孤独症儿童融跑场景的 AI 陪伴平台，含受控工具调用 Agent「小星」
- **Courtside**（Basketball Vision Analytics，2025）—— 篮球比赛视频的球员检测、跟踪与识别
- **ESP32-C6 人体健康监测系统**（2026）—— 多传感器采集 + Wi-Fi 通信 + Web 实时可视化的软硬件系统
- **羽毛球 IMU 动作分析**（2025）—— 基于智能球拍的网前技术动作识别与评价训练系统
- **Quinn Miao 桌宠**（2026）—— 真人 IP + 生成式内容、联动 Codex 工作状态的个性化桌面宠物

---

## 🛠 技术栈

- **结构 / 样式**：HTML5、CSS3（容器查询、CSS 变量、自定义字体）
- **脚本**：原生 JavaScript（无框架），`requestAnimationFrame` 驱动滚动动画
- **动效**：Scroll-driven Animation（视频逐帧映射、可正反向播放）、SVG 图标、CSS 变换
- **字体**：方正粗金陵简体、马善政毛笔体等本地 Web Font（woff2）
- **部署**：GitHub Pages（纯静态）

---

## ✉️ 联系

- 邮箱：xiaocaihan1228@163.com
- 电话 / 微信：见尾声页「期待相遇」中的联系方式（点击即可复制）

**肖彩涵** · 数据科学与大数据技术 · 求职意向：AI 产品实习

> 逆风而上用梦做翅膀，去翱翔。
