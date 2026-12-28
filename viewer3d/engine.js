/* Robotism 3D — محرك عام لعرض دائرة على بريد بورد. لا يحتوي أي بيانات دائرة.
   الاستخدام: Robotism3D.mount(element, data) ثم .destroy() */
(function () {
  "use strict";
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/+esm";
  var ORBIT_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js/+esm";
  var ROWS = { j: -5.5, i: -4.5, h: -3.5, g: -2.5, f: -1.5, e: 1.5, d: 2.5, c: 3.5, b: 4.5, a: 5.5 };
  var RAILS = { "T+": -9, "T-": -8, "B+": 8, "B-": 9 };
  var TOP = 0.02;
  var ROOM_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm";
  var BASE = ((document.currentScript && document.currentScript.src) || "./viewer3d/engine.js").replace(/engine\.js.*$/, "");
  var fxLoad = null;
  function loadFx() {
    return fxLoad || (fxLoad = new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = BASE + "fx.js";
      s.onload = ok;
      s.onerror = function () { fxLoad = null; s.remove(); fail(); };
      document.head.appendChild(s);
    }));
  }
  var UI = {
    ar: { loading: "جارٍ تحميل العرض…", noGl: "متصفحك لا يدعم WebGL، لذلك تعذّر عرض المجسم. جدول التوصيلات بالأسفل يحتوي المعلومات نفسها.",
      fail: "تعذّر تحميل مكتبة العرض. تأكد من الاتصال بالإنترنت ثم أغلق التبويب وافتحه من جديد.", reset: "إعادة ضبط الكاميرا", full: "ملء الشاشة",
      hint: "اسحب للتدوير · العجلة أو إصبعين للتكبير · الزر الأيمن للتحريك · مرّر أو المس فتحة أو سلكاً أو قطعة",
      draft: "عرض مبدئي: شكل القطع وترتيب بناتها لم يُطابَق بعد مع القطع الفعلية. لا توصّل اعتماداً على مواقع البنات هنا، واعتمد الأسماء المطبوعة على لوحتك.",
      plan: "أرقام الفتحات تخطيط مقترح.", table: "جدول التوصيلات", wire: "التوصيلة", from: "من", to: "إلى",
      hole: "فتحة", group: "متصلة كهربائياً", pins: "البنات" },
    en: { loading: "Loading the 3D view…", noGl: "Your browser does not support WebGL. The wiring table below has the same information.",
      fail: "Could not load the 3D library. Check your connection, then close and reopen this tab.", reset: "Reset camera", full: "Fullscreen",
      hint: "Drag to rotate · wheel or pinch to zoom · right-drag to pan · hover or tap a hole, wire or part",
      draft: "Draft view: part shapes and pin order have not been checked against the real parts yet. Do not wire by pin position here; use the labels printed on your boards.",
      plan: "Hole numbers are a proposed layout.", table: "Wiring table", wire: "Connection", from: "From", to: "To",
      hole: "Hole", group: "electrically connected", pins: "Pins" }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function railHas(col, cols) { return col >= 3 && col <= cols - 2 && (col - 3) % 6 !== 5; }

  /* عنوان الفتحة → {x, z, group} */
  function parseHole(id, cols) {
    var m = /^([a-j])(\d+)$/.exec(id);
    if (m && +m[2] >= 1 && +m[2] <= cols) return { id: id, col: +m[2], z: ROWS[m[1]], group: (ROWS[m[1]] < 0 ? "f-j:" : "a-e:") + m[2] };
    m = /^([TB][+-])(\d+)$/.exec(id);
    if (m && railHas(+m[2], cols)) return { id: id, col: +m[2], z: RAILS[m[1]], group: m[1], rail: m[1] };
    return null;
  }

  function mount(host, data, look) {
    look = look || {};
    var lang = document.documentElement.lang === "en" ? "en" : "ar";
    var t = UI[lang], L = function (o) { return o[lang] || o.ar; };
    var cols = data.board.cols, dead = false, cleanup = [];
    var cx = (cols + 1) / 2;
    var partById = {};
    data.parts.forEach(function (p) { partById[p.id] = p; });

    function label(ref) {
      var k = ref.split(":");
      if (k.length === 2) return partById[k[0]].title + " " + k[1];
      var names = [];
      var h = parseHole(ref, cols);
      data.parts.forEach(function (p) {
        Object.keys(p.pins).forEach(function (n) {
          if (parseHole(p.pins[n], cols).group === h.group) names.push(p.title + " " + n);
        });
      });
      return ref + (h.rail ? " (" + L(data.rails[h.rail]) + ")" : names.length ? " (" + names.join(", ") + ")" : "");
    }

    var rows = data.wires.map(function (w) {
      return '<tr data-w="' + w.id + '"><td><i style="background:' + w.color + '"></i>' + esc(L(w.name)) +
        '</td><td dir="ltr">' + esc(label(w.from)) + '</td><td dir="ltr">' + esc(label(w.to)) + "</td></tr>";
    }).join("");
    host.innerHTML =
      (data.partsVerified ? "" : '<p class="v3d-warn">' + esc(look.warning ? L(look.warning) : t.draft) + "</p>") +
      '<div class="v3d-stage"><div class="v3d-msg" role="status">' + esc(t.loading) + '</div><div class="v3d-tip" hidden></div>' +
      '<div class="v3d-tools"><button type="button" class="btn" data-v="reset">' + esc(t.reset) + '</button><button type="button" class="btn" data-v="full">' + esc(t.full) + "</button></div></div>" +
      '<p class="v3d-hint">' + esc(t.hint) + " — " + esc(t.plan) + "</p>" +
      '<div class="v3d-legend">' + data.legend.map(function (l) { return '<span><i style="background:' + l[0] + '"></i>' + esc(L(l[1])) + "</span>"; }).join("") + "</div>" +
      '<details class="v3d-table"><summary>' + esc(t.table) + "</summary><div><table><thead><tr><th>" + esc(t.wire) + "</th><th>" + esc(t.from) + "</th><th>" + esc(t.to) + "</th></tr></thead><tbody>" + rows + "</tbody></table></div></details>";

    var stage = host.querySelector(".v3d-stage"), msg = host.querySelector(".v3d-msg"), tip = host.querySelector(".v3d-tip");
    var api = { destroy: function () { dead = true; cleanup.reverse().forEach(function (f) { f(); }); cleanup = []; host.innerHTML = ""; } };

    function fail(text) { msg.textContent = text; msg.hidden = false; host.querySelector(".v3d-tools").hidden = true; host.querySelector("details").open = true; }
    var probe = document.createElement("canvas");
    var gl = probe.getContext("webgl2");
    if (!gl) { fail(t.noGl); return api; }
    var lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();

    Promise.all([import(THREE_URL), import(ORBIT_URL), import(ROOM_URL), loadFx()]).then(function (mods) {
      if (!dead) build(mods[0], mods[1].OrbitControls, mods[2].RoomEnvironment);
    }).catch(function (e) { if (!dead) { console.error(e); fail(t.fail); } });

    function build(T, OrbitControls, Room) {
      var fx = null, textSpin = 0, decals = [], wireMeshes = {}, curves = {};
      var renderer;
      try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { fail(t.noGl); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      stage.prepend(renderer.domElement);
      msg.hidden = true;
      var aniso = renderer.capabilities.getMaxAnisotropy();
      var scene = new T.Scene();
      var camera = new T.PerspectiveCamera(36, 1, 0.5, 600);
      var controls = new OrbitControls(camera, renderer.domElement);
      controls.maxPolarAngle = Math.PI * 0.47;
      controls.minDistance = 8;
      controls.maxDistance = 220;
      controls.enableDamping = true;
      scene.add(new T.HemisphereLight(0xffffff, 0x445066, 2.1));
      var sun = new T.DirectionalLight(0xffffff, 1.3);
      sun.position.set(-20, 50, 30);
      scene.add(sun);

      var dirty = true;
      function touch() { dirty = true; }
      function X(col) { return col - cx; }
      function mat(color) { return new T.MeshStandardMaterial({ color: color, roughness: 0.65, metalness: 0.05 }); }
      function mesh(geo, material, x, y, z, parent) {
        var m = new T.Mesh(geo, material);
        m.position.set(x, y, z);
        (parent || scene).add(m);
        return m;
      }
      /* لوحة نصية حادة: canvas بدقة عالية فوق سطح أفقي */
      function decal(w, d, px, draw) {
        var c = document.createElement("canvas");
        px = Math.min(px, 4096 / Math.max(w, d));
        c.width = Math.round(w * px);
        c.height = Math.round(d * px);
        var g = c.getContext("2d");
        g.scale(px, px);
        g.textAlign = "center";
        g.textBaseline = "middle";
        draw(g);
        var tex = new T.CanvasTexture(c);
        decals.push(function () {
          g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();
          g.save(); draw(g); g.restore();
          tex.needsUpdate = true;
        });
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = aniso;
        var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
        m.rotation.x = -Math.PI / 2;
        scene.add(m);
        return m;
      }
      function text(g, str, x, y, size, color, turn) {
        g.save();
        g.translate(x, y);
        /* textSpin = اتجاه الكاميرا مقرّباً لأرباع الدورة، حتى لا تنقلب الكتابة */
        if (turn) g.rotate(textSpin === 2 || textSpin === -1 ? Math.PI / 2 : -Math.PI / 2);
        else g.rotate(-textSpin * Math.PI / 2);
        /* خط بحجم 100 ثم تصغير: يتفادى تقريب المتصفح للأحجام الصغيرة */
        g.scale(size / 100, size / 100);
        g.font = "700 100px 'Space Grotesk', system-ui, sans-serif";
        g.fillStyle = color;
        g.fillText(str, 0, 0);
        g.restore();
      }

      /* ---- البريد بورد ---- */
      var bw = cols + 3, bd = 22;
      var boardBox = mesh(new T.BoxGeometry(bw, 1.4, bd), mat("#e9e7e0"), 0, -0.72, 0);
      var channel = mesh(new T.BoxGeometry(bw - 1.6, 0.04, 1.3), mat("#b9b6ad"), 0, -0.005, 0);
      var holes = [];
      var r, c;
      Object.keys(ROWS).forEach(function (row) { for (c = 1; c <= cols; c++) holes.push(parseHole(row + c, cols)); });
      Object.keys(RAILS).forEach(function (rail) { for (c = 1; c <= cols; c++) if (railHas(c, cols)) holes.push(parseHole(rail + c, cols)); });
      var holeColor = new T.Color("#3b3e45"), hiColor = new T.Color("#E51D26");
      var holeMesh = new T.InstancedMesh(new T.BoxGeometry(0.46, 0.06, 0.46), new T.MeshBasicMaterial(), holes.length);
      var mx = new T.Matrix4();
      holes.forEach(function (h, i) {
        holeMesh.setMatrixAt(i, mx.makeTranslation(X(h.col), 0, h.z));
        holeMesh.setColorAt(i, holeColor);
      });
      scene.add(holeMesh);
      var boardText = decal(bw, bd, 31, function (g) {
        g.translate(bw / 2 - cx, bd / 2);
        [["T+", -9.75, "#D61A22"], ["T-", -7.25, "#1F6FD1"], ["B+", 7.25, "#D61A22"], ["B-", 9.75, "#1F6FD1"]].forEach(function (l) {
          g.fillStyle = l[2];
          g.fillRect(2, l[1] - 0.07, cols - 3, 0.14);
          text(g, l[0].charAt(1) === "+" ? "+" : "−", 0.7, RAILS[l[0]], 1, l[2]);
          text(g, l[0].charAt(1) === "+" ? "+" : "−", cols + 0.3, RAILS[l[0]], 1, l[2]);
        });
        for (r in ROWS) { text(g, r, -0.1, ROWS[r], 0.75, "#555a63"); text(g, r, cols + 1.1, ROWS[r], 0.75, "#555a63"); }
        for (c = 1; c <= cols; c++) if (c === 1 || c % 5 === 0) { text(g, c, c, -6.45, 0.7, "#555a63"); text(g, c, c, 6.45, 0.7, "#555a63"); }
      });
      boardText.position.set(0, TOP, 0);

      /* ---- القطع ---- */
      var pickables = [], partGroups = {};
      data.parts.forEach(function (p) {
        var b = p.body, group = new T.Group();
        scene.add(group);
        partGroups[p.id] = group;
        var geo = b.shape === "round" ? new T.CylinderGeometry(b.w / 2, b.w / 2, b.h, 48) : new T.BoxGeometry(b.w, b.h, b.d);
        var body = mesh(geo, mat(b.color), X(b.x), b.y + b.h / 2, b.z, group);
        if (b.shape === "round") body.scale.z = b.d / b.w;
        p.features.forEach(function (f) {
          var fg = f.r ? new T.CylinderGeometry(f.r, f.r, f.h, 32) : new T.BoxGeometry(f.w, f.h, f.d);
          mesh(fg, mat(f.color), X(f.x), b.y + b.h + f.h / 2, f.z, group);
        });
        Object.keys(p.pins).forEach(function (n) {
          var h = parseHole(p.pins[n], cols);
          mesh(new T.BoxGeometry(0.24, b.y + 0.3, 0.24), mat("#d9b65c"), X(h.col), (b.y - 0.3) / 2 + 0.1, h.z, group);
          mesh(new T.CylinderGeometry(0.3, 0.3, 0.14, 16), mat("#d9b65c"), X(h.col), b.y + b.h + 0.03, h.z, group);
        });
        Object.keys(p.terminals || {}).forEach(function (n) {
          var q = p.terminals[n];
          mesh(new T.CylinderGeometry(0.4, 0.4, 0.3, 16), mat("#d9b65c"), X(q.x), q.y, q.z, group);
        });
        /* الكتابة: اسم القطعة وأسماء البنات على السطح العلوي */
        var tall = b.y + b.h;
        var face = decal(b.w, b.d, 90, function (g) {
          var lx = function (col) { return col - b.x + b.w / 2; }, lz = function (z) { return z - b.z + b.d / 2; };
          Object.keys(p.pins).forEach(function (n) {
            var h = parseHole(p.pins[n], cols), dir = h.z > b.z ? -1 : 1;
            text(g, n, lx(h.col), lz(h.z) + dir * (0.45 + n.length * 0.18), 0.62, b.ink, true);
          });
          Object.keys(p.terminals || {}).forEach(function (n) {
            var q = p.terminals[n], side = q.x < b.x - b.w / 3 ? 1.1 : 0;
            text(g, n === "-" ? "−" : n, lx(q.x) + side, lz(q.z) + (side ? 0 : -1.25), 1.1, b.ink);
          });
        });
        face.position.set(X(b.x), tall + 0.02, b.z);
        group.add(face);
        var name = decal(Math.max(5, p.title.length * 0.75), 1.3, 90, function (g) {
          var w = Math.max(5, p.title.length * 0.75);
          g.fillStyle = "#0D0F13";
          g.fillRect(0, 0, w, 1.3);
          text(g, p.title, w / 2, 0.68, 0.9, "#ffffff");
        });
        name.position.set(X(b.x), 0.05, p.pins && Object.keys(p.pins).length ? (b.z > 5 ? b.z + b.d / 2 + 1.4 : -11.9) : b.z + b.d / 2 + 1.4);
        name.userData.nameTag = true;
        group.add(name);
        group.userData = { kind: "part", part: p };
        pickables.push(group);
      });

      /* ---- الأسلاك ---- */
      function end(ref) {
        var k = ref.split(":");
        if (k.length === 2) { var q = partById[k[0]].terminals[k[1]]; return new T.Vector3(X(q.x), q.y, q.z); }
        var h = parseHole(ref, cols);
        return new T.Vector3(X(h.col), 0, h.z);
      }
      var wires = {};
      data.wires.forEach(function (w) {
        var a = end(w.from), b = end(w.to), top = Math.max(a.y, b.y, w.h);
        function at(f, y) { var v = a.clone().lerp(b, f); v.y = y; return v; }
        var pts = [a, at(0.015, a.y + (top - a.y) * 0.7), at(0.12, top), at(0.5, top + 0.2), at(0.88, top), at(0.985, b.y + (top - b.y) * 0.7), b];
        var curve = new T.CatmullRomCurve3(pts, false, "centripetal");
        var material = mat(w.color);
        var m = mesh(new T.TubeGeometry(curve, 120, 0.17, 10, false), material, 0, 0, 0);
        [a, b].forEach(function (v) { mesh(new T.BoxGeometry(0.5, 0.55, 0.5), material, v.x, v.y + 0.25, v.z, m); });
        /* أنبوب غير مرئي أعرض لتسهيل اللمس */
        var fat = mesh(new T.TubeGeometry(curve, 60, 0.45, 6, false), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0);
        fat.userData = { kind: "wire", wire: w };
        pickables.push(fat);
        wires[w.id] = m;
        wireMeshes[w.id] = m;
        curves[w.id] = curve;
      });

      /* ---- التمييز والتلميح ---- */
      function highlight(groups, wireIds, partId) {
        holes.forEach(function (h, i) { holeMesh.setColorAt(i, groups[h.group] ? hiColor : holeColor); });
        holeMesh.instanceColor.needsUpdate = true;
        Object.keys(wires).forEach(function (id) {
          var m = wires[id].material;
          m.emissive.set(wireIds[id] ? m.color : "#000000");
          m.emissiveIntensity = wireIds[id] ? 0.45 : 0;
        });
        fx.highlight(wireIds, partId);
        touch();
      }
      function show(html, x, y) {
        if (fx && fx.inspecting()) html = "";
        tip.hidden = !html;
        if (!html) return;
        tip.innerHTML = html;
        var w = stage.clientWidth, hh = stage.clientHeight;
        tip.style.left = Math.max(6, Math.min(x + 14, w - tip.offsetWidth - 6)) + "px";
        tip.style.top = Math.max(6, Math.min(y + 14, hh - tip.offsetHeight - 6)) + "px";
      }
      function code(s) { return '<bdi dir="ltr">' + esc(s) + "</bdi>"; }
      function select(obj, x, y) {
        var groups = {}, ids = {}, partId = null, html = "";
        if (obj && obj.kind === "wire") {
          var w = obj.wire;
          ids[w.id] = true;
          [w.from, w.to].forEach(function (ref) { var h = parseHole(ref, cols); if (h) groups[h.group] = true; });
          html = "<strong>" + esc(L(w.name)) + "</strong>" + esc(t.from) + " " + code(label(w.from)) + "<br>" + esc(t.to) + " " + code(label(w.to));
        } else if (obj && obj.kind === "hole") {
          var h = obj.hole;
          groups[h.group] = true;
          data.wires.forEach(function (w) {
            [w.from, w.to].forEach(function (ref) { var o = parseHole(ref, cols); if (o && o.group === h.group) ids[w.id] = true; });
          });
          html = "<strong>" + esc(t.hole) + " " + code(h.id) + "</strong>" + esc(t.group) + ": " +
            (h.rail ? esc(L(data.rails[h.rail])) : code((h.z < 0 ? "f–j / " : "a–e / ") + h.col));
        } else if (obj && obj.kind === "part") {
          var p = obj.part;
          partId = p.id;
          data.wires.forEach(function (w) { if (w.part === p.id) ids[w.id] = true; });
          var list = Object.keys(p.pins).map(function (n) { return n + "→" + p.pins[n]; });
          html = "<strong>" + esc(L(p.name)) + "</strong>" + (list.length ? esc(t.pins) + ": " + code(list.join("  ")) : "");
        }
        highlight(groups, ids, partId);
        show(html, x, y);
      }

      var ray = new T.Raycaster(), ndc = new T.Vector2();
      function pick(e, click) {
        var r = renderer.domElement.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        ndc.set(x / r.width * 2 - 1, -(y / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        var hit = ray.intersectObjects(pickables.concat([holeMesh]), true)[0], obj = null;
        if (hit && hit.object === holeMesh) obj = { kind: "hole", hole: holes[hit.instanceId] };
        else if (hit) {
          var o = hit.object;
          while (o && !o.userData.kind) o = o.parent;
          if (o) obj = o.userData;
        }
        if (click && obj && obj.kind === "part") { select(null); fx.inspect(obj.part); return; }
        if (!fx.inspecting()) select(obj, x, y);
      }
      var down = null;
      function on(el, type, fn) { el.addEventListener(type, fn); cleanup.push(function () { el.removeEventListener(type, fn); }); }
      var cv = renderer.domElement;
      on(cv, "pointerdown", function (e) { down = [e.clientX, e.clientY]; show(""); });
      on(cv, "pointerup", function (e) { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) pick(e, true); down = null; });
      on(cv, "pointermove", function (e) { if (!down && e.pointerType === "mouse") pick(e); });
      on(cv, "pointerleave", function () { show(""); });
      on(cv, "webglcontextlost", function (e) { e.preventDefault(); if (!dead) fail(t.fail); });
      on(host.querySelector("tbody"), "click", function (e) {
        var tr = e.target.closest("tr");
        if (!tr) return;
        fx.close();
        select({ kind: "wire", wire: data.wires.filter(function (w) { return w.id === tr.getAttribute("data-w"); })[0] }, 8, 8);
        stage.scrollIntoView({ block: "nearest" });
      });

      /* ---- الكاميرا ---- */
      var target = new T.Vector3(5, 0, -0.5);
      function reset() {
        var a = stage.clientWidth / stage.clientHeight;
        /* مسافة تكفي لإظهار اللوحة والسماعة */
        var half = Math.tan(camera.fov * Math.PI / 360);
        controls.target.copy(target);
        if (a < 0.85) {
          /* شاشة طولية: انظر على طول اللوحة حتى تملأ الارتفاع */
          var d = Math.max(40 / half, 13 / (half * a));
          camera.position.set(target.x - d * 0.5, d * 0.87, target.z);
        } else {
          var dist = Math.max(43 / (half * a), 18 / half);
          camera.position.set(target.x, dist * 0.84, target.z + dist * 0.54);
        }
        controls.update();
        touch();
      }
      function resize() {
        var w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        touch();
      }
      var boardParts = [boardBox, channel, boardText, holeMesh];
      fx = window.Robotism3DFx({ T: T, Room: Room, renderer: renderer, scene: scene, camera: camera, controls: controls, stage: stage,
        data: data, look: look, lang: lang, L: L, X: X, cols: cols, partGroups: partGroups, wireMeshes: wireMeshes, curves: curves,
        boardBox: boardBox, boardParts: boardParts, parseHole: parseHole, label: label, touch: touch });
      var ro = new ResizeObserver(resize);
      ro.observe(stage);
      resize();
      reset();
      controls.addEventListener("change", touch);
      on(host.querySelector('[data-v="reset"]'), "click", function () { fx.close(); setTimeout(function () { if (!dead) reset(); }, 950); select(null); });
      var full = host.querySelector('[data-v="full"]');
      if (!stage.requestFullscreen) full.hidden = true;
      on(full, "click", function () { if (document.fullscreenElement === stage) document.exitFullscreen(); else stage.requestFullscreen(); });

      var raf = requestAnimationFrame(function loop() {
        raf = requestAnimationFrame(loop);
        if (fx.paused()) return;
        var moving = fx.frame(performance.now());
        var turned = controls.enabled && controls.update();
        var q = Math.round(controls.getAzimuthalAngle() / (Math.PI / 2));
        if (q === -2) q = 2;
        if (q !== textSpin) { textSpin = q; decals.forEach(function (f) { f(); }); dirty = true; }
        if (turned || moving || dirty) { dirty = false; renderer.render(scene, camera); fx.after(); }
      });
      if (document.fonts) document.fonts.ready.then(touch);
      cleanup.push(function () {
        cancelAnimationFrame(raf);
        fx.destroy();
        ro.disconnect();
        controls.dispose();
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        });
        holeMesh.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      });
      stage.setAttribute("data-ready", "1");
    }
    return api;
  }

  window.Robotism3D = { mount: mount, parseHole: parseHole };
})();
