/* Robotism — منطق الموقع: اللغة، الوضع، التنقل، القوائم، المشغّل، الحساب */
(function () {
  "use strict";

  var DATA = window.ROBOTISM_DATA;
  var CONFIG = window.ROBOTISM_CONFIG || {};
  var root = document.documentElement;
  var view = document.getElementById("view");

  var lang = root.lang === "en" ? "en" : "ar";
  var levelFilter = "all";
  var openSection = null;          // فهرس القسم المفتوح في صفحة الدورة
  var currentCourse = null;
  var players = {};                // مشغّل لكل قسم تم فتحه
  var videoTimes = {};             // موضع المشاهدة أثناء الجلسة
  var prefs = { rate: 1, volume: 1, muted: false };

  /* ---------------- أدوات ---------------- */
  function t(key) { return DATA.ui[lang][key]; }
  function L(obj) { return obj ? (obj[lang] || obj.ar || "") : ""; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  /* ---------------- الأيقونات (خطية بأسلوب Lucide) ---------------- */
  var ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    back: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    forward: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    prev: '<path d="M19 20 9 12l10-8zM5 19V5"/>',
    next: '<path d="m5 4 10 8-10 8zM19 5v14"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    muted: '<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>',
    expand: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
    shrink: '<path d="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    drone: '<circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="m7 7 3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/><rect x="10" y="10" width="4" height="4"/>',
    google: '<path d="M20.5 10.5H12v3.6h4.9A5.2 5.2 0 1 1 12 6.8c1.3 0 2.500.5 3.400 1.300"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>"; }

  /* ---------------- الشعار ---------------- */
  function logo(part) {
    var b = DATA.brand, c = b.crop[part];
    var style = "width:" + (b.size.w / c.w * 100) + "%;left:" + (-c.x / c.w * 100) + "%;top:" + (-c.y / c.h * 100) + "%";
    return '<span class="logo ' + part + '" style="aspect-ratio:' + c.w + "/" + c.h + '">' +
      '<img class="on-dark" src="' + esc(b.logoDark) + '" style="' + style + '" alt="">' +
      '<img class="on-light" src="' + esc(b.logoLight) + '" style="' + style + '" alt=""></span>';
  }
  function initBrand() {
    var el = document.getElementById("brand");
    el.innerHTML = logo("mark") + logo("word");
    $all("img", el).forEach(function (img) {
      img.addEventListener("load", function () {
        var expected = DATA.brand.size.w / DATA.brand.size.h;
        if (Math.abs(img.naturalWidth / img.naturalHeight - expected) > 0.05) img.parentNode.classList.add("nocrop");
      });
      img.addEventListener("error", function () {
        el.innerHTML = '<span class="brand-text">Robotism</span>';
      });
    });
  }

  /* ---------------- البحث في البيانات ---------------- */
  function allCourses() {
    var list = [];
    DATA.categories.forEach(function (cat) {
      (cat.courses || []).forEach(function (course) { list.push({ cat: cat, course: course }); });
    });
    return list;
  }

  /* ---------------- مكوّنات العرض ---------------- */
  function tagline() {
    return t("tagline").map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("<b></b>");
  }
  function badges(item) {
    var lv = DATA.levels[item.level] || DATA.levels.beginner;
    return '<div class="badges"><span class="badge">' + esc(item.free ? t("free") : t("paid")) + "</span>" +
      '<span class="badge level" style="--lvl:' + esc(lv.color) + '">' + esc(L(lv)) + "</span></div>";
  }
  function media(item, hover) {
    return '<div class="media"><img data-src="' + esc(item.image || "") + '" alt="' + esc(L(item.title)) + '">' +
      (hover ? '<div class="reveal"><p>' + esc(hover) + "</p></div>" : "") + "</div>";
  }
  function card(item, href) {
    var soon = !!item.comingSoon;
    var tag = soon ? "div" : "a";
    var picture = item.image ? media(item)
      : '<div class="media blank">' + icon(ICONS[item.icon] ? item.icon : "chip") + "</div>";
    var foot = soon
      ? '<div class="badges"><span class="badge soon-badge">' + esc(t("comingSoon")) + '</span><span class="badge">' + esc(t("soonNote")) + "</span></div>"
      : badges(item);
    return "<" + tag + ' class="card' + (soon ? " soon" : "") + '"' + (soon ? "" : ' href="' + href + '"') + ">" + picture +
      '<div class="stage"><div class="reveal"><p>' + esc(L(item.hoverSummary || item.desc)) + "</p></div></div>" +
      '<div class="card-body"><h3>' + esc(L(item.title)) + "</h3><p>" + esc(L(item.desc)) + "</p>" + foot +
      (soon ? "" : '<span class="go">' + icon("arrow") + "</span>") + "</div></" + tag + ">";
  }
  function categoryCards() {
    return '<div class="grid' + (DATA.categories.length === 1 ? " solo" : "") + '">' + DATA.categories.map(function (c) {
      return card(c, "#/category/" + encodeURIComponent(c.id));
    }).join("") + "</div>";
  }
  function courseCards(list) {
    return '<div class="grid' + (list.length === 1 ? " solo" : "") + '">' + list.map(function (c) {
      return card(c, "#/course/" + encodeURIComponent(c.id));
    }).join("") + "</div>";
  }
  function crumbs(items) {
    return '<nav class="crumbs" aria-label="breadcrumb">' + items.map(function (it, i) {
      var last = i === items.length - 1;
      return last ? '<span aria-current="page">' + esc(it[0]) + "</span>"
        : '<a href="' + it[1] + '">' + esc(it[0]) + "</a><span>/</span>";
    }).join("") + "</nav>";
  }

  /* تحميل صور البطاقات: يجرّب الامتدادات الشائعة ثم يعرض إطاراً بديلاً */
  function loadImages() {
    $all("img[data-src]", view).forEach(function (img) {
      var path = img.getAttribute("data-src");
      var base = path.replace(/\.(jpe?g|png|webp)$/i, "");
      var tries = [path, base + ".jpg", base + ".png", base + ".webp"].filter(function (p, i, a) { return p && a.indexOf(p) === i; });
      var n = 0;
      function next() {
        if (n < tries.length) { img.src = tries[n++]; return; }
        img.outerHTML = '<div class="placeholder">' + icon("image") + "<span>" + esc(t("imageHere")) +
          "</span><code>" + esc(path) + "</code></div>";
      }
      img.addEventListener("error", next);
      next();
    });
  }

  /* ---------------- الصفحات ---------------- */
  var currentSlide = 0;

  function heroBanner() {
    var slides = DATA.heroSlides || [];
    if (!slides.length) return "";
    if (currentSlide >= slides.length) currentSlide = 0;
    function button(b, cls) {
      return b ? '<a class="btn ' + cls + '" href="' + esc(b.href) + '">' + esc(L(b.label)) + "</a>" : "";
    }
    var html = slides.map(function (s, i) {
      var h = i === 0 ? "h1" : "h2";
      return '<div class="slide"' + (i === currentSlide ? "" : " hidden") + ">" +
        '<img class="hero-bg" src="' + esc(s.image) + '" alt="">' +
        '<div class="hero-shade"></div><div class="wrap hero-content"><div class="hero-copy">' +
        '<div class="tagline hero-tag">' + tagline() + "</div><" + h + ' class="hero-title">' + esc(L(s.title)) + "</" + h + ">" +
        "<p>" + esc(L(s.text)) + '</p><div class="hero-actions">' + button(s.primary, "primary") + button(s.secondary, "ghost") +
        "</div></div></div></div>";
    }).join("");
    var dots = slides.length < 2 ? "" : '<div class="dots">' + slides.map(function (s, i) {
      return '<button type="button" data-slide="' + i + '" aria-label="' + esc(t("slide") + " " + (i + 1)) + '" aria-current="' + (i === currentSlide) + '"></button>';
    }).join("") + "</div>";
    return '<section class="hero">' + html + dots + "</section>";
  }

  function featuredBlock() {
    var x = allCourses().filter(function (c) { return c.course.id === DATA.featuredCourse; })[0];
    if (!x) return "";
    var c = x.course;
    return '<section class="block"><h2>' + esc(t("featuredNow")) + '</h2><article class="featured">' + media(c) +
      '<div class="featured-body"><h3>' + esc(L(c.title)) + "</h3><p>" + esc(L(c.desc)) + "</p>" +
      '<ol class="chapters">' + (c.sections || []).map(function (s) { return "<li>" + esc(L(s.title)) + "</li>"; }).join("") + "</ol>" +
      badges(c) + '<a class="btn primary" href="#/course/' + encodeURIComponent(c.id) + '">' + esc(t("openProject")) + "</a></div></article></section>";
  }

  function pageHome() {
    view.innerHTML = heroBanner() +
      '<section class="block"><h2>' + esc(t("categories")) + "</h2>" + categoryCards() + "</section>" + featuredBlock();
    var slides = $all(".slide", view), dots = $all("[data-slide]", view);
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        currentSlide = i;
        slides.forEach(function (s, n) { s.hidden = n !== i; });
        dots.forEach(function (d, n) { d.setAttribute("aria-current", String(n === i)); });
      });
    });
  }

  function pageCourses() {
    var list = allCourses().map(function (x) { return x.course; }).filter(function (c) {
      return levelFilter === "all" || c.level === levelFilter;
    });
    var chips = ["all"].concat(Object.keys(DATA.levels)).map(function (k) {
      return '<button type="button" class="chip" data-level="' + k + '" aria-pressed="' + (k === levelFilter) + '">' +
        esc(k === "all" ? t("all") : L(DATA.levels[k])) + "</button>";
    }).join("");
    view.innerHTML = '<div class="page-head"><h1>' + esc(t("navCourses")) + "</h1></div>" +
      "<h2>" + esc(t("categories")) + "</h2>" + categoryCards() +
      '<section class="block"><h2>' + esc(t("allCourses")) + '</h2><div class="filters">' + chips + "</div>" +
      (list.length ? courseCards(list) : '<div class="empty">' + esc(t("noResults")) + "</div>") + "</section>";
    $all(".chip", view).forEach(function (b) {
      b.addEventListener("click", function () {
        levelFilter = b.getAttribute("data-level");
        pageCourses();
        loadImages();
      });
    });
  }

  function pageCategory(cat) {
    var courses = cat.courses || [];
    view.innerHTML = crumbs([[t("navHome"), "#/"], [L(cat.title)]]) +
      '<div class="page-head"><h1>' + esc(L(cat.title)) + '</h1><p class="lead">' + esc(L(cat.desc)) + "</p></div>" +
      "<h2>" + esc(t("projects")) + "</h2>" +
      (courses.length ? courseCards(courses) : '<div class="empty">' + esc(t("soon")) + "</div>");
  }

  function pdfBlock(s) {
    var actions = s.pdfUrl
      ? '<a class="btn" href="' + esc(s.pdfUrl) + '" target="_blank" rel="noopener">' + icon("eye") + esc(t("view")) + "</a>" +
        '<a class="btn primary" href="' + esc(s.pdfUrl) + '" download="' + esc(s.pdfName) + '">' + icon("download") + esc(t("download")) + "</a>"
      : "";
    return '<div class="pdf"><span class="pdf-tag">PDF</span>' + icon("file") +
      '<div class="pdf-info"><strong dir="ltr">' + esc(s.pdfName) + "</strong><small>" +
      esc(s.pdfUrl ? t("pdfReady") : t("pdfSoon")) + "</small></div>" + actions + "</div>";
  }

  /* أدلة HTML والكويزات الخاصة بالقسم (حقل guides في data.js) */
  function guidesBlock(s) {
    return s.guides.map(function (g) {
      return '<div class="pdf guide"><span class="pdf-tag">' +
        esc(t(g.tag || "guideTag")) + "</span>" + icon("file") +
        '<div class="pdf-info"><strong>' + esc(L(g.title)) + "</strong><small>" + esc(L(g.note)) + "</small></div>" +
        '<a class="btn' + (g.optional ? "" : " primary") + '" href="' + esc(g.href) + '" target="_blank" rel="noopener">' +
        icon("eye") + esc(t("openGuide")) + "</a></div>";
    }).join("");
  }

  /* بطاقة المراجعة: مستقلة وتظهر آخر عنصر في القسم */
  function reviewBlock(s) {
    return (s.guides || []).filter(function (g) { return g.quiz; }).map(function (g) {
      return '<div class="pdf guide review"><span class="pdf-tag soft">' + esc(t("reviewTag")) + "</span>" + icon("file") +
        '<div class="pdf-info"><strong>' + esc(t("reviewTitle")) + "</strong><small>" + esc(t("reviewNote")) + "</small></div>" +
        '<a class="btn" href="' + esc(g.quiz) + '" target="_blank" rel="noopener">' + esc(t("startReview")) + "</a></div>";
    }).join("");
  }

  /* ---------------- العرض ثلاثي الأبعاد (يُحمّل عند فتح تبويبه فقط) ---------------- */
  var assets = {};
  var model = null;   // التبويب المفتوح حالياً
  function loadAsset(url) {
    return assets[url] || (assets[url] = new Promise(function (ok, fail) {
      var css = /\.css$/.test(url), el = document.createElement(css ? "link" : "script");
      if (css) { el.rel = "stylesheet"; el.href = url; } else el.src = url;
      el.onload = ok;
      el.onerror = function () { delete assets[url]; el.remove(); fail(); };
      document.head.appendChild(el);
    }));
  }
  function model3dBlock(s) {
    return '<div class="v3d"><button type="button" class="pdf v3d-tab" aria-expanded="false"><span class="pdf-tag">3D</span>' + icon("cube") +
      '<span class="pdf-info"><strong>' + esc(t("model3dTitle")) + "</strong><small>" + esc(t("model3dNote")) + "</small></span>" + icon("chevron") +
      '</button><div class="v3d-body" hidden></div></div>';
  }
  function close3d() {
    if (!model) return;
    var m = model;
    model = null;
    if (m.viewer) m.viewer.destroy();
    m.body.innerHTML = "";
    m.body.hidden = true;
    m.btn.setAttribute("aria-expanded", "false");
  }
  function toggle3d(btn, cfg) {
    if (model && model.btn === btn) { close3d(); return; }
    close3d();
    var m = model = { btn: btn, body: btn.nextElementSibling };
    btn.setAttribute("aria-expanded", "true");
    m.body.hidden = false;
    m.body.textContent = t("model3dLoading");
    Promise.all([loadAsset("./viewer3d/viewer3d.css"), loadAsset("./viewer3d/engine.js"), loadAsset(cfg.src), cfg.look ? loadAsset(cfg.look) : null]).then(function () {
      if (model === m) m.viewer = window.Robotism3D.mount(m.body, window.ROBOTISM_3D[cfg.id], (window.ROBOTISM_3D_LOOK || {})[cfg.id]);
    }).catch(function () { if (model === m) m.body.textContent = t("model3dError"); });
  }

  function pageCourse(cat, course) {
    var sections = course.sections || [];
    var list = sections.map(function (s, i) {
      return '<article class="sec" data-i="' + i + '">' +
        '<button type="button" class="sec-head" aria-expanded="false" aria-controls="panel-' + i + '">' +
        '<span class="num">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<span class="sec-title">' + esc(L(s.title)) + "</span>" + icon("chevron") + "</button>" +
        '<div class="sec-panel" id="panel-' + i + '"><div class="sec-clip"><div class="sec-content">' +
        "<p>" + esc(L(s.summary)) + "</p>" + (s.guides && s.guides.length ? guidesBlock(s) : pdfBlock(s)) + (s.model3d ? model3dBlock(s) : "") + '<div class="player-slot"></div>' + reviewBlock(s) +
        "</div></div></div></article>";
    }).join("");

    view.innerHTML = crumbs([[t("navHome"), "#/"], [L(cat.title), "#/category/" + encodeURIComponent(cat.id)], [L(course.title)]]) +
      '<div class="page-head"><h1>' + esc(L(course.title)) + '</h1><p class="lead">' + esc(L(course.desc)) + "</p></div>" +
      '<div class="course"><section><h2>' + esc(t("sectionsTitle")) + "</h2>" +
      (sections.length ? '<div class="acc">' + list + "</div>" : '<div class="empty">' + esc(t("soon")) + "</div>") +
      '</section><aside class="aside">' + media(course) + '<div class="aside-body">' +
      esc(t("sectionCount")) + ": " + sections.length + badges(course) + "</div></aside></div>";

    $all(".sec", view).forEach(function (el) {
      /* لا يبقى التركيز على العنوان بعد النقر حتى يعمل Spacebar على الفيديو */
      $(".sec-head", el).addEventListener("mousedown", function (e) {
        e.preventDefault();
        if (document.activeElement) document.activeElement.blur();
      });
      $(".sec-head", el).addEventListener("click", function () {
        var i = Number(el.getAttribute("data-i"));
        setSection(openSection === i ? null : i, true);
      });
    });
    $all(".v3d-tab", view).forEach(function (btn) {
      btn.addEventListener("click", function () {
        toggle3d(btn, course.sections[Number(btn.closest(".sec").getAttribute("data-i"))].model3d);
      });
    });
    if (openSection !== null) setSection(openSection, false);
  }

  /* فتح قسم واحد في كل مرة، بدون مغادرة الصفحة */
  function setSection(index, scroll) {
    close3d();
    openSection = index;
    $all(".sec", view).forEach(function (el, i) {
      var open = i === index;
      el.classList.toggle("open", open);
      $(".sec-head", el).setAttribute("aria-expanded", String(open));
      if (!open && players[i]) players[i].pause();
      if (open && !players[i]) players[i] = createPlayer($(".player-slot", el), currentCourse, i);
    });
    if (scroll && index !== null) {
      setTimeout(function () {
        var el = $all(".sec", view)[index];
        if (el && openSection === index && !fsElement() && el.getBoundingClientRect().top < 70) {
          el.scrollIntoView({ block: "start" });
        }
      }, 400);
    }
  }

  function pageAbout() {
    var first = DATA.categories[0];
    view.innerHTML = '<div class="page-head"><div class="tagline">' + tagline() + "</div><h1>" + esc(t("aboutTitle")) + "</h1></div>" +
      '<div class="prose">' + t("about").map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<ol class="flow">' + t("aboutSteps").map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      (first ? '<a class="btn primary" href="#/category/' + encodeURIComponent(first.id) + '">' + esc(t("start")) + "</a>" : "");
  }

  /* ---------------- المشغّل المخصص ---------------- */
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = Math.floor(sec % 60);
    return (h ? h + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(s).padStart(2, "0");
  }

  /* وسيط تجريبي يحاكي الفيديو عندما يكون videoUrl فارغاً */
  function demoMedia(duration) {
    var time = 0, paused = true, rate = 1, volume = 1, muted = false, timer = null, last = 0, subs = {};
    function emit(n) { (subs[n] || []).forEach(function (f) { f(); }); }
    var m = {
      duration: duration,
      addEventListener: function (n, f) { (subs[n] = subs[n] || []).push(f); },
      get paused() { return paused; },
      get currentTime() { return time; },
      set currentTime(v) { time = Math.max(0, Math.min(duration, v)); emit("timeupdate"); },
      get playbackRate() { return rate; },
      set playbackRate(v) { rate = v; emit("ratechange"); },
      get volume() { return volume; },
      set volume(v) { volume = v; emit("volumechange"); },
      get muted() { return muted; },
      set muted(v) { muted = v; emit("volumechange"); },
      play: function () {
        if (!paused) return Promise.resolve();
        if (time >= duration) time = 0;
        paused = false; last = Date.now(); emit("play");
        timer = setInterval(function () {
          var now = Date.now();
          time = Math.min(duration, time + (now - last) / 1000 * rate);
          last = now; emit("timeupdate");
          if (time >= duration) m.pause();
        }, 200);
        return Promise.resolve();
      },
      pause: function () {
        clearInterval(timer);
        if (paused) return;
        paused = true; emit("pause");
      }
    };
    return m;
  }

  function pbtn(act, label, inner) {
    return '<button type="button" class="pbtn" data-act="' + act + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + inner + "</button>";
  }

  function createPlayer(slot, course, index) {
    var section = course.sections[index];
    var key = course.id + "/" + section.id;
    var isDemo = !section.videoUrl;
    var ten = '<span class="ten">10</span>';

    slot.innerHTML =
      '<div class="player" tabindex="0">' +
      '<div class="screen">' +
      (isDemo ? "" : '<video playsinline preload="metadata" src="' + esc(section.videoUrl) + '"></video>') +
      '<span class="screen-tag">' + esc(L(section.title) + (isDemo ? " · " + t("preview") : "")) + "</span>" +
      '<button type="button" class="big-play" aria-label="' + esc(t("play")) + '">' + icon("play") + "</button>" +
      '<div class="screen-msg" role="status">' + (isDemo ? esc(t("videoEmpty")) : "") + "</div></div>" +
      '<div class="bar"><input class="seek" type="range" min="0" max="1000" step="1" value="0" aria-label="' + esc(t("seek")) + '">' +
      '<div class="row">' +
      pbtn("prev", t("prevStep"), icon("prev")) +
      pbtn("back", t("back10"), icon("back") + ten) +
      pbtn("play", t("play"), icon("play")) +
      pbtn("fwd", t("fwd10"), icon("forward") + ten) +
      pbtn("next", t("nextStep"), icon("next")) +
      '<span class="time">00:00 / 00:00</span><span class="spacer"></span>' +
      '<span class="speeds" role="group" aria-label="' + esc(t("speed")) + '">' +
      [1, 2, 3, 4].map(function (r) { return '<button type="button" data-rate="' + r + '">' + r + "x</button>"; }).join("") + "</span>" +
      pbtn("mute", t("mute"), icon("volume")) +
      '<input class="vol" type="range" min="0" max="100" aria-label="' + esc(t("volume")) + '">' +
      pbtn("fs", t("fullscreen"), icon("expand")) +
      "</div></div></div>";

    var el = slot.firstChild;
    var m = isDemo ? demoMedia(180) : $("video", el);
    var seek = $(".seek", el), vol = $(".vol", el), time = $(".time", el);
    var steps = (section.steps || []).slice().sort(function (a, b) { return a - b; });
    var dead = false;

    function act(name) { return $('[data-act="' + name + '"]', el); }
    function setBtn(name, ic, label) {
      var b = act(name);
      b.innerHTML = icon(ic);
      b.title = label;
      b.setAttribute("aria-label", label);
    }
    function dur() { return isFinite(m.duration) ? m.duration : 0; }
    function toggle() {
      if (m.paused) {
        var p = m.play();
        if (p && p.catch) p.catch(function () {});
      } else m.pause();
    }
    function seekTo(v) { m.currentTime = Math.max(0, Math.min(dur(), v)); }
    function goSection(i) {
      var wasFull = fsElement() === el || el.classList.contains("pseudo-fs");
      if (el.classList.contains("pseudo-fs")) setPseudo(false);
      setSection(i, true);
      if (wasFull && players[i]) players[i].fullscreen(true);
    }
    function nextStep() {
      var target = steps.filter(function (s) { return s > m.currentTime + 0.5 && s < dur(); })[0];
      if (target !== undefined) seekTo(target);
      else if (index < course.sections.length - 1) goSection(index + 1);
    }
    function prevStep() {
      var before = steps.filter(function (s) { return s < m.currentTime - 2; });
      if (before.length) seekTo(before[before.length - 1]);
      else if (m.currentTime > 3) seekTo(0);
      else if (index > 0) goSection(index - 1);
    }

    function updateTime() {
      var d = dur(), ratio = d ? m.currentTime / d : 0;
      seek.value = Math.round(ratio * 1000);
      seek.style.setProperty("--fill", (ratio * 100) + "%");
      seek.setAttribute("aria-valuetext", fmt(m.currentTime) + " / " + fmt(d));
      time.textContent = fmt(m.currentTime) + " / " + fmt(d);
      /* لا نحفظ الموضع قبل تحميل الفيديو أو بعد إزالة المشغّل */
      if (!dead && (isDemo || m.readyState > 0)) videoTimes[key] = m.currentTime;
      var hasNextStep = steps.some(function (s) { return s > m.currentTime + 0.5 && s < d; });
      act("next").disabled = !hasNextStep && index === course.sections.length - 1;
      act("prev").disabled = index === 0 && m.currentTime <= 3;
    }
    function updatePlay() {
      el.classList.toggle("playing", !m.paused);
      setBtn("play", m.paused ? "play" : "pause", m.paused ? t("play") : t("pause"));
    }
    function updateRate() {
      $all("[data-rate]", el).forEach(function (b) {
        b.setAttribute("aria-pressed", String(Number(b.getAttribute("data-rate")) === m.playbackRate));
      });
    }
    function updateVolume() {
      var silent = m.muted || m.volume === 0;
      var v = silent ? 0 : Math.round(m.volume * 100);
      prefs.volume = m.volume; prefs.muted = m.muted;
      vol.value = v;
      vol.style.setProperty("--fill", v + "%");
      setBtn("mute", silent ? "muted" : "volume", silent ? t("unmute") : t("mute"));
    }

    /* ملء الشاشة على حاوية المشغّل، مع بديل لهواتف لا تدعمه */
    function setPseudo(on) {
      el.classList.toggle("pseudo-fs", on);
      document.body.classList.toggle("no-scroll", on);
      updateFs();
    }
    function updateFs() {
      var full = fsElement() === el || el.classList.contains("pseudo-fs");
      setBtn("fs", full ? "shrink" : "expand", full ? t("exitFullscreen") : t("fullscreen"));
    }
    function fullscreen(force) {
      var full = fsElement() === el || el.classList.contains("pseudo-fs");
      var want = force === undefined ? !full : force;
      if (!want) {
        if (el.classList.contains("pseudo-fs")) setPseudo(false);
        else if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        return;
      }
      var request = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!request) { setPseudo(true); return; }
      var p = request.call(el);
      if (p && p.catch) p.catch(function () { setPseudo(true); });
    }

    m.addEventListener("play", updatePlay);
    m.addEventListener("pause", updatePlay);
    m.addEventListener("ended", updatePlay);
    m.addEventListener("timeupdate", updateTime);
    m.addEventListener("ratechange", updateRate);
    m.addEventListener("volumechange", updateVolume);
    m.addEventListener("loadedmetadata", function () {
      if (videoTimes[key]) m.currentTime = videoTimes[key];
      m.playbackRate = prefs.rate;
      updateTime();
      updateRate();
    });
    if (!isDemo) {
      m.addEventListener("error", function () { $(".screen-msg", el).textContent = t("videoError"); });
    }

    $(".screen", el).addEventListener("click", function () { el.focus({ preventScroll: true }); toggle(); });
    /* منع بقاء التركيز على الأزرار بعد النقر حتى يبقى Spacebar للتشغيل */
    $(".bar", el).addEventListener("mousedown", function (e) {
      if (e.target.closest("button")) e.preventDefault();
    });
    $(".bar", el).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-rate")) {
        prefs.rate = Number(b.getAttribute("data-rate"));
        m.defaultPlaybackRate = prefs.rate;
        m.playbackRate = prefs.rate;
        return;
      }
      var a = b.getAttribute("data-act");
      if (a === "play") toggle();
      else if (a === "back") seekTo(m.currentTime - 10);
      else if (a === "fwd") seekTo(m.currentTime + 10);
      else if (a === "prev") prevStep();
      else if (a === "next") nextStep();
      else if (a === "mute") {
        if (m.muted || m.volume === 0) { m.muted = false; if (m.volume === 0) m.volume = 0.5; }
        else m.muted = true;
      } else if (a === "fs") fullscreen();
    });
    seek.addEventListener("input", function () { seekTo(seek.value / 1000 * dur()); });
    vol.addEventListener("input", function () { m.volume = vol.value / 100; m.muted = m.volume === 0; });

    var startVolume = prefs.volume, startMuted = prefs.muted;
    m.volume = startVolume;
    m.muted = startMuted;
    m.defaultPlaybackRate = prefs.rate;
    m.playbackRate = prefs.rate;
    if (isDemo && videoTimes[key]) m.currentTime = videoTimes[key];
    updatePlay(); updateTime(); updateRate(); updateVolume();

    return {
      el: el,
      toggle: toggle,
      pause: function () { m.pause(); },
      seekBy: function (s) { seekTo(m.currentTime + s); },
      fullscreen: fullscreen,
      updateFs: updateFs,
      exitPseudo: function () { if (el.classList.contains("pseudo-fs")) setPseudo(false); },
      destroy: function () {
        dead = true;
        m.pause();
        if (!isDemo) { m.removeAttribute("src"); m.load(); }
      }
    };
  }

  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function onFsChange() {
    var full = fsElement();
    var active = players[openSection];
    /* عند الانتقال بين الأقسام في ملء الشاشة: أغلق المشغّل السابق المتبقي */
    if (full && full.classList.contains("player") && (!active || full !== active.el)) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    Object.keys(players).forEach(function (k) { players[k].updateFs(); });
  }
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);

  function destroyPlayers() {
    close3d();
    Object.keys(players).forEach(function (k) { players[k].exitPseudo(); players[k].destroy(); });
    players = {};
    if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  }

  /* اختصارات لوحة المفاتيح */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeMenu();
      if (players[openSection]) players[openSection].exitPseudo();
      return;
    }
    var p = players[openSection];
    if (!p || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest(".v3d")) return;
    var tag = e.target.tagName;
    var range = tag === "INPUT" && e.target.type === "range";
    if (e.code === "Space") {
      if ((tag === "INPUT" && !range) || tag === "BUTTON" || tag === "A" || tag === "TEXTAREA") return;
      e.preventDefault();
      if (!e.repeat) p.toggle();
    } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && p.el.contains(e.target) && !range) {
      e.preventDefault();
      p.seekBy(e.key === "ArrowLeft" ? -10 : 10);
    }
  });

  /* ---------------- الحساب و Supabase ---------------- */
  var sb = null, sbState = "off", sbUser = null, authMode = "login", authMessage = "";

  function onAccount() { return location.hash.indexOf("#/account") === 0; }

  function initSupabase() {
    if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) return;
    sbState = "loading";
    function fail() { sbState = "error"; if (onAccount()) render(); }
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
    s.onerror = fail;
    s.onload = function () {
      try {
        sb = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { flowType: "pkce" } });
      } catch (e) { fail(); return; }
      sbState = "ready";
      sb.auth.onAuthStateChange(function (event, session) {
        var before = sbUser && sbUser.id;
        sbUser = session ? session.user : null;
        if (event === "PASSWORD_RECOVERY") { authMode = "update"; location.hash = "#/account"; render(); }
        else if (onAccount() && before !== (sbUser && sbUser.id)) render();
      });
      if (onAccount()) render();
    };
    document.head.appendChild(s);
  }

  function field(name, type, label, autocomplete) {
    return "<label>" + esc(label) + '<input name="' + name + '" type="' + type + '" autocomplete="' + autocomplete + '" required' +
      (type === "password" ? ' minlength="6"' : "") + "></label>";
  }

  function pageAccount() {
    var note = sbState === "off" ? t("sbOff") : sbState === "error" ? t("sbLoadError") : "";
    var html = '<div class="auth">';

    if (sbUser && authMode !== "update") {
      html += "<h2>" + esc(t("signedIn")) + '</h2><p class="lead" dir="ltr">' + esc(sbUser.email) + "</p>" +
        '<button type="button" class="btn" id="logoutBtn">' + esc(t("logout")) + "</button>";
    } else {
      var fields, submit, extra = "";
      if (authMode === "reset") {
        html += "<h2>" + esc(t("resetTitle")) + "</h2>";
        fields = field("email", "email", t("email"), "email");
        submit = t("sendReset");
        extra = '<button type="button" class="link" data-mode="login">' + esc(t("backToLogin")) + "</button>";
      } else if (authMode === "update") {
        html += "<h2>" + esc(t("newPassword")) + "</h2>";
        fields = field("password", "password", t("newPassword"), "new-password");
        submit = t("savePassword");
      } else {
        var signup = authMode === "signup";
        html += '<div class="tabs" role="tablist">' + ["login", "signup"].map(function (m) {
          return '<button type="button" role="tab" data-mode="' + m + '" aria-selected="' + (authMode === m) + '">' + esc(t(m)) + "</button>";
        }).join("") + "</div>";
        fields = (signup ? field("name", "text", t("name"), "name") : "") +
          field("email", "email", t("email"), "email") +
          field("password", "password", t("password"), signup ? "new-password" : "current-password");
        submit = t(authMode);
        if (!signup) extra = '<button type="button" class="link" data-mode="reset">' + esc(t("forgot")) + "</button>";
      }
      html += "<form>" + fields + extra + '<button type="submit" class="btn primary">' + esc(submit) + "</button></form>";
      if (authMode === "login" || authMode === "signup") {
        html += '<div class="divider">' + esc(t("or")) + "</div>" +
          '<button type="button" class="btn" id="googleBtn">' + icon("google") + esc(t("google")) + "</button>";
      }
    }
    html += '<div class="status" role="status">' + esc(authMessage ? t(authMessage) || authMessage : "") + "</div>" +
      (note ? '<p class="note">' + esc(note) + "</p>" : "") + "</div>";
    view.innerHTML = html;

    var status = $(".status", view);
    function say(key, raw) { authMessage = ""; status.textContent = raw || t(key); }
    function unavailable() {
      if (sb) return false;
      say(sbState === "loading" ? "wait" : sbState === "error" ? "sbLoadError" : "sbOff");
      return true;
    }
    var isWeb = location.protocol.indexOf("http") === 0;
    var redirect = isWeb ? location.origin + location.pathname : undefined;

    $all("[data-mode]", view).forEach(function (b) {
      b.addEventListener("click", function () {
        authMode = b.getAttribute("data-mode");
        authMessage = "";
        pageAccount();
      });
    });

    var form = $("form", view);
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (unavailable()) return;
      var v = {};
      new FormData(form).forEach(function (value, k) { v[k] = value; });
      var button = $('[type="submit"]', form), mode = authMode, call;
      button.disabled = true;
      say("wait");
      if (mode === "login") call = sb.auth.signInWithPassword({ email: v.email, password: v.password });
      else if (mode === "signup") call = sb.auth.signUp({ email: v.email, password: v.password, options: { data: { full_name: v.name }, emailRedirectTo: redirect } });
      else if (mode === "reset") call = sb.auth.resetPasswordForEmail(v.email, { redirectTo: redirect });
      else call = sb.auth.updateUser({ password: v.password });
      call.then(function (res) {
        button.disabled = false;
        if (res.error) { say(null, res.error.message); return; }
        if (mode === "update") { authMode = "login"; authMessage = "done"; render(); }
        else if (mode === "reset" || (mode === "signup" && !res.data.session)) say("checkEmail");
      }).catch(function () { button.disabled = false; say("sbLoadError"); });
    });

    var google = $("#googleBtn", view);
    if (google) google.addEventListener("click", function () {
      if (unavailable()) return;
      if (!isWeb) { say("needServer"); return; }
      say("wait");
      /* نتأكد أولاً أن Google مفعّل، وإلا ينتقل المستخدم لصفحة خطأ */
      fetch(CONFIG.SUPABASE_URL + "/auth/v1/settings", { headers: { apikey: CONFIG.SUPABASE_ANON_KEY } })
        .then(function (r) { if (!r.ok) throw new Error("settings"); return r.json(); })
        .then(function (settings) {
          if (!settings.external || !settings.external.google) { say("googleOff"); return; }
          return sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect } }).then(function (res) {
            if (res.error) say(null, res.error.message);
          });
        })
        .catch(function () { say("sbLoadError"); });
    });

    var logout = $("#logoutBtn", view);
    if (logout) logout.addEventListener("click", function () { sb.auth.signOut(); });
  }

  /* ---------------- التنقل ---------------- */
  var lastRoute = null;

  function parseRoute() {
    var parts = location.hash.replace(/^#\/?/, "").split("/");
    return { page: parts[0] || "home", id: parts[1] ? decodeURIComponent(parts[1]) : "" };
  }

  function render() {
    var route = parseRoute();
    var routeKey = route.page + "/" + route.id;
    var changed = routeKey !== lastRoute;
    destroyPlayers();
    if (changed) { openSection = null; currentCourse = null; }

    var active = route.page, title = "";
    var cat = DATA.categories.filter(function (c) { return c.id === route.id; })[0];
    var found = allCourses().filter(function (x) { return x.course.id === route.id; })[0];

    if (route.page === "courses") { pageCourses(); title = t("navCourses"); }
    else if (route.page === "about") { pageAbout(); title = t("navAbout"); }
    else if (route.page === "account") { pageAccount(); title = t("navAccount"); }
    else if (route.page === "category" && cat) { pageCategory(cat); title = L(cat.title); active = "courses"; }
    else if (route.page === "course" && found) {
      currentCourse = found.course;
      pageCourse(found.cat, found.course);
      title = L(found.course.title);
      active = "courses";
    } else { pageHome(); active = "home"; }

    loadImages();
    document.title = (title ? title + " — " : "") + "Robotism";
    $all("#navLinks a").forEach(function (a) {
      var on = a.getAttribute("data-page") === active;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });

    if (changed) {
      view.classList.remove("view-in");
      void view.offsetWidth;
      view.classList.add("view-in");
      window.scrollTo({ top: 0, behavior: "instant" });
      lastRoute = routeKey;
    }
  }

  window.addEventListener("hashchange", function () { closeMenu(); authMessage = ""; render(); });

  /* ---------------- الشريط العلوي ---------------- */
  var navLinks = document.getElementById("navLinks");
  var menuBtn = document.getElementById("menuBtn");
  var themeBtn = document.getElementById("themeBtn");

  function closeMenu() {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.innerHTML = icon("menu");
  }
  menuBtn.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.innerHTML = icon(open ? "x" : "menu");
  });
  navLinks.addEventListener("click", closeMenu);

  function renderChrome() {
    navLinks.innerHTML = [["home", "#/", "navHome"], ["courses", "#/courses", "navCourses"],
      ["about", "#/about", "navAbout"], ["account", "#/account", "navAccount"]].map(function (n) {
      return '<a data-page="' + n[0] + '" href="' + n[1] + '">' + esc(t(n[2])) + "</a>";
    }).join("");
    document.getElementById("footerTag").innerHTML = tagline();
    menuBtn.setAttribute("aria-label", lang === "ar" ? "القائمة" : "Menu");
    updateThemeButton();
  }
  function updateThemeButton() {
    var dark = root.dataset.theme !== "light";
    themeBtn.innerHTML = icon(dark ? "sun" : "moon");
    themeBtn.setAttribute("aria-label", lang === "ar" ? (dark ? "الوضع النهاري" : "الوضع الليلي") : (dark ? "Light mode" : "Dark mode"));
  }
  themeBtn.addEventListener("click", function () {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    save("robotism-theme", root.dataset.theme);
    updateThemeButton();
  });
  document.getElementById("langBtn").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    save("robotism-lang", lang);
    authMessage = "";
    renderChrome();
    render();
  });

  /* ---------------- التشغيل ---------------- */
  initBrand();
  closeMenu();
  renderChrome();
  render();
  initSupabase();
})();
