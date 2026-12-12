/* CodeEditor: Monaco (the editor that powers VS Code) with a lightweight fallback.
   Both auto-close brackets and quotes, skip over closing characters, auto-indent,
   support Tab / Shift+Tab, Ctrl+/ to comment, and Ctrl+Enter to run. */
(function () {
  const MONACO = "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min";
  const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };
  const CLOSERS = new Set([")", "]", "}", '"', "'", "`"]);
  const COMMENT = { python: "#", shell: "#", markdown: "", plaintext: ";" };

  function loadMonaco() {
    return new Promise((resolve, reject) => {
      if (window.monaco) return resolve(window.monaco);
      const timer = setTimeout(() => reject(new Error("timeout")), 9000);
      window.MonacoEnvironment = {
        getWorkerUrl: () => URL.createObjectURL(new Blob([`self.MonacoEnvironment={baseUrl:'${MONACO}/'};importScripts('${MONACO}/vs/base/worker/workerMain.js');`], { type: "text/javascript" }))
      };
      const s = document.createElement("script");
      s.src = MONACO + "/vs/loader.min.js";
      s.onerror = () => { clearTimeout(timer); reject(new Error("load")); };
      s.onload = () => {
        window.require.config({ paths: { vs: MONACO + "/vs" } });
        window.require(["vs/editor/editor.main"], () => { clearTimeout(timer); resolve(window.monaco); }, err => { clearTimeout(timer); reject(err); });
      };
      document.head.append(s);
    });
  }

  async function createMonaco(host, opts) {
    const monaco = await loadMonaco();
    monaco.editor.defineTheme("cq-dark", {
      base: "vs-dark", inherit: true,
      rules: [
        { token: "comment", foreground: "525a73", fontStyle: "italic" },
        { token: "keyword", foreground: "c792ea" }, { token: "string", foreground: "a5e07c" },
        { token: "number", foreground: "f78c6c" }, { token: "type", foreground: "ffcb6b" },
        { token: "identifier", foreground: "d6dcec" }, { token: "delimiter", foreground: "89ddff" }
      ],
      colors: {
        "editor.background": "#0b0d13", "editor.foreground": "#d6dcec", "editorLineNumber.foreground": "#3a4157",
        "editorLineNumber.activeForeground": "#9aa1b5", "editor.lineHighlightBackground": "#12151f", "editor.lineHighlightBorder": "#00000000",
        "editorCursor.foreground": "#2dd4f0", "editor.selectionBackground": "#7065ff40", "editorIndentGuide.background1": "#1b2030",
        "editorBracketMatch.background": "#7065ff30", "editorBracketMatch.border": "#7065ff80", "editorWidget.background": "#12151d",
        "editorSuggestWidget.background": "#12151d", "editorSuggestWidget.border": "#2e3548", "editorSuggestWidget.selectedBackground": "#7065ff35",
        "scrollbarSlider.background": "#2e354855", "scrollbarSlider.hoverBackground": "#2e3548aa"
      }
    });
    const plain = (name, bg, line, sel, cur) => monaco.editor.defineTheme(name, { base: "vs-dark", inherit: true, rules: [], colors: { "editor.background": bg, "editor.lineHighlightBackground": line, "editor.lineHighlightBorder": "#00000000", "editor.selectionBackground": sel, "editorCursor.foreground": cur, "editorLineNumber.foreground": "#5a5a5a", "editorGutter.background": bg } });
    plain("bl-dark", "#1d1d1d", "#262626", "#4772b366", "#71a8ff");
    plain("kali", "#0d1117", "#161b22", "#367bf055", "#3b8eea");
    plain("mc", "#121212", "#1b1b1b", "#55aa5555", "#7ed957");
    plain("ghidra", "#101418", "#161c22", "#e5c07b44", "#fbbf24");
    const ed = monaco.editor.create(host, {
      value: opts.value, language: opts.language,
      theme: opts.theme || (document.documentElement.dataset.theme === "light" ? "vs" : "cq-dark"),
      fontFamily: "'JetBrains Mono', Consolas, monospace", fontSize: 14, lineHeight: 23, fontLigatures: true,
      automaticLayout: true, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 16, bottom: 16 },
      autoClosingBrackets: "always", autoClosingQuotes: "always", autoClosingOvertype: "always", autoSurround: "languageDefined",
      autoIndent: "full", formatOnType: true, tabSize: 4, insertSpaces: true, detectIndentation: false,
      bracketPairColorization: { enabled: true }, guides: { bracketPairs: "active", indentation: true },
      cursorBlinking: "smooth", cursorSmoothCaretAnimation: "on", smoothScrolling: true, renderLineHighlight: "all",
      fixedOverflowWidgets: true, quickSuggestions: { other: true, comments: false, strings: false }, wordBasedSuggestions: "currentDocument",
      overviewRulerLanes: 0, hideCursorInOverviewRuler: true, scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
      stickyScroll: { enabled: false }
    });
    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => opts.onRun && opts.onRun());
    ed.onDidChangeModelContent(() => opts.onChange && opts.onChange(ed.getValue()));
    return { kind: "monaco", getValue: () => ed.getValue(), setValue: v => ed.setValue(v), focus: () => ed.focus(), editor: ed };
  }

  function createFallback(host, opts) {
    host.innerHTML = `<div class="fallback-editor"><div class="gutter"></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor"></textarea></div>`;
    const ta = host.querySelector("textarea"), gutter = host.querySelector(".gutter");
    const comment = COMMENT[opts.language] ?? "//";
    ta.value = opts.value;
    const lines = () => { gutter.textContent = ta.value.split("\n").map((_, i) => i + 1).join("\n"); };
    const changed = () => { lines(); opts.onChange && opts.onChange(ta.value); };
    const insert = (text, selStart, selEnd) => {
      const s = ta.selectionStart, e = ta.selectionEnd;
      ta.setRangeText(text, s, e, "end");
      if (selStart !== undefined) ta.setSelectionRange(s + selStart, s + (selEnd ?? selStart));
      changed();
    };
    ta.addEventListener("scroll", () => { gutter.scrollTop = ta.scrollTop; });
    ta.addEventListener("input", changed);
    ta.addEventListener("keydown", e => {
      const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value, next = v[s], prev = v[s - 1];
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); opts.onRun && opts.onRun(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault(); if (!comment) return;
        const ls = v.lastIndexOf("\n", s - 1) + 1, le = v.indexOf("\n", en) === -1 ? v.length : v.indexOf("\n", en);
        const block = v.slice(ls, le).split("\n"), allC = block.every(l => !l.trim() || l.trim().startsWith(comment));
        const out = block.map(l => !l.trim() ? l : allC ? l.replace(new RegExp("^(\\s*)" + comment.replace(/[/]/g, "\\/") + " ?"), "$1") : l.replace(/^(\s*)/, `$1${comment} `)).join("\n");
        ta.setRangeText(out, ls, le, "select"); changed(); return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Wrap selection in a pair
      if (PAIRS[e.key] && s !== en) { e.preventDefault(); const sel = v.slice(s, en); ta.setRangeText(e.key + sel + PAIRS[e.key], s, en, "end"); ta.setSelectionRange(s + 1, en + 1); changed(); return; }
      // Type over an auto-inserted closer
      if (CLOSERS.has(e.key) && next === e.key && s === en) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); return; }
      // Auto-close pairs (quotes only when not inside a word)
      if (PAIRS[e.key] && s === en) {
        const isQuote = e.key === '"' || e.key === "'" || e.key === "`";
        if (isQuote && /\w/.test(prev || "")) return;
        if (!isQuote || !next || /[\s)\]};,]/.test(next)) { e.preventDefault(); insert(e.key + PAIRS[e.key], 1); return; }
      }
      // Delete an empty pair together
      if (e.key === "Backspace" && s === en && prev && PAIRS[prev] === next) { e.preventDefault(); ta.setRangeText("", s - 1, s + 1, "end"); changed(); return; }
      // Smart Enter: keep indent, indent after : or {, split {} onto separate lines
      if (e.key === "Enter") {
        e.preventDefault();
        const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s), ind = line.match(/^\s*/)[0];
        if (opts.language === "shell") return insert("\n$ ", 3);
        if ((prev === "{" && next === "}") || (prev === "(" && next === ")") || (prev === "[" && next === "]")) return insert(`\n${ind}    \n${ind}`, ind.length + 5);
        const extra = /[:{([]\s*$/.test(line) ? "    " : "";
        return insert("\n" + ind + extra, 1 + ind.length + extra.length);
      }
      // Auto-dedent when typing a closer on a blank line
      if ("}])".includes(e.key) && s === en) {
        const ls = v.lastIndexOf("\n", s - 1) + 1, before = v.slice(ls, s);
        if (/^\s{4,}$/.test(before)) { e.preventDefault(); ta.setRangeText(before.slice(4) + e.key, ls, s, "end"); changed(); return; }
      }
      if (e.key === "Tab") {
        e.preventDefault();
        const ls = v.lastIndexOf("\n", s - 1) + 1;
        if (e.shiftKey || s !== en) {
          const le = v.indexOf("\n", en) === -1 ? v.length : v.indexOf("\n", en);
          const out = v.slice(ls, le).split("\n").map(l => e.shiftKey ? l.replace(/^ {1,4}/, "") : "    " + l).join("\n");
          ta.setRangeText(out, ls, le, "select"); changed();
        } else insert("    ");
      }
    });
    lines();
    return { kind: "fallback", getValue: () => ta.value, setValue: v => { ta.value = v; changed(); }, focus: () => ta.focus() };
  }

  window.CodeEditor = {
    async create(host, opts) {
      const loading = document.createElement("div"); loading.className = "editor-loading"; loading.textContent = "Loading editor…"; host.append(loading);
      try { const m = await createMonaco(host, opts); loading.remove(); return m; }
      catch { host.innerHTML = ""; return createFallback(host, opts); }
    }
  };
})();
