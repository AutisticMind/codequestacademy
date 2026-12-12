/* Workspaces for the career courses. Each one runs the learner's work for real where a browser can:
   - lua     Lua 5.3 (Fengari) with an instruction limit, graded by Lua expressions
   - ts      TypeScript compiled and type-checked by Monaco's TS worker, then run
   - sql     a real SQLite database (sql.js), graded against reference queries
   - web     live HTML/CSS preview, graded on the rendered DOM and computed styles
   - linux   bash-like terminal over a virtual filesystem with pipes and redirection
   - go      build console (pattern checks), shared with Java/C#/C++/Rust
   - dsa     Python with hidden test cases (Pyodide)
   - modeler hands-on 3D modeling (js/modeler.js) */
(function () {
  const { esc, toolbar, consoleBox, line, out, PY } = window.__WS;
  const { Terminal, argv } = window.Term;
  const chrome = title => `<div class="win-bar"><span class="dots"><i></i><i></i><i></i></span><span class="win-title">${title}</span><span class="rt-chip" id="rt"></span></div>`;
  const status = (el, st, label) => { if (el) { el.className = "rt-chip " + st; el.innerHTML = `<i></i>${label} · ${st === "ready" ? "ready" : st === "error" ? "offline" : "loading…"}`; } };
  const gap = `<div style="height:8px"></div>`;

  /* Load a UMD library and return its export (works even with Monaco's AMD loader on the page) */
  const libs = {};
  function loadLib(url, globalName) {
    return libs[url] || (libs[url] = fetch(url).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then(code => {
      const module = { exports: {} };
      const ret = new Function("define", "module", "exports", "require", code + `\n;return typeof ${globalName} !== "undefined" ? ${globalName} : undefined;`).call(window, undefined, module, module.exports, undefined);
      const lib = (module.exports && (typeof module.exports === "function" || Object.keys(module.exports).length)) ? module.exports : ret || window[globalName];
      if (!lib) throw new Error("library did not load");
      return lib;
    }).catch(e => { delete libs[url]; throw new Error(`Could not load the ${globalName} runtime (${e.message}). Check your connection.`); }));
  }

  /* ============================== Reverse engineering (Python hidden tests) ============================== */
  const RAISES = String.raw`def __raises(f, *a):
    try:
        f(*a)
    except ValueError:
        return True
    except Exception:
        return False
    return False`;
  Object.assign(PY, {
    "re-1": { tests: [
      ["may_analyze({'owner': 'me', 'permission': False, 'purpose': 'learning'}) is True", "your own program, for learning → True"],
      ["not may_analyze({'owner': 'other', 'permission': False, 'purpose': 'security'})", "someone else's program without permission → False"],
      ["may_analyze({'owner': 'other', 'permission': True, 'purpose': 'security'}) is True", "authorized security test → True"],
      ["not may_analyze({'owner': 'me', 'permission': True, 'purpose': 'piracy'})", "piracy is never allowed → False"],
      ["not may_analyze({'owner': 'me', 'permission': False, 'purpose': 'cheat-online'})", "cheating online is never allowed → False"]] },
    "re-2": { tests: [
      ["u16(b'MZ', 0) == 0x5a4d", "u16(b\"MZ\", 0) → 0x5a4d"],
      ["u32(bytes([0x78, 0x56, 0x34, 0x12]), 0) == 0x12345678", "u32(78 56 34 12) → 0x12345678"],
      ["u32(bytes([0, 0xff, 0, 0, 1]), 1) == 0x010000ff", "reads from the given offset"],
      ["u16(bytes([0, 0, 0x34, 0x12]), 2) == 0x1234", "u16 at offset 2"]] },
    "re-3": { tests: [
      ["find_strings(b'\\x00\\x01hello\\x00ab\\x00world!\\xff') == ['hello', 'world!']", "finds \"hello\" and \"world!\", skips \"ab\""],
      ["find_strings(b'xx\\x00abc', 3) == ['abc']", "keeps a run that reaches the end"],
      ["find_strings(b'\\x90' * 16) == []", "no strings in non-printable data"],
      ["find_strings(b'C:\\\\Windows\\\\evil.dll\\x00') == ['C:\\\\Windows\\\\evil.dll']", "finds a file path"]] },
    "re-7": { tests: [
      ["run([('mov', 'eax', 5), ('add', 'eax', 3), ('ret',)]) == 8", "mov + add → 8"],
      ["run([('mov', 'eax', 7), ('xor', 'eax', 'eax'), ('ret',)]) == 0", "xor eax, eax → 0"],
      ["run([('mov', 'eax', 10), ('mov', 'ebx', 4), ('sub', 'eax', 'ebx'), ('ret',)]) == 6", "sub with a register operand"],
      ["run([('mov', 'ecx', 3), ('add', 'eax', 2), ('sub', 'ecx', 1), ('cmp', 'ecx', 0), ('jne', 1), ('ret',)]) == 6", "loop with cmp + jne → 6"],
      ["run([('mov', 'eax', 1), ('cmp', 'eax', 1), ('je', 4), ('mov', 'eax', 99), ('ret',)]) == 1", "je skips an instruction"],
      ["run([('jmp', 2), ('mov', 'eax', 5), ('ret',)]) == 0", "jmp always jumps"]] },
    "re-8": { tests: [
      ["identify(b'MZ\\x90\\x00') == 'pe'", "MZ → \"pe\""],
      ["identify(b'\\x7fELF\\x02\\x01') == 'elf'", "\\x7fELF → \"elf\""],
      ["identify(b'\\xca\\xfe\\xba\\xbe\\x00\\x00\\x00\\x41') == 'class'", "CAFEBABE → \"class\""],
      ["identify(b'PK\\x03\\x04\\x14\\x00') == 'zip'", "PK\\x03\\x04 → \"zip\" (a .jar)"],
      ["identify(b'hello') == 'unknown'", "anything else → \"unknown\""]] },
    "re-9": {
      setup: RAISES + "\n" + String.raw`def __mk(machine, nsec, entry, sig=b'PE\0\0'):
    b = bytearray(0x200)
    b[0:2] = b'MZ'
    b[0x3c:0x40] = (0x80).to_bytes(4, 'little')
    b[0x80:0x84] = sig
    b[0x84:0x86] = machine.to_bytes(2, 'little')
    b[0x86:0x88] = nsec.to_bytes(2, 'little')
    b[0x98 + 16:0x98 + 20] = entry.to_bytes(4, 'little')
    return bytes(b)`,
      tests: [
        ["pe_info(__mk(0x8664, 5, 0x1400)) == {'machine': 'x64', 'sections': 5, 'entry': 0x1400}", "64-bit exe: x64, 5 sections, entry 0x1400"],
        ["pe_info(__mk(0x14c, 3, 0x2a10)) == {'machine': 'x86', 'sections': 3, 'entry': 0x2a10}", "32-bit exe: x86, 3 sections, entry 0x2a10"],
        ["__raises(pe_info, b'ZZ' + bytes(200))", "raises ValueError without MZ"],
        ["__raises(pe_info, __mk(0x8664, 1, 0, b'NOPE'))", "raises ValueError without the PE signature"]] },
    "re-10": {
      setup: String.raw`__c1 = bytes.fromhex('554889e581ff371300007507b8010000005dc331c05dc3')
__p1 = bytes.fromhex('554889e581ff371300009090b8010000005dc331c05dc3')
__c2 = bytes.fromhex('9090' + '81ff37130000' + '750a' + 'c3')
__p2 = bytes.fromhex('9090' + '81ff37130000' + '9090' + 'c3')`,
      tests: [
        ["patch_jne(__c1) == __p1", "replaces jne (75 07) with nop nop"],
        ["patch_jne(__c2) == __p2", "finds the check at a different position"],
        ["len(patch_jne(__c1)) == len(__c1) and isinstance(patch_jne(__c1), bytes)", "returns bytes of the same length"],
        ["file_offset(0x1010, 0x1000, 0x400) == 0x410", "file_offset(0x1010, 0x1000, 0x400) → 0x410"]] },
    "re-11": {
      setup: RAISES,
      tests: [
        ["class_info(b'\\xca\\xfe\\xba\\xbe\\x00\\x00\\x00\\x41') == {'major': 65, 'java': 21}", "major 65 → Java 21"],
        ["class_info(b'\\xca\\xfe\\xba\\xbe\\x00\\x00\\x00\\x34') == {'major': 52, 'java': 8}", "major 52 → Java 8"],
        ["__raises(class_info, b'MZ\\x00\\x00\\x00\\x00\\x00\\x41')", "raises ValueError for a non-class file"]] },
    "re-12": {
      setup: String.raw`def __cp(entries):
    out = bytearray(b'\xca\xfe\xba\xbe\x00\x00\x00\x41')
    slots = 1 + sum(2 if e[0] in (5, 6) else 1 for e in entries)
    out += slots.to_bytes(2, 'big')
    for e in entries:
        out.append(e[0])
        if e[0] == 1:
            s = e[1].encode()
            out += len(s).to_bytes(2, 'big') + s
        else:
            out += bytes(e[1])
    return bytes(out)
__k1 = __cp([(1, 'Hello'), (7, [0, 1]), (1, 'net/minecraft/client/Minecraft'), (10, [0, 2, 0, 4]), (1, 'run')])
__k2 = __cp([(5, [0] * 8), (1, 'after a long'), (3, [0, 0, 0, 7]), (8, [0, 2]), (6, [0] * 8), (1, 'java/lang/Runtime')])`,
      tests: [
        ["utf8_constants(__k1) == ['Hello', 'net/minecraft/client/Minecraft', 'run']", "reads Utf8 entries and skips Class/Methodref"],
        ["utf8_constants(__k2) == ['after a long', 'java/lang/Runtime']", "Long and Double take two slots"]] },
    "re-13": {
      setup: String.raw`__m = parse_mappings("# Mojang official mappings\nnet.minecraft.client.Minecraft -> fud:\n    int fps -> b\n    12:30:void runTick(boolean):100:118 -> c\nnet.minecraft.world.entity.player.Player -> bwp:\n    float health -> a\n    void heal(float) -> b\n")`,
      tests: [
        ["__m['fud']['name'] == 'net.minecraft.client.Minecraft'", "fud → net.minecraft.client.Minecraft"],
        ["__m['fud']['members'] == {'b': 'fps', 'c': 'runTick'}", "fud members: b → fps, c → runTick (line numbers stripped)"],
        ["__m['bwp']['members'] == {'a': 'health', 'b': 'heal'}", "members belong to the right class"],
        ["len(__m) == 2", "skips comment lines"]] },
    "re-14": {
      setup: String.raw`import zipfile as __z, io as __io
def __jar(files):
    b = __io.BytesIO()
    with __z.ZipFile(b, 'w') as z:
        for n, d in files.items():
            z.writestr(n, d)
    return b.getvalue()
__bad = __jar({
    'com/example/fps/FpsMod.class': b'\xca\xfe\xba\xbe java/lang/Object onInitialize',
    'com/example/fps/Updater.class': b'\xca\xfe\xba\xbe java/net/URLClassLoader loadClass',
    'com/example/fps/util/Shell.class': b'\xca\xfe\xba\xbe java/lang/Runtime exec',
    'fabric.mod.json': b'{"id": "fpsmod"}',
    'assets/fpsmod/notes.txt': b'java/lang/Runtime is mentioned here but this is not code'})
__good = __jar({'com/example/hud/Hud.class': b'\xca\xfe\xba\xbe java/lang/Object render', 'fabric.mod.json': b'{}'})`,
      tests: [
        ["scan_jar(__bad) == ['com.example.fps.Updater', 'com.example.fps.util.Shell']", "flags Updater and util.Shell"],
        ["scan_jar(__good) == []", "a clean mod returns []"]] },
    "re-15": { tests: [
      ["entropy(b'AAAA') == 0", "one repeated byte → 0"],
      ["abs(entropy(b'AB' * 50) - 1) < 1e-9", "two equally common bytes → 1 bit"],
      ["abs(entropy(bytes(range(256))) - 8) < 1e-9", "all 256 values → 8 bits"],
      ["entropy(b'') == 0", "empty data → 0"],
      ["looks_packed(bytes(range(256)) * 4) is True", "random-looking data looks packed"],
      ["looks_packed(b'hello world ' * 50) is False", "text does not"]] },
    "re-16": {
      setup: String.raw`def __enc(p, k):
    return bytes(b ^ k[i % 4] for i, b in enumerate(p))
__p1 = b'CFG:server=lab.local;port=8443;sleep=60'
__p2 = b'CFG:mode=beacon;jitter=15'`,
      tests: [
        ["crack(__enc(__p1, b'\\x13\\x37\\xbe\\xef')) == __p1", "decrypts the first sample's config"],
        ["crack(__enc(__p2, b'\\xa5\\x5a\\x00\\x7f')) == __p2", "works with a different key"],
        ["isinstance(crack(__enc(__p1, b'\\x01\\x02\\x03\\x04')), bytes)", "returns bytes"]] }
  });

  /* ============================== DSA (Python hidden tests) ============================== */
  Object.assign(PY, {
    "dsa-1": { tests: [["sorted(two_sum([2, 7, 11, 15], 9)) == [0, 1]", "two_sum([2, 7, 11, 15], 9) → [0, 1]"], ["sorted(two_sum([3, 2, 4], 6)) == [1, 2]", "two_sum([3, 2, 4], 6) → [1, 2]"], ["sorted(two_sum([5, 5], 10)) == [0, 1]", "handles duplicate values"], ["sorted(two_sum(list(range(20000)), 39997)) == [19998, 19999]", "fast enough on 20,000 numbers"]] },
    "dsa-2": { tests: [["binary_search([1, 3, 5, 7, 9, 11], 7) == 3", "finds 7 at index 3"], ["binary_search([1, 3, 5, 7, 9, 11], 4) == -1", "returns -1 when missing"], ["binary_search([], 1) == -1", "handles an empty list"], ["binary_search(list(range(0, 2000000, 2)), 1999998) == 999999", "fast on a million items"]] },
    "dsa-3": { tests: [["is_balanced('([]{})') is True", "'([]{})' is balanced"], ["is_balanced('([)]') is False", "'([)]' is not"], ["is_balanced('((') is False", "unclosed brackets fail"], ["is_balanced('') is True", "empty string is balanced"], ["is_balanced(')(') is False", "a closer before its opener fails"]] },
    "dsa-4": { tests: [["shortest_path(['S.#', '..#', '#.E']) == 4", "small maze → 4 steps"], ["shortest_path(['S#E']) == -1", "blocked maze → -1"], ["shortest_path(['SE']) == 1", "adjacent exit → 1"], ["shortest_path(['S' + '.' * 198 + 'E'] * 1) == 199", "long corridor → 199"]] }
  });

  /* ============================== LUA ============================== */
  const FENGARI = "https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js";
  const LUA = {
    "lua-1": { expect: "Hello, Hero!" },
    "lua-2": { expect: "75" },
    "lua-3": { tests: [["heal(50) == 70", "heal(50) returns 70"], ["heal(0) == 20", "heal(0) returns 20"]] },
    "lua-4": { tests: [["total_weight({{name='rope', weight=2}, {name='anchor', weight=30}, {name='net', weight=8}}) == 40", "three crates weigh 40"], ["total_weight({}) == 0", "an empty hold weighs 0"]] }
  };
  const LUA_HARNESS = `
local __out = {}
print = function(...)
  local t = {}
  for i = 1, select('#', ...) do t[#t + 1] = tostring((select(i, ...))) end
  __out[#__out + 1] = table.concat(t, "\\t")
end
io = io or {}
io.write = function(...) local t = {...}; for i = 1, #t do t[i] = tostring(t[i]) end; __out[#__out + 1] = table.concat(t) end
local fn, err = load(__SRC, "=main.lua")
local ok, e2 = true, nil
if not fn then ok, e2 = false, err
else
  if debug and debug.sethook then debug.sethook(function() error("timed out: too many steps (is there an infinite loop?)", 0) end, "", 20000000) end
  ok, e2 = pcall(fn)
  if debug and debug.sethook then debug.sethook() end
end
local res = {}
for i, expr in ipairs(__TESTS) do
  local tf = load("return " .. expr)
  local tok, v = pcall(tf)
  res[i] = (tok and v == true) and "1" or "0"
end
return table.concat(__out, "\\n"), tostring(e2 or ""), table.concat(res, ",")`;
  async function runLua(src, tests) {
    const F = await loadLib(FENGARI, "fengari");
    const { lua, lauxlib, lualib, to_luastring, to_jsstring } = F;
    const L = lauxlib.luaL_newstate(); lualib.luaL_openlibs(L);
    lua.lua_pushstring(L, to_luastring(src)); lua.lua_setglobal(L, to_luastring("__SRC"));
    lua.lua_createtable(L, tests.length, 0);
    tests.forEach((t, i) => { lua.lua_pushstring(L, to_luastring(t)); lua.lua_rawseti(L, -2, i + 1); });
    lua.lua_setglobal(L, to_luastring("__TESTS"));
    if (lauxlib.luaL_loadstring(L, to_luastring(LUA_HARNESS)) !== 0 || lua.lua_pcall(L, 0, 3, 0) !== 0) return { out: "", err: to_jsstring(lua.lua_tostring(L, -1) || "error"), res: [] };
    const s = i => { const v = lua.lua_tostring(L, i); return v ? to_jsstring(v) : ""; };
    return { out: s(-3), err: s(-2), res: s(-1).split(",").filter(Boolean).map(x => x === "1") };
  }
  function luaWorkspace(ctx) {
    const { mission } = ctx, spec = LUA[mission.id] || {}, tests = spec.tests || [];
    return {
      kind: "lua", usesEditor: true, extraCount: (spec.expect ? 1 : 0) + tests.length,
      mount(pane) {
        pane.classList.add("ws-py");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "main.lua", icon: "file", sub: "Lua 5.3" })}<div class="editor-host" id="editorHost"></div>${consoleBox(`Terminal <span class="rt-chip" id="rt"></span>`)}`);
        const rt = pane.querySelector("#rt"); status(rt, "loading", "Lua");
        loadLib(FENGARI, "fengari").then(() => status(rt, "ready", "Lua")).catch(() => status(rt, "error", "Lua"));
      },
      async execute(src) {
        let html = line("pre", `<span class="tc-green">hero@mooncrest</span>:<span class="tc-blue">~</span>$ lua main.lua`);
        let r;
        try { r = await runLua(src, tests.map(t => t[0])); }
        catch (e) { return { html: html + line("warn", esc(e.message)), results: [{ msg: "Lua runtime loaded (check your connection and run again)", pass: false }] }; }
        const output = r.out.trim();
        html += output ? out(r.out) : (r.err ? "" : line("c-dim", "(no output)"));
        if (r.err) html += `<div class="t no pre">lua: ${esc(r.err)}</div>`;
        const results = [];
        if (spec.expect) results.push({ msg: `prints "${spec.expect}"`, pass: output === spec.expect });
        tests.forEach(([, msg], i) => results.push({ msg, pass: !!r.res[i] }));
        return { html: html + gap, results };
      }
    };
  }

  /* ============================== TYPESCRIPT ============================== */
  function runJs(src) {
    return new Promise(resolve => {
      const w = new Worker(URL.createObjectURL(new Blob([`self.onmessage = e => { const out = [], fmt = a => Array.isArray(a) ? JSON.stringify(a) : (a && typeof a === "object") ? JSON.stringify(a) : String(a);
        self.console = { log: (...a) => out.push(a.map(fmt).join(" ")), error: (...a) => out.push(a.map(fmt).join(" ")), warn: (...a) => out.push(a.map(fmt).join(" ")) };
        try { (new Function(e.data))(); postMessage({ out }); } catch (err) { postMessage({ out, err: String(err) }); } };`], { type: "text/javascript" })));
      const t = setTimeout(() => { w.terminate(); resolve({ out: [], err: "Timed out after 2 seconds. Is there an infinite loop?" }); }, 2000);
      w.onmessage = e => { clearTimeout(t); w.terminate(); resolve(e.data); };
      w.postMessage(src);
    });
  }
  let tsConfigured = false;
  function tsWorkspace(ctx) {
    const { mission } = ctx;
    return {
      kind: "ts", usesEditor: true, extraCount: 1 + (mission.expect ? 1 : 0),
      mount(pane) {
        pane.classList.add("ws-js");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "main.ts", icon: "file", sub: "TypeScript 5 · strict" })}<div class="editor-host" id="editorHost"></div>${consoleBox(`<span class="dt-tabs"><b>Terminal</b><span>Problems</span><span>Output</span></span>`, "devtools")}`);
        const cfg = () => {
          if (!window.monaco || tsConfigured) return !!window.monaco;
          const d = monaco.languages.typescript.typescriptDefaults, T = monaco.languages.typescript;
          d.setCompilerOptions({ ...d.getCompilerOptions(), allowNonTsExtensions: true, target: T.ScriptTarget.ES2020, module: T.ModuleKind.None, strict: true, noEmitOnError: false, lib: ["es2020"] });
          d.setDiagnosticsOptions({ noSemanticValidation: false, noSyntaxValidation: false });
          d.addExtraLib("declare var console: { log(...data: any[]): void; error(...data: any[]): void; warn(...data: any[]): void; table(data: any): void };", "ts:console.d.ts");
          tsConfigured = true; return true;
        };
        const iv = setInterval(() => { if (cfg()) clearInterval(iv); }, 200);
      },
      async execute(src) {
        let html = line("pre", `<span class="tc-green">hero@spire</span>:<span class="tc-blue">~</span>$ tsc --strict main.ts &amp;&amp; node main.js`);
        const notReady = m => ({ html: html + line("warn", m), results: [{ msg: "TypeScript compiler ready (run again in a moment)", pass: false }] });
        if (!window.monaco) return notReady("The TypeScript compiler is still loading. Try again in a moment.");
        const model = monaco.editor.getModels().find(m => m.getLanguageId() === "typescript");
        if (!model) return notReady("No TypeScript file open.");
        const getW = await monaco.languages.typescript.getTypeScriptWorker(), w = await getW(model.uri);
        const uri = model.uri.toString();
        const diags = [...await w.getSyntacticDiagnostics(uri), ...await w.getSemanticDiagnostics(uri)];
        const flat = m => typeof m === "string" ? m : m.messageText + (m.next ? " " + m.next.map(flat).join(" ") : "");
        diags.forEach(d => { const p = model.getPositionAt(d.start || 0); html += `<div class="t no pre">main.ts:${p.lineNumber}:${p.column} - error TS${d.code}: ${esc(flat(d.messageText))}</div>`; });
        const results = [{ msg: diags.length ? `compiles with no type errors (${diags.length} found)` : "compiles with no type errors", pass: !diags.length }];
        const emit = await w.getEmitOutput(uri), js = (emit.outputFiles[0] || {}).text || "";
        let output = "";
        if (js && !diags.some(d => d.category === 1 && /^(1\d{3})$/.test(String(d.code)))) {
          const r = await runJs(js); output = r.out.join("\n").trim();
          html += r.out.map(o => `<div class="t out">${esc(o)}</div>`).join("") || line("c-dim", "(nothing logged)");
          if (r.err) html += `<div class="t dt-err">${Icon("x", 12)} Uncaught ${esc(r.err)}</div>`;
        }
        if (mission.expect) results.push({ msg: `prints "${mission.expect.replace(/\n/g, " ⏎ ")}"`, pass: output === mission.expect });
        return { html: html + gap, results };
      }
    };
  }

  /* ============================== SQL ============================== */
  const SQLJS = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/";
  const SEED = `CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, class TEXT, level INTEGER, gold INTEGER);
INSERT INTO heroes VALUES (1,'Ayla','Ranger',12,340),(2,'Bram','Smith',7,910),(3,'Cass','Mage',15,120),(4,'Dov','Rogue',4,55),(5,'Edda','Cleric',10,480),(6,'Fenn','Mage',9,260),(7,'Gwyn','Knight',18,720),(8,'Hale','Ranger',3,15);
CREATE TABLE quests (id INTEGER PRIMARY KEY, hero_id INTEGER REFERENCES heroes(id), title TEXT, reward INTEGER);
INSERT INTO quests VALUES (1,1,'Clear the reed bridge',120),(2,1,'Escort the salt caravan',200),(3,3,'Read the inkless page',90),(4,7,'Hold the north gate',300),(5,7,'Recover the bell',150),(6,5,'Heal the fen village',110),(7,2,'Forge the gate hinges',80),(8,3,'Chart the observatory',140),(9,7,'Duel the sealed knight',260);`;
  const SQL_REF = {
    "sql-1": { q: "SELECT * FROM heroes", ordered: false, msg: "returns every hero with every column" },
    "sql-2": { q: "SELECT name, level FROM heroes WHERE level >= 10", ordered: false, msg: "returns the 4 heroes at level 10+" },
    "sql-3": { q: "SELECT name, gold FROM heroes ORDER BY gold DESC LIMIT 3", ordered: true, msg: "returns the 3 richest heroes in order" },
    "sql-4": { q: "SELECT h.name, SUM(q.reward) AS total FROM heroes h JOIN quests q ON q.hero_id = h.id GROUP BY h.name ORDER BY total DESC", ordered: true, msg: "returns each hero's total reward, highest first" }
  };
  let sqlInit = null;
  const getSql = () => sqlInit || (sqlInit = loadLib(SQLJS + "sql-wasm.js", "initSqlJs").then(init => init({ locateFile: f => SQLJS + f })).catch(e => { sqlInit = null; throw e; }));
  function table(r) {
    if (!r) return line("c-dim", "(no rows)");
    return `<div class="sql-table"><table><thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.values.slice(0, 50).map(row => `<tr>${row.map(v => `<td>${v === null ? '<span class="c-dim">NULL</span>' : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>${r.values.length > 50 ? `<div class="c-dim">… ${r.values.length - 50} more rows</div>` : ""}<div class="c-dim xs">${r.values.length} row${r.values.length === 1 ? "" : "s"}</div></div>`;
  }
  function sqlWorkspace(ctx) {
    const { mission } = ctx, ref = SQL_REF[mission.id];
    return {
      kind: "sql", usesEditor: true, extraCount: ref ? 1 : 0, runLabel: "Run query",
      mount(pane) {
        pane.classList.add("ws-sql");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "query.sql", icon: "file", sub: "SQLite 3", runLabel: "Run query" })}
          <div class="sql-grid"><div class="editor-host" id="editorHost"></div>
            <aside class="sql-schema"><div class="side-head">${Icon("layers", 12)} Schema <span class="rt-chip" id="rt" style="margin-left:auto"></span></div>
              <div class="sql-tbl"><b>heroes</b><span>id <i>INTEGER PK</i></span><span>name <i>TEXT</i></span><span>class <i>TEXT</i></span><span>level <i>INTEGER</i></span><span>gold <i>INTEGER</i></span></div>
              <div class="sql-tbl"><b>quests</b><span>id <i>INTEGER PK</i></span><span>hero_id <i>→ heroes.id</i></span><span>title <i>TEXT</i></span><span>reward <i>INTEGER</i></span></div></aside></div>
          ${consoleBox("Results")}`);
        const rt = pane.querySelector("#rt"); status(rt, "loading", "SQLite");
        getSql().then(() => status(rt, "ready", "SQLite")).catch(() => status(rt, "error", "SQLite"));
      },
      async execute(src) {
        let SQL; try { SQL = await getSql(); } catch (e) { return { html: line("warn", esc(e.message)), results: [{ msg: "SQLite loaded (check your connection and run again)", pass: false }] }; }
        const db = new SQL.Database(); db.run(SEED);
        let res, err = null;
        try { res = db.exec(src); } catch (e) { err = e.message; }
        let html = "";
        if (err) html += `<div class="t no pre">Error: ${esc(err)}</div>`;
        const mine = res && res.length ? res[res.length - 1] : null;
        if (!err) html += table(mine);
        const results = [];
        if (ref) {
          const db2 = new SQL.Database(); db2.run(SEED); const exp = db2.exec(ref.q)[0]; db2.close();
          const norm = r => r ? r.values.map(row => JSON.stringify(row)) : [];
          let pass = !err && !!mine && mine.columns.length === exp.columns.length;
          if (pass) { const a = norm(mine), b = norm(exp); pass = a.length === b.length && (ref.ordered ? a.every((x, i) => x === b[i]) : a.slice().sort().join("|") === b.slice().sort().join("|")); }
          results.push({ msg: ref.msg, pass });
        }
        db.close();
        return { html: html + gap, results };
      }
    };
  }

  /* ============================== HTML & CSS ============================== */
  const WEB_TESTS = {
    "web-1": d => { const h = d.querySelector("h1"), p = d.querySelector("h1 ~ p, p"); return [{ msg: 'the page shows the heading "Welcome to the Quarter"', pass: !!h && h.textContent.trim() === "Welcome to the Quarter" }, { msg: "the paragraph has text", pass: !!p && p.textContent.trim().length > 0 }]; },
    "web-2": d => { const a = d.querySelector("a[href]"), i = d.querySelector("img"); return [{ msg: "the link has visible text", pass: !!a && a.textContent.trim().length > 0 }, { msg: "the image has a descriptive alt", pass: !!i && (i.getAttribute("alt") || "").trim().length > 2 }]; },
    "web-3": (d, w) => { const c = d.querySelector(".card"); if (!c) return [["padding is at least 12px"], ["corners are rounded by at least 8px"], ["the card has a visible background color"]].map(([msg]) => ({ msg: msg + " (no .card found)", pass: false })); const s = w.getComputedStyle(c), px = v => parseFloat(v) || 0;
      return [{ msg: "padding is at least 12px", pass: px(s.paddingTop) >= 12 && px(s.paddingLeft) >= 12 }, { msg: "corners are rounded by at least 8px", pass: px(s.borderTopLeftRadius) >= 8 }, { msg: "the card has a visible background color", pass: !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) }]; },
    "web-4": (d, w) => { const r = d.querySelector(".row"), cs = [...d.querySelectorAll(".row > .card")]; if (!r) return [{ msg: "the three shops sit side by side (no .row found)", pass: false }, { msg: "there's a gap of at least 8px between them", pass: false }]; const s = w.getComputedStyle(r), tops = cs.map(c => Math.round(c.getBoundingClientRect().top));
      return [{ msg: "the three shops sit side by side on one line", pass: cs.length === 3 && new Set(tops).size === 1 }, { msg: "there's a gap of at least 8px between them", pass: cs.length === 3 && cs[1].getBoundingClientRect().left - cs[0].getBoundingClientRect().right >= 7.5 }]; }
  };
  const PREVIEW_BASE = `<style>body{font:15px/1.5 system-ui,sans-serif;margin:16px;color:#1d1d24;background:#fff}img{max-width:100%}</style>`;
  function webWorkspace(ctx) {
    const { mission } = ctx, test = WEB_TESTS[mission.id];
    let frame, timer, ready = Promise.resolve();
    function render(src) {
      ready = new Promise(res => { frame.onload = () => res(); frame.srcdoc = PREVIEW_BASE + src; setTimeout(res, 1500); });
      return ready;
    }
    return {
      kind: "web", usesEditor: true, extraCount: ({ "web-1": 2, "web-2": 2, "web-3": 3, "web-4": 2 })[mission.id] || 0,
      mount(pane) {
        pane.classList.add("ws-web");
        pane.insertAdjacentHTML("beforeend", `${toolbar({ file: "index.html", icon: "file", sub: "HTML · CSS" })}
          <div class="web-grid"><div class="editor-host" id="editorHost"></div>
            <div class="web-prev"><div class="web-bar"><span class="dots"><i></i><i></i><i></i></span><span class="web-url">${Icon("globe", 12)} facade-quarter.local/index.html</span></div><iframe id="webFrame" sandbox="allow-same-origin" title="Live preview"></iframe></div></div>
          ${consoleBox("Checks", "", "The preview updates as you type. Press Run to check your page.")}`);
        frame = pane.querySelector("#webFrame");
      },
      onChange(v) { clearTimeout(timer); timer = setTimeout(() => render(v), 250); },
      async execute(src) {
        await render(src);
        const d = frame.contentDocument, w = frame.contentWindow;
        const results = test && d ? test(d, w) : [];
        return { html: line("c-dim", `Rendered index.html · ${d ? d.querySelectorAll("body *").length : 0} elements`) + gap, results };
      }
    };
  }

  /* ============================== BASH & LINUX ============================== */
  const APP_LOG = `2026-03-02 08:00:01 INFO  server started on port 8080
2026-03-02 08:00:03 INFO  connected to database
2026-03-02 08:14:22 WARN  slow query: 1840 ms
2026-03-02 08:15:09 ERROR payment service timeout
2026-03-02 08:15:10 INFO  retrying payment
2026-03-02 09:02:47 ERROR disk usage above 90%
2026-03-02 09:30:00 INFO  backup finished
2026-03-02 10:11:31 WARN  cache miss rate 41%
2026-03-02 10:12:05 ERROR could not reach mail server
2026-03-02 10:12:06 INFO  queued 3 emails for retry`;
  function vfs() {
    const files = { "/home/hero/todo.txt": "buy rope\nfix the lighthouse lamp\nanswer the harbor master\n", "/home/hero/docs/readme.md": "# Shellmarch\nEverything travels by pipe.\n", "/home/hero/logs/app.log": APP_LOG + "\n", "/home/hero/logs/old.log": "2026-02-01 INFO archived\n" };
    const dirs = new Set(["/", "/home", "/home/hero", "/home/hero/docs", "/home/hero/logs", "/tmp"]);
    return { files, dirs };
  }
  function linuxWorkspace(ctx) {
    const { mission } = ctx, FS = vfs(), HOME = "/home/hero";
    let cwd = HOME, term; const outputs = [];
    const norm = p => { if (!p) return cwd; if (p === "~" || p.startsWith("~/")) p = HOME + p.slice(1); const parts = (p.startsWith("/") ? p : cwd + "/" + p).split("/"), st = []; parts.forEach(x => { if (!x || x === ".") return; if (x === "..") st.pop(); else st.push(x); }); return "/" + st.join("/"); };
    const base = p => p.split("/").pop();
    const isDir = p => FS.dirs.has(p), isFile = p => p in FS.files;
    const parent = p => p.slice(0, p.lastIndexOf("/")) || "/";
    const children = d => { const pre = d === "/" ? "/" : d + "/"; const set = new Set(); [...FS.dirs, ...Object.keys(FS.files)].forEach(p => { if (p !== d && p.startsWith(pre)) set.add(p.slice(pre.length).split("/")[0]); }); return [...set].sort(); };
    const short = p => p === HOME ? "~" : p.startsWith(HOME + "/") ? "~" + p.slice(HOME.length) : p;
    const prompt = () => `<span class="tc-green">hero@shellmarch</span>:<span class="tc-blue">${esc(short(cwd))}</span>$ `;
    const C = (c, s) => `<span class="tc-${c}">${esc(s)}</span>`;
    function readArg(f, cmd) { const p = norm(f); if (isDir(p)) throw new Error(`${cmd}: ${f}: Is a directory`); if (!isFile(p)) throw new Error(`${cmd}: ${f}: No such file or directory`); return FS.files[p]; }
    /* each command gets (args, stdin) and returns plain text stdout; errors throw */
    const CMDS = {
      pwd: () => cwd + "\n",
      ls: a => { const flags = a.filter(x => x.startsWith("-")).join(""), targets = a.filter(x => !x.startsWith("-")); const t = norm(targets[0]);
        if (isFile(t)) return base(t) + "\n"; if (!isDir(t)) throw new Error(`ls: cannot access '${targets[0]}': No such file or directory`);
        let names = children(t); if (flags.includes("a")) names = [".", "..", ...names];
        if (flags.includes("l")) return names.map(n => { const p = t === "/" ? "/" + n : t + "/" + n, d = isDir(p) || n === "." || n === ".."; return `${d ? "drwxr-xr-x" : "-rw-r--r--"} 1 hero hero ${String(d ? 4096 : (FS.files[p] || "").length).padStart(5)} Mar  2 10:12 ${n}`; }).join("\n") + "\n";
        return names.length ? names.join("  ") + "\n" : ""; },
      cd: a => { const t = norm(a[0] || "~"); if (!isDir(t)) throw new Error(`cd: ${a[0]}: No such file or directory`); cwd = t; return ""; },
      mkdir: a => { const p = a.includes("-p"); a.filter(x => !x.startsWith("-")).forEach(d => { const t = norm(d); if (FS.dirs.has(t)) { if (!p) throw new Error(`mkdir: cannot create directory '${d}': File exists`); return; } if (!isDir(parent(t))) { if (!p) throw new Error(`mkdir: cannot create directory '${d}': No such file or directory`); let x = ""; t.split("/").filter(Boolean).forEach(s => { x += "/" + s; FS.dirs.add(x); }); } FS.dirs.add(t); }); return ""; },
      touch: a => { a.forEach(f => { const t = norm(f); if (!isDir(parent(t))) throw new Error(`touch: cannot touch '${f}': No such file or directory`); if (!isFile(t)) FS.files[t] = ""; }); return ""; },
      cat: (a, inp) => a.length ? a.map(f => readArg(f, "cat")).join("") : inp,
      echo: a => { const n = a[0] === "-n"; return a.slice(n ? 1 : 0).join(" ") + (n ? "" : "\n"); },
      grep: (a, inp) => { const fl = a.filter(x => /^-[a-z]+$/.test(x)).join(""), rest = a.filter(x => !/^-[a-z]+$/.test(x)), pat = rest[0]; if (pat === undefined) throw new Error("usage: grep [-icnv] PATTERN [FILE]");
        const text = rest.length > 1 ? rest.slice(1).map(f => readArg(f, "grep")).join("") : inp, re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, m => m === "." || m === "*" ? m : "\\" + m), fl.includes("i") ? "i" : "");
        const lines = text.split("\n").filter(Boolean).map((l, i) => [l, i + 1]).filter(([l]) => re.test(l) !== fl.includes("v"));
        if (fl.includes("c")) return lines.length + "\n"; return lines.map(([l, i]) => (fl.includes("n") ? i + ":" : "") + l).join("\n") + (lines.length ? "\n" : ""); },
      wc: (a, inp) => { const f = a.filter(x => !x.startsWith("-")), text = f.length ? readArg(f[0], "wc") : inp, n = (text.match(/\n/g) || []).length, w = text.split(/\s+/).filter(Boolean).length;
        if (a.includes("-l")) return n + (f.length ? " " + f[0] : "") + "\n"; if (a.includes("-w")) return w + "\n"; return `${n} ${w} ${text.length}${f.length ? " " + f[0] : ""}\n`; },
      head: (a, inp) => { const i = a.indexOf("-n"), n = i >= 0 ? +a[i + 1] : 10, f = a.filter((x, k) => !x.startsWith("-") && k !== i + 1); const t = f.length ? readArg(f[0], "head") : inp; return t.split("\n").filter((l, k, arr) => k < arr.length - 1 || l).slice(0, n).join("\n") + "\n"; },
      tail: (a, inp) => { const i = a.indexOf("-n"), n = i >= 0 ? +a[i + 1] : 10, f = a.filter((x, k) => !x.startsWith("-") && k !== i + 1); const t = f.length ? readArg(f[0], "tail") : inp; return t.split("\n").filter(Boolean).slice(-n).join("\n") + "\n"; },
      sort: (a, inp) => { const f = a.filter(x => !x.startsWith("-")), t = f.length ? readArg(f[0], "sort") : inp, l = t.split("\n").filter(Boolean).sort(); if (a.includes("-r")) l.reverse(); return l.join("\n") + (l.length ? "\n" : ""); },
      uniq: (a, inp) => { const l = inp.split("\n").filter(Boolean).filter((x, i, arr) => x !== arr[i - 1]); return l.join("\n") + (l.length ? "\n" : ""); },
      cp: a => { const r = a.includes("-r"), [src, dst] = a.filter(x => !x.startsWith("-")); if (!dst) throw new Error("cp: missing destination file operand"); const s = norm(src); let d = norm(dst);
        if (isDir(s)) { if (!r) throw new Error(`cp: -r not specified; omitting directory '${src}'`); throw new Error("cp: copying folders isn't needed here"); }
        if (!isFile(s)) throw new Error(`cp: cannot stat '${src}': No such file or directory`); if (isDir(d)) d = (d === "/" ? "" : d) + "/" + base(s); else if (!isDir(parent(d))) throw new Error(`cp: cannot create regular file '${dst}': No such file or directory`); FS.files[d] = FS.files[s]; return ""; },
      mv: a => { const [src, dst] = a; if (!dst) throw new Error("mv: missing destination file operand"); const s = norm(src); let d = norm(dst); if (!isFile(s)) throw new Error(`mv: cannot stat '${src}': No such file or directory`); if (isDir(d)) d = d + "/" + base(s); FS.files[d] = FS.files[s]; delete FS.files[s]; return ""; },
      rm: a => { const r = a.some(x => /^-\w*r/.test(x)); a.filter(x => !x.startsWith("-")).forEach(f => { const t = norm(f); if (isFile(t)) delete FS.files[t]; else if (isDir(t)) { if (!r) throw new Error(`rm: cannot remove '${f}': Is a directory`); [...FS.dirs].forEach(x => { if (x === t || x.startsWith(t + "/")) FS.dirs.delete(x); }); Object.keys(FS.files).forEach(x => { if (x.startsWith(t + "/")) delete FS.files[x]; }); } else throw new Error(`rm: cannot remove '${f}': No such file or directory`); }); return ""; },
      whoami: () => "hero\n", date: () => new Date().toString() + "\n",
      history: () => term.history().map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join("\n") + "\n",
      help: () => "Commands: pwd ls cd mkdir touch cat echo grep wc head tail sort uniq cp mv rm whoami date history clear\nPipes: cmd1 | cmd2     Redirect: cmd > file, cmd >> file\n",
      man: a => `No manual entry for ${a[0] || "nothing"}. Try 'help'.\n`
    };
    function runLine(raw) {
      const segs = raw.split("|").map(s => s.trim());
      let stdin = "", redirect = null;
      const last = segs[segs.length - 1], m = last.match(/^(.*?)\s*(>>?)\s*(\S+)$/);
      if (m) { segs[segs.length - 1] = m[1]; redirect = { mode: m[2], file: m[3] }; }
      for (const seg of segs) {
        const a = argv(seg); if (!a.length) throw new Error("syntax error near unexpected token `|'");
        const fn = CMDS[a[0]]; if (!fn) throw new Error(`${a[0]}: command not found`);
        stdin = fn(a.slice(1), stdin);
      }
      if (redirect) { const t = norm(redirect.file); if (isDir(t)) throw new Error(`bash: ${redirect.file}: Is a directory`); if (!isDir(parent(t))) throw new Error(`bash: ${redirect.file}: No such file or directory`); FS.files[t] = (redirect.mode === ">>" ? FS.files[t] || "" : "") + stdin; return ""; }
      return stdin;
    }
    const errLines = APP_LOG.split("\n").filter(l => l.includes("ERROR"));
    const TESTS = [
      () => [{ msg: "you're inside ~/logs", pass: cwd === HOME + "/logs" }],
      () => [{ msg: "~/project exists", pass: isDir(HOME + "/project") }, { msg: "~/project/notes.txt has text in it", pass: (FS.files[HOME + "/project/notes.txt"] || "").trim().length > 0 }],
      () => [{ msg: `the terminal printed the right count (${errLines.length})`, pass: outputs.some(o => o.trim() === String(errLines.length)) }],
      () => { const e = FS.files[HOME + "/errors.txt"], b = FS.files[HOME + "/backup/errors.txt"], ok = s => !!s && s.trim().split("\n").join("\n") === errLines.join("\n"); return [{ msg: "~/errors.txt holds exactly the ERROR lines", pass: ok(e) }, { msg: "~/backup/errors.txt is a copy", pass: ok(b) }]; }
    ];
    return {
      kind: "linux", usesEditor: false, extraCount: TESTS[mission.index]().length, runLabel: "Check",
      mount(pane) {
        pane.classList.add("ws-term");
        pane.insertAdjacentHTML("beforeend", `${chrome("hero@shellmarch: ~ — bash")}<div class="term-host" id="term"></div>
          <div class="term-actions"><span class="xs muted">Type commands and press Enter. ↑ for history, Tab to complete. Try <code>help</code>.</span><span class="sp"></span><button class="btn btn-sm" id="hintBtn">${Icon("bulb", 13)} Hint</button><button class="btn btn-sm" id="reset">${Icon("reset", 13)} Reset</button><button class="btn btn-sm btn-primary" id="run">${Icon("check", 13)} Check</button></div>
          ${consoleBox("Objectives", "obj-con", "Objectives update as you type commands.")}`);
        term = Terminal(document.getElementById("term"), {
          prompt,
          banner: `<span class="tc-dim">GNU bash 5.2 · Ubuntu 24.04 practice shell · type 'help' for the command list</span>`,
          complete: words => { if (!words.length) return Object.keys(CMDS); const w = (document.querySelector("#term .term-in").value.split(" ").pop()) || "", dir = w.includes("/") ? w.slice(0, w.lastIndexOf("/") + 1) : "", d = norm(dir || ".");
            return isDir(d) ? children(d).map(n => dir + n + (isDir((d === "/" ? "" : d) + "/" + n) ? "/" : "")) : []; },
          exec: (cmd, t) => {
            if (!cmd) return "";
            if (cmd === "clear") { t.clear(); return ""; }
            try { const o = runLine(cmd); if (o) outputs.push(o); return o ? esc(o.replace(/\n$/, "")).replace(/^(.*ERROR.*)$/gm, `<span class="tc-red">$1</span>`) : ""; }
            catch (e) { return C("red", e.message); }
          }
        });
        term.onCommand = () => ctx.autoCheck();
        setTimeout(() => term.focus(), 200);
      },
      focus() { term && term.focus(); },
      getSource: () => term.history().join("\n"),
      async execute() { return { html: "", results: TESTS[mission.index]() }; },
      resetAll() { location.reload(); }
    };
  }

  /* ============================== factory ============================== */
  const base = window.Workspace.create;
  window.Workspace.create = function (course, mission, ctx) {
    const c = { course, mission, ...ctx };
    if (course.id === "modeling") return Modeler.modelerWorkspace(c);
    if (course.id === "lua") return luaWorkspace(c);
    if (course.id === "ts") return tsWorkspace(c);
    if (course.id === "sql") return sqlWorkspace(c);
    if (course.id === "web") return webWorkspace(c);
    if (course.id === "linux") return linuxWorkspace(c);
    return base.call(this, course, mission, ctx);
  };
})();
