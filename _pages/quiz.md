---
layout: splash
title: ""
permalink: /quiz/
sidebar: false
header:
  overlay_image: /assets/images/banner.png
  show_overlay_excerpt: false
  show_overlay_text: false
---

<p class="tqc-map-link" style="text-align:center;margin:12px auto 0"><a href="/quiz/map/" class="tqc-btn" style="display:inline-block;text-decoration:none;color:#fff">🗺 Explore the Computing Realm</a></p>
<div id="tqc-root"></div>
<div id="tqc-debug" style="font:14px/1.45 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; padding:10px; color:#600"></div>

<!-- Styles -->
<link rel="stylesheet" href="/assets/quiz/quiz.css?v=20261222-modules1">

<!-- Pixel/game fonts -->
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">

<!-- Course assignment logic, then existing quiz engine -->
<script src="/assets/quiz/module-assignment.js?v=20261222-modules1" defer></script>
<script id="ttc-quiz-script"
        src="/assets/quiz/quiz.js?v=20261222-hardwarebank1"
        data-questions="/assets/quiz/questions.json?v=20261222-modules1"
        defer></script>
