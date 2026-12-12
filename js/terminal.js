/* Interactive terminal widget + a working Git simulator + a Kali-style lab shell. */
(function () {
  const esc = s => Game.esc(String(s ?? ""));

  /* ---------- Terminal widget ---------- */
  function Terminal(host, { prompt, exec, banner = "", complete = [] }) {
    host.classList.add("term");
    host.innerHTML = `<div class="term-out"></div><div class="term-line"><span class="term-prompt"></span><input class="term-in" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Terminal input"></div>`;
    const outEl = host.querySelector(".term-out"), input = host.querySelector(".term-in"), pr = host.querySelector(".term-prompt");
    const hist = [], log = []; let hi = 0, busy = false;
    const t = {
      print(html) { if (html) outEl.insertAdjacentHTML("beforeend", `<div class="term-block">${html}</div>`); host.scrollTop = host.scrollHeight; },
      clear() { outEl.innerHTML = ""; },
      setPrompt() { pr.innerHTML = prompt(); },
      focus() { input.focus({ preventScroll: true }); },
      history: () => log.slice(),
      async run(cmd) {
        t.print(`<span class="term-echo">${prompt()}</span>${esc(cmd)}`);
        if (cmd.trim()) { hist.push(cmd); log.push(cmd); }
        hi = hist.length;
        busy = true;
        try { const r = await exec(cmd.trim(), t); if (r) t.print(r); } catch (e) { t.print(`<span class="tc-red">${esc(e.message || e)}</span>`); }
        busy = false; t.setPrompt(); host.scrollTop = host.scrollHeight;
        t.onCommand && t.onCommand(cmd);
      }
    };
    t.setPrompt(); if (banner) t.print(banner);
    host.addEventListener("click", e => { if (!getSelection().toString()) t.focus(); });
    input.addEventListener("keydown", e => {
      if (busy) { e.preventDefault(); return; }
      if (e.key === "Enter") { const v = input.value; input.value = ""; t.run(v); Game.Sound.play("click"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) { hi--; input.value = hist[hi]; } }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (hi < hist.length - 1) { hi++; input.value = hist[hi]; } else { hi = hist.length; input.value = ""; } }
      else if (e.key === "Tab") {
        e.preventDefault();
        const words = input.value.split(" "), last = words.pop(), pool = typeof complete === "function" ? complete(words) : complete;
        const m = pool.filter(c => c.startsWith(last));
        if (m.length === 1) { words.push(m[0]); input.value = words.join(" ") + (m[0].endsWith("/") ? "" : " "); }
        else if (m.length > 1) t.print(m.join("   "));
      }
      else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); t.clear(); }
      else if (e.key === "c" && e.ctrlKey && !getSelection().toString()) { e.preventDefault(); t.print(`<span class="term-echo">${prompt()}</span>${esc(input.value)}^C`); input.value = ""; }
    });
    return t;
  }

  /* ---------- tokenizer that respects quotes ---------- */
  function argv(s) {
    const out = []; let cur = "", q = null, any = false;
    for (const ch of s) {
      if (q) { if (ch === q) q = null; else cur += ch; }
      else if (ch === '"' || ch === "'") { q = ch; any = true; }
      else if (/\s/.test(ch)) { if (cur || any) out.push(cur); cur = ""; any = false; }
      else cur += ch;
    }
    if (cur || any) out.push(cur);
    return out;
  }

  /* ---------- Git simulator ---------- */
  function GitSim(level) {
    let n = 0, clock = Date.UTC(2026, 2, 14, 9, 0);
    const hex = () => { let h = ((++n * 2654435761) >>> 0).toString(16) + ((n * 40503 + 0x9e37) >>> 0).toString(16) + "a1c3e5f7b9d0" + n; return h.padEnd(40, "0").slice(0, 40); };
    const S = { repo: false, files: {}, index: {}, commits: {}, branches: {}, head: "main", merge: null, conflicts: [] };
    const mk = (msg, parents, tree, branch) => { const id = hex(); clock += 37 * 60000; S.commits[id] = { id, msg, parents, tree: { ...tree }, branch, time: clock }; return id; };
    const SETUPS = [
      () => { S.files = { "README.md": "# The Clockwork Archive\n", "quest-log.md": "- Find the clock key\n" }; },
      () => { S.repo = true; S.files = { "map.txt": "Tower: north. Bridge: east.\n", "hero.txt": "Name: Hero\nLevel: 1\n" }; },
      () => {
        S.repo = true; S.files = { "README.md": "# The Clockwork Archive\n", "clock.txt": "tick\n" };
        const a = mk("Start the archive", [], { "README.md": S.files["README.md"] }, "main");
        const b = mk("Add the clock", [a], S.files, "main"); S.branches.main = b; S.index = { ...S.files };
      },
      () => {
        S.repo = true;
        const base = { "README.md": "# The Clockwork Archive\n", "dragon.txt": "The dragon sleeps.\n" };
        const a = mk("Start the archive", [], base, "main");
        const d = mk("Wake the dragon", [a], { ...base, "dragon.txt": "The dragon wakes and breathes fire!\n" }, "feature/dragon");
        const c = mk("Guard the dragon", [a], { ...base, "dragon.txt": "The dragon sleeps under heavy guard.\n" }, "main");
        S.branches = { main: c, "feature/dragon": d }; S.head = "feature/dragon";
        S.files = { ...S.commits[d].tree }; S.index = { ...S.files };
      }
    ];
    (SETUPS[level] || SETUPS[0])();

    const short = id => id.slice(0, 7);
    const headId = () => S.branches[S.head];
    const headTree = () => headId() ? S.commits[headId()].tree : {};
    const ancestors = id => { const seen = new Set(), st = [id]; while (st.length) { const x = st.pop(); if (!x || seen.has(x)) continue; seen.add(x); st.push(...S.commits[x].parents); } return seen; };
    const C = (c, s) => `<span class="tc-${c}">${esc(s)}</span>`;
    const NOREPO = C("red", "fatal: not a git repository (or any of the parent directories): .git");
    const hasMarkers = s => /^(<<<<<<<|=======|>>>>>>>)/m.test(s || "");

    function status() {
      const ht = headTree(), staged = [], unstaged = [], untracked = [];
      const all = new Set([...Object.keys(S.files), ...Object.keys(S.index), ...Object.keys(ht)]);
      [...all].sort().forEach(f => {
        if (S.conflicts.includes(f)) return;
        const w = S.files[f], i = S.index[f], h = ht[f];
        if (i !== h) staged.push([i === undefined ? "deleted" : h === undefined ? "new file" : "modified", f]);
        if (i === undefined && h === undefined && w !== undefined) untracked.push(f);
        else if (w !== i && i !== undefined) unstaged.push([w === undefined ? "deleted" : "modified", f]);
      });
      return { staged, unstaged, untracked };
    }
    function switchTo(name, create) {
      if (create) {
        if (S.branches[name] || (name === S.head && !headId())) return C("red", `fatal: a branch named '${name}' already exists`);
        if (headId()) S.branches[name] = headId();
        S.head = name; return `Switched to a new branch '${esc(name)}'`;
      }
      if (name === S.head) return `Already on '${esc(name)}'`;
      if (!S.branches[name]) return C("red", `fatal: invalid reference: ${name}`);
      if (S.merge) return C("red", "error: you need to resolve your current index first");
      const st = status(); if (st.staged.length || st.unstaged.length) return C("red", "error: Your local changes to the following files would be overwritten by checkout:\n\t" + [...st.staged, ...st.unstaged].map(x => x[1]).join("\n\t") + "\nPlease commit your changes or stash them before you switch branches.\nAborting");
      const old = headTree(); S.head = name; const nt = headTree();
      Object.keys(old).forEach(f => { if (!(f in nt)) delete S.files[f]; });
      Object.assign(S.files, nt); S.index = { ...nt };
      return `Switched to branch '${esc(name)}'`;
    }
    function commit(msg) {
      if (S.conflicts.length) return C("red", "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
      const st = status();
      if (!st.staged.length && !S.merge) {
        if (!headId() && !st.untracked.length) return "On branch " + S.head + "\n\nInitial commit\n\nnothing to commit (create/copy files and use \"git add\" to track)";
        return "On branch " + esc(S.head) + "\n" + (st.untracked.length || st.unstaged.length ? C("red", "no changes added to commit") + " (use \"git add\" and/or \"git commit -a\")" : "nothing to commit, working tree clean");
      }
      if (!msg) msg = S.merge ? `Merge branch '${S.merge.name}'` : null;
      if (!msg) return C("red", "Aborting commit due to empty commit message.") + "\n" + C("dim", "hint: use git commit -m \"your message\"");
      const parents = [headId(), S.merge && S.merge.id].filter(Boolean), root = !headId();
      const id = mk(msg, parents, S.index, S.head); S.branches[S.head] = id;
      const files = st.staged.length || 1, warn = Object.entries(S.index).filter(([, v]) => hasMarkers(v)).map(([f]) => f);
      S.merge = null;
      return `[${esc(S.head)}${root ? " (root-commit)" : ""} ${short(id)}] ${esc(msg)}\n ${files} file${files > 1 ? "s" : ""} changed, ${files} insertion${files > 1 ? "s" : ""}(+)` +
        (root ? "\n" + st.staged.map(([, f]) => ` create mode 100644 ${esc(f)}`).join("\n") : "") +
        (warn.length ? "\n" + C("yellow", `warning: ${warn.join(", ")} still contains conflict markers (<<<<<<< ======= >>>>>>>)`) : "");
    }
    function merge(name) {
      if (name === "--abort") { if (!S.merge) return C("red", "fatal: There is no merge to abort (MERGE_HEAD missing)."); S.merge = null; S.conflicts = []; S.files = { ...headTree() }; S.index = { ...headTree() }; return ""; }
      if (S.merge) return C("red", "error: Merging is not possible because you have unmerged files.");
      const them = S.branches[name]; if (!them) return C("red", `merge: ${name} - not something we can merge`);
      const us = headId();
      if (!us) return C("red", "fatal: no commits yet on " + S.head);
      if (ancestors(us).has(them)) return "Already up to date.";
      const A = S.commits[us].tree, B = S.commits[them].tree;
      if (ancestors(them).has(us)) {
        S.branches[S.head] = them; S.files = { ...B }; S.index = { ...B };
        return `Updating ${short(us)}..${short(them)}\nFast-forward\n` + Object.keys(B).filter(f => A[f] !== B[f]).map(f => ` ${esc(f)} | 2 ${C("green", "+")}${C("red", "-")}`).join("\n");
      }
      const ua = ancestors(us); let base = null;
      [...ancestors(them)].forEach(x => { if (ua.has(x) && (!base || S.commits[x].time > S.commits[base].time)) base = x; });
      const O = base ? S.commits[base].tree : {}, res = {}, conf = [];
      new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(O)]).forEach(f => {
        const a = A[f], b = B[f], o = O[f];
        if (a === b) res[f] = a; else if (a === o) res[f] = b; else if (b === o) res[f] = a;
        else { conf.push(f); res[f] = `<<<<<<< HEAD\n${a || ""}=======\n${b || ""}>>>>>>> ${name}\n`; }
        if (res[f] === undefined) delete res[f];
      });
      S.files = { ...res };
      if (conf.length) {
        S.index = { ...A }; Object.keys(res).forEach(f => { if (!conf.includes(f)) S.index[f] = res[f]; });
        S.conflicts = conf; S.merge = { id: them, name };
        return conf.map(f => `Auto-merging ${esc(f)}\n${C("red", "CONFLICT (content): Merge conflict in " + f)}`).join("\n") + "\nAutomatic merge failed; fix conflicts and then commit the result.";
      }
      S.index = { ...res }; S.merge = { id: them, name };
      const r = commit(`Merge branch '${name}'`);
      return "Merge made by the 'ort' strategy.\n" + r.split("\n").slice(1).join("\n");
    }
    function log(args) {
      if (!headId()) return C("red", `fatal: your current branch '${S.head}' does not have any commits yet`);
      const all = args.includes("--all"), oneline = args.includes("--oneline"), graph = args.includes("--graph");
      const set = all ? new Set(Object.values(S.branches).flatMap(b => [...ancestors(b)])) : ancestors(headId());
      const list = [...set].map(id => S.commits[id]).sort((a, b) => b.time - a.time);
      const refs = id => { const r = Object.entries(S.branches).filter(([, v]) => v === id).map(([k]) => k === S.head ? C("cyan", "HEAD -> ") + C("green", k) : C("green", k)); return r.length ? ` ${C("yellow", "(")}${r.join(C("yellow", ", "))}${C("yellow", ")")}` : ""; };
      return list.map(c => oneline ? `${graph ? "* " : ""}${C("yellow", short(c.id))}${refs(c.id)} ${esc(c.msg)}`
        : `${C("yellow", "commit " + c.id)}${refs(c.id)}${c.parents.length > 1 ? `\nMerge: ${c.parents.map(short).join(" ")}` : ""}\nAuthor: Hero &lt;hero@codequest.dev&gt;\nDate:   ${new Date(c.time).toUTCString().replace("GMT", "+0000")}\n\n    ${esc(c.msg)}\n`).join("\n");
    }
    function git(a) {
      const [sub, ...rest] = a;
      if (!sub || sub === "help" || sub === "--help") return "usage: git <command> [&lt;args&gt;]\n\n  init       Create an empty Git repository\n  status     Show the working tree status\n  add        Add file contents to the index\n  commit     Record changes to the repository\n  log        Show commit logs\n  branch     List, create, or delete branches\n  switch     Switch branches\n  checkout   Switch branches or restore files\n  merge      Join two development histories together\n  diff       Show changes";
      if (sub === "--version") return "git version 2.47.0";
      if (sub === "init") { const re = S.repo; S.repo = true; return `${re ? "Reinitialized existing" : "Initialized empty"} Git repository in /home/hero/archive/.git/`; }
      if (!S.repo) return NOREPO;
      if (sub === "status") {
        const st = status(); let o = `On branch ${esc(S.head)}\n`;
        if (!headId()) o += "\nNo commits yet\n";
        if (S.merge) o += S.conflicts.length ? `You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n` : `All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n`;
        if (st.staged.length) o += `\nChanges to be committed:\n  (use "git restore --staged &lt;file&gt;..." to unstage)\n` + st.staged.map(([k, f]) => C("green", `\t${(k + ":").padEnd(12)}${f}`)).join("\n") + "\n";
        if (S.conflicts.length) o += `\nUnmerged paths:\n  (use "git add &lt;file&gt;..." to mark resolution)\n` + S.conflicts.map(f => C("red", `\tboth modified:   ${f}`)).join("\n") + "\n";
        if (st.unstaged.length) o += `\nChanges not staged for commit:\n  (use "git add &lt;file&gt;..." to update what will be committed)\n` + st.unstaged.map(([k, f]) => C("red", `\t${(k + ":").padEnd(12)}${f}`)).join("\n") + "\n";
        if (st.untracked.length) o += `\nUntracked files:\n  (use "git add &lt;file&gt;..." to include in what will be committed)\n` + st.untracked.map(f => C("red", "\t" + f)).join("\n") + "\n";
        if (!st.staged.length && !st.unstaged.length && !st.untracked.length && !S.conflicts.length && !S.merge) o += headId() ? "nothing to commit, working tree clean" : "\nnothing to commit (create/copy files and use \"git add\" to track)";
        return o.trimEnd();
      }
      if (sub === "add") {
        if (!rest.length) return "Nothing specified, nothing added.\n" + C("yellow", "hint: Maybe you wanted to say 'git add .'?");
        const all = rest.some(x => [".", "-A", "--all", "*"].includes(x));
        const targets = all ? [...new Set([...Object.keys(S.files), ...Object.keys(S.index)])] : rest;
        for (const f of targets) {
          if (!(f in S.files) && !(f in S.index)) return C("red", `fatal: pathspec '${f}' did not match any files`);
          if (f in S.files) S.index[f] = S.files[f]; else delete S.index[f];
          S.conflicts = S.conflicts.filter(x => x !== f);
        }
        return "";
      }
      if (sub === "commit") {
        let msg = null; const i = rest.findIndex(x => x === "-m" || x === "-am" || x === "--message");
        if (rest.includes("-a") || rest.includes("-am")) Object.keys(S.index).forEach(f => { if (f in S.files) S.index[f] = S.files[f]; });
        if (i >= 0) { msg = rest[i + 1]; if (msg === undefined) return C("red", "error: switch `m' requires a value"); }
        return commit(msg);
      }
      if (sub === "log") return log(rest);
      if (sub === "branch") {
        if (!rest.length) { const names = Object.keys(S.branches); if (!names.includes(S.head)) names.push(S.head); return names.sort().map(b => b === S.head ? C("green", "* " + b) : "  " + esc(b)).join("\n"); }
        if (rest[0] === "-d" || rest[0] === "-D") { const b = rest[1]; if (!S.branches[b]) return C("red", `error: branch '${b}' not found.`); if (b === S.head) return C("red", `error: Cannot delete branch '${b}' checked out`); delete S.branches[b]; return `Deleted branch ${esc(b)}.`; }
        if (!headId()) return C("red", `fatal: not a valid object name: '${S.head}'`);
        if (S.branches[rest[0]]) return C("red", `fatal: a branch named '${rest[0]}' already exists`);
        S.branches[rest[0]] = headId(); return "";
      }
      if (sub === "switch") { const c = rest[0] === "-c" || rest[0] === "--create"; const name = c ? rest[1] : rest[0]; if (!name) return C("red", "fatal: missing branch or commit argument"); return switchTo(name, c); }
      if (sub === "checkout") { const c = rest[0] === "-b"; const name = c ? rest[1] : rest[0]; if (!name) return C("red", "fatal: you must specify a branch"); return switchTo(name, c); }
      if (sub === "merge") return rest[0] ? merge(rest[0]) : C("red", "fatal: No remote for the current branch.");
      if (sub === "diff") {
        const base = rest.includes("--staged") || rest.includes("--cached") ? headTree() : S.index, cmp = rest.includes("--staged") || rest.includes("--cached") ? S.index : S.files;
        return Object.keys(cmp).filter(f => base[f] !== undefined && base[f] !== cmp[f]).map(f => `${C("bold", "diff --git a/" + f + " b/" + f)}\n${C("cyan", "@@ -1 +1 @@")}\n${(base[f] || "").trimEnd().split("\n").map(l => C("red", "-" + l)).join("\n")}\n${cmp[f].trimEnd().split("\n").map(l => C("green", "+" + l)).join("\n")}`).join("\n");
      }
      if (sub === "restore") { const st = rest.includes("--staged"); rest.filter(x => !x.startsWith("-")).forEach(f => { if (st) { if (f in headTree()) S.index[f] = headTree()[f]; else delete S.index[f]; } else if (f in S.index) S.files[f] = S.index[f]; }); return ""; }
      return `git: '${esc(sub)}' is not a git command. See 'git --help'.`;
    }
    return { S, git, hasMarkers, headId, ancestors, short };
  }

  /* ---------- tiny shell shared by the Git and Kali terminals ---------- */
  function shell(fs, cwd, a, raw, editFile) {
    const [cmd, ...rest] = a;
    const redir = raw.match(/^echo\s+(.*?)\s*(>>?)\s*(\S+)$/);
    if (redir) { const text = argv(redir[1]).join(" "); fs[redir[3]] = (redir[2] === ">>" ? (fs[redir[3]] || "") : "") + text + "\n"; return ""; }
    switch (cmd) {
      case "ls": { const names = Object.keys(fs).sort(); if (rest.some(x => x.startsWith("-") && x.includes("a"))) names.unshift(".", ".."); return names.map(f => f.includes(".") || f === "." || f === ".." ? esc(f) : `<span class="tc-blue">${esc(f)}</span>`).join("  "); }
      case "cat": return rest.map(f => f in fs ? esc(fs[f]).replace(/\n$/, "").replace(/^((?:&lt;){7}.*|={7}|(?:&gt;){7}.*)$/gm, m => `<span class="tc-red">${m}</span>`) : `<span class="tc-red">cat: ${esc(f)}: No such file or directory</span>`).join("\n");
      case "echo": return esc(argv(raw.slice(4)).join(" "));
      case "touch": rest.forEach(f => { if (!(f in fs)) fs[f] = ""; }); return "";
      case "rm": rest.filter(f => !f.startsWith("-")).forEach(f => delete fs[f]); return "";
      case "pwd": return cwd;
      case "nano": case "vim": case "vi": case "code": case "edit":
        if (!rest[0]) return `<span class="tc-red">${cmd}: missing file name</span>`;
        editFile(rest[0]); return `<span class="tc-dim">Opening ${esc(rest[0])} in the editor…</span>`;
      case "date": return new Date().toString();
    }
    return null;
  }

  function editorModal(name, content, onSave) {
    const bg = Game.modal(`<div style="text-align:left"><div class="row between" style="margin-bottom:10px"><b class="mono">${esc(name)}</b><span class="xs muted">Ctrl+S to save</span></div>
      <textarea class="nano" spellcheck="false">${esc(content)}</textarea>
      <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="nanoSave">Save file</button></div></div>`);
    const ta = bg.querySelector("textarea"); ta.focus();
    const save = () => { onSave(ta.value.endsWith("\n") ? ta.value : ta.value + "\n"); bg.remove(); };
    bg.querySelector("#nanoSave").onclick = save;
    ta.addEventListener("keydown", e => { if (e.key === "s" && e.ctrlKey) { e.preventDefault(); save(); } });
    return bg;
  }

  window.Term = { Terminal, GitSim, argv, shell, editorModal };
})();
