(function () {
  "use strict";

  var jaar = document.getElementById("jaar");
  if (jaar) jaar.textContent = String(new Date().getFullYear());

  var board = document.getElementById("board");
  if (!board) return;

  var stickers = Array.prototype.slice.call(board.querySelectorAll(".sticker"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var topZ = 10;

  function clamp(v, min, max) { return Math.min(Math.max(v, min), Math.max(min, max)); }

  function place(el, x, y) {
    var maxX = board.clientWidth - el.offsetWidth;
    var maxY = board.clientHeight - el.offsetHeight;
    x = clamp(x, 0, maxX);
    y = clamp(y, 0, maxY);
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
    el._x = x;
    el._y = y;
  }

  // Convert initial percentage positions into pixels so dragging is exact.
  function init() {
    stickers.forEach(function (el) {
      place(el, el.offsetLeft, el.offsetTop);
      el._r = parseFloat(getComputedStyle(el).getPropertyValue("--r")) || 0;
    });
  }

  function lift(el) {
    topZ += 1;
    el.style.zIndex = topZ;
    el.classList.add("is-dragging");
    if (!reduce) {
      var tilt = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 6);
      el.style.setProperty("--r", (el._r + tilt) + "deg");
    }
  }

  function drop(el) {
    el.classList.remove("is-dragging");
    if (!reduce) {
      el._r = clamp(el._r + (Math.random() * 10 - 5), -18, 18);
    }
    el.style.setProperty("--r", el._r + "deg");
  }

  stickers.forEach(function (el) {
    var drag = null;

    el.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      drag = { id: e.pointerId, dx: e.clientX - el._x, dy: e.clientY - el._y };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      lift(el);
    });

    el.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      place(el, e.clientX - drag.dx, e.clientY - drag.dy);
    });

    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      drop(el);
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("lostpointercapture", end);

    // Keyboard: arrow keys move a focused sticker.
    el.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 40 : 12;
      var dx = 0, dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else return;
      e.preventDefault();
      topZ += 1;
      el.style.zIndex = topZ;
      place(el, el._x + dx, el._y + dy);
    });
  });

  // Track board size; on resize, scale positions proportionally and keep stickers inside.
  var lastW = 0, lastH = 0;
  function measure() {
    var w = board.clientWidth, h = board.clientHeight;
    if (lastW && lastH && (w !== lastW || h !== lastH)) {
      stickers.forEach(function (el) {
        place(el, el._x * (w / lastW), el._y * (h / lastH));
      });
    }
    lastW = w;
    lastH = h;
  }

  function start() {
    init();
    lastW = board.clientWidth;
    lastH = board.clientHeight;
    if ("ResizeObserver" in window) {
      new ResizeObserver(measure).observe(board);
    } else {
      window.addEventListener("resize", measure);
    }
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
