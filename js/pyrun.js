/* Real Python in the browser (Pyodide, CPython compiled to WebAssembly), running in a Web Worker
   so infinite loops can be stopped. Each run gets a fresh namespace. */
(function () {
  const BASE = "https://cdn.jsdelivr.net/npm/pyodide@0.26.4/";
  const WORKER = `
    importScripts("${BASE}pyodide.js");
    let py;
    const ready = loadPyodide({ indexURL: "${BASE}" }).then(p => { py = p; postMessage({ type: "ready" }); })
      .catch(e => postMessage({ type: "fail", error: String(e) }));
    onmessage = async e => {
      await ready;
      const { id, code, pre, post } = e.data, out = [];
      py.setStdout({ batched: s => out.push(s) });
      py.setStderr({ batched: s => out.push(s) });
      const ns = py.globals.get("dict")();
      let error = null, extra = null;
      try {
        if (pre) await py.runPythonAsync(pre, { globals: ns });
        await py.runPythonAsync(code, { globals: ns, filename: "main.py" });
      } catch (err) { error = String(err && err.message || err); }
      const userOut = out.join("\\n"); out.length = 0;
      if (post) {
        try { const r = await py.runPythonAsync(post, { globals: ns }); extra = { value: r === undefined || r === null ? null : String(r), out: out.splice(0) }; }
        catch (err) { extra = { value: null, out: out.splice(0), error: String(err && err.message || err) }; }
      }
      postMessage({ id, out: userOut, error, extra });
      ns.destroy && ns.destroy();
    };`;

  const PyRun = {
    worker: null, state: "idle", waiters: [], pending: {}, n: 0, listeners: [],
    onStatus(fn) { this.listeners.push(fn); fn(this.state); },
    setState(s) { this.state = s; this.listeners.forEach(f => f(s)); },
    boot() {
      if (this.worker) return;
      this.setState("loading");
      this.worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" })));
      this.worker.onmessage = e => {
        const d = e.data;
        if (d.type === "ready") { this.setState("ready"); this.waiters.splice(0).forEach(f => f()); return; }
        if (d.type === "fail") { this.setState("error"); return; }
        const p = this.pending[d.id]; if (p) { clearTimeout(p.t); delete this.pending[d.id]; p.resolve(d); }
      };
      this.worker.onerror = () => this.setState("error");
    },
    ready() { this.boot(); return this.state === "ready" ? Promise.resolve() : new Promise((res, rej) => { this.waiters.push(res); setTimeout(() => this.state !== "ready" && rej(new Error("Python runtime took too long to load. Check your internet connection.")), 45000); }); },
    async run(code, { pre, post, timeout = 6000 } = {}) {
      await this.ready();
      const id = ++this.n;
      return new Promise(resolve => {
        const t = setTimeout(() => {
          delete this.pending[id];
          this.worker.terminate(); this.worker = null; this.setState("idle"); this.boot();
          resolve({ out: "", error: `TimeoutError: your program ran for more than ${timeout / 1000} seconds and was stopped. Is there an infinite loop?` });
        }, timeout);
        this.pending[id] = { resolve, t };
        this.worker.postMessage({ id, code, pre, post });
      });
    },
    /* Keep the user-relevant part of a Pyodide traceback */
    cleanError(msg) {
      if (!msg) return "";
      const lines = msg.split("\n"), start = lines.findIndex(l => /File "main\.py"/.test(l));
      const keep = start >= 0 ? ["Traceback (most recent call last):", ...lines.slice(start)] : lines.filter(l => !/_pyodide|pyodide\.asm|\/lib\/python/.test(l));
      return keep.join("\n").trim();
    }
  };
  window.PyRun = PyRun;
})();
