/* Robotism 3D — طبقة العرض: استوديو، مجسمات، تأشير، نبضات، ووضع الفحص. لا تحتوي بيانات دائرة. */
(function () {
  "use strict";
  var UI = {
    ar: { close: "إغلاق الفحص", pin: "البن", to: "متصل مع", job: "الوظيفة", none: "بدون توصيل", spin: "اسحب القطعة لتوقف دورانها وتحركها بيدك" },
    en: { close: "Close inspect", pin: "Pin", to: "Connected to", job: "Role", none: "Not connected", spin: "Drag to stop the rotation and look around" }
  };
  var LIFT = 9;

  window.Robotism3DFx = function (c) {
    var T = c.T, scene = c.scene, camera = c.camera, controls = c.controls, stage = c.stage, data = c.data, look = c.look;
    var u = UI[c.lang], L = c.L, X = c.X, cols = c.cols;
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var off = [], V = function (x, y, z) { return new T.Vector3(x, y, z); };
    function on(el, type, fn) { el.addEventListener(type, fn); off.push(function () { el.removeEventListener(type, fn); }); }

    /* ---- البيئة والإضاءة (PMREM من غرفة مبنية برمجياً، بدون ملفات خارجية) ---- */
    var pm = new T.PMREMGenerator(c.renderer), room = new c.Room(), envRT = pm.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;
    pm.dispose();
    room.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    scene.children.forEach(function (o) {
      if (o.isHemisphereLight) o.intensity = 0.9;
      if (o.isDirectionalLight) o.intensity = 1.5;
    });
    var fill = new T.DirectionalLight(0x9fb6ff, 0.55); fill.position.set(40, 18, 20); scene.add(fill);
    var rim = new T.DirectionalLight(0xff6a70, 0.6); rim.position.set(10, 14, -45); scene.add(rim);

    function canvasTex(w, h, draw) {
      var cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      draw(cv.getContext("2d"));
      var t = new T.CanvasTexture(cv);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }
    function flat(w, d, tex, x, y, z) {
      var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      m.renderOrder = -1;
      scene.add(m);
      return m;
    }
    /* شبكة أرضية تتلاشى عند الأطراف */
    flat(220, 220, canvasTex(1024, 1024, function (g) {
      g.strokeStyle = "rgba(150,170,205,.2)";
      for (var i = 0; i <= 1024; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
      var r = g.createRadialGradient(512, 512, 60, 512, 512, 500);
      r.addColorStop(0, "#000"); r.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = r; g.fillRect(0, 0, 1024, 1024);
    }), 5, -1.5, 0);
    /* ظل تلامس مرسوم مرة واحدة (بدون ظلال ديناميكية) */
    function shadow(x, z, w, d) {
      flat(w * 1.3, d * 1.5, canvasTex(512, 256, function (g) {
        g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 40; g.shadowOffsetX = 1000;
        g.fillStyle = "#000";
        g.fillRect(-1000 + 512 * 0.115, 256 * 0.167, 512 * 0.77, 256 * 0.667);
      }), x, -1.45, z + 0.8);
    }
    shadow(0, 0, cols + 3, 22);

    /* لوحة بحواف مشطوفة */
    function rounded(w, h, d, r, bevel) {
      var s = new T.Shape(), x = w / 2 - bevel, y = d / 2 - bevel;
      r = Math.min(r, x, y);
      s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
      s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y);
      s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
      var g = new T.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 });
      g.rotateX(-Math.PI / 2);
      g.translate(0, -(h / 2 - bevel), 0);
      return g;
    }
    c.boardBox.geometry.dispose();
    c.boardBox.geometry = rounded(cols + 3, 1.4, 22, 0.8, 0.22);

    /* ---- المجسمات ---- */
    function std(color, metal, rough) { return new T.MeshStandardMaterial({ color: color, metalness: metal || 0, roughness: rough === undefined ? 0.55 : rough }); }
    function add(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; }
    function box(w, h, d) { return new T.BoxGeometry(w, h, d); }
    function cyl(r, h, n) { return new T.CylinderGeometry(r, r, h, n || 32); }
    function ring(g, r, tube, color, x, y, z, arc, spin) {
      var m = add(g, new T.TorusGeometry(r, tube, 8, 48, arc || Math.PI * 2), std(color, 1, 0.3), x, y, z);
      m.rotation.set(-Math.PI / 2, 0, spin || 0);
      return m;
    }

    var parts = data.parts.map(function (p) {
      var b = p.body, lk = (look.parts || {})[p.id] || {}, g = c.partGroups[p.id], x = X(b.x), top = b.y + b.h;
      var body = g.children[0], features = g.children.slice(1, 1 + p.features.length);
      var pinX = Object.keys(p.pins).map(function (n) { return c.parseHole(p.pins[n], cols); });
      if (lk.color) body.material.color.set(lk.color);
      g.children.forEach(function (o) { if (o.userData.nameTag) o.visible = false; });
      if (lk.header) pinX.forEach(function (h) { add(g, box(0.86, 0.6, 0.86), std(lk.header), X(h.col), b.y - 0.3, h.z); });

      if (lk.type === "mcu") {
        body.geometry.dispose(); body.geometry = rounded(b.w, b.h, b.d, 0.5, 0.08);
        features.forEach(function (f, i) {
          f.material.color.set(i ? "#d7d9dc" : "#c9ced6");
          f.material.metalness = 0.95; f.material.roughness = i ? 0.45 : 0.25;
          var d = p.features[i];
          f.geometry.dispose(); f.geometry = rounded(d.w, d.h, d.d, 0.35, 0.12);
        });
      } else if (lk.type === "mic") {
        ring(g, b.w / 2 - 0.35, 0.09, "#d9b65c", x, top + 0.02, b.z, 2.3, 0.4);
        ring(g, b.w / 2 - 0.35, 0.09, "#d9b65c", x, top + 0.02, b.z, 2.3, 0.4 + Math.PI);
        add(g, box(1.2, 0.5, 1.2), std("#cfd3d8", 0.9, 0.3), x, top + 0.25, b.z);
        add(g, cyl(0.18, 0.04), std("#15171c"), x, top + 0.52, b.z);
      } else if (lk.type === "amp") {
        features.forEach(function (f) { f.visible = false; });
        body.geometry.dispose(); body.geometry = rounded(b.w, b.h, b.d, 0.5, 0.08);
        add(g, box(1.1, 0.3, 1.1), std("#111216", 0.2), x, top + 0.15, b.z - 0.6);
        [[-2.4, 0.2], [2.4, 0.2], [-1.4, 1.2], [1.4, 1.2]].forEach(function (s) { add(g, box(0.45, 0.22, 0.8), std("#b98e55", 0.4), x + s[0], top + 0.11, b.z + s[1] - 1.2); });
        Object.keys(p.terminals).forEach(function (n) { var q = p.terminals[n]; add(g, cyl(0.22, q.y - top, 12), std("#d9b65c", 1, 0.3), X(q.x), (q.y + top) / 2, q.z); ring(g, 0.55, 0.11, "#d9b65c", X(q.x), top + 0.05, q.z); });
        [-1, 1].forEach(function (s) { ring(g, 0.55, 0.13, "#d9b65c", x + s * (b.w / 2 - 0.9), top + 0.03, b.z - b.d / 2 + 0.9); });
      } else if (lk.type === "pot") {
        body.visible = false;
        features.forEach(function (f) { f.visible = false; });
        var f0 = p.features[0], sz = f0.z;
        var r = Math.min(b.w, b.d) / 2;
        body.geometry.dispose(); body.geometry = new T.CylinderGeometry(r, r, b.h, 40); /* للإطار المضيء */
        add(g, cyl(r, b.h * 0.3, 40), std("#2a1d18", 0.1, 0.6), x, b.y + b.h * 0.15, b.z);
        add(g, cyl(r * 0.98, b.h * 0.7, 40), std("#a9ad9a", 0.95, 0.32), x, b.y + b.h * 0.65, b.z);
        add(g, cyl(f0.r * 1.15, 0.45, 6), std("#c6c2a4", 1, 0.28), x, top + 0.22, sz - 0.4);
        add(g, cyl(f0.r * 0.72, 1.1, 24), std("#b9bdc4", 1, 0.3), x, top + 0.9, sz - 0.4);
        [-1, 1].forEach(function (s) {
          var half = new T.CylinderGeometry(f0.r * 0.55, f0.r * 0.55, 2.4, 20, 1, false, s > 0 ? 0.12 : Math.PI + 0.12, Math.PI - 0.24);
          add(g, half, std("#8d929a", 1, 0.38), x + s * 0.06, top + 2.6, sz - 0.4);
        });
        pinX.forEach(function (h) { add(g, box(0.55, 0.14, Math.abs(b.z - b.d / 2 - h.z) + 0.8), std("#d5d8dd", 1, 0.3), X(h.col), b.y + 0.05, (h.z + b.z - b.d / 2 + 0.4) / 2); });
      } else if (lk.type === "speaker") {
        body.geometry.dispose(); body.geometry = rounded(b.w, b.h, b.d, 1.2, 0.3);
        body.material.roughness = 0.7;
        features.forEach(function (f) { f.visible = false; });
        var f1 = p.features[0], fx = X(f1.x), rad = f1.r;
        var sur = ring(g, rad * 0.86, 0.6, "#0d0e11", fx, top + 0.05, f1.z);
        sur.scale.set(0.78, 1.25, 1); sur.material.metalness = 0.1; sur.material.roughness = 0.8;
        add(g, cyl(rad * 0.72, 0.16, 48), std("#24272d", 0.2, 0.6), fx, top + 0.1, f1.z).scale.set(0.82, 1, 1.25);
        add(g, new T.SphereGeometry(rad * 0.45, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std("#3a3f48", 0.55, 0.3), fx, top + 0.15, f1.z).scale.set(1, 0.55, 1);
        ring(g, rad * 0.46, 0.14, "#5a606b", fx, top + 0.2, f1.z);
        [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (s) { ring(g, 0.55, 0.16, "#70757e", x + sx * (b.w / 2 - 1.1), top + 0.03, b.z + s * (b.d / 2 - 1.1)); }); });
        shadow(x, b.z, b.w, b.d);
      }

      var pivot = new T.Group();
      scene.add(pivot);
      pivot.position.set(x, 0, b.z);
      g.position.set(-x, 0, -b.z);
      pivot.add(g);

      var edges = new T.LineSegments(new T.EdgesGeometry(body.geometry, 35), new T.LineBasicMaterial({ color: 0x8cc4ff, transparent: true, opacity: 0, depthWrite: false }));
      edges.position.copy(body.position);
      edges.scale.copy(body.scale).multiplyScalar(1.025);
      g.add(edges);

      var tag = document.createElement("span");
      tag.className = "v3d-name";
      tag.dir = "ltr";
      tag.textContent = p.title;
      stage.appendChild(tag);

      /* البنات: للشارات وخطوط الإرشاد */
      var pins = Object.keys(p.pins).map(function (n) {
        var h = c.parseHole(p.pins[n], cols);
        return { n: n, group: h.group, hole: V(X(h.col), 0.05, h.z), rel: V(X(h.col) - x, top + 0.15, h.z - b.z) };
      }).concat(Object.keys(p.terminals || {}).map(function (n) {
        var q = p.terminals[n];
        return { n: n === "-" ? "−" : n, term: p.id + ":" + n, rel: V(X(q.x) - x, q.y + 0.15, q.z - b.z) };
      }));
      return { p: p, look: lk, g: g, pivot: pivot, edges: edges, tag: tag, pins: pins, mats: collect(g, edges), f: 1, lift: 0 };
    });

    function collect(root, skip) {
      var seen = [];
      root.traverse(function (o) {
        if (o === skip || !o.material || seen.some(function (s) { return s.m === o.material; })) return;
        seen.push({ m: o.material, o: o.material.opacity, t: o.material.transparent, d: o.material.depthWrite });
      });
      return seen;
    }
    function fade(list, f) {
      list.forEach(function (s) {
        var tr = s.t || f < 0.99;
        if (s.m.transparent !== tr) { s.m.transparent = tr; s.m.needsUpdate = true; }
        s.m.opacity = s.o * f;
        s.m.depthWrite = s.d && f > 0.9;
      });
    }
    function touches(w, part) {
      return [w.from, w.to].some(function (ref) {
        var h = c.parseHole(ref, cols);
        return h ? part.pins.some(function (q) { return q.group === h.group; }) : ref.indexOf(part.p.id + ":") === 0;
      });
    }

    var wires = data.wires.map(function (w) {
      var mesh = c.wireMeshes[w.id], curve = c.curves[w.id];
      mesh.material.roughness = 0.38;
      return { w: w, mesh: mesh, mats: collect(mesh), f: 1, pts: curve.getSpacedPoints(80) };
    });
    var boardMats = [];
    c.boardParts.forEach(function (o) { boardMats = boardMats.concat(collect(o)); });
    var boardF = 1;

    /* ---- النبضات الضوئية ---- */
    function dot() {
      return canvasTex(64, 64, function (g) {
        var r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "#fff"); r.addColorStop(0.35, "rgba(255,255,255,.85)"); r.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      });
    }
    var dotTex = dot(), PER = 4;
    function cloud(n, size, blend) {
      var geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3), 3));
      var pts = new T.Points(geo, new T.PointsMaterial({ size: size, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: blend }));
      pts.frustumCulled = false;
      scene.add(pts);
      return pts;
    }
    var pulses = cloud(wires.length * PER, 1.15, T.AdditiveBlending);
    pulses.geometry.setDrawRange(0, 0);

    /* ---- الوشاح المنقّط ---- */
    var N = 320, aura = cloud(N, 0.34, T.NormalBlending), seeds = [];
    aura.visible = false;
    for (var i = 0; i < N; i++) seeds.push({ u: (i % 80) / 79, v: Math.floor(i / 80) / 3 });
    var red = new T.Color("#E51D26"), pale = new T.Color("#F7F8FA");
    for (i = 0; i < N; i++) (seeds[i].v > 0.66 || i % 11 === 0 ? red : pale).toArray(aura.geometry.attributes.color.array, i * 3);

    var guides = null;

    /* ---- واجهة الفحص ---- */
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "v3d-leads");
    stage.appendChild(svg);
    var badges = document.createElement("div");
    badges.className = "v3d-badges";
    badges.dir = "ltr";
    stage.appendChild(badges);
    var card = document.createElement("aside");
    card.className = "v3d-card";
    card.dir = c.lang === "ar" ? "rtl" : "ltr";
    card.hidden = true;
    stage.after(card);
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "btn primary v3d-close";
    closeBtn.textContent = "✕ " + u.close;
    closeBtn.hidden = true;
    stage.appendChild(closeBtn);

    var cur = null, hover = null, active = {}, dimOthers = false, tween = null, saved = null, spin = false, shift = 0;
    var visible = true, last = performance.now(), clock = 0;

    function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
    /* كل صف مأخوذ من ملف البيانات: الوصلات التي تلمس هذا البن */
    function connections(part, pin) {
      var out = [];
      data.wires.forEach(function (w) {
        [[w.from, w.to], [w.to, w.from]].forEach(function (e) {
          var h = c.parseHole(e[0], cols);
          if (pin.term ? e[0] === pin.term : h && h.group === pin.group) out.push({ to: c.label(e[1]), job: L(w.name) });
        });
      });
      return out;
    }
    function fillCard(part) {
      var rows = part.pins.map(function (q) {
        var list = connections(part, q);
        return "<li" + (list.length ? "" : ' class="idle"') + '><b dir="ltr">' + esc(q.n) + "</b><div>" +
          (list.length ? list.map(function (k) { return '<bdi dir="ltr">' + esc(k.to) + "</bdi><small>" + esc(k.job) + "</small>"; }).join("") : "<small>" + u.none + "</small>") + "</div></li>";
      }).join("");
      card.innerHTML = "<h4>" + esc(L(part.p.name)) + "</h4>" + (part.look.blurb ? "<p>" + esc(L(part.look.blurb)) + "</p>" : "") +
        '<div class="v3d-cols">' + u.pin + " ← " + u.to + " ← " + u.job + "</div><ul>" + rows + "</ul><small>" + u.spin + "</small>";
      card.scrollTop = 0;
    }

    function fly(pos, target, shiftTo, done) {
      controls.enabled = false;
      tween = { t0: performance.now(), dur: still ? 1 : 900, p0: camera.position.clone(), p1: pos, a0: controls.target.clone(), a1: target, s0: shift, s1: shiftTo, done: done };
    }
    function wide() { return stage.clientWidth >= 620; }

    function inspect(p) {
      var part = parts.filter(function (q) { return q.p.id === p.id; })[0];
      if (!part || (cur === part)) return;
      if (!cur) saved = { p: camera.position.clone(), a: controls.target.clone() };
      cur = part;
      hover = null;
      var b = part.p.body, size = Math.max(b.w, b.d, 7), half = Math.tan(camera.fov * Math.PI / 360);
      var cardW = wide() ? 290 : 0, aspect = Math.max(0.3, (stage.clientWidth - cardW) / stage.clientHeight);
      var dist = Math.max(size * 0.95 / half, size * 0.95 / (half * aspect));
      var target = V(X(b.x), LIFT + b.y, b.z);
      fly(V(target.x, target.y + dist * 0.64, target.z + dist * 0.77), target, cardW / 2);
      spin = !still;
      active = {};
      data.wires.forEach(function (w) { if (touches(w, part)) active[w.id] = true; });
      fillCard(part);
      card.hidden = false;
      closeBtn.hidden = false;
      stage.classList.add("inspecting");

      if (guides) { scene.remove(guides); guides.geometry.dispose(); guides.material.dispose(); }
      var n = part.pins.filter(function (q) { return q.hole; }).length;
      var geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(Math.max(n, 1) * 6), 3));
      guides = new T.LineSegments(geo, new T.LineDashedMaterial({ color: 0x9fb0cc, dashSize: 0.45, gapSize: 0.35, transparent: true, opacity: 0.75 }));
      guides.frustumCulled = false;
      scene.add(guides);
      badges.innerHTML = part.pins.map(function (q) { return "<span>" + esc(q.n) + "</span>"; }).join("");
      svg.innerHTML = part.pins.map(function () { return "<line/><circle r='2.5'/>"; }).join("");
      aura.visible = true;
    }
    function close() {
      if (!cur) return;
      cur = null;
      spin = false;
      active = {};
      card.hidden = true;
      closeBtn.hidden = true;
      stage.classList.remove("inspecting");
      badges.innerHTML = "";
      svg.innerHTML = "";
      aura.visible = false;
      if (guides) { scene.remove(guides); guides.geometry.dispose(); guides.material.dispose(); guides = null; }
      fly(saved.p, saved.a, 0);
    }

    function highlight(ids, partId) {
      if (cur) return;
      hover = parts.filter(function (q) { return q.p.id === partId; })[0] || null;
      active = {};
      data.wires.forEach(function (w) { if (hover ? touches(w, hover) : ids[w.id]) active[w.id] = true; });
      dimOthers = Object.keys(active).length > 0;
    }

    on(closeBtn, "click", close);
    on(document, "keydown", function (e) { if (e.key === "Escape") close(); });
    var start = null;
    on(c.renderer.domElement, "pointerdown", function (e) { start = [e.clientX, e.clientY]; });
    on(c.renderer.domElement, "pointermove", function (e) { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) spin = false; });
    on(window, "pointerup", function () { start = null; });
    on(c.renderer.domElement, "wheel", function () { spin = false; });

    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) { visible = e[0].isIntersecting; c.touch(); }) : null;
    if (io) io.observe(stage);

    /* ---- الإطار ---- */
    var tmp = V(0, 0, 0);
    function screen(v) {
      tmp.copy(v).project(camera);
      return { x: (tmp.x + 1) / 2 * stage.clientWidth, y: (1 - tmp.y) / 2 * stage.clientHeight, ok: tmp.z < 1 };
    }
    function ease(a, b, k) { return Math.abs(a - b) < 0.004 ? b : a + (b - a) * k; }

    function layoutBadges() {
      var w = stage.clientWidth, h = stage.clientHeight, right = w - (wide() ? 290 : 0);
      var pts = cur.pins.map(function (q, i) { var v = cur.pivot.localToWorld(q.rel.clone()); var s = screen(v); s.i = i; return s; });
      var mid = 0, min = 1e9, max = -1e9;
      pts.forEach(function (s) { mid += s.x / pts.length; min = Math.min(min, s.x); max = Math.max(max, s.x); });
      [false, true].forEach(function (isRight) {
        var side = pts.filter(function (s) { return (s.x > mid) === isRight; }).sort(function (a, b) { return a.y - b.y; });
        var gap = Math.min(23, (h - 40) / Math.max(side.length, 1));
        var x = isRight ? Math.min(right - 52, max + 46) : Math.max(8, min - 90);
        var y = 0;
        side.forEach(function (s) { s.ly = Math.max(s.y - 10, y); y = s.ly + gap; });
        var over = y - (h - 8);
        if (over > 0) side.forEach(function (s) { s.ly -= over; });
        side.forEach(function (s) {
          var el = badges.children[s.i];
          el.style.transform = "translate(" + Math.round(x) + "px," + Math.round(s.ly) + "px)";
          var line = svg.children[s.i * 2], cir = svg.children[s.i * 2 + 1];
          line.setAttribute("x1", s.x); line.setAttribute("y1", s.y);
          line.setAttribute("x2", isRight ? x : x + el.offsetWidth); line.setAttribute("y2", s.ly + 10);
          cir.setAttribute("cx", s.x); cir.setAttribute("cy", s.y);
        });
      });
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000), k = 1 - Math.pow(0.001, dt);
      last = now;
      if (!still) clock += dt;
      var moving = false;

      if (tween) {
        var a = Math.min(1, (now - tween.t0) / tween.dur), e = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
        camera.position.lerpVectors(tween.p0, tween.p1, e);
        controls.target.lerpVectors(tween.a0, tween.a1, e);
        shift = tween.s0 + (tween.s1 - tween.s0) * e;
        if (shift) camera.setViewOffset(stage.clientWidth, stage.clientHeight, shift, 0, stage.clientWidth, stage.clientHeight);
        else camera.clearViewOffset();
        camera.lookAt(controls.target);
        if (a >= 1) { tween = null; controls.enabled = true; controls.update(); }
        moving = true;
      }

      parts.forEach(function (q) {
        var lift = q === cur ? LIFT : q === hover ? 0.6 : 0;
        var f = cur ? (q === cur ? 1 : 0.14) : (dimOthers && hover && q !== hover ? 0.55 : 1);
        var glow = q === hover || q === cur ? 0.9 : 0;
        if (q.lift !== lift || q.f !== f || q.edges.material.opacity !== glow) {
          q.lift = ease(q.lift, lift, k);
          q.f = ease(q.f, f, k);
          q.edges.material.opacity = ease(q.edges.material.opacity, glow, k);
          q.pivot.position.y = q.lift;
          fade(q.mats, q.f);
          moving = true;
        }
        if (q === cur && spin) { q.pivot.rotation.y += dt * Math.PI * 2 / 16; moving = true; }
        else if (q !== cur && q.pivot.rotation.y) {
          var r = Math.atan2(Math.sin(q.pivot.rotation.y), Math.cos(q.pivot.rotation.y));
          q.pivot.rotation.y = ease(r, 0, k);
          moving = true;
        }
      });
      var bf = cur ? 0.3 : 1;
      if (boardF !== bf) { boardF = ease(boardF, bf, k); boardMats.length && fade(boardMats, boardF); moving = true; }

      var pos = pulses.geometry.attributes.position.array, col = pulses.geometry.attributes.color.array, n = 0;
      wires.forEach(function (o) {
        var lit = active[o.w.id];
        var f = cur ? (lit ? 0.45 : 0.07) : (dimOthers && !lit ? 0.13 : 1);
        if (o.f !== f) { o.f = ease(o.f, f, k); fade(o.mats, o.f); moving = true; }
        if (!lit) return;
        var tint = o.mesh.material.color.clone().lerp(pale, 0.55);
        for (var j = 0; j < PER; j++) {
          var t = ((clock * 0.45 + j / PER) % 1) * (o.pts.length - 1), i0 = Math.floor(t);
          tmp.lerpVectors(o.pts[i0], o.pts[Math.min(i0 + 1, o.pts.length - 1)], t - i0);
          tmp.toArray(pos, n * 3); tint.toArray(col, n * 3); n++;
        }
      });
      if (n || pulses.geometry.drawRange.count) {
        pulses.geometry.setDrawRange(0, n);
        pulses.geometry.attributes.position.needsUpdate = pulses.geometry.attributes.color.needsUpdate = true;
        moving = true;
      }

      if (cur) {
        var b = cur.p.body, R = Math.max(b.w, b.d, 6) * 0.82, ap = aura.geometry.attributes.position.array;
        var az = controls.getAzimuthalAngle(), sa = Math.sin(az), ca = Math.cos(az), cx = cur.pivot.position.x, cz = cur.pivot.position.z;
        seeds.forEach(function (s, i) {
          /* قوس خلف القطعة بالنسبة للكاميرا */
          var ang = Math.PI * (0.08 + 0.84 * s.u) + Math.sin(clock * 0.3) * 0.25;
          var rad = R + s.v * 2.2 + Math.sin(s.u * 9 + clock * 1.1 + s.v * 2) * 0.55;
          var lx = Math.cos(ang) * rad, lz = -Math.sin(ang) * rad * 0.75;
          ap[i * 3] = cx + lx * ca + lz * sa;
          ap[i * 3 + 1] = cur.lift - 1.2 + s.v * 1.4 + Math.sin(s.u * 7 - clock * 0.9) * 1.3;
          ap[i * 3 + 2] = cz - lx * sa + lz * ca;
        });
        aura.geometry.attributes.position.needsUpdate = true;
        if (guides) {
          cur.pivot.updateMatrixWorld();
          var gp = guides.geometry.attributes.position.array, m = 0;
          cur.pins.forEach(function (q) {
            if (!q.hole) return;
            q.hole.toArray(gp, m);
            cur.pivot.localToWorld(tmp.copy(q.rel).setY(b.y - 0.3)).toArray(gp, m + 3);
            m += 6;
          });
          guides.geometry.attributes.position.needsUpdate = true;
          guides.computeLineDistances();
        }
        if (!still) moving = true;
      }
      return moving;
    }

    /* طبقة HTML تُحدَّث بعد تحريك الكاميرا: الأسماء دائماً معتدلة */
    function after() {
      camera.updateMatrixWorld();
      parts.forEach(function (q) {
        var b = q.p.body, s = screen(tmp.set(q.pivot.position.x, b.y + b.h + q.lift + (q.p.features.length ? 2.4 : 1), q.pivot.position.z).clone());
        q.tag.hidden = !!cur || !s.ok;
        q.tag.style.transform = "translate(-50%,-100%) translate(" + Math.round(s.x) + "px," + Math.round(s.y) + "px)";
      });
      if (cur) layoutBadges();
    }

    return {
      highlight: highlight,
      inspect: inspect,
      close: close,
      inspecting: function () { return !!cur; },
      frame: frame,
      after: after,
      paused: function () { return !visible || document.hidden; },
      destroy: function () {
        off.forEach(function (f) { f(); });
        if (io) io.disconnect();
        dotTex.dispose();
        envRT.dispose();
      }
    };
  };
})();
