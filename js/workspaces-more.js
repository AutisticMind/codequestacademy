/* Course workspaces, part 2: Git, Kali lab, report, Minecraft mod preview, DLL tools, assembler, disassembler,
   Python / notebook, JavaScript devtools and native build consoles. Plus Workspace.create(). */
(function () {
  const { esc, toolbar, consoleBox, line, out, loadScript, THREE_URL, clock, runPython, pyStatus, pyExtraCount, blenderWorkspace } = window.__WS;
  const { Terminal, GitSim, argv, shell, editorModal } = window.Term;
  const chrome = (title, cls = "") => `<div class="win-bar ${cls}"><span class="dots"><i></i><i></i><i></i></span><span class="win-title">${title}</span><span class="rt-chip" id="rt"></span></div>`;

  /* =========================== GIT =========================== */
  function gitWorkspace(ctx) {
    const { mission } = ctx, sim = GitSim(mission.index), S = sim.S;
    let term;
    const prompt = () => `<span class="tc-green">hero@archive</span>:<span class="tc-blue">~/archive</span>${S.repo ? `<span class="tc-pink"> (${esc(S.head)}${S.merge ? "|MERGING" : ""})</span>` : ""}$ `;
    const COLORS = ["#ff4d8d", "#2dd4f0", "#a3e635", "#fbbf24", "#a78bfa"];
    function graph() {
      const el = document.getElementById("gitGraph"); if (!el) return;
      const heads = Object.values(S.branches);
      if (!S.repo) { el.innerHTML = `<div class="g-empty">${Icon("gitBranch", 22)}<b>Not a repository yet</b><span>Run <code>git init</code> to start tracking time.</span></div>`; return; }
      if (!heads.length) { el.innerHTML = `<div class="g-empty">${Icon("gitBranch", 22)}<b>No commits yet</b><span>Branch <code>${esc(S.head)}</code> is waiting for its first save point.</span></div>`; return; }
      const ids = new Set(); heads.forEach(h => sim.ancestors(h).forEach(x => ids.add(x)));
      const list = [...ids].map(i => S.commits[i]).sort((a, b) => b.time - a.time);
      const lanes = []; list.slice().reverse().forEach(c => { if (!lanes.includes(c.branch)) lanes.push(c.branch); });
      lanes.sort((a, b) => (a === "main" ? -1 : b === "main" ? 1 : 0));
      const H = 40, X = l => 16 + lanes.indexOf(l) * 20, row = {}; list.forEach((c, i) => row[c.id] = i);
      const Y = id => 20 + row[id] * H;
      let svg = "";
      list.forEach(c => c.parents.forEach(p => { if (row[p] === undefined) return; const x1 = X(c.branch), y1 = Y(c.id), x2 = X(S.commits[p].branch), y2 = Y(p), col = COLORS[lanes.indexOf(x1 === x2 ? c.branch : (c.parents[0] === p ? c.branch : S.commits[p].branch === c.branch ? c.branch : S.commits[p].branch)) % 5];
        svg += x1 === x2 ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2"/>` : `<path d="M${x1} ${y1} C ${x1} ${y1 + H * .7}, ${x2} ${y2 - H * .7}, ${x2} ${y2}" stroke="${col}" stroke-width="2" fill="none"/>`; }));
      list.forEach(c => { const col = COLORS[lanes.indexOf(c.branch) % 5]; svg += `<circle cx="${X(c.branch)}" cy="${Y(c.id)}" r="${c.parents.length > 1 ? 6.5 : 5.5}" fill="#0b0d13" stroke="${col}" stroke-width="2.5"/>${c.parents.length > 1 ? `<circle cx="${X(c.branch)}" cy="${Y(c.id)}" r="2.5" fill="${col}"/>` : ""}`; });
      const w = 16 + lanes.length * 20;
      el.innerHTML = `<div class="g-wrap" style="height:${list.length * H}px"><svg width="${w}" height="${list.length * H}">${svg}</svg>
        ${list.map((c, i) => { const refs = Object.entries(S.branches).filter(([, v]) => v === c.id).map(([k]) => `<span class="g-ref ${k === S.head ? "head" : ""}" style="--rc:${COLORS[Math.max(0, lanes.indexOf(k)) % 5]}">${k === S.head ? "HEAD → " : ""}${esc(k)}</span>`).join("");
          return `<div class="g-row" style="top:${i * H}px;left:${w + 6}px"><div class="g-msg">${refs}<span>${esc(c.msg)}</span></div><span class="g-sha">${sim.short(c.id)}</span></div>`; }).join("")}</div>`;
      const st = document.getElementById("gitState");
      if (st) { const ch = Object.keys(S.files).filter(f => S.files[f] !== (S.index[f])).length; st.innerHTML = `<span>${Icon("gitBranch", 12)} ${esc(S.head)}</span><span>${Object.keys(S.files).length} files</span>${S.merge ? `<span class="tc-red">merging</span>` : ch ? `<span class="tc-yellow">${ch} unstaged</span>` : `<span class="tc-green">clean</span>`}`; }
    }
    const TESTS = [
      () => [{ msg: "the folder is now a Git repository", pass: S.repo }],
      () => [{ msg: "a commit exists and the working tree is clean", pass: !!sim.headId() && Object.keys(S.files).every(f => S.commits[sim.headId()].tree[f] === S.files[f]) }],
      () => [{ msg: "HEAD is on feature/dragon", pass: S.head === "feature/dragon" }],
      () => { const h = sim.headId(), c = h && S.commits[h]; return [{ msg: "main has a merge commit joining both timelines", pass: S.head === "main" && !!c && c.parents.length === 2 }, { msg: "dragon.txt has no conflict markers left", pass: !!c && c.parents.length === 2 && !sim.hasMarkers(c.tree["dragon.txt"]) }]; }
    ];
    return {
      kind: "git", usesEditor: false, extraCount: TESTS[mission.index]().length, runLabel: "Check",
      mount(pane) {
        pane.classList.add("ws-term", "ws-git");
        pane.insertAdjacentHTML("beforeend", `${chrome("hero@archive: ~/archive — bash")}
          <div class="git-grid"><div class="term-host" id="term"></div>
            <aside class="git-side"><div class="side-head">${Icon("gitBranch", 13)} Commit graph</div><div class="git-graph" id="gitGraph"></div><div class="git-state" id="gitState"></div></aside></div>
          <div class="term-actions"><span class="xs muted">Type commands and press Enter. ↑ for history, Tab to complete. <code>nano file</code> opens an editor.</span><span class="sp"></span><button class="btn btn-sm" id="hintBtn">${Icon("bulb", 13)} Hint</button><button class="btn btn-sm" id="reset">${Icon("reset", 13)} Reset repo</button><button class="btn btn-sm btn-primary" id="run">${Icon("check", 13)} Check</button></div>
          ${consoleBox("Objectives", "obj-con", "Objectives update as you type commands.")}`);
        const done = new Set();
        term = Terminal(document.getElementById("term"), {
          prompt,
          banner: `<span class="tc-dim">Git 2.47 practice shell · files in this folder: ${Object.keys(S.files).map(esc).join(", ")}</span>`,
          complete: words => words[0] === "git" ? (words.length === 1 ? ["init", "status", "add", "commit", "log", "branch", "switch", "checkout", "merge", "diff", "restore"] : [...Object.keys(S.files), ...Object.keys(S.branches), "main", ".", "-m", "-c"]) : ["git", "ls", "cat", "nano", "echo", "clear", "help", ...Object.keys(S.files)],
          exec: (cmd, t) => {
            const a = argv(cmd); if (!a.length) return "";
            if (a[0] === "clear") { t.clear(); return ""; }
            if (a[0] === "help") return "Try: git status · git add . · git commit -m \"msg\" · git log --oneline --all · git branch · git switch -c name · git merge name\nShell: ls · cat file · nano file · echo text > file · clear";
            if (a[0] === "git") return sim.git(a.slice(1));
            const r = shell(S.files, "/home/hero/archive", a, cmd, f => editorModal(f, S.files[f] || "", v => { S.files[f] = v; t.print(`<span class="tc-dim">Saved ${esc(f)}</span>`); graph(); ctx.autoCheck(); }));
            return r !== null ? r : `<span class="tc-red">${esc(a[0])}: command not found</span>`;
          }
        });
        term.onCommand = () => { graph(); ctx.autoCheck(); };
        graph(); setTimeout(() => term.focus(), 200);
      },
      focus() { term && term.focus(); },
      getSource: () => term.history().join("\n"),
      async execute() { return { html: "", results: TESTS[mission.index]() }; },
      resetAll() { location.reload(); }
    };
  }

  /* =========================== KALI LAB SHELL =========================== */
  const KALI_PROMPT = (dir = "~") => `<span class="tc-kb">┌──(</span><span class="tc-kr">hero㉿kali</span><span class="tc-kb">)-[</span><span class="tc-white">${dir}</span><span class="tc-kb">]</span>\n<span class="tc-kb">└─</span><span class="tc-kr">$</span> `;
  function kaliWorkspace(ctx) {
    const { mission } = ctx; let term;
    const fs = { "notes.txt": "RULES OF ENGAGEMENT\n- Lab network only: 10.10.14.0/24\n- Your target: 10.10.14.20 (a VM you own)\n- Anything else is out of scope\n", "targets.txt": "10.10.14.20\n" };
    const IPA = `1: <span class="tc-cyan">lo</span>: &lt;LOOPBACK,UP,LOWER_UP&gt; mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet <span class="tc-magenta">127.0.0.1</span>/8 scope host lo
2: <span class="tc-cyan">eth0</span>: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 qdisc fq_codel state <span class="tc-green">UP</span> group default qlen 1000
    link/ether <span class="tc-yellow">08:00:27:4e:66:a1</span> brd ff:ff:ff:ff:ff:ff
    inet <span class="tc-magenta">10.10.14.7</span>/24 brd 10.10.14.255 scope global eth0`;
    function exec(cmd, t) {
      const a = argv(cmd); if (!a.length) return "";
      const [c, ...r] = a;
      switch (c) {
        case "clear": t.clear(); return "";
        case "whoami": return "hero";
        case "id": return "uid=1000(hero) gid=1000(hero) groups=1000(hero),27(sudo)";
        case "hostname": return "kali";
        case "uname": return r.includes("-a") ? "Linux kali 6.11.2-amd64 #1 SMP PREEMPT_DYNAMIC Kali 6.11.2-1kali1 (2024-10-15) x86_64 GNU/Linux" : r.includes("-r") ? "6.11.2-amd64" : "Linux";
        case "ip": return /^(a|addr|address)$/.test(r[0] || "") ? IPA : r[0] === "r" || r[0] === "route" ? "default via 10.10.14.1 dev eth0\n10.10.14.0/24 dev eth0 proto kernel scope link src 10.10.14.7" : "Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\n       try: ip a";
        case "ifconfig": return `<span class="tc-cyan">eth0</span>: flags=4163&lt;UP,BROADCAST,RUNNING,MULTICAST&gt;  mtu 1500\n        inet 10.10.14.7  netmask 255.255.255.0  broadcast 10.10.14.255`;
        case "history": return t.history().map((h, i) => `  ${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n");
        case "sudo": return `<span class="tc-yellow">[sudo]</span> This practice lab runs without root. You won't need sudo here.`;
        case "ping": { const h = r.find(x => !x.startsWith("-")); if (!h) return "ping: usage error: Destination address required"; if (!/^10\.10\.14\.\d+$/.test(h)) return `<span class="tc-red">Out of scope: ${esc(h)} is not in your lab network (10.10.14.0/24). Only test systems you're authorized to test.</span>`; return `PING ${h} 56(84) bytes of data.\n` + [1, 2, 3].map(i => `64 bytes from ${h}: icmp_seq=${i} ttl=64 time=0.${300 + i * 37} ms`).join("\n") + `\n\n--- ${h} ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss`; }
        case "nmap": { const h = r.find(x => /^\d/.test(x)); if (!h) return "Nmap 7.95 ( https://nmap.org )\nUsage: nmap [Scan Type(s)] [Options] {target specification}"; if (h !== "10.10.14.20") return `<span class="tc-red">Refusing to scan ${esc(h)}: it is not in your written scope (see notes.txt).</span>`; return `Starting Nmap 7.95 at ${new Date().toISOString().slice(0, 16).replace("T", " ")}\nNmap scan report for 10.10.14.20\nHost is up (0.00041s latency).\nNot shown: 997 closed tcp ports (reset)\nPORT     STATE SERVICE\n22/tcp   <span class="tc-green">open</span>  ssh\n80/tcp   <span class="tc-green">open</span>  http\n3306/tcp <span class="tc-green">open</span>  mysql\n\nNmap done: 1 IP address (1 host up) scanned in 0.42 seconds`; }
        case "help": return "Lab commands: whoami · id · hostname · uname -a · ip a · ifconfig · ping · nmap 10.10.14.20 · ls · cat · history · clear";
        case "exit": return "logout is disabled in the practice lab.";
      }
      const s = shell(fs, "/home/hero", a, cmd, f => editorModal(f, fs[f] || "", v => { fs[f] = v; }));
      return s !== null ? s : `<span class="tc-red">${esc(c)}: command not found</span>`;
    }
    return {
      kind: "kali", usesEditor: false, extraCount: 0, runLabel: "Check",
      mount(pane) {
        pane.classList.add("ws-term", "ws-kali");
        pane.insertAdjacentHTML("beforeend", `${chrome("hero@kali: ~ — Lab VM (isolated network)", "kali")}
          <div class="term-host kali-term" id="term"></div>
          <div class="term-actions"><span class="xs muted">This is a sandboxed practice VM. Type commands and press Enter.</span><span class="sp"></span><button class="btn btn-sm" id="hintBtn">${Icon("bulb", 13)} Hint</button><button class="btn btn-sm" id="reset">${Icon("reset", 13)} Clear</button><button class="btn btn-sm btn-primary" id="run">${Icon("check", 13)} Check</button></div>
          ${consoleBox("Objectives", "obj-con", "Objectives update as you type commands.")}`);
        term = Terminal(document.getElementById("term"), { prompt: () => KALI_PROMPT(), exec, banner: `<span class="tc-dim">Linux kali 6.11.2-amd64 x86_64 · practice lab · read notes.txt for your scope</span>`, complete: ["whoami", "uname", "ip", "ifconfig", "hostname", "nmap", "ping", "cat", "ls", "notes.txt", "targets.txt", "clear", "history", "-a"] });
        term.onCommand = () => ctx.autoCheck();
        setTimeout(() => term.focus(), 200);
      },
      focus() { term && term.focus(); },
      getSource: () => term.history().join("\n"),
      async execute() { return { html: "", results: [] }; },
      resetAll() { term.clear(); }
    };
  }

  /* =========================== KALI + PYTHON =========================== */
  function kaliPyWorkspace(ctx) {
    const { mission } = ctx, file = mission.id === "hacking-3" ? "app_db.py" : "scope_check.py";
    return {
      kind: "kalipy", usesEditor: true, editorTheme: "kali", extraCount: pyExtraCount(mission.id),
      mount(pane) {
        pane.classList.add("ws-kali");
        pane.insertAdjacentHTML("beforeend", `${chrome("hero@kali: ~/lab — Lab VM", "kali")}${toolbar({ file, icon: "file", sub: "Python 3" })}<div class="editor-host" id="editorHost"></div>${consoleBox("Terminal", "kali-con", "Run to execute <code>python3 " + file + "</code> in the lab.")}`);
        pyStatus(pane.querySelector("#rt"), "Python");
      },
      async execute(src) {
        const res = await runPython(mission.id, src);
        let html = `<div class="t pre">${KALI_PROMPT("~/lab")}python3 ${file}</div>`;
        if (res.offline) return { html: html + res.html, results: res.results };
        if (res.output) html += out(res.output);
        if (res.error) html += `<div class="t no pre">${esc(res.error)}</div>`;
        html += line("c-dim", "Running security tests against your code…");
        return { html, results: res.results };
      }
    };
  }

  /* =========================== REPORT =========================== */
  function reportWorkspace(ctx) {
    const KEYS = ["Title", "Severity", "Summary", "Steps to Reproduce", "Impact", "Remediation"];
    function preview(src) {
      const f = {}; let cur = null;
      src.split("\n").forEach(l => { const m = l.match(/^\s*(title|severity|summary|steps to reproduce|impact|remediation)\s*:\s*(.*)$/i); if (m) { cur = KEYS.find(k => k.toLowerCase() === m[1].toLowerCase()); f[cur] = m[2]; } else if (cur) f[cur] += "\n" + l; });
      const sev = (f.Severity || "").trim().toLowerCase(), sc = /crit/.test(sev) ? "crit" : /high/.test(sev) ? "high" : /med/.test(sev) ? "med" : /low/.test(sev) ? "low" : "none";
      const body = s => { const ls = (s || "").trim().split("\n").filter(Boolean); if (!ls.length) return `<div class="rp-missing">Missing</div>`; const list = ls.every(l => /^\s*(\d+[.)]|-|\*)\s+/.test(l)); return list ? `<ol>${ls.map(l => `<li>${esc(l.replace(/^\s*(\d+[.)]|-|\*)\s+/, ""))}</li>`).join("")}</ol>` : ls.map(l => `<p>${esc(l)}</p>`).join(""); };
      document.getElementById("rpView").innerHTML = `
        <div class="rp-head"><span class="rp-id">REPORT #CQ-${new Date().getFullYear()}-0042</span><span class="rp-status">Draft</span></div>
        <h3>${esc((f.Title || "").trim()) || '<span class="rp-missing">Untitled report</span>'}</h3>
        <div class="rp-meta"><span class="sev ${sc}">${sc === "none" ? "No severity" : esc((f.Severity || "").trim())}</span><span>Asset: lab-app (10.10.14.20)</span><span>Weakness: CWE-89 SQL Injection</span></div>
        ${["Summary", "Steps to Reproduce", "Impact", "Remediation"].filter(k => k !== "Summary" || f.Summary).map(k => `<div class="rp-sec"><b>${k}</b>${body(f[k])}</div>`).join("")}`;
    }
    return {
      kind: "report", usesEditor: true, editorTheme: "kali", extraCount: 0, runLabel: "Submit",
      mount(pane) {
        pane.classList.add("ws-report");
        pane.insertAdjacentHTML("beforeend", `${chrome("Disclosure report — Lab VM", "kali")}<div class="rp-grid"><div class="rp-edit">${toolbar({ file: "report.md", icon: "file", sub: "Markdown", runLabel: "Submit" })}<div class="editor-host" id="editorHost"></div></div><div class="rp-view" id="rpView"></div></div>${consoleBox("Triage", "", "Submit to have your report triaged.")}`);
        preview(ctx.mission.starter);
      },
      onChange: preview,
      async execute(src) { preview(src); return { html: line("c-dim", `[${clock()}] Report received. Triage checks:`), results: [] }; }
    };
  }

  /* =========================== MINECRAFT =========================== */
  function px(draw) { const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d"); draw(g); return c; }
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
  function noise(g, base, amt, seed, y0 = 0, y1 = 16) { const r = rng(seed); for (let y = y0; y < y1; y++) for (let x = 0; x < 16; x++) { g.fillStyle = shade(base, 1 - amt / 2 + r() * amt); g.fillRect(x, y, 1, 1); } }
  const RUBY_ART = ["......####......", ".....#aaab#.....", "....#aabbbc#....", "...#abbbbbbc#...", "..#abbbbbbbbc#..", "..#bbbbbbbbbc#..", "..#bbbbbbbbcc#..", "...#cbbbbbbcc#..", "...#ccbbbbcc#...", "....#ccbbcc#....", ".....#cccc#.....", "......#cc#......", ".......##.......", "................", "................", "................"];
  const rubyCanvas = () => px(g => { const col = { "#": "#3d0611", a: "#ff9aae", b: "#e0234e", c: "#8f0f2a" }; RUBY_ART.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y + 2, 1, 1); } })); });
  const rubyBlockCanvas = () => px(g => { noise(g, "#c81d3f", .25, 77); g.fillStyle = "#ff7b93"; [[2, 2], [3, 2], [2, 3], [9, 4], [10, 4], [12, 10], [5, 11], [6, 11]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); g.strokeStyle = "#6e0b20"; g.strokeRect(.5, .5, 15, 15); });

  function MCPreview(host) {
    const T = THREE, canvas = document.createElement("canvas"); host.prepend(canvas);
    const R = new T.WebGLRenderer({ antialias: false, canvas }); R.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(); scene.background = new T.Color("#9cc8ff"); scene.fog = new T.Fog("#9cc8ff", 14, 34);
    const cam = new T.PerspectiveCamera(60, 1, .1, 100);
    scene.add(new T.AmbientLight(0xffffff, .72)); const sun = new T.DirectionalLight(0xffffff, .55); sun.position.set(5, 10, 3); scene.add(sun);
    const tex = c => { const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; return t; };
    const M = c => new T.MeshLambertMaterial({ map: tex(c) });
    const grassTop = M(px(g => noise(g, "#5f9e3c", .3, 3))), dirt = M(px(g => noise(g, "#86603a", .3, 5)));
    const grassSide = M(px(g => { noise(g, "#86603a", .3, 7); noise(g, "#5f9e3c", .3, 9, 0, 3); const r = rng(11); for (let x = 0; x < 16; x++) if (r() > .5) { g.fillStyle = "#5a9638"; g.fillRect(x, 3, 1, 1); } }));
    const logSide = M(px(g => { noise(g, "#6b4a2b", .25, 13); g.fillStyle = "#4e3520"; for (let x = 1; x < 16; x += 4) g.fillRect(x, 0, 1, 16); }));
    const leaves = new T.MeshLambertMaterial({ map: tex(px(g => { const r = rng(17); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { if (r() < .18) continue; g.fillStyle = shade("#3f8a2a", .7 + r() * .5); g.fillRect(x, y, 1, 1); } })), transparent: true, alphaTest: .5 });
    const box = new T.BoxGeometry(1, 1, 1), grassMats = [grassSide, grassSide, grassTop, dirt, grassSide, grassSide];
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) {
      const g = new T.Mesh(box, grassMats); g.position.set(x, 0, z); scene.add(g);
      const d = new T.Mesh(box, dirt); d.position.set(x, -1, z); scene.add(d);
    }
    for (let y = 1; y <= 3; y++) { const l = new T.Mesh(box, logSide); l.position.set(-3, y, -3); scene.add(l); }
    for (let x = -4; x <= -2; x++) for (let z = -4; z <= -2; z++) for (let y = 3; y <= 4; y++) { if (y === 3 && x === -3 && z === -3) continue; const l = new T.Mesh(box, leaves); l.position.set(x, y, z); scene.add(l); }
    const item = new T.Mesh(new T.PlaneGeometry(.8, .8), new T.MeshBasicMaterial({ map: tex(rubyCanvas()), transparent: true, alphaTest: .5, side: T.DoubleSide })); item.position.set(1.6, 1.2, 1); item.visible = false; scene.add(item);
    const block = new T.Mesh(box, M(rubyBlockCanvas())); block.position.set(0, 1, 0); block.visible = false; scene.add(block);
    let ang = .6, drag = null, t0 = performance.now(), raf;
    canvas.addEventListener("pointerdown", e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { if (drag !== null) { ang -= (e.clientX - drag) * .01; drag = e.clientX; } });
    canvas.addEventListener("pointerup", () => drag = null);
    const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }); ro.observe(host);
    function loop(now) {
      const t = (now - t0) / 1000; if (drag === null) ang += .0025;
      cam.position.set(Math.sin(ang) * 8, 4.2, Math.cos(ang) * 8); cam.lookAt(0, 1, 0);
      item.rotation.y = t * 1.6; item.position.y = 1.25 + Math.sin(t * 2.2) * .12;
      if (block.visible && block.scale.x < 1) block.scale.setScalar(Math.min(1, block.scale.x + .06));
      R.render(scene, cam); raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return { show({ item: i, block: b }) { item.visible = !!i; if (b && !block.visible) block.scale.setScalar(.1); block.visible = !!b; } };
  }

  function minecraftWorkspace(ctx) {
    const { mission } = ctx; let pv = null;
    const file = ["QuestMod.java", "ModItems.java", "ModItems.java", "ModBlocks.java"][mission.index] || "QuestMod.java";
    function hud(st) {
      const slots = Array.from({ length: 9 }, (_, i) => `<i class="${i === 0 ? "sel" : ""}">${i === 0 && st.item ? `<img src="${rubyCanvas().toDataURL()}" alt="">` : i === 1 && st.block ? `<img src="${rubyBlockCanvas().toDataURL()}" alt="">` : ""}</i>`).join("");
      document.getElementById("mcHud").innerHTML = `<div class="mc-debug">QuestMod 1.0.0 · Fabric 0.16 · 1.21.1<br>${st.loaded ? `<span style="color:#7ed957">mod loaded</span>` : `<span style="color:#ffb4b4">${st.ran ? "mod failed to load" : "not running"}</span>`}${st.item ? "<br>item: questmod:ruby" : ""}${st.block ? "<br>block: questmod:ruby_block" : ""}</div>
        ${st.item ? `<div class="mc-name">${st.block ? "Block of Ruby" : "Ruby"}</div>` : ""}<div class="mc-bar">${slots}</div>
        ${!st.ran ? `<div class="mc-center">Run your mod to launch it in the preview</div>` : ""}`;
    }
    return {
      kind: "minecraft", usesEditor: true, editorTheme: "mc", extraCount: 0, runLabel: "Run client",
      mount(pane) {
        pane.classList.add("ws-mc");
        pane.insertAdjacentHTML("beforeend", `<div class="mc-view" id="mcView"><div class="mc-hud" id="mcHud"></div><div class="bl-loading" id="mcLoad">Loading game preview…</div></div>${toolbar({ file, icon: "file", sub: "Java · Fabric", runLabel: "Run client" })}<div class="editor-host" id="editorHost"></div>${consoleBox("Game log", "mc-con", "Press Run client to build and launch your mod.")}`);
        hud({});
        loadScript(THREE_URL).then(() => { pv = MCPreview(document.getElementById("mcView")); document.getElementById("mcLoad").remove(); }).catch(e => { console.error(e); document.getElementById("mcLoad").textContent = window.THREE ? "Game preview could not start (WebGL unavailable?)." : "Game preview needs an internet connection."; });
      },
      async execute(src, regex) {
        const ok = regex.every(r => r.pass), i = mission.index, t = clock(), L = (th, lvl, msg) => line(lvl === "ERROR" ? "no" : lvl === "WARN" ? "warn" : "mc", `[${t}] [${th}/${lvl}]: ${msg}`);
        let html = L("main", "INFO", "Loading Minecraft 1.21.1 with Fabric Loader 0.16.5") + L("main", "INFO", "Loading 2 mods: fabricloader 0.16.5, questmod 1.0.0");
        const st = { ran: true, loaded: ok, item: (i === 2 && ok) || i === 3, block: i === 3 && ok };
        if (!ok) html += L("main", "ERROR", `Failed to load questmod: ${esc(regex.find(r => !r.pass).msg)} is missing or wrong`);
        else html += [
          L("Render thread", "INFO", "[QuestMod] onInitialize() called. Hello from your mod!"),
          L("Render thread", "WARN", "Item questmod:RUBY created but not registered yet, so it can't appear in game"),
          L("Render thread", "INFO", "Registered item questmod:ruby"),
          L("Render thread", "INFO", "Registered block questmod:ruby_block (strength 3.0)")
        ][i] + L("Render thread", "INFO", "Game preview ready");
        if (pv) pv.show(st); hud(st);
        return { html: html + `<div style="height:8px"></div>`, results: [] };
      }
    };
  }

  /* =========================== DLL =========================== */
  function dllWorkspace(ctx) {
    const { mission } = ctx, i = mission.index, cs = mission.lang === "csharp";
    const file = ["mathlib.cpp", "dllmain.cpp", "host.cpp", "Program.cs"][i];
    const hx = n => "0x" + n.toString(16).toUpperCase().padStart(16, "0").replace(/(.{8})$/, "`$1");
    function panel(src, ok) {
      const P = document.getElementById("dllPanel");
      if (i === 0) {
        const ex = [...src.matchAll(/__declspec\s*\(\s*dllexport\s*\)\s*([\w\s\*&]+?)\s+(\w+)\s*\(([^)]*)\)/g)];
        P.innerHTML = `<div class="side-head">${Icon("cpu", 13)} mathlib.dll · Exports</div><table class="dll-t"><tr><th>Ord</th><th>Name</th><th>RVA</th><th>Signature</th></tr>${ex.length ? ex.map((m, k) => `<tr><td>${k + 1}</td><td class="tc-yellow">${esc(m[2])}</td><td class="mono">0x0000${(0x1010 + k * 0x30).toString(16)}</td><td class="mono">${esc(m[1].trim())} ${esc(m[2])}(${esc(m[3])})</td></tr>`).join("") : `<tr><td colspan="4" class="c-dim">No exported functions found. Mark one with __declspec(dllexport).</td></tr>`}</table>
          <div class="dll-note">${/extern\s+"C"/.test(src) ? `${Icon("check", 12)} extern "C": the name is exported unmangled, so other languages can find it.` : `${Icon("info", 12)} Without extern "C", C++ mangles names (e.g. ?Add@@YAHHH@Z).`}</div>`;
      } else if (i === 1) {
        const cases = [...src.matchAll(/case\s+(DLL_\w+)/g)].map(m => m[1]);
        P.innerHTML = `<div class="side-head">${Icon("cpu", 13)} Loader events · entry point ${/DllMain\s*\(/.test(src) ? "<b>DllMain</b>" : "<span class='tc-red'>missing</span>"}</div>
          ${["DLL_PROCESS_ATTACH", "DLL_THREAD_ATTACH", "DLL_THREAD_DETACH", "DLL_PROCESS_DETACH"].map(r => `<div class="dll-ev ${cases.includes(r) ? "on" : ""}">${Icon(cases.includes(r) ? "checkCircle" : "x", 13)}<span class="mono">${r}</span><span class="xs c-dim">${{ DLL_PROCESS_ATTACH: "the DLL is loaded into a process", DLL_THREAD_ATTACH: "a new thread starts", DLL_THREAD_DETACH: "a thread exits", DLL_PROCESS_DETACH: "the DLL is unloaded" }[r]}</span></div>`).join("")}
          <div class="dll-note">${/return\s+TRUE/.test(src) ? `${Icon("check", 12)} Returns TRUE: the loader keeps the DLL.` : `${Icon("alert", 12)} DllMain must return TRUE, or LoadLibrary fails.`}</div>`;
      } else {
        const call = src.match(cs ? /\bAdd\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)\s*[;)]/ : /\b(?!GetProcAddress|LoadLibrary\w*|FreeLibrary)\w+\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/);
        const steps = cs ? [
          [/\[\s*DllImport\s*\(\s*"mathlib\.dll"/.test(src), `[DllImport] bind to mathlib.dll`, `HMODULE ${hx(0x7FFB2A1C0000)}`],
          [/static\s+extern\s+int\s+Add\s*\(/.test(src), `marshal int Add(int, int)`, `entry point ${hx(0x7FFB2A1C1010)}`],
          [!!call, call ? `Add(${call[1]}, ${call[2]})` : "Add(…)", call ? `returned ${+call[1] + +call[2]}` : ""]
        ] : [
          [/LoadLibrary\w*\s*\(\s*L?"mathlib\.dll"/.test(src), `LoadLibraryA("mathlib.dll")`, `HMODULE ${hx(0x7FFB2A1C0000)}`],
          [/GetProcAddress\s*\([^,]+,\s*"Add"\s*\)/.test(src), `GetProcAddress(h, "Add")`, `FARPROC ${hx(0x7FFB2A1C1010)}`],
          [!!call, call ? `Add(${call[1]}, ${call[2]})` : "call through the function pointer", call ? `returned ${+call[1] + +call[2]}` : ""],
          [/FreeLibrary\s*\(/.test(src), "FreeLibrary(h)", "module unloaded"]
        ];
        P.innerHTML = `<div class="side-head">${Icon("cpu", 13)} ${cs ? "Program.exe" : "host.exe"} · process timeline</div>
          ${steps.map(([on, a, b], k) => `<div class="dll-ev ${ok && on ? "on" : on ? "half" : ""}"><span class="num">${k + 1}</span><span class="mono">${esc(a)}</span><span class="xs mono c-dim">${ok && on ? esc(b) : on ? "ready" : "not called"}</span></div>`).join("")}`;
      }
    }
    return {
      kind: "dll", usesEditor: true, extraCount: 0, runLabel: "Build & run",
      mount(pane) {
        pane.classList.add("ws-dll");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file, icon: "file", sub: cs ? "C# · .NET 8" : "C++ · Win32", runLabel: "Build &amp; run" })}<div class="editor-host" id="editorHost"></div><div class="dll-grid">${consoleBox("Build output")}<aside class="dll-panel" id="dllPanel"></aside></div>`);
        panel(mission.starter, false);
      },
      onChange: src => panel(src, false),
      async execute(src, regex) {
        const ok = regex.every(r => r.pass);
        const cmd = cs ? "dotnet run" : i <= 1 ? `cl /nologo /LD ${file}` : `cl /nologo ${file} &amp;&amp; host.exe`;
        let html = line("pre", `<span class="tc-dim">PS C:\\quest&gt;</span> ${cmd}`);
        html += ok ? line("out", cs ? "Build succeeded.\n    0 Warning(s)\n    0 Error(s)" : i <= 1 ? `${file}\n   Creating library ${file.replace(".cpp", ".lib")} and object ${file.replace(".cpp", ".exp")}\n<span class="tc-green">${file.replace(".cpp", ".dll")} built</span>` : `${file}\n<span class="tc-green">host.exe built</span>`) : line("no", `build stopped: ${regex.filter(r => !r.pass).length} problem(s), see checks below`);
        panel(src, ok);
        return { html: html + `<div style="height:8px"></div>`, results: [] };
      }
    };
  }

  /* =========================== ASSEMBLY (x86-64 emulator) =========================== */
  const REG = { rax: "a", eax: "a", ax: "a", rbx: "b", ebx: "b", rcx: "c", ecx: "c", rdx: "d", edx: "d", rsi: "si", esi: "si", rdi: "di", edi: "di", r8: "8", r8d: "8", r9: "9", r9d: "9" };
  function emulate(src, edi) {
    const r = { a: 0, b: 0, c: 0, d: 0, si: 0, di: edi, 8: 0, 9: 0 }, trace = [];
    const lines = src.split("\n").map(l => l.replace(/[;#].*|\/\/.*/, "").replace(/^\s*\w+:\s*/, "").trim()).filter(Boolean);
    const num = s => { s = s.trim().toLowerCase(); if (s in REG) return r[REG[s]]; const v = /^-?0x[0-9a-f]+$/.test(s) ? parseInt(s, 16) : /^-?\d+$/.test(s) ? parseInt(s, 10) : NaN; if (isNaN(v)) throw new Error(`unknown operand "${s}"`); return v; };
    const mem = s => { const m = s.match(/^\[(.*)\]$/); if (!m) throw new Error(`lea needs a memory operand like [rdi + rdi]`); return m[1].replace(/\s+/g, "").replace(/-/g, "+-").split("+").filter(Boolean).reduce((t, term) => { const [x, k] = term.split("*"); return t + num(x) * (k ? num(k) : 1); }, 0); };
    for (let ip = 0, steps = 0; ip < lines.length && steps < 200; ip++, steps++) {
      const m = lines[ip].match(/^(\w+)\s*(.*)$/), op = m[1].toLowerCase(), args = m[2] ? m[2].split(/,(?![^\[]*\])/).map(s => s.trim()) : [];
      const dst = args[0] && REG[args[0].toLowerCase()];
      const set = v => { if (!dst) throw new Error(`"${args[0]}" is not a register`); r[dst] = v | 0; };
      switch (op) {
        case "mov": set(num(args[1])); break;
        case "add": set(r[dst] + num(args[1])); break;
        case "sub": set(r[dst] - num(args[1])); break;
        case "imul": set(args.length === 3 ? Math.imul(num(args[1]), num(args[2])) : Math.imul(r[dst], num(args[1]))); break;
        case "shl": case "sal": set(r[dst] << num(args[1])); break;
        case "sar": set(r[dst] >> num(args[1])); break;
        case "shr": set(r[dst] >>> num(args[1])); break;
        case "lea": set(mem(args[1])); break;
        case "xor": set(r[dst] ^ num(args[1])); break;
        case "and": set(r[dst] & num(args[1])); break;
        case "or": set(r[dst] | num(args[1])); break;
        case "inc": set(r[dst] + 1); break;
        case "dec": set(r[dst] - 1); break;
        case "neg": set(-r[dst]); break;
        case "nop": case "push": case "pop": break;
        case "ret": trace.push({ ins: lines[ip], a: r.a, di: r.di }); return { eax: r.a, trace, regs: r, ret: true };
        default: throw new Error(`instruction "${op}" isn't supported in this lab`);
      }
      trace.push({ ins: lines[ip], a: r.a, di: r.di });
    }
    return { eax: r.a, trace, regs: r, ret: false };
  }
  function asmWorkspace(ctx) {
    const { mission } = ctx;
    function cpu(res, err) {
      const P = document.getElementById("cpuPanel");
      if (err) { P.innerHTML = `<div class="side-head">${Icon("cpu", 13)} CPU</div><div class="t no" style="padding:12px">${esc(err)}</div>`; return; }
      if (!res) { P.innerHTML = `<div class="side-head">${Icon("cpu", 13)} CPU · twice(21)</div><div class="c-dim" style="padding:12px">Run to step through your code with edi = 21.</div>`; return; }
      P.innerHTML = `<div class="side-head">${Icon("cpu", 13)} CPU · twice(21)</div>
        <div class="regs">${["a", "di", "c", "d"].map(k => `<div><span>${{ a: "eax", di: "edi", c: "ecx", d: "edx" }[k]}</span><b class="${k === "a" ? "hot" : ""}">${res.regs[k]}</b><em>0x${(res.regs[k] >>> 0).toString(16).padStart(8, "0")}</em></div>`).join("")}</div>
        <table class="trace"><tr><th>#</th><th>instruction</th><th>eax</th></tr>${res.trace.map((t, k) => `<tr><td>${k + 1}</td><td>${esc(t.ins)}</td><td>${t.a}</td></tr>`).join("")}</table>`;
    }
    return {
      kind: "asm", usesEditor: true, editorTheme: "ghidra", extraCount: 1, runLabel: "Assemble & run",
      mount(pane) {
        pane.classList.add("ws-re");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "twice.asm", icon: "cpu", sub: "x86-64 · Intel syntax", runLabel: "Assemble &amp; run" })}<div class="editor-host" id="editorHost"></div><div class="dll-grid">${consoleBox("Emulator")}<aside class="dll-panel" id="cpuPanel"></aside></div>`);
        cpu(null);
      },
      async execute(src) {
        const ins = [5, 21, -7]; let html = "", pass = true;
        try {
          ins.forEach(x => { const r = emulate(src, x); const ok = r.eax === x * 2 && r.ret; pass = pass && ok; html += line(ok ? "ok" : "no", `${Icon(ok ? "check" : "x", 13)} twice(${x}) → eax = ${r.eax}${r.ret ? "" : " (never reached ret)"}${ok ? "" : `, expected ${x * 2}`}`); });
          cpu(emulate(src, 21));
        } catch (e) { pass = false; html += line("no", esc(e.message)); cpu(null, e.message); }
        return { html: line("c-dim", "› running with edi = 5, 21, -7") + html + `<div style="height:8px"></div>`, results: [{ msg: "twice(x) returns x * 2 in eax", pass }] };
      }
    };
  }

  /* =========================== DISASSEMBLER =========================== */
  const LISTINGS = {
    "re-4": { fn: "sub_401000", bin: "mystery.exe", rows: [["00401000", "55", "push", "rbp"], ["00401001", "48 89 e5", "mov", "rbp, rsp"], ["00401004", "b8 05 00 00 00", "mov", "eax, 0x5", "int eax = 5;"], ["00401009", "83 c0 03", "add", "eax, 0x3", "eax += 3;"], ["0040100c", "5d", "pop", "rbp"], ["0040100d", "c3", "ret", ""]] },
    "re-6": { fn: "check", bin: "gatekeeper.exe", rows: [["00401120", "81 ff 37 13 00 00", "cmp", "edi, 0x1337", "input == 0x1337 ?"], ["00401126", "0f 94 c0", "sete", "al", "al = (equal)"], ["00401129", "0f b6 c0", "movzx", "eax, al", "return 1 or 0"], ["0040112c", "c3", "ret", ""]] }
  };
  function disasmWorkspace(ctx) {
    const { mission } = ctx, L = LISTINGS[mission.id];
    const listing = ok => `<div class="side-head">${Icon("cpu", 13)} Listing · ${L.bin} · <span class="tc-yellow">${L.fn}</span></div><div class="lst">${L.rows.map(([a, b, m, o, c]) => `<div class="lr"><span class="la">${a}</span><span class="lb">${b}</span><span class="lm">${m}</span><span class="lo">${esc(o).replace(/(0x[0-9a-f]+)/gi, '<i class="n">$1</i>').replace(/\b(eax|edi|rbp|rsp|al)\b/g, '<i class="r">$1</i>')}</span>${c && ok ? `<span class="lc">; ${esc(c)}</span>` : ""}</div>`).join("")}</div>`;
    return {
      kind: "disasm", usesEditor: true, editorTheme: "ghidra", extraCount: 0, runLabel: "Compare",
      mount(pane) {
        pane.classList.add("ws-re");
        pane.insertAdjacentHTML("beforeend", `<div class="re-list" id="reList">${listing(false)}</div>${toolbar({ file: "Decompile: " + L.fn, icon: "code", sub: "your C", runLabel: "Compare" })}<div class="editor-host" id="editorHost"></div>${consoleBox("Analysis")}`);
      },
      async execute(src, regex) {
        const ok = regex.every(r => r.pass);
        document.getElementById("reList").innerHTML = listing(ok);
        return { html: line(ok ? "ok" : "c-dim", ok ? `Your C matches ${L.fn}. Annotations added to the listing.` : `Comparing your C with ${L.fn}…`), results: [] };
      }
    };
  }

  /* =========================== PYTHON / NOTEBOOK =========================== */
  function pythonWorkspace(ctx) {
    const { mission, course } = ctx, nb = course.id === "ai";
    let n = 0;
    return {
      kind: nb ? "notebook" : "python", usesEditor: true, extraCount: pyExtraCount(mission.id),
      mount(pane) {
        pane.classList.add(nb ? "ws-nb" : "ws-py");
        if (nb) pane.insertAdjacentHTML("beforeend", `<div class="nb-bar"><span class="nb-logo">${Icon("book", 14)}</span><b>oracle.ipynb</b><span class="nb-menu">File Edit View Run Kernel</span><span class="sp"></span><span class="rt-chip" id="rt"></span></div>
          ${toolbar({ file: "In [ ]:", icon: "code", sub: "Python 3 (Pyodide)", runLabel: "Run cell" })}<div class="editor-host nb-cell" id="editorHost"></div>${consoleBox("Out", "nb-out", "Run the cell to see its output.")}`);
        else pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "main.py", icon: "file", sub: "Python 3.12" })}<div class="editor-host" id="editorHost"></div>${consoleBox(`Terminal <span class="rt-chip" id="rt"></span>`)}`);
        pyStatus(pane.querySelector("#rt"), nb ? "Kernel" : "Python");
      },
      async execute(src) {
        const res = await runPython(mission.id, src);
        n++; if (nb) { const ft = document.getElementById("fileTab"); if (ft && ft.childNodes[1]) ft.childNodes[1].textContent = `In [${n}]:`; }
        let html = nb ? "" : line("pre", `<span class="tc-green">hero@codequest</span>:<span class="tc-blue">~</span>$ python3 main.py`);
        if (res.offline) return { html: html + res.html, results: res.results };
        html += res.output ? out(res.output) : (res.error ? "" : line("c-dim", "(no output)"));
        if (res.error) html += `<div class="t no pre">${esc(res.error)}</div>`;
        return { html: html + `<div style="height:8px"></div>`, results: res.results };
      }
    };
  }

  /* =========================== JAVASCRIPT =========================== */
  function runJs(src) {
    return new Promise(resolve => {
      const w = new Worker(URL.createObjectURL(new Blob([`self.onmessage = e => { const out = [], fmt = a => Array.isArray(a) ? String(a) : (a && typeof a === "object") ? JSON.stringify(a) : String(a);
        self.console = { log: (...a) => out.push(a.map(fmt).join(" ")), error: (...a) => out.push(a.map(fmt).join(" ")), warn: (...a) => out.push(a.map(fmt).join(" ")) };
        try { (new Function(e.data))(); postMessage({ out }); } catch (err) { postMessage({ out, err: String(err) }); } };`], { type: "text/javascript" })));
      const t = setTimeout(() => { w.terminate(); resolve({ out: [], err: "Timed out after 2 seconds. Is there an infinite loop?" }); }, 2000);
      w.onmessage = e => { clearTimeout(t); w.terminate(); resolve(e.data); };
      w.postMessage(src);
    });
  }
  function jsWorkspace(ctx) {
    const { mission } = ctx;
    return {
      kind: "js", usesEditor: true, extraCount: mission.expect ? 1 : 0,
      mount(pane) {
        pane.classList.add("ws-js");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "main.js", icon: "file", sub: "JavaScript" })}<div class="editor-host" id="editorHost"></div>${consoleBox(`<span class="dt-tabs"><b>Console</b><span>Elements</span><span>Sources</span><span>Network</span></span>`, "devtools")}`);
      },
      async execute(src) {
        const r = await runJs(src), output = r.out.join("\n").trim();
        let html = r.out.map(o => `<div class="t dt-log">${esc(o)}</div>`).join("") || line("c-dim", "(nothing logged)");
        if (r.err) html += `<div class="t dt-err">${Icon("x", 12)} Uncaught ${esc(r.err)}</div>`;
        const results = mission.expect ? [{ msg: `prints "${mission.expect}"`, pass: output === mission.expect, output, expected: mission.expect, error: r.err }] : [];
        return { html: html + `<div style="height:8px"></div>`, results };
      }
    };
  }

  /* =========================== NATIVE BUILD =========================== */
  const BUILD = {
    java: { file: "Main.java", sub: "Java 21", cmd: "javac Main.java &amp;&amp; java Main", okMsg: "" },
    csharp: { file: "Program.cs", sub: ".NET 8", cmd: "dotnet run", okMsg: "Build succeeded. 0 Warning(s) 0 Error(s)" },
    cpp: { file: "main.cpp", sub: "C++20 · g++", cmd: "g++ -std=c++20 -Wall main.cpp -o main &amp;&amp; ./main", okMsg: "" },
    go: { file: "main.go", sub: "Go 1.23", cmd: "go run main.go", okMsg: "" },
    rust: { file: "main.rs", sub: "Rust 1.83 · cargo", cmd: "cargo run", okMsg: "   Compiling hero v0.1.0 (/home/hero/hero)\n    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.48s\n     Running `target/debug/hero`" }
  };
  function buildWorkspace(ctx) {
    const { mission } = ctx, b = BUILD[mission.lang] || BUILD.cpp;
    const file = ctx.course.id === "re" ? "decompiled.c" : b.file;
    return {
      kind: "build", usesEditor: true, extraCount: 0, runLabel: "Build & run",
      mount(pane) {
        pane.classList.add("ws-build");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file, icon: "file", sub: b.sub, runLabel: "Build &amp; run" })}<div class="editor-host" id="editorHost"></div>${consoleBox("Terminal")}`);
      },
      async execute(src, regex) {
        const ok = regex.every(r => r.pass);
        let html = line("pre", `<span class="tc-green">hero@codequest</span>:<span class="tc-blue">~/project</span>$ ${b.cmd}`);
        if (!ok) return { html: html + line("no", `build failed: ${regex.filter(r => !r.pass).length} problem(s) found, see checks below`) + `<div style="height:8px"></div>`, results: [] };
        if (b.okMsg) html += out(b.okMsg);
        const prints = [...src.matchAll(/(?:System\.out\.println|Console\.WriteLine|fmt\.Println|println!|std::cout\s*<<|cout\s*<<)\s*\(?\s*"((?:[^"\\]|\\.)*)"\s*(\)|;|<<)/g)].map(m => m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"')).filter(s => !/\{\}/.test(s));
        html += prints.length ? out(prints.join("\n")) : line("c-dim", "(program finished with exit code 0)");
        return { html: html + `<div style="height:8px"></div>`, results: [] };
      }
    };
  }

  /* =========================== factory =========================== */
  window.Workspace = {
    create(course, mission, ctx) {
      const c = { course, mission, ...ctx }, id = mission.id;
      if (course.id === "modeling") return blenderWorkspace(c);
      if (course.id === "git") return gitWorkspace(c);
      if (id === "hacking-2") return kaliWorkspace(c);
      if (id === "hacking-4") return reportWorkspace(c);
      if (course.id === "hacking") return kaliPyWorkspace(c);
      if (course.id === "minecraft") return minecraftWorkspace(c);
      if (course.id === "dll") return dllWorkspace(c);
      if (id === "re-5") return asmWorkspace(c);
      if (LISTINGS[id]) return disasmWorkspace(c);
      if (mission.lang === "python") return pythonWorkspace(c);
      if (mission.lang === "javascript") return jsWorkspace(c);
      return buildWorkspace(c);
    }
  };
})();
