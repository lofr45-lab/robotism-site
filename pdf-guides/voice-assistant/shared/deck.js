/* Robotism Slides — التنقل، ملء الشاشة، تصدير PDF، العلامة المائية والتذييل */
(function () {
  "use strict";
  var deck = document.querySelector(".deck");
  var slides = Array.prototype.slice.call(deck.querySelectorAll(".slide"));
  var guide = deck.getAttribute("data-guide") || "";
  var assets = deck.getAttribute("data-assets") || "../../../assets/";
  var mark = getComputedStyle(document.documentElement).getPropertyValue("--watermark-text").trim().replace(/^["']|["']$/g, "");
  var current = 0;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function logo(kind, dark) {
    var box = el("span", "logo " + kind);
    var img = el("img");
    img.src = assets + (dark ? "logo-dark.png" : "logo-light.png");
    img.alt = "Robotism";
    box.appendChild(img);
    return box;
  }
  function watermark() {
    var wm = el("div", "wm");
    wm.setAttribute("aria-hidden", "true");
    for (var r = 0; r < 10; r++) {
      var row = el("div");
      for (var c = 0; c < 5; c++) row.appendChild(el("span", "", mark));
      wm.appendChild(row);
    }
    return wm;
  }

  slides.forEach(function (s, i) {
    var dark = s.classList.contains("dark");
    if (mark) s.insertBefore(watermark(), s.firstChild);
    Array.prototype.forEach.call(s.querySelectorAll("[data-logo]"), function (h) {
      h.appendChild(logo(h.getAttribute("data-logo"), dark));
    });
    if (!s.hasAttribute("data-nofoot")) {
      var foot = el("div", "foot");
      foot.appendChild(logo("word", dark));
      foot.appendChild(el("span", "", guide));
      foot.appendChild(el("span", "pageno", (i + 1) + " / " + slides.length));
      s.appendChild(foot);
    }
  });

  var bar = el("div", "bar");
  function button(label, title, fn) {
    var b = el("button", "", label);
    b.type = "button";
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("click", function () { fn(); b.blur(); });
    bar.appendChild(b);
  }
  button("‹", "السابق", function () { show(current - 1); });
  var count = el("span", "count");
  bar.appendChild(count);
  button("›", "التالي", function () { show(current + 1); });
  button("ملء الشاشة", "ملء الشاشة (F)", fullscreen);
  button("تصدير PDF", "تصدير PDF", function () {
    var ready = document.fonts ? document.fonts.ready : Promise.resolve();
    ready.then(function () { window.print(); });
  });
  document.body.appendChild(bar);

  function show(i) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (s, n) { s.classList.toggle("active", n === current); });
    count.textContent = (current + 1) + " / " + slides.length;
    history.replaceState(null, "", "#" + (current + 1));
  }
  function fit() {
    deck.style.setProperty("--scale", Math.min(window.innerWidth / 1280, window.innerHeight / 720));
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }
  /* العرض من اليمين لليسار: السهم الأيسر = التالي. أزرار المقدّم PageUp/PageDown مدعومة */
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === "ArrowLeft" || k === "PageDown" || k === " ") { e.preventDefault(); show(current + 1); }
    else if (k === "ArrowRight" || k === "PageUp") { e.preventDefault(); show(current - 1); }
    else if (k === "Home") show(0);
    else if (k === "End") show(slides.length - 1);
    else if (k === "f" || k === "F") fullscreen();
  });
  window.addEventListener("resize", fit);
  fit();
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
