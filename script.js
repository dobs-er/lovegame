(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // ---------- ambient floating hearts ----------
  var ambient = document.getElementById("ambient");
  if (!reduceMotion && ambient) {
    var HEART_COUNT = 14;
    for (var i = 0; i < HEART_COUNT; i++) {
      var span = document.createElement("span");
      span.textContent = Math.random() > 0.5 ? "❤" : "♥";
      span.style.left = Math.random() * 100 + "%";
      span.style.setProperty("--drift", Math.random() * 80 - 40 + "px");
      span.style.animationDuration = 14 + Math.random() * 12 + "s";
      span.style.animationDelay = Math.random() * 12 + "s";
      span.style.fontSize = 0.8 + Math.random() * 1.2 + "rem";
      ambient.appendChild(span);
    }
  }

  // ---------- scenes ----------
  var sceneAsk = document.getElementById("scene-ask");
  var sceneYes = document.getElementById("scene-yes");
  var sceneNote = document.getElementById("scene-note");
  var yesBtn = document.getElementById("yesBtn");
  var noBtn = document.getElementById("noBtn");
  var continueBtn = document.getElementById("continueBtn");
  var taunt = document.getElementById("taunt");
  var confettiLayer = document.getElementById("confettiLayer");

  function showScene(hide, show) {
    hide.hidden = true;
    show.hidden = false;
  }

  // ---------- the No button that refuses to be caught ----------
  var dodgeCount = 0;
  var MAX_SCALE_STEPS = 10;
  var isRoaming = false;

  var messages = [
    "ayitu!!.",
    "iwetu tikwatirana.",
    "Cholinga! ukunamatu",
    "Hehehehe, zako!",
    "Say yes already",
    "There is no saying 'NO'",
    "Yes yes yes ",
    "We are in this together.",
    "You will marry me by fire by force",
    "Why do you want to say no???",
  ];

  function pickMessage() {
    var idx = Math.min(dodgeCount - 1, messages.length - 1);
    taunt.textContent = messages[idx];
  }

  function applyScales() {
    var step = Math.min(dodgeCount, MAX_SCALE_STEPS);
    document.documentElement.style.setProperty(
      "--yes-scale",
      (1 + step * 0.045).toFixed(3),
    );
    document.documentElement.style.setProperty(
      "--no-scale",
      (1 - step * 0.05).toFixed(3),
    );
  }

  function startRoaming() {
    if (isRoaming) return;
    var rect = noBtn.getBoundingClientRect();
    noBtn.style.left = rect.left + "px";
    noBtn.style.top = rect.top + "px";
    noBtn.classList.add("roaming");
    // force reflow so the initial left/top apply before we transition
    void noBtn.offsetWidth;
    isRoaming = true;
  }

  // 20 fixed spots (as % of viewport width/height) the button hops between,
  // in order, so it stays close, visible, and chase-able instead of teleporting
  // off into nowhere on the first try.
  var POSITIONS = [
    { x: 0.62, y: 0.3 },
    { x: 0.2, y: 0.55 },
    { x: 0.75, y: 0.62 },
    { x: 0.35, y: 0.2 },
    { x: 0.55, y: 0.72 },
    { x: 0.15, y: 0.35 },
    { x: 0.8, y: 0.25 },
    { x: 0.45, y: 0.6 },
    { x: 0.25, y: 0.75 },
    { x: 0.68, y: 0.45 },
    { x: 0.1, y: 0.6 },
    { x: 0.58, y: 0.15 },
    { x: 0.3, y: 0.42 },
    { x: 0.72, y: 0.78 },
    { x: 0.42, y: 0.28 },
    { x: 0.18, y: 0.18 },
    { x: 0.65, y: 0.55 },
    { x: 0.38, y: 0.68 },
    { x: 0.78, y: 0.4 },
    { x: 0.5, y: 0.82 },
  ];
  var posIndex = -1;

  function relocateNoButton(pointerX, pointerY) {
    var margin = 16;
    var w = noBtn.offsetWidth || 140;
    var h = noBtn.offsetHeight || 54;
    var maxX = Math.max(margin, window.innerWidth - w - margin);
    var maxY = Math.max(margin, window.innerHeight - h - margin);

    var next = (posIndex + 1) % POSITIONS.length;
    var x = margin + POSITIONS[next].x * (maxX - margin);
    var y = margin + POSITIONS[next].y * (maxY - margin);

    // if the next spot happens to be right under the pointer, skip ahead one
    if (
      pointerX !== undefined &&
      Math.hypot(x - pointerX, y - pointerY) < 110
    ) {
      next = (next + 1) % POSITIONS.length;
      x = margin + POSITIONS[next].x * (maxX - margin);
      y = margin + POSITIONS[next].y * (maxY - margin);
    }

    posIndex = next;
    noBtn.style.left = x + "px";
    noBtn.style.top = y + "px";
  }

  function dodge(pointerX, pointerY) {
    dodgeCount++;
    startRoaming();
    relocateNoButton(pointerX, pointerY);
    applyScales();
    pickMessage();
  }

  // desktop: run away as the pointer gets close
  document.addEventListener("pointermove", function (e) {
    if (sceneAsk.hidden) return;
    var rect = noBtn.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    var threshold = isRoaming ? 110 : 90;
    if (dist < threshold) {
      dodge(e.clientX, e.clientY);
    }
  });

  // safety net: if a click or touch ever lands on it, still dodge instead of "succeeding"
  noBtn.addEventListener("click", function (e) {
    e.preventDefault();
    dodge();
  });

  noBtn.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      var t = e.touches[0];
      dodge(t ? t.clientX : undefined, t ? t.clientY : undefined);
    },
    { passive: false },
  );

  noBtn.addEventListener("focus", function () {
    dodge();
  });

  window.addEventListener("resize", function () {
    if (!isRoaming) return;
    var margin = 16;
    var w = noBtn.offsetWidth || 140;
    var h = noBtn.offsetHeight || 54;
    var maxX = Math.max(margin, window.innerWidth - w - margin);
    var maxY = Math.max(margin, window.innerHeight - h - margin);
    var pos = POSITIONS[Math.max(posIndex, 0)];
    noBtn.style.left = margin + pos.x * (maxX - margin) + "px";
    noBtn.style.top = margin + pos.y * (maxY - margin) + "px";
  });

  // ---------- the Yes button that actually works ----------
  yesBtn.addEventListener("click", function () {
    burstConfetti();
    showScene(sceneAsk, sceneYes);
  });

  continueBtn.addEventListener("click", function () {
    showScene(sceneYes, sceneNote);
    burstConfetti(24);
  });

  // ---------- confetti ----------
  var colors = ["#e3b869", "#f2b9c8", "#f8ece2", "#c98fa0"];
  var shapes = ["❤", "✦", "●"];

  function burstConfetti(count) {
    if (reduceMotion) count = Math.min(count || 40, 10);
    var total = count || 60;
    for (var i = 0; i < total; i++) {
      (function (i) {
        setTimeout(function () {
          var piece = document.createElement("span");
          piece.className = "confetti-piece";
          piece.textContent = shapes[Math.floor(Math.random() * shapes.length)];
          piece.style.left = Math.random() * 100 + "vw";
          piece.style.color = colors[Math.floor(Math.random() * colors.length)];
          piece.style.fontSize = 0.8 + Math.random() * 1.4 + "rem";
          var duration = 2.2 + Math.random() * 1.8;
          piece.style.animationDuration = duration + "s";
          piece.style.setProperty(
            "--spin",
            (Math.random() > 0.5 ? "" : "-") + "360deg",
          );
          confettiLayer.appendChild(piece);
          setTimeout(
            function () {
              piece.remove();
            },
            duration * 1000 + 200,
          );
        }, i * 18);
      })(i);
    }
  }
})();
