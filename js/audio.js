/* Audio lessons.
   Uses the most natural voice available in the browser: neural "Natural" voices (Microsoft Edge),
   Google voices (Chrome), Premium/Enhanced voices (Safari/macOS), ranked best-first.
   Text is spoken sentence by sentence, which sounds more human and avoids browser cut-offs.
   Optional: set localStorage "cq_tts_endpoint" to a TTS server (POST {text, voice} -> audio) for studio-quality voices. */
(function () {
  const synth = window.speechSynthesis;
  const ICONIC = /(natural|neural|online)/i;

  function score(v) {
    let s = 0;
    if (ICONIC.test(v.name)) s += 100;
    if (/google/i.test(v.name)) s += 60;
    if (/premium|enhanced|siri/i.test(v.name)) s += 55;
    if (/aria|jenny|guy|ava|andrew|emma|brian|sonia|ryan|libby|natasha|william/i.test(v.name)) s += 15;
    if (/samantha|daniel|karen|moira|alex/i.test(v.name)) s += 10;
    if (!v.localService) s += 8;
    if (/en-us/i.test(v.lang)) s += 4; else if (/en-gb/i.test(v.lang)) s += 3;
    if (/desktop|espeak|zira|david|mark/i.test(v.name)) s -= 25;
    return s;
  }
  const label = v => {
    const base = v.name.replace(/^(Microsoft|Google)\s+/, "").replace(/\s*Online\s*\(Natural\)\s*-\s*/i, " · ").replace(/\s*\(.*?\)\s*/g, " ").trim();
    return (ICONIC.test(v.name) ? "Natural · " : /google/i.test(v.name) ? "Google · " : /premium|enhanced/i.test(v.name) ? "Premium · " : "") + base;
  };
  function sentences(text) {
    return (text.replace(/\s+/g, " ").trim().match(/[^.!?:;]+[.!?:;]*["')\]]*\s*/g) || [text]).map(s => s.trim()).filter(Boolean);
  }

  const Narrator = {
    supported: !!synth || !!Game.LS.get("cq_tts_endpoint", null),
    blocks: [], idx: 0, sub: 0, seq: 0, playing: false, audio: null,
    rate: Game.LS.get("cq_rate", 1), voiceName: Game.LS.get("cq_voice", null), onState: null,

    voices() {
      if (!synth) return [];
      return synth.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => score(b) - score(a));
    },
    voiceOptions() { return this.voices().slice(0, 12).map(v => ({ name: v.name, label: label(v), natural: score(v) >= 55 })); },
    hasNatural() { return this.voices().some(v => score(v) >= 55); },
    voice() { const vs = this.voices(); return vs.find(v => v.name === this.voiceName) || vs[0] || null; },
    setVoice(name) { this.voiceName = name; Game.LS.set("cq_voice", name); if (this.playing) this.replay(); },

    load(root) {
      this.stop();
      this.blocks = [...root.querySelectorAll("[data-say]")].map(el => ({ el, parts: sentences(el.dataset.say || el.innerText) }));
      this.idx = 0; this.sub = 0;
    },
    highlight() {
      document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking"));
      const b = this.blocks[this.idx]; if (!b) return;
      b.el.classList.add("speaking"); b.el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    },
    async next() {
      const id = this.seq;
      if (this.idx >= this.blocks.length) { this.playing = false; this.idx = 0; this.sub = 0; this.highlight(); this.emit(); return; }
      const b = this.blocks[this.idx];
      if (this.sub >= b.parts.length) { this.idx++; this.sub = 0; return this.next(); }
      if (this.sub === 0) this.highlight();
      this.emit();
      const text = b.parts[this.sub];
      const done = () => { if (id !== this.seq || !this.playing) return; this.sub++; setTimeout(() => this.next(), this.sub >= b.parts.length ? 260 : 60); };
      const endpoint = Game.LS.get("cq_tts_endpoint", null);
      if (endpoint) {
        try {
          const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice: this.voiceName }) });
          if (!r.ok) throw 0;
          const url = URL.createObjectURL(await r.blob());
          if (id !== this.seq) return;
          this.audio = new Audio(url); this.audio.playbackRate = this.rate; this.audio.onended = done; this.audio.play(); return;
        } catch { /* fall back to the browser voice */ }
      }
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voice(); if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = this.rate * (v && score(v) >= 55 ? 1 : .96); u.pitch = 1;
      u.onend = done;
      u.onerror = e => { if (id === this.seq && e.error !== "interrupted" && e.error !== "canceled") { this.playing = false; this.emit(); } };
      synth.speak(u);
    },
    play() { if (!this.blocks.length) return; this.seq++; synth && synth.cancel(); this.playing = true; this.next(); },
    stop() { this.seq++; this.playing = false; synth && synth.cancel(); if (this.audio) { this.audio.pause(); this.audio = null; } document.querySelectorAll(".speaking").forEach(e => e.classList.remove("speaking")); this.emit(); },
    replay() { this.seq++; synth && synth.cancel(); if (this.audio) this.audio.pause(); this.playing = true; this.next(); },
    restart() { this.stop(); this.idx = 0; this.sub = 0; this.play(); },
    setRate(r) { this.rate = r; Game.LS.set("cq_rate", r); if (this.audio) this.audio.playbackRate = r; else if (this.playing) this.replay(); },
    progress() { if (!this.blocks.length) return 0; const b = this.blocks[this.idx]; return (this.idx + (b ? this.sub / b.parts.length : 0)) / this.blocks.length; },
    emit() { this.onState && this.onState(this); }
  };
  if (synth) { synth.getVoices(); addEventListener("beforeunload", () => synth.cancel()); }
  window.Narrator = Narrator;
})();
