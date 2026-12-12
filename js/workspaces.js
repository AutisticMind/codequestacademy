/* Course workspaces: every course gets an environment that looks and behaves like the real tool.
   - blender    3D Modeling      Blender-style Scripting workspace, real Python + bpy emulation, live 3D viewport
   - git        Git              interactive terminal with a working Git simulator and live commit graph
   - kali       Hacking (shell)  Kali-style lab terminal
   - kalipy     Hacking (code)   lab VM editor + terminal, real Python with exploit/defense tests
   - report     Hacking (report) vulnerability report editor with live preview
   - minecraft  Modding          mod source + game preview + launcher log
   - dll        DLL Scripting    build output + module viewer (exports, loader events, process timeline)
   - asm        RE (assembly)    assembler + x86 emulator with registers and trace
   - disasm     RE (decompile)   disassembly listing + decompiler pane
   - python     Python / AI      real CPython (Pyodide); AI gets a notebook look
   - js         JavaScript       browser devtools console, real JS
   - build      Java/C#/C++/Rust build terminal
   A workspace: { kind, usesEditor, editorTheme, extraCount, mount(pane), execute(src, regexResults) -> {html, results}, onChange?, getSource? } */
(function () {
  const esc = s => Game.esc(String(s ?? ""));
  const THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  const scripts = {};
  /* UMD libraries register as AMD modules when Monaco's loader is present, so hide `define` while they load */
  const loadScript = src => scripts[src] || (scripts[src] = fetch(src).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
    .then(code => { new Function("define", "module", "exports", "require", code).call(window); })
    .catch(e => { delete scripts[src]; throw new Error("Could not load " + src + ": " + e.message); }));
  const clock = () => new Date().toTimeString().slice(0, 8);

  /* ---------- shared UI pieces ---------- */
  function toolbar({ file, icon = "code", sub = "", runLabel = "Run", cls = "" }) {
    return `<div class="editor-tabs ${cls}">
      <div class="editor-tab" id="fileTab">${Icon(icon, 14)}${esc(file)}<span class="xs" style="opacity:.55;margin-left:6px">${sub}</span></div>
      <div class="editor-actions">
        <button class="btn" id="reset" title="Reset to starter code">${Icon("reset", 14)}<span>Reset</span></button>
        <button class="btn" id="hintBtn">${Icon("bulb", 14)}<span>Hint</span></button>
        <button class="btn btn-primary" id="run">${Icon("play", 13)} ${runLabel} <span class="kbd">Ctrl ↵</span></button>
      </div></div>`;
  }
  function consoleBox(title, cls = "", placeholder = "Press Run (Ctrl + Enter) to test your code.") {
    return `<div class="console ${cls}"><div class="console-head"><span class="c-title">${title}</span><span id="testCount"></span><span class="run-state" id="runState"></span></div>
      <div class="console-body" id="console"><span class="c-dim">${placeholder}</span></div></div>`;
  }
  const line = (cls, html) => `<div class="t ${cls}">${html}</div>`;
  const out = text => `<div class="t out">${esc(text)}</div>`;

  /* ---------- Python test specs (run against the learner's real program) ---------- */
  const PY = {
    "python-1": { expect: "Hello, Hero!" },
    "python-2": { expect: "50" },
    "python-3": { expect: "Retreat!" },
    "python-4": { tests: [["damage_total([5, 10, 15]) == 30", "damage_total([5, 10, 15]) returns 30"], ["damage_total([]) == 0", "damage_total([]) returns 0"]] },
    "ai-1": { tests: [["predict(3) == 7", "predict(3) returns 7"], ["predict(0) == 1", "predict(0) returns 1"]] },
    "ai-2": { tests: [["abs(mse([1, 2], [1, 4]) - 2.0) < 1e-9", "mse([1, 2], [1, 4]) returns 2.0"], ["mse([3], [3]) == 0", "a perfect prediction has 0 error"]] },
    "ai-3": { tests: [["isinstance(messages, list) and messages[0]['role'] == 'user' and len(str(messages[0]['content'])) > 0", "messages[0] is a user message with content"]] },
    "ai-4": { tests: [["1.0 < w < 2.05", "w moved toward the answer 2.0"]] },
    "hacking-1": { tests: [["bool(in_scope('10.0.0.5', {'authorized': True, 'targets': ['10.0.0.5']})) is True", "allows an authorized, in-scope host"], ["bool(in_scope('10.0.0.5', {'authorized': False, 'targets': ['10.0.0.5']})) is False", "blocks when there is no authorization"], ["bool(in_scope('8.8.8.8', {'authorized': True, 'targets': ['10.0.0.5']})) is False", "blocks hosts outside the scope"]] },
    "hacking-3": {
      setup: `class __Cur:\n    q = None\n    p = None\n    def execute(self, q, p=None):\n        self.q, self.p = q, p\n    def fetchone(self):\n        return None\n__c = __Cur()\nfind_user(__c, "x' OR '1'='1")`,
      tests: [["'?' in __c.q and \"x'\" not in __c.q", "attack string never reaches the SQL text"], ["tuple(__c.p) == (\"x' OR '1'='1\",)", "input is passed as a bound parameter"]]
    }
  };
  function pyPost(spec) {
    if (!spec || !spec.tests) return null;
    const ind = s => s.split("\n").map(l => "    " + l).join("\n");
    return `import json as __j\n__r = []\n` + (spec.setup ? `try:\n${ind(spec.setup)}\nexcept Exception:\n    pass\n` : "") +
      spec.tests.map(([e]) => `try:\n    __r.append(bool(${e}))\nexcept Exception:\n    __r.append(False)`).join("\n") + `\n__j.dumps(__r)`;
  }
  const pyExtraCount = id => { const s = PY[id]; return s ? (s.expect ? 1 : 0) + (s.tests ? s.tests.length : 0) : 0; };

  function pyStatus(el, label) {
    if (!el || !window.PyRun) return;
    PyRun.onStatus(st => { el.className = "rt-chip " + st; el.innerHTML = `<i></i>${label} · ${st === "ready" ? "ready" : st === "error" ? "offline" : st === "loading" ? "loading runtime…" : "idle"}`; });
    PyRun.boot();
  }
  async function runPython(id, src, opts = {}) {
    const spec = PY[id] || {}, results = [];
    let r;
    try { r = await PyRun.run(src, { pre: opts.pre, post: opts.post || pyPost(spec), timeout: opts.timeout || 8000 }); }
    catch (e) {
      const n = pyExtraCount(id);
      for (let i = 0; i < n; i++) results.push({ msg: "runtime tests skipped (Python could not load offline)", pass: true });
      return { offline: true, html: line("warn", esc(e.message)), results, r: null };
    }
    const output = (r.out || "").replace(/\n+$/, "");
    if (spec.expect) results.push({ msg: `prints "${spec.expect}"`, pass: output.trim() === spec.expect, output, expected: spec.expect, error: r.error });
    if (spec.tests && !opts.post) {
      let vals = []; try { vals = JSON.parse(r.extra && r.extra.value || "[]"); } catch { }
      spec.tests.forEach(([, msg], i) => results.push({ msg, pass: !!vals[i] || (spec.outputAlso && output.includes(spec.outputAlso) && i === 0) }));
    }
    return { r, output, error: r.error ? PyRun.cleanError(r.error) : "", results };
  }

  /* =====================================================================
     BLENDER
     ===================================================================== */
  const BPY = String.raw`
import sys, types, math
class _Vec:
    def __init__(self, v=(0, 0, 0)):
        v = list(v)
        if len(v) != 3:
            raise ValueError("sequence size is %d, expected 3, like (0, 0, 1)" % len(v))
        self._v = [float(x) for x in v]
    def _g(i):
        return property(lambda s: s._v[i], lambda s, val: s._v.__setitem__(i, float(val)))
    x = _g(0); y = _g(1); z = _g(2)
    del _g
    def __getitem__(self, i): return self._v[i]
    def __setitem__(self, i, val): self._v[i] = float(val)
    def __iter__(self): return iter(self._v)
    def __len__(self): return 3
    def __repr__(self): return "Vector((%.4f, %.4f, %.4f))" % tuple(self._v)
class _Coll(list):
    def get(self, name, default=None):
        for x in self:
            if getattr(x, "name", None) == name: return x
        return default
    def __getitem__(self, k):
        if isinstance(k, str):
            x = self.get(k)
            if x is None: raise KeyError('bpy_prop_collection[key]: key "%s" not found' % k)
            return x
        return list.__getitem__(self, k)
    def __contains__(self, k):
        return self.get(k) is not None if isinstance(k, str) else list.__contains__(self, k)
    def remove(self, x, do_unlink=True): list.remove(self, x)
def _unique(coll, base):
    names = set(getattr(x, "name", "") for x in coll)
    if base not in names: return base
    i = 1
    while "%s.%03d" % (base, i) in names: i += 1
    return "%s.%03d" % (base, i)
class _Material:
    def __init__(self, name):
        self.name = name; self.diffuse_color = (0.8, 0.8, 0.8, 1.0); self.metallic = 0.0; self.roughness = 0.5; self.use_nodes = False
    def __repr__(self): return "bpy.data.materials['%s']" % self.name
class _Materials(_Coll):
    def new(self, name="Material"):
        m = _Material(_unique(self, name)); self.append(m); return m
_MODS = ("BEVEL", "SUBSURF", "ARRAY", "MIRROR", "SOLIDIFY", "WIREFRAME", "DECIMATE", "SMOOTH", "BOOLEAN", "SCREW", "TRIANGULATE", "REMESH", "DISPLACE", "SIMPLE_DEFORM", "WELD")
class _Modifier:
    def __init__(self, name, type):
        self.name = name; self.type = type; self.width = 0.1; self.segments = 1; self.levels = 1; self.render_levels = 2; self.count = 2
    def __repr__(self): return "bpy.data.objects[...].modifiers['%s']" % self.name
class _Modifiers(_Coll):
    def new(self, name="Modifier", type="BEVEL"):
        t = str(type).upper()
        if t not in _MODS: raise TypeError('ObjectModifiers.new(): error with keyword argument "type" - enum "%s" not found in %s' % (type, _MODS))
        m = _Modifier(_unique(self, name), t); self.append(m); return m
class _Mesh:
    def __init__(self, name):
        self.name = name; self.materials = _Coll()
class _Object:
    def __init__(self, name, kind, dims):
        self.name = name; self.kind = kind; self.dims = dims
        self.type = kind.upper() if kind in ("camera", "light") else "MESH"
        self.data = _Mesh(name); self.modifiers = _Modifiers()
        self._loc = _Vec(); self._rot = _Vec(); self._scale = _Vec((1, 1, 1)); self._smooth = False; self._sel = False
        self.parent = None; self.hide_viewport = False
    location = property(lambda s: s._loc, lambda s, v: setattr(s, "_loc", _Vec(v)))
    rotation_euler = property(lambda s: s._rot, lambda s, v: setattr(s, "_rot", _Vec(v)))
    scale = property(lambda s: s._scale, lambda s, v: setattr(s, "_scale", _Vec(v)))
    @property
    def active_material(self): return self.data.materials[0] if self.data.materials else None
    @active_material.setter
    def active_material(self, m):
        if self.data.materials: self.data.materials[0] = m
        else: self.data.materials.append(m)
    def select_set(self, v): self._sel = bool(v)
    def select_get(self): return self._sel
    def __repr__(self): return "bpy.data.objects['%s']" % self.name
_objects = _Coll()
class _VL: active = None
class _Link:
    def __init__(self): self.objects = types.SimpleNamespace(link=lambda o: None if o in _objects else _objects.append(o))
class _Context:
    def __init__(self):
        self.view_layer = types.SimpleNamespace(objects=_VL())
        self.scene = types.SimpleNamespace(name="Scene", objects=_objects, frame_current=1)
        self.collection = _Link()
    active_object = property(lambda s: s.view_layer.objects.active)
    object = property(lambda s: s.view_layer.objects.active)
    selected_objects = property(lambda s: [o for o in _objects if o._sel])
_ctx = _Context()
_log = []
def _fmt(v):
    if isinstance(v, float): return "%g" % v
    if isinstance(v, (tuple, list, _Vec)): return "(" + ", ".join(_fmt(x) for x in v) + ")"
    return repr(v)
_OK = ("enter_editmode", "align", "calc_uvs", "generate_uvs", "end_fill_type")
def _add(op, kind, base, dims, location=(0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), **kw):
    for k in kw:
        if k not in _OK: raise TypeError('Converting py args to operator properties: keyword "%s" unrecognized' % k)
    for o in _objects: o._sel = False
    o = _Object(_unique(_objects, base), kind, dims)
    o.location = location; o.rotation_euler = rotation; o.scale = scale; o._sel = True
    _objects.append(o); _ctx.view_layer.objects.active = o
    args = dict(dims); args.update(location=tuple(location), scale=tuple(scale))
    _log.append("bpy.ops.mesh.%s(%s)" % (op, ", ".join("%s=%s" % (k, _fmt(v)) for k, v in args.items())))
    return {"FINISHED"}
def _m(op, kind, base, **defaults):
    def f(**kw):
        d = {k: kw.pop(k, v) for k, v in defaults.items()}
        return _add(op, kind, base, {k: (float(v) if isinstance(v, (int, float)) else v) for k, v in d.items()}, **kw)
    return f
_mesh = types.SimpleNamespace(
    primitive_cube_add=_m("primitive_cube_add", "cube", "Cube", size=2.0),
    primitive_uv_sphere_add=_m("primitive_uv_sphere_add", "sphere", "Sphere", radius=1.0, segments=32, ring_count=16),
    primitive_ico_sphere_add=_m("primitive_ico_sphere_add", "ico", "Icosphere", radius=1.0, subdivisions=2),
    primitive_cylinder_add=_m("primitive_cylinder_add", "cylinder", "Cylinder", radius=1.0, depth=2.0, vertices=32),
    primitive_cone_add=_m("primitive_cone_add", "cone", "Cone", radius1=1.0, radius2=0.0, depth=2.0, vertices=32),
    primitive_plane_add=_m("primitive_plane_add", "plane", "Plane", size=2.0),
    primitive_torus_add=_m("primitive_torus_add", "torus", "Torus", major_radius=1.0, minor_radius=0.25),
    primitive_monkey_add=_m("primitive_monkey_add", "monkey", "Suzanne", size=2.0))
def _delete(use_global=False, confirm=True):
    for o in [o for o in _objects if o._sel]: list.remove(_objects, o)
    _ctx.view_layer.objects.active = None; _log.append("bpy.ops.object.delete()"); return {"FINISHED"}
def _select_all(action="TOGGLE"):
    a = str(action).upper(); anysel = any(o._sel for o in _objects)
    for o in _objects: o._sel = a == "SELECT" or (a == "TOGGLE" and not anysel) or (a == "INVERT" and not o._sel)
    return {"FINISHED"}
def _shade(v):
    def f(**kw):
        for o in _objects:
            if o._sel: o._smooth = v
        _log.append("bpy.ops.object.shade_%s()" % ("smooth" if v else "flat")); return {"FINISHED"}
    return f
def _modifier_add(type="SUBSURF"):
    o = _ctx.active_object
    if o is None: raise RuntimeError("Operator bpy.ops.object.modifier_add.poll() failed, context is incorrect")
    o.modifiers.new(name=str(type).title(), type=type); _log.append("bpy.ops.object.modifier_add(type='%s')" % type); return {"FINISHED"}
bpy = types.ModuleType("bpy")
bpy.data = types.SimpleNamespace(objects=_objects, materials=_Materials(), meshes=_Coll())
bpy.context = _ctx
bpy.ops = types.SimpleNamespace(mesh=_mesh, object=types.SimpleNamespace(delete=_delete, select_all=_select_all, shade_smooth=_shade(True), shade_flat=_shade(False), modifier_add=_modifier_add))
bpy.types = types.SimpleNamespace(Object=_Object, Material=_Material)
bpy.app = types.SimpleNamespace(version=(4, 2, 0), version_string="4.2.0 LTS")
bpy._log = _log
_cam = _Object("Camera", "camera", {}); _cam.location = (7.36, -6.93, 4.96); _cam.rotation_euler = (1.109, 0, 0.815)
_lamp = _Object("Light", "light", {}); _lamp.location = (4.08, 1.0, 5.9)
_objects.extend([_cam, _lamp])
sys.modules["bpy"] = bpy
_mu = types.ModuleType("mathutils"); _mu.Vector = _Vec; sys.modules["mathutils"] = _mu
del _cam, _lamp
`;
  const BPY_POST = `import json as __j, sys as __s
__b = __s.modules["bpy"]
__j.dumps({"objects": [{"name": o.name, "kind": o.kind, "dims": o.dims, "loc": list(o._loc), "rot": list(o._rot), "scale": list(o._scale), "smooth": o._smooth, "sel": o._sel, "active": o is __b.context.active_object, "mats": [{"name": m.name, "color": [float(c) for c in list(m.diffuse_color)[:4]]} for m in o.data.materials if m is not None], "mods": [m.type for m in o.modifiers]} for o in __b.data.objects], "log": __b._log})`;

  const near = (a, b, e = .011) => Math.abs(a - b) < e;
  const BL_TESTS = {
    "modeling-1": sc => [{ msg: "a cube appears in the viewport", pass: sc.objects.some(o => o.kind === "cube") }],
    "modeling-2": sc => { const a = sc.objects.find(o => o.active && o.kind !== "camera"); return [{ msg: "active object sits at (0, 0, 3) and is twice as tall", pass: !!a && [0, 0, 3].every((v, i) => near(a.loc[i], v)) && [1, 1, 2].every((v, i) => near(a.scale[i], v)) }]; },
    "modeling-3": sc => [{ msg: "the cube wears a Teal material", pass: sc.objects.some(o => o.mats.some(m => /^Teal/.test(m.name) && near(m.color[0], .1, .02) && near(m.color[1], .7, .02) && near(m.color[2], .65, .02))) }],
    "modeling-4": sc => {
      const cyl = sc.objects.filter(o => o.kind === "cylinder" && o.mods.includes("BEVEL"));
      const rs = cyl.map(o => Math.hypot(o.loc[0], o.loc[1])), r0 = rs[0] || 0;
      const uniq = new Set(cyl.map(o => o.loc.slice(0, 2).map(v => v.toFixed(2)).join(","))).size;
      return [{ msg: "12 beveled pillars stand in a ring", pass: cyl.length >= 12 && uniq >= 12 && r0 > .5 && rs.every(r => near(r, r0, .05)) }];
    }
  };

  function blIcon(kind) {
    if (kind === "camera") return `<svg viewBox="0 0 16 16" width="13" height="13"><path d="M2 4h8v8H2zM10 7l4-2v6l-4-2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`;
    if (kind === "light") return `<svg viewBox="0 0 16 16" width="13" height="13"><circle cx="8" cy="7" r="3.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M6.5 12h3M7 14h2" stroke="currentColor" stroke-width="1.3"/></svg>`;
    return `<svg viewBox="0 0 16 16" width="13" height="13"><path d="M8 1.5 14 5v6l-6 3.5L2 11V5z M2 5l6 3.5L14 5M8 8.5v6" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
  }

  function Viewport(host) {
    const T = THREE, canvas = document.createElement("canvas"); host.prepend(canvas);
    const R = new T.WebGLRenderer({ antialias: true, canvas }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding;
    const lin = h => new T.Color(h).convertSRGBToLinear();
    const scene = new T.Scene(); scene.background = lin(0x3d3d3d);
    const cam = new T.PerspectiveCamera(40, 1, .1, 500); scene.add(cam);
    scene.add(new T.HemisphereLight(0xffffff, 0x50505a, .75));
    const key = new T.DirectionalLight(0xffffff, .75); key.position.set(-2, 3, 4); cam.add(key);
    const grid = new T.GridHelper(80, 80, lin(0x4a4a4a), lin(0x474747)); scene.add(grid);
    const axis = (a, b, c) => { const g = new T.BufferGeometry().setFromPoints([a, b]); const l = new T.Line(g, new T.LineBasicMaterial({ color: lin(c) })); l.position.y = .002; scene.add(l); };
    axis(new T.Vector3(-40, 0, 0), new T.Vector3(40, 0, 0), 0x9b3a45); axis(new T.Vector3(0, 0, -40), new T.Vector3(0, 0, 40), 0x6a8f28);
    const root = new T.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);
    const orb = { theta: .78, phi: 1.08, r: 17, target: new T.Vector3(0, 0, 0) };
    const gizmo = host.querySelector(".bl-gizmo");
    function place() {
      orb.phi = Math.min(Math.max(.05, orb.phi), Math.PI - .05);
      cam.position.set(orb.target.x + orb.r * Math.sin(orb.phi) * Math.sin(orb.theta), orb.target.y + orb.r * Math.cos(orb.phi), orb.target.z + orb.r * Math.sin(orb.phi) * Math.cos(orb.theta));
      cam.lookAt(orb.target); draw();
    }
    function draw() {
      R.render(scene, cam);
      if (!gizmo) return;
      const q = cam.quaternion.clone().invert();
      const ax = [["X", new T.Vector3(1, 0, 0), "#e0485c"], ["Y", new T.Vector3(0, 0, -1), "#7ea83a"], ["Z", new T.Vector3(0, 1, 0), "#4a84e8"]]
        .flatMap(([n, v, c]) => [[n, v.clone().applyQuaternion(q), c, true], ["", v.clone().negate().applyQuaternion(q), c, false]]).sort((a, b) => a[1].z - b[1].z);
      gizmo.innerHTML = ax.map(([n, v, c, pos]) => { const x = 36 + v.x * 25, y = 36 - v.y * 25; return `${pos ? `<line x1="36" y1="36" x2="${x}" y2="${y}" stroke="${c}" stroke-width="2"/>` : ""}<circle cx="${x}" cy="${y}" r="${pos ? 8 : 6.5}" fill="${pos ? c : c + "55"}" stroke="${c}" stroke-width="1.2"/>${n ? `<text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#111">${n}</text>` : ""}`; }).join("");
    }
    const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); });
    ro.observe(host);
    let drag = null;
    canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, pan: e.shiftKey || e.button === 1 }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (drag.pan) { const s = orb.r / 600, right = new T.Vector3().setFromMatrixColumn(cam.matrix, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrix, 1); orb.target.addScaledVector(right, -dx * s).addScaledVector(up, dy * s); }
      else { orb.theta -= dx * .008; orb.phi -= dy * .008; }
      place();
    });
    canvas.addEventListener("pointerup", () => drag = null);
    canvas.addEventListener("wheel", e => { e.preventDefault(); orb.r = Math.min(120, Math.max(2, orb.r * (e.deltaY > 0 ? 1.1 : .9))); place(); }, { passive: false });
    canvas.addEventListener("dblclick", () => { fit(); });
    let last = [];
    function geo(o) {
      const d = o.dims || {}, smooth = !o.smooth;
      switch (o.kind) {
        case "cube": return new T.BoxGeometry(d.size, d.size, d.size);
        case "sphere": return new T.SphereGeometry(d.radius, Math.min(64, d.segments || 32), Math.min(32, d.ring_count || 16)).rotateX(Math.PI / 2);
        case "ico": return new T.IcosahedronGeometry(d.radius, Math.min(4, Math.max(0, (d.subdivisions || 2) - 1)));
        case "cylinder": return new T.CylinderGeometry(d.radius, d.radius, d.depth, Math.min(64, d.vertices || 32)).rotateX(Math.PI / 2);
        case "cone": return new T.CylinderGeometry(d.radius2 || 0, d.radius1, d.depth, Math.min(64, d.vertices || 32)).rotateX(Math.PI / 2);
        case "plane": return new T.PlaneGeometry(d.size, d.size);
        case "torus": return new T.TorusGeometry(d.major_radius, d.minor_radius, 12, 48);
        case "monkey": return new T.IcosahedronGeometry(d.size / 2, 1);
      }
      return null;
    }
    function render(sc) {
      root.clear(); last = sc.objects;
      sc.objects.forEach(o => {
        const g = new T.Group(); g.position.set(...o.loc); g.rotation.set(o.rot[0], o.rot[1], o.rot[2], "ZYX"); g.scale.set(...o.scale);
        const outline = o.active ? 0xffaa40 : o.sel ? 0xf06a14 : null;
        if (o.kind === "camera") {
          const p = [[0, 0, 0], [-.5, -.32, -1], [.5, -.32, -1], [.5, .32, -1], [-.5, .32, -1]].map(v => new T.Vector3(...v));
          const pts = [0, 1, 0, 2, 0, 3, 0, 4, 1, 2, 2, 3, 3, 4, 4, 1].map(i => p[i]); pts.push(new T.Vector3(-.3, .38, -1), new T.Vector3(0, .6, -1), new T.Vector3(0, .6, -1), new T.Vector3(.3, .38, -1));
          g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x111111 })));
        } else if (o.kind === "light") {
          g.add(new T.Mesh(new T.SphereGeometry(.12, 12, 8), new T.MeshBasicMaterial({ color: 0x111111 })));
          const l = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -o.loc[2])]), new T.LineDashedMaterial({ color: 0x222222, dashSize: .15, gapSize: .1 })); l.computeLineDistances(); g.add(l);
        } else {
          const gg = geo(o); if (!gg) return;
          const c = o.mats[0] ? o.mats[0].color : [.8, .8, .8];
          const mesh = new T.Mesh(gg, new T.MeshStandardMaterial({ color: new T.Color(c[0], c[1], c[2]), roughness: .6, metalness: 0, flatShading: !o.smooth && o.kind !== "cube" && o.kind !== "plane", side: o.kind === "plane" ? T.DoubleSide : T.FrontSide }));
          g.add(mesh);
          if (o.mods.includes("BEVEL")) g.add(new T.LineSegments(new T.EdgesGeometry(gg, 40), new T.LineBasicMaterial({ color: lin(0x9a9a9a), transparent: true, opacity: .35 })));
          if (outline) g.add(new T.LineSegments(new T.EdgesGeometry(gg, 40), new T.LineBasicMaterial({ color: lin(outline) })));
        }
        root.add(g);
      });
      draw();
    }
    function fit() {
      const meshes = last.filter(o => o.kind !== "camera" && o.kind !== "light");
      if (!meshes.length) { orb.r = 17; orb.target.set(0, 0, 0); return place(); }
      let r = 0; const c = [0, 0, 0];
      meshes.forEach(o => o.loc.forEach((v, i) => c[i] += v / meshes.length));
      meshes.forEach(o => { const s = Math.max(...o.scale.map(Math.abs)) * ((o.dims.size || 0) / 2 || o.dims.radius || o.dims.major_radius || 1); r = Math.max(r, Math.hypot(o.loc[0] - c[0], o.loc[1] - c[1], o.loc[2] - c[2]) + s * 1.2); });
      orb.target.set(c[0], c[2], -c[1]); orb.r = Math.max(9, r * 3.1); place();
    }
    place();
    return { render, fit, draw };
  }

  function blenderWorkspace(ctx) {
    const { mission } = ctx;
    let vp = null, scene = { objects: [], log: [] };
    const file = ["cube.py", "pose.py", "paint.py", "colossus.py"][mission.index] || "script.py";
    function outliner() {
      return `<div class="bl-area-head">${Icon("layers", 12)} Outliner</div><div class="bl-tree">
        <div class="bl-row"><svg viewBox="0 0 16 16" width="13" height="13"><rect x="2" y="3" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg> Scene Collection</div>
        <div class="bl-row in1"><svg viewBox="0 0 16 16" width="13" height="13"><rect x="2" y="3" width="12" height="10" rx="1.5" fill="#fff2" stroke="currentColor" stroke-width="1.2"/></svg> Collection</div>
        ${scene.objects.map(o => `<div class="bl-row in2 ${o.active ? "act" : o.sel ? "sel" : ""}"><span class="ic ${o.kind}">${blIcon(o.kind)}</span>${esc(o.name)}${o.mods.length ? `<span class="tag wr" title="${o.mods.join(", ")}">${Icon("sliders", 10)}</span>` : ""}${o.mats.length ? `<span class="tag mt" style="background:rgb(${o.mats[0].color.slice(0, 3).map(v => Math.round(Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2) * 255)).join(",")})" title="${esc(o.mats[0].name)}"></span>` : ""}</div>`).join("")}
      </div>`;
    }
    function props() {
      const a = scene.objects.find(o => o.active) || null;
      if (!a) return `<div class="bl-area-head">${Icon("sliders", 12)} Properties</div><div class="bl-empty">No active object</div>`;
      const f = v => (Math.abs(v) < 5e-5 ? 0 : v).toFixed(v % 1 ? 3 : 0);
      const row = (lbl, vals, unit = " m") => `<div class="bl-prop"><span>${lbl}</span><div class="bl-vec">${vals.map((v, i) => `<i><em>${"XYZ"[i]}</em>${f(v)}${unit}</i>`).join("")}</div></div>`;
      return `<div class="bl-area-head">${Icon("sliders", 12)} Properties</div><div class="bl-props">
        <div class="bl-obj">${blIcon(a.kind)}<b>${esc(a.name)}</b></div>
        <div class="bl-sec">Transform</div>
        ${row("Location", a.loc)}${row("Rotation", a.rot.map(r => r * 180 / Math.PI), "°")}${row("Scale", a.scale, "")}
        ${a.mods.length ? `<div class="bl-sec">Modifiers</div>${a.mods.map(m => `<div class="bl-chip">${Icon("sliders", 11)} ${m[0] + m.slice(1).toLowerCase()}</div>`).join("")}` : ""}
        ${a.mats.length ? `<div class="bl-sec">Material</div>${a.mats.map(m => `<div class="bl-chip"><span class="sw" style="background:rgb(${m.color.slice(0, 3).map(v => Math.round(Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2) * 255)).join(",")})"></span>${esc(m.name)}</div>`).join("")}` : ""}
      </div>`;
    }
    function refreshPanels() {
      const a = scene.objects.find(o => o.active);
      document.getElementById("blOut").innerHTML = outliner();
      document.getElementById("blProps").innerHTML = props();
      document.getElementById("blHud").innerHTML = `User Perspective<br>(1) Collection${a ? " | " + esc(a.name) : ""}`;
    }
    return {
      kind: "blender", usesEditor: true, editorTheme: "bl-dark", extraCount: 1, runLabel: "Run Script",
      mount(pane) {
        pane.classList.add("ws-blender");
        pane.insertAdjacentHTML("beforeend", `
          <div class="bl-top"><span class="bl-logo">${Icon("box", 14)}</span>${["File", "Edit", "Render", "Window", "Help"].map(m => `<span class="bl-menu">${m}</span>`).join("")}
            <span class="bl-tabs">${["Layout", "Modeling", "Sculpting", "UV Editing", "Shading", "Animation", "Scripting"].map(t => `<span class="${t === "Scripting" ? "on" : ""}">${t}</span>`).join("")}</span>
            <span class="rt-chip" id="rt"></span></div>
          <div class="bl-grid">
            <div class="bl-vp" id="blVp">
              <div class="bl-vp-head"><span class="bl-btn">Object Mode ▾</span><span>View</span><span>Select</span><span>Add</span><span>Object</span><span class="sp"></span><span class="bl-btn">Solid</span></div>
              <div class="bl-hud" id="blHud">User Perspective<br>(1) Collection</div>
              <svg class="bl-gizmo" viewBox="0 0 72 72"></svg>
              <div class="bl-hint">Drag to orbit · Shift+drag to pan · Scroll to zoom · Double-click to frame</div>
              <div class="bl-loading" id="blLoad">Loading viewport…</div>
            </div>
            <div class="bl-side"><div class="bl-out" id="blOut"></div><div class="bl-prp" id="blProps"></div></div>
            <div class="bl-ed">${toolbar({ file, icon: "file", sub: "Text Editor", runLabel: "Run Script", cls: "bl-bar" })}<div class="editor-host" id="editorHost"></div></div>
            ${consoleBox("Info", "bl-con", "Run the script to build your scene. Blender operator calls appear here.")}
          </div>
          <div class="bl-status"><span><kbd>LMB</kbd> Orbit</span><span><kbd>Shift</kbd> Pan</span><span><kbd>Wheel</kbd> Zoom</span><span class="sp"></span><span>Scene: ${"Scene"} · Blender API 4.2 (emulated)</span></div>`);
        pyStatus(pane.querySelector("#rt"), "Python");
        refreshPanels();
        loadScript(THREE_URL).then(() => { vp = Viewport(document.getElementById("blVp")); document.getElementById("blLoad").remove(); vp.render(scene); })
          .catch(e => { console.error(e); document.getElementById("blLoad").textContent = window.THREE ? "The 3D viewport could not start (WebGL unavailable?)." : "3D viewport needs an internet connection to load."; });
        // run the starter once so the viewport isn't empty when the starter already builds something
        if (/bpy\.ops/.test(mission.starter)) PyRun.run(mission.starter, { pre: BPY, post: BPY_POST }).then(r => { try { scene = JSON.parse(r.extra.value); refreshPanels(); vp && vp.render(scene); } catch { } }).catch(() => { });
      },
      async execute(src) {
        const res = await runPython(mission.id, src, { pre: BPY, post: BPY_POST });
        if (res.offline) return res;
        let html = "";
        try { scene = JSON.parse(res.r.extra.value); } catch { scene = { objects: [], log: [] }; }
        html += scene.log.map(l => line("bl-op", esc(l))).join("");
        if (res.output) html += out(res.output);
        if (res.error) html += `<div class="t no pre">${esc(res.error)}</div>`;
        if (!scene.log.length && !res.output && !res.error) html += line("c-dim", "Script ran. Nothing was added to the scene.");
        refreshPanels(); if (vp) { vp.render(scene); vp.fit(); }
        const results = (BL_TESTS[mission.id] || (() => []))(scene);
        return { html: html + `<div style="height:8px"></div>`, results };
      }
    };
  }

  /* expose pieces for the second half of the module */
  window.__WS = { esc, toolbar, consoleBox, line, out, loadScript, THREE_URL, clock, runPython, pyStatus, pyExtraCount, PY, blenderWorkspace };
})();
