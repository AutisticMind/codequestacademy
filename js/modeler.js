/* Hands-on 3D modeler for the 3D Modeling course. No code: the learner models directly in a
   Blender-style viewport. Z is up, units are meters, and the shortcuts match Blender:
   Shift+A add · click select · G/R/S then X/Y/Z then a number · Shift+D duplicate · X delete · F frame · Ctrl+Z undo.
   Missions are graded on the scene itself. */
(function () {
  const esc = s => Game.esc(String(s ?? ""));
  const SHAPES = { cube: "Cube", sphere: "UV Sphere", ico: "Ico Sphere", cylinder: "Cylinder", cone: "Cone", plane: "Plane", torus: "Torus" };
  /* half of each shape's height along its local Z at scale 1 (Blender defaults: 2 m cube, radius 1, depth 2) */
  const HALF_Z = { cube: 1, sphere: 1, ico: 1, cylinder: 1, cone: 1, plane: 0, torus: .25 };
  const START = [[], [{ type: "cube", name: "Cube", loc: [0, 0, 1], rot: [0, 0, 0], scale: [1, 1, 1], color: "#cccccc", rough: .5, metal: 0, smooth: false }], [], []];

  const near = (a, b, t = .05) => Math.abs(a - b) <= t;
  const deg = a => ((a % 360) + 540) % 360 - 180; // wrap to [-180, 180)
  const halfZ = o => HALF_Z[o.type] * Math.abs(o.scale[2]);
  const upright = o => near(deg(o.rot[0]), 0, 1) && near(deg(o.rot[1]), 0, 1);
  function sat(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === 0 ? 0 : (mx - mn) / mx;
  }
  const TESTS = [
    S => { const cubes = S.filter(o => o.type === "cube"); const c = cubes.find(o => upright(o) && near(o.loc[2] - halfZ(o), 0)); return [{ msg: "the scene has a cube", pass: cubes.length > 0 }, { msg: "the cube sits exactly on the ground (bottom at Z = 0)", pass: !!c }]; },
    S => { const c = S.filter(o => o.type === "cube"); return [{ msg: "the cube is rotated 45° around Z", pass: c.some(o => near(Math.abs(deg(o.rot[2])) % 90, 45, 1) && near(deg(o.rot[0]), 0, 1) && near(deg(o.rot[1]), 0, 1)) }, { msg: "the cube is twice as tall (Scale Z = 2)", pass: c.some(o => near(o.scale[2], 2, .02)) }]; },
    S => { const s = S.filter(o => o.type === "sphere" || o.type === "ico"); return [{ msg: "the scene has a sphere", pass: s.length > 0 }, { msg: "the sphere has a strong color (not gray)", pass: s.some(o => sat(o.color) > .35) }, { msg: "the sphere is shaded smooth", pass: s.some(o => o.smooth) }]; },
    S => {
      const floor = S.find(o => o.type === "plane" && upright(o) && Math.max(Math.abs(o.scale[0]), Math.abs(o.scale[1])) >= 3 - 1e-6);
      const fz = floor ? floor.loc[2] : 0;
      const pillars = S.filter(o => o.type === "cylinder" && upright(o) && halfZ(o) * 2 >= 3 - 1e-6 && near(o.loc[2] - halfZ(o), fz, .15));
      const spread = pillars.length >= 4 && new Set(pillars.map(p => `${Math.round(p.loc[0] * 2)},${Math.round(p.loc[1] * 2)}`)).size >= 4;
      const crown = S.find(o => o.type !== "plane" && !pillars.includes(o) && o.loc[2] >= 3);
      const colors = new Set(S.filter(o => o.type !== "plane" || true).map(o => o.color.toLowerCase()));
      return [{ msg: "a plane floor scaled at least 3×", pass: !!floor }, { msg: `4+ cylinder pillars, 3 m+ tall, standing on the floor (${pillars.length} found)`, pass: pillars.length >= 4 }, { msg: "the pillars stand in different places", pass: spread }, { msg: "something rests on top at Z ≥ 3", pass: !!crown }, { msg: "at least two different colors", pass: colors.size >= 2 }];
    }
  ];

  function modelerWorkspace(ctx) {
    const { mission } = ctx, KEY = "cq_scene_" + mission.id, T = () => window.THREE;
    const saved = Game.LS.get(KEY, null);
    let objs = (saved || START[mission.index] || []).map((o, i) => ({ id: i + 1, ...JSON.parse(JSON.stringify(o)) }));
    let nextId = objs.length + 1, active = objs.length ? objs[objs.length - 1].id : null, shading = "solid";
    const undo = [];
    const snap = () => { undo.push(JSON.stringify({ objs, active, nextId })); if (undo.length > 60) undo.shift(); };
    const save = () => Game.LS.set(KEY, objs.map(({ id, ...o }) => o));
    const act = () => objs.find(o => o.id === active) || null;
    let V = null, modal = null, mouse = { x: 0, y: 0 }, host;

    /* ---------------- three.js view ---------------- */
    function view(el) {
      const THREE = T(), canvas = document.createElement("canvas"); el.prepend(canvas);
      const R = new THREE.WebGLRenderer({ antialias: true, canvas }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding;
      R.shadowMap.type = THREE.PCFSoftShadowMap;
      const lin = h => new THREE.Color(h).convertSRGBToLinear();
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(40, 1, .1, 500); cam.up.set(0, 0, 1); scene.add(cam);
      const hemi = new THREE.HemisphereLight(0xffffff, 0x50505a, .8); hemi.position.set(0, 0, 1); scene.add(hemi);
      const head = new THREE.DirectionalLight(0xffffff, .55); head.position.set(-2, 3, 4); cam.add(head);
      const sun = new THREE.DirectionalLight(0xfff3e0, 1.1); sun.position.set(6, -8, 14); sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: .5, far: 60 }); sun.shadow.bias = -.0005; scene.add(sun);
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .28 })); ground.receiveShadow = true; ground.position.z = -.001; scene.add(ground);
      const grid = new THREE.GridHelper(80, 80, lin(0x4a4a4a), lin(0x474747)); grid.rotation.x = Math.PI / 2; scene.add(grid);
      const line = (a, b, c) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: lin(c) })); l.position.z = .002; scene.add(l); };
      line(new THREE.Vector3(-40, 0, 0), new THREE.Vector3(40, 0, 0), 0x9b3a45); line(new THREE.Vector3(0, -40, 0), new THREE.Vector3(0, 40, 0), 0x6a8f28);
      const axisLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff })); axisLine.visible = false; scene.add(axisLine);
      const root = new THREE.Group(); scene.add(root);
      const orb = { theta: -.7, phi: 1.12, r: 18, target: new THREE.Vector3(0, 0, 1) };
      const gizmo = el.querySelector(".bl-gizmo");
      const geoCache = {};
      function geo(type) {
        if (geoCache[type]) return geoCache[type];
        const G = {
          cube: () => new THREE.BoxGeometry(2, 2, 2),
          sphere: () => new THREE.SphereGeometry(1, 32, 16).rotateX(Math.PI / 2),
          ico: () => new THREE.IcosahedronGeometry(1, 1),
          cylinder: () => new THREE.CylinderGeometry(1, 1, 2, 32).rotateX(Math.PI / 2),
          cone: () => new THREE.CylinderGeometry(0, 1, 2, 32).rotateX(Math.PI / 2),
          plane: () => new THREE.PlaneGeometry(2, 2),
          torus: () => new THREE.TorusGeometry(1, .25, 16, 48)
        };
        return (geoCache[type] = G[type]());
      }
      const pick = [];
      function rebuild() {
        root.clear(); pick.length = 0;
        const rendered = shading === "rendered";
        R.shadowMap.enabled = rendered; sun.visible = rendered; ground.visible = rendered; grid.visible = !rendered;
        hemi.intensity = rendered ? .45 : .8; head.intensity = rendered ? .2 : .55;
        scene.background = rendered ? lin(0x1d2129) : lin(0x3d3d3d);
        objs.forEach(o => {
          const g = new THREE.Group(); g.position.set(...o.loc); g.rotation.set(...o.rot.map(r => r * Math.PI / 180), "XYZ"); g.scale.set(...o.scale);
          const gg = geo(o.type);
          const curved = !["cube", "plane"].includes(o.type);
          const mesh = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: lin(o.color), roughness: o.rough, metalness: o.metal, flatShading: curved && !o.smooth, side: o.type === "plane" ? THREE.DoubleSide : THREE.FrontSide }));
          mesh.castShadow = mesh.receiveShadow = rendered; mesh.userData.id = o.id; pick.push(mesh); g.add(mesh);
          if (o.id === active && !rendered) {
            const oc = lin(0xffaa40);
            g.add(new THREE.LineSegments(new THREE.EdgesGeometry(gg, 30), new THREE.LineBasicMaterial({ color: oc })));
            if (curved) { const hull = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: oc, side: THREE.BackSide })); const k = 1.025; hull.scale.set(k, k, k); g.add(hull); }
          }
          root.add(g);
        });
        draw();
      }
      function place() {
        orb.phi = Math.min(Math.max(.05, orb.phi), Math.PI - .05);
        cam.position.set(orb.target.x + orb.r * Math.sin(orb.phi) * Math.cos(orb.theta), orb.target.y + orb.r * Math.sin(orb.phi) * Math.sin(orb.theta), orb.target.z + orb.r * Math.cos(orb.phi));
        cam.lookAt(orb.target); draw();
      }
      function draw() {
        R.render(scene, cam);
        if (!gizmo) return;
        const q = cam.quaternion.clone().invert();
        const ax = [["X", new THREE.Vector3(1, 0, 0), "#e0485c"], ["Y", new THREE.Vector3(0, 1, 0), "#7ea83a"], ["Z", new THREE.Vector3(0, 0, 1), "#4a84e8"]]
          .flatMap(([n, v, c]) => [[n, v.clone().applyQuaternion(q), c, true], ["", v.clone().negate().applyQuaternion(q), c, false]]).sort((a, b) => a[1].z - b[1].z);
        gizmo.innerHTML = ax.map(([n, v, c, pos]) => { const x = 36 + v.x * 25, y = 36 - v.y * 25; return `${pos ? `<line x1="36" y1="36" x2="${x}" y2="${y}" stroke="${c}" stroke-width="2"/>` : ""}<circle cx="${x}" cy="${y}" r="${pos ? 8 : 6.5}" fill="${pos ? c : c + "55"}" stroke="${c}" stroke-width="1.2"/>${n ? `<text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#111">${n}</text>` : ""}`; }).join("");
      }
      const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); });
      ro.observe(el);
      /* screen helpers */
      const rect = () => canvas.getBoundingClientRect();
      function toScreen(v) { const p = new THREE.Vector3(...v).project(cam), r = rect(); return { x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height }; }
      function unitsPerPixel(v) { const d = cam.position.distanceTo(new THREE.Vector3(...v)); return 2 * d * Math.tan(cam.fov * Math.PI / 360) / rect().height; }
      const camAxes = () => [new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1)];
      function raycast(x, y) {
        const r = rect(), rc = new THREE.Raycaster(); rc.setFromCamera({ x: x / r.width * 2 - 1, y: -(y / r.height) * 2 + 1 }, cam);
        const hit = rc.intersectObjects(pick, false)[0]; return hit ? hit.object.userData.id : null;
      }
      function showAxis(o, axis) {
        if (!o || !axis) { axisLine.visible = false; return; }
        const i = "xyz".indexOf(axis), a = [0, 0, 0], b = [0, 0, 0]; a[i] = -60; b[i] = 60;
        const c = new THREE.Vector3(...o.loc);
        axisLine.geometry.setFromPoints([c.clone().add(new THREE.Vector3(...a)), c.clone().add(new THREE.Vector3(...b))]);
        axisLine.material.color = lin(["#e0485c", "#7ea83a", "#4a84e8"][i]); axisLine.visible = true;
      }
      function fit() {
        if (!objs.length) { orb.target.set(0, 0, 1); orb.r = 18; return place(); }
        const list = active && act() ? [act()] : objs;
        const c = [0, 0, 0]; list.forEach(o => o.loc.forEach((v, i) => c[i] += v / list.length));
        let r = 1; list.forEach(o => { r = Math.max(r, Math.hypot(o.loc[0] - c[0], o.loc[1] - c[1], o.loc[2] - c[2]) + Math.max(...o.scale.map(Math.abs)) * 1.3); });
        orb.target.set(...c); orb.r = Math.max(6, r * 3.2); place();
      }
      /* orbit / pan / zoom / select */
      let drag = null;
      canvas.addEventListener("contextmenu", e => e.preventDefault());
      canvas.addEventListener("pointerdown", e => {
        el.focus({ preventScroll: true });
        if (modal) { if (e.button === 2) cancelModal(); else confirmModal(); return; }
        drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, pan: e.shiftKey || e.button === 1, button: e.button }; canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", e => {
        const r = rect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
        if (modal) { updateModal(); return; }
        if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
        if (drag.pan) { const s = orb.r / 600, [right, up] = camAxes(); orb.target.addScaledVector(right, -dx * s).addScaledVector(up, dy * s); }
        else { orb.theta -= dx * .008; orb.phi -= dy * .008; }
        place();
      });
      canvas.addEventListener("pointerup", e => {
        if (drag && drag.button === 0 && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) { const r = rect(); select(raycast(e.clientX - r.left, e.clientY - r.top)); }
        drag = null;
      });
      canvas.addEventListener("wheel", e => { e.preventDefault(); orb.r = Math.min(150, Math.max(2, orb.r * (e.deltaY > 0 ? 1.1 : .9))); place(); }, { passive: false });
      canvas.addEventListener("dblclick", () => fit());
      place();
      return { rebuild, draw, fit, toScreen, unitsPerPixel, camAxes, showAxis, cam };
    }

    /* ---------------- operations ---------------- */
    function changed(opts = {}) { save(); if (V) V.rebuild(); panels(); if (!opts.quiet) ctx.autoCheck(); }
    function select(id) { active = id; if (V) V.rebuild(); panels(); }
    function add(type) {
      snap();
      const o = { id: nextId++, type, name: uniqueName(SHAPES[type].replace("UV ", "").replace("Ico ", "Ico")), loc: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], color: "#cccccc", rough: .5, metal: 0, smooth: false };
      objs.push(o); active = o.id; closeMenu(); changed();
      Game.toast(`Added ${SHAPES[type]}. Press G then Z to lift it.`, "", "box");
    }
    function uniqueName(base) { let n = base, i = 1; while (objs.some(o => o.name === n)) n = `${base}.${String(i++).padStart(3, "0")}`; return n; }
    function del() { const a = act(); if (!a) return; snap(); objs = objs.filter(o => o !== a); active = null; changed(); }
    function dup() {
      const a = act(); if (!a) return; snap();
      const o = { ...JSON.parse(JSON.stringify(a)), id: nextId++, name: uniqueName(a.name.replace(/\.\d{3}$/, "")) };
      objs.push(o); active = o.id; changed({ quiet: true }); startModal("G", true);
    }
    function doUndo() { const s = undo.pop(); if (!s) { Game.toast("Nothing to undo", "", "reset"); return; } ({ objs, active, nextId } = JSON.parse(s)); if (modal) modal = null; changed(); }

    /* ---------------- modal transforms (G / R / S) ---------------- */
    const NAMES = { G: "Move", R: "Rotate", S: "Scale" };
    function startModal(type, fromDup) {
      const a = act(); if (!a) { Game.toast("Select an object first (click it)", "", "box"); return; }
      if (!fromDup) snap();
      const c = V.toScreen(a.loc);
      modal = { type, axis: null, num: "", orig: JSON.parse(JSON.stringify(a)), start: { ...mouse }, center: c, upp: V.unitsPerPixel(a.loc), ctrl: false };
      host.classList.add("bl-modal"); updateModal();
    }
    function modalValue() {
      const m = modal, a = act();
      if (m.num !== "" && m.num !== "-" && !isNaN(parseFloat(m.num))) return { v: parseFloat(m.num), typed: true };
      const dx = mouse.x - m.start.x, dy = mouse.y - m.start.y;
      if (m.type === "G") {
        if (!m.axis) { const [r, u] = V.camAxes(); return { vec: [0, 1, 2].map(i => (r.getComponent(i) * dx - u.getComponent(i) * dy) * m.upp) }; }
        const i = "xyz".indexOf(m.axis), p = [...m.orig.loc]; p[i] += 1; const s = V.toScreen(p), ax = s.x - m.center.x, ay = s.y - m.center.y, L = Math.hypot(ax, ay) || 1;
        return { v: (dx * ax + dy * ay) / (L * L) };
      }
      if (m.type === "R") {
        const a0 = Math.atan2(m.start.y - m.center.y, m.start.x - m.center.x), a1 = Math.atan2(mouse.y - m.center.y, mouse.x - m.center.x);
        return { v: -(a1 - a0) * 180 / Math.PI };
      }
      const d0 = Math.hypot(m.start.x - m.center.x, m.start.y - m.center.y) || 1, d1 = Math.hypot(mouse.x - m.center.x, mouse.y - m.center.y);
      return { v: d1 / d0 };
    }
    function updateModal() {
      const m = modal, a = act(); if (!m || !a) return;
      let { v, vec, typed } = modalValue();
      const snapTo = (x, s) => Math.round(x / s) * s;
      Object.assign(a, JSON.parse(JSON.stringify(m.orig)));
      const i = m.axis ? "xyz".indexOf(m.axis) : (m.type === "R" ? 2 : -1);
      let label;
      if (m.type === "G") {
        if (vec && !typed) { if (m.ctrl) vec = vec.map(x => snapTo(x, 1)); a.loc = a.loc.map((x, k) => x + vec[k]); label = `D: ${vec.map(x => x.toFixed(3)).join("  ")}`; }
        else { if (m.ctrl && !typed) v = snapTo(v, 1); a.loc[Math.max(0, i)] += v; label = `D: ${v.toFixed(3)} m along ${(m.axis || "x").toUpperCase()}`; }
      } else if (m.type === "R") {
        if (m.ctrl && !typed) v = snapTo(v, 5);
        a.rot[i] = +(a.rot[i] + v).toFixed(4); label = `Rot: ${v.toFixed(1)}° around ${"XYZ"[i]}`;
      } else {
        if (m.ctrl && !typed) v = snapTo(v, .1);
        if (i < 0) a.scale = a.scale.map(x => x * v); else a.scale[i] *= v;
        label = `Scale: ${v.toFixed(3)}${i < 0 ? "" : " along " + "XYZ"[i]}`;
      }
      V.showAxis(a, m.axis); V.rebuild(); panels();
      document.getElementById("mdHeader").innerHTML = `<b>${NAMES[m.type]}</b> ${esc(label)}${m.num ? ` <span class="md-num">[${esc(m.num)}]</span>` : ""} <span class="sp"></span><span class="md-keys">X / Y / Z axis · type a number · Ctrl snap · Enter / click confirm · Esc / right-click cancel</span>`;
    }
    function endModal() { modal = null; host.classList.remove("bl-modal"); V.showAxis(null); document.getElementById("mdHeader").innerHTML = headerIdle(); }
    function confirmModal() { const a = act(); a.loc = a.loc.map(r4); a.rot = a.rot.map(r4); a.scale = a.scale.map(r4); endModal(); changed(); }
    function cancelModal() { const a = act(); if (a) Object.assign(a, modal.orig); endModal(); V.rebuild(); panels(); }
    const r4 = x => Math.round(x * 10000) / 10000;
    const headerIdle = () => `<span class="md-tip">Shift A add · click select · G move · R rotate · S scale · then X/Y/Z and a number · Shift D duplicate · X delete · F frame · Ctrl Z undo</span>`;

    function onKey(e) {
      if (e.target.closest("input, select, textarea")) return;
      const k = e.key;
      if (modal) {
        e.preventDefault(); e.stopPropagation();
        if (k === "Escape") return cancelModal();
        if (k === "Enter" || k === " ") return confirmModal();
        if (/^[xyz]$/i.test(k)) { modal.axis = modal.axis === k.toLowerCase() ? null : k.toLowerCase(); return updateModal(); }
        if (/^[0-9.]$/.test(k)) { modal.num += k; return updateModal(); }
        if (k === "-") { modal.num = modal.num.startsWith("-") ? modal.num.slice(1) : "-" + modal.num; return updateModal(); }
        if (k === "Backspace") { modal.num = modal.num.slice(0, -1); return updateModal(); }
        if (k === "Control") { modal.ctrl = true; return updateModal(); }
        return;
      }
      if (e.shiftKey && (k === "A" || k === "a")) { e.preventDefault(); return openMenu(); }
      if (e.shiftKey && (k === "D" || k === "d")) { e.preventDefault(); return dup(); }
      if (e.ctrlKey && (k === "z" || k === "Z")) { e.preventDefault(); return doUndo(); }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const K = k.toLowerCase();
      if (K === "g" || K === "r" || K === "s") { e.preventDefault(); return startModal(K.toUpperCase()); }
      if (K === "x" || k === "Delete") { e.preventDefault(); return del(); }
      if (K === "f" || k === "Home" || k === ".") { e.preventDefault(); return V.fit(); }
      if (k === "Escape") { closeMenu(); return; }
      if (k === "Tab") { e.preventDefault(); Game.toast("Edit Mode (vertices, edges, faces) unlocks in chapter 3.", "", "box"); }
    }
    function onKeyUp(e) { if (modal && e.key === "Control") { modal.ctrl = false; updateModal(); } }

    /* ---------------- panels ---------------- */
    const shapeIcon = t => `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.3">${t === "plane" ? `<path d="M2 10 8 13l6-3-6-3z"/>` : t === "cylinder" ? `<ellipse cx="8" cy="4" rx="5" ry="2"/><path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4"/>` : t === "cone" ? `<path d="M8 2 3 12c0 1.1 2.2 2 5 2s5-.9 5-2z"/>` : t === "torus" ? `<ellipse cx="8" cy="8" rx="6" ry="4"/><ellipse cx="8" cy="8" rx="2.4" ry="1.3"/>` : t === "cube" ? `<path d="M8 2 14 5v6l-6 3-6-3V5z M2 5l6 3 6-3 M8 8v6"/>` : `<circle cx="8" cy="8" r="6"/><ellipse cx="8" cy="8" rx="6" ry="2.2"/>`}</svg>`;
    function panels() {
      const out = document.getElementById("mdOut"), prp = document.getElementById("mdProps"); if (!out) return;
      out.innerHTML = `<div class="bl-area-head">${Icon("layers", 12)} Outliner <span class="sp"></span><span class="xs" style="opacity:.6">${objs.length}</span></div><div class="bl-tree">
        <div class="bl-row"><svg viewBox="0 0 16 16" width="13" height="13"><rect x="2" y="3" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg> Scene Collection</div>
        ${objs.map(o => `<div class="bl-row in1 md-pick ${o.id === active ? "act" : ""}" data-id="${o.id}"><span class="ic">${shapeIcon(o.type)}</span>${esc(o.name)}<span class="tag mt" style="background:${o.color}"></span></div>`).join("") || `<div class="bl-empty">Empty scene. Press Shift A to add an object.</div>`}</div>`;
      out.querySelectorAll(".md-pick").forEach(r => r.onclick = () => select(+r.dataset.id));
      const a = act();
      if (!a) { prp.innerHTML = `<div class="bl-area-head">${Icon("sliders", 12)} Properties</div><div class="bl-empty">Click an object to edit it.</div>`; return; }
      const f = v => String(Math.round(v * 1000) / 1000);
      const vec = (key, unit) => `<div class="md-vec">${a[key].map((v, i) => `<label><em class="ax${i}">${"XYZ"[i]}</em><input type="number" step="${key === "rot" ? 5 : .1}" data-k="${key}" data-i="${i}" value="${f(v)}"><span>${unit}</span></label>`).join("")}</div>`;
      prp.innerHTML = `<div class="bl-area-head">${Icon("sliders", 12)} Properties</div><div class="bl-props">
        <div class="bl-obj">${shapeIcon(a.type)}<input class="md-name" value="${esc(a.name)}" aria-label="Object name"></div>
        <div class="bl-sec">Location</div>${vec("loc", "m")}
        <div class="bl-sec">Rotation</div>${vec("rot", "°")}
        <div class="bl-sec">Scale</div>${vec("scale", "")}
        <div class="bl-sec">Material</div>
        <div class="md-mat"><label>Base Color <input type="color" id="mdColor" value="${a.color}"></label>
          <label>Roughness <input type="range" min="0" max="1" step=".05" id="mdRough" value="${a.rough}"></label>
          <label>Metallic <input type="range" min="0" max="1" step=".05" id="mdMetal" value="${a.metal}"></label></div>
        <div class="bl-sec">Shading</div>
        <div class="md-seg"><button class="${a.smooth ? "" : "on"}" data-sm="0">Shade Flat</button><button class="${a.smooth ? "on" : ""}" data-sm="1">Shade Smooth</button></div>
        <button class="md-del">${Icon("x", 12)} Delete object <span class="kbd">X</span></button></div>`;
      prp.querySelectorAll(".md-vec input").forEach(inp => {
        inp.onfocus = () => snap();
        inp.oninput = () => { const v = parseFloat(inp.value); if (isNaN(v)) return; a[inp.dataset.k][+inp.dataset.i] = v; save(); V.rebuild(); };
        inp.onchange = () => { ctx.autoCheck(); };
        inp.onkeydown = e => { if (e.key === "Enter") inp.blur(); e.stopPropagation(); };
      });
      prp.querySelector(".md-name").onchange = e => { a.name = e.target.value.trim() || a.name; changed({ quiet: true }); };
      prp.querySelector(".md-name").onkeydown = e => e.stopPropagation();
      const col = prp.querySelector("#mdColor"); col.onfocus = () => snap(); col.oninput = () => { a.color = col.value; save(); V.rebuild(); out.querySelector(`[data-id="${a.id}"] .mt`).style.background = a.color; }; col.onchange = () => ctx.autoCheck();
      [["mdRough", "rough"], ["mdMetal", "metal"]].forEach(([id, k]) => { const r = prp.querySelector("#" + id); r.oninput = () => { a[k] = +r.value; save(); V.rebuild(); }; });
      prp.querySelectorAll("[data-sm]").forEach(b => b.onclick = () => { snap(); a.smooth = b.dataset.sm === "1"; changed(); });
      prp.querySelector(".md-del").onclick = del;
    }

    /* ---------------- add menu ---------------- */
    function openMenu() {
      closeMenu();
      const m = document.createElement("div"); m.className = "md-menu"; m.id = "mdMenu";
      m.innerHTML = `<div class="md-menu-h">Add · Mesh</div>` + Object.entries(SHAPES).map(([k, n]) => `<button data-t="${k}">${shapeIcon(k)} ${n}</button>`).join("");
      const vp = document.getElementById("mdVp"); vp.append(m);
      const x = Math.min(Math.max(8, mouse.x - 20), vp.clientWidth - 170), y = Math.min(Math.max(34, mouse.y - 12), vp.clientHeight - 240);
      m.style.left = x + "px"; m.style.top = y + "px";
      m.querySelectorAll("button").forEach(b => b.onclick = () => add(b.dataset.t));
      setTimeout(() => document.addEventListener("pointerdown", outside, true), 0);
    }
    function outside(e) { if (!e.target.closest("#mdMenu, #mdAdd")) closeMenu(); }
    function closeMenu() { const m = document.getElementById("mdMenu"); if (m) m.remove(); document.removeEventListener("pointerdown", outside, true); }

    return {
      kind: "modeler", usesEditor: false, extraCount: TESTS[mission.index](objs).length, runLabel: "Check",
      mount(pane) {
        pane.classList.add("ws-blender", "ws-modeler");
        pane.insertAdjacentHTML("beforeend", `
          <div class="bl-top"><span class="bl-logo">${Icon("box", 14)}</span>${["File", "Edit", "Render", "Window", "Help"].map(m => `<span class="bl-menu">${m}</span>`).join("")}
            <span class="bl-tabs">${["Layout", "Modeling", "Sculpting", "UV Editing", "Shading", "Animation", "Scripting"].map(t => `<span class="${t === "Layout" ? "on" : ""}">${t}</span>`).join("")}</span></div>
          <div class="md-grid">
            <div class="bl-vp md-vp" id="mdVp" tabindex="0" aria-label="3D viewport">
              <div class="bl-vp-head"><span class="bl-btn">Object Mode</span><button class="md-hbtn" id="mdAdd">Add</button><button class="md-hbtn" id="mdUndo">Undo</button><button class="md-hbtn" id="mdFrame">Frame</button><span class="sp"></span>
                <span class="md-seg sm"><button data-sh="solid" class="on">Solid</button><button data-sh="rendered">Rendered</button></span></div>
              <div class="md-header" id="mdHeader">${headerIdle()}</div>
              <svg class="bl-gizmo" id="mdGizmo" viewBox="0 0 72 72"></svg>
              <div class="bl-hint">Drag to orbit · Shift+drag to pan · scroll to zoom · double-click to frame</div>
              <div class="bl-loading" id="mdLoad">Loading 3D viewport…</div>
            </div>
            <aside class="bl-side"><div class="bl-out" id="mdOut"></div><div class="bl-prp" id="mdProps"></div></aside>
          </div>
          <div class="term-actions md-actions"><span class="xs muted">Hover the viewport to use shortcuts. Your scene saves automatically.</span><span class="sp"></span><button class="btn btn-sm" id="hintBtn">${Icon("bulb", 13)} Hint</button><button class="btn btn-sm" id="reset">${Icon("reset", 13)} Reset scene</button><button class="btn btn-sm btn-primary" id="run">${Icon("check", 13)} Check</button></div>
          ${window.__WS.consoleBox ? window.__WS.consoleBox("Objectives", "obj-con", "Objectives update as you model.") : ""}`);
        host = document.getElementById("mdVp");
        host.addEventListener("pointerenter", () => { if (!document.activeElement || !document.activeElement.closest("input, textarea, select, .monaco-editor")) host.focus({ preventScroll: true }); });
        host.addEventListener("keydown", onKey); host.addEventListener("keyup", onKeyUp);
        document.getElementById("mdAdd").onclick = e => { e.stopPropagation(); openMenu(); };
        document.getElementById("mdUndo").onclick = doUndo;
        document.getElementById("mdFrame").onclick = () => V && V.fit();
        pane.querySelectorAll("[data-sh]").forEach(b => b.onclick = () => { shading = b.dataset.sh; pane.querySelectorAll("[data-sh]").forEach(x => x.classList.toggle("on", x === b)); V && V.rebuild(); });
        panels();
        window.__WS.loadScript(window.__WS.THREE_URL).then(() => {
          document.getElementById("mdLoad").remove();
          V = view(host); V.rebuild(); setTimeout(() => ctx.autoCheck(), 50);
        }).catch(e => { document.getElementById("mdLoad").textContent = e.message; });
      },
      focus() { host && host.focus({ preventScroll: true }); },
      getSource: () => JSON.stringify(objs),
      async execute() { return { html: "", results: TESTS[mission.index](objs) }; },
      resetAll() { Game.LS.set(KEY, null); localStorage.removeItem(KEY); location.reload(); }
    };
  }
  window.Modeler = { modelerWorkspace, TESTS };
})();
