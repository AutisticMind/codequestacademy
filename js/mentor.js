/* Byte — the CodeQuest AI mentor. Available on every signed-in page.
   Offline it uses a built-in tutor engine (course advice, hints, test diagnosis, lesson summaries).
   For real LLM answers, deploy server/byte-worker.js and run in the console:
     localStorage.setItem("cq_byte_endpoint", "https://<your-worker>.workers.dev") */
(function () {
  const esc = s => Game.esc(s);
  const Mentor = {
    ctx: null, open: false, hintIdx: 0, fails: 0,

    init(ctx) {
      if (document.body.dataset.mentor) return;
      document.body.dataset.mentor = "1";
      this.ctx = ctx;
      const fab = document.createElement("button");
      fab.className = "mentor-fab"; fab.setAttribute("aria-label", "Open Byte, your AI mentor");
      fab.innerHTML = `${Game.mark()}<span>Ask Byte</span><span class="badge-dot hidden" id="mentorDot"></span>`;
      fab.onclick = () => this.toggle();
      const p = document.createElement("section");
      p.className = "mentor hidden"; p.id = "mentor"; p.setAttribute("aria-label", "AI mentor chat");
      const chips = ctx
        ? [["bulb", "Give me a hint"], ["bug", "Why is my code failing?"], ["book", "Explain this lesson"]]
        : [["route", "What should I learn first?"], ["zap", "How do I earn XP?"], ["layers", "Which course is hardest?"]];
      p.innerHTML = `
        <div class="mentor-head">${Game.mark()}<div style="flex:1"><b>Byte</b><span class="status">AI mentor · ${Game.LS.get("cq_byte_endpoint", null) ? "Cloud" : "Online"}</span></div>
          <button class="icon-btn" id="mentorClose" aria-label="Close">${Icon("x", 18)}</button></div>
        <div class="mentor-log" id="mentorLog" aria-live="polite"></div>
        <div class="mentor-chips">${chips.map(([i, q]) => `<button data-q="${q}">${Icon(i, 14)}${q}</button>`).join("")}</div>
        <form class="mentor-form" id="mentorForm"><input type="text" id="mentorInput" placeholder="Ask anything about coding…" autocomplete="off"><button class="btn btn-primary" aria-label="Send">${Icon("send", 16)}</button></form>`;
      document.body.append(p, fab);
      p.querySelector("#mentorClose").onclick = () => this.toggle(false);
      p.querySelectorAll("[data-q]").forEach(b => b.onclick = () => this.ask(b.dataset.q));
      p.querySelector("#mentorForm").onsubmit = e => { e.preventDefault(); const i = p.querySelector("#mentorInput"); if (i.value.trim()) this.ask(i.value.trim()); i.value = ""; };
      const s = Game.state;
      this.say(ctx
        ? (ctx.mission.boss
          ? `This is a <b>boss fight</b>. Every test you pass knocks off one HP bar. Read the task carefully, then press <b>Run</b> or <code>Ctrl+Enter</code>.`
          : `Hi ${esc(s.name)}, I'm <b>Byte</b>. Write your solution in the editor and press <b>Run</b>. I can give hints, explain the lesson, or work out why a test fails.`)
        : `Hi ${esc(s.name)}, I'm <b>Byte</b>, your AI mentor. Ask me what to learn next, how a course works, or any coding question.`, 0, true);
    },
    toggle(force) {
      this.open = force ?? !this.open;
      document.getElementById("mentor").classList.toggle("hidden", !this.open);
      document.getElementById("mentorDot").classList.add("hidden");
      Game.Sound.play(this.open ? "open" : "close");
      if (this.open) setTimeout(() => document.getElementById("mentorInput").focus(), 60);
    },
    ping() { if (!this.open) { document.getElementById("mentorDot").classList.remove("hidden"); Game.Sound.play("message"); } },
    add(html, who) {
      const log = document.getElementById("mentorLog"), d = document.createElement("div");
      d.className = "msg " + who; d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight; return d;
    },
    say(html, delay = 0, silent) {
      const t = this.add('<span class="typing"><i></i><i></i><i></i></span>', "bot");
      setTimeout(() => { t.innerHTML = html; const log = document.getElementById("mentorLog"); log.scrollTop = log.scrollHeight; if (!silent && this.open) Game.Sound.play("message"); }, 500 + delay);
    },
    async ask(q) {
      this.add(esc(q), "me");
      const s = Game.state; s.chats = (s.chats || 0) + 1; Game.save(); Game.checkAchievements();
      const endpoint = Game.LS.get("cq_byte_endpoint", null);
      if (endpoint && !/^give me a hint$/i.test(q)) {
        const t = this.add('<span class="typing"><i></i><i></i><i></i></span>', "bot");
        try {
          const m = this.ctx && this.ctx.mission;
          const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, mission: m ? { title: m.title, task: m.task, lesson: m.lesson } : null, code: this.ctx ? this.ctx.getCode() : "", results: this.ctx ? this.ctx.getResults() : null }) });
          const j = await r.json();
          t.innerHTML = esc(j.reply || "I couldn't come up with an answer. Try rephrasing.").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");
          Game.Sound.play("message"); return;
        } catch { t.innerHTML = "I couldn't reach the cloud model, so here's my offline answer:"; }
      }
      this.say(this.reply(q));
    },

    /* ---------------- Offline tutor engine ---------------- */
    reply(q) {
      const low = q.toLowerCase(), ctx = this.ctx;
      if (ctx) {
        if (/hint|stuck|clue/.test(low)) return this.hint();
        if (/why|wrong|fail|error|broken|not work|doesn.?t work|bug/.test(low)) return this.diagnose();
        if (/explain|lesson|what does|summar/.test(low)) return this.explain();
        if (/answer|solution|solve it|just tell/.test(low)) return "I won't hand you the full answer, since working it out is where the learning (and the XP) comes from. A hint will get you most of the way there.";
      }
      const course = COURSES.find(c => low.includes(c.name.toLowerCase()) || low.includes(c.id) || (c.aliases || []).some(a => low.includes(a)));
      if (/learn first|start|begin|recommend|what should|next|beginner/.test(low)) return this.recommend(course);
      if (course) return this.describe(course);
      if (/hardest|difficult|advanced/.test(low)) return `The most advanced courses are ${COURSES.filter(c => c.level === "Advanced").map(c => this.link(c)).join(", ")}. Each one lists recommended courses first, but you can start any of them if you already know the basics.`;
      if (/xp|level|rank/.test(low)) return "You earn XP by completing steps: 50–60 XP per step, 150 for a boss, plus a <b>+25 first-try bonus</b> when you pass on your first run. Levels go from Initiate up to Luminary, and every level-up pays 25 gold.";
      if (/gold|gem|shop|buy|potion|freeze/.test(low)) return "Gold comes from steps, daily quests and daily check-ins. Gems come from bosses and achievements. Spend them in the <a href='profile.html#shop'>Shop</a> on hint potions, streak freezes, titles and avatar frames.";
      if (/streak/.test(low)) return "Your streak grows each day you open CodeQuest. Miss a day and it resets, unless you own a <b>Streak Freeze</b> from the shop.";
      if (/avatar|picture|photo|png|profile|password|account|login|log in/.test(low)) return "Manage your account in <a href='profile.html#settings'>Account settings</a>. You can upload a PNG or JPG avatar, change your display color, update your password, or log out.";
      if (/audio|listen|read aloud|voice/.test(low)) return "Every lesson has a <b>Listen</b> button at the top. It reads the lesson aloud, highlights what's being read, and lets you change the speed.";
      if (/^(hi|hello|hey|yo|sup)\b/.test(low)) return "Hey! What are we learning today?";
      if (/thank|thx|ty\b/.test(low)) return "Anytime. Keep going, you're doing great.";
      if (/variable/.test(low)) return "A <b>variable</b> is a named box that holds a value, like <code>gold = 50</code>. You can read it later by name or change it.";
      if (/function|method/.test(low)) return "A <b>function</b> is a reusable block of code. It takes inputs (parameters), does some work, and can <code>return</code> a result.";
      if (/loop|for |while/.test(low)) return "A <b>loop</b> repeats code. A <code>for</code> loop visits each item in a collection, and a <code>while</code> loop repeats as long as a condition stays true.";
      if (/pointer|reference/.test(low)) return "A <b>pointer</b> stores a memory address. <code>&x</code> gets the address of x, and <code>*p</code> reads or writes the value it points to. The C++ course covers this in depth.";
      return `I'm running in offline mode, so I'm best at <b>course advice</b>, <b>hints</b>, <b>explaining lessons</b> and <b>debugging failed tests</b>. Try asking “What should I learn first?” or open a lesson and ask for a hint.`;
    },
    link(c) { return `<a href="course.html?c=${c.id}">${esc(c.name)}</a>`; },
    describe(c) {
      const p = Game.courseProgress(c), pre = Game.prereqs(c);
      return `<b>${esc(c.name)}</b> · ${c.level} · about ${c.hours} hours<br>${esc(c.blurb)}<br><br>` +
        (pre.length ? `Recommended first: ${pre.map(x => `${this.link(x.course)} ${x.done ? "(done)" : ""}`).join(", ")}. This is only a suggestion. You can start right away if you know the basics.` : "No prerequisites, so it's a great place to start.") +
        `<br><br>Your progress: ${p.done}/${p.total} steps. ${this.link(c)}`;
    },
    recommend(c) {
      if (c) return this.describe(c);
      const s = Game.state;
      const inProgress = COURSES.find(x => { const p = Game.courseProgress(x); return p.done > 0 && p.done < p.total; });
      if (inProgress) return `You're partway through ${this.link(inProgress)}. Finishing it is the fastest way to level up. After that, try ${COURSES.filter(x => (x.prereq || []).includes(inProgress.id)).map(x => this.link(x)).join(" or ") || "another course"}.`;
      const ready = COURSES.filter(x => Game.courseProgress(x).done < x.missions.length && Game.prereqs(x).every(p => p.done));
      if (!Object.keys(s.done).length) return `New to coding? Start with ${this.link(findCourse("python"))}. It's the friendliest first language. ${this.link(findCourse("git"))} is a great second pick because every developer uses it. Already experienced? Jump into any course you like.`;
      return `Based on what you've finished, you're ready for ${ready.slice(0, 3).map(x => this.link(x)).join(", ")}.`;
    },
    explain() {
      const m = this.ctx.mission;
      const text = m.lesson.replace(/<pre>[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, "").trim();
      return `In short: ${esc(text)}<br><br><b>Your task:</b> ${m.task}<br><br>Tip: press <b>Listen</b> at the top of the lesson to hear it read aloud.`;
    },
    hint() {
      const m = this.ctx.mission, s = Game.state;
      if (this.hintIdx >= m.hints.length) return "That's all my hints for this step. Compare your code against the task character by character, because small things like quotes, colons and semicolons matter.";
      if (this.hintIdx > 0) {
        if (s.potions > 0) { s.potions--; Game.toast("Used 1 hint potion", "gold", "flask"); }
        else if (s.gold >= 10) { s.gold -= 10; Game.toast("Spent 10 gold on a hint", "gold", "gold"); }
        else return "You're out of hint potions and need 10 gold for another hint. Daily quests are a quick way to earn more.";
        Game.save(); Game.renderHud(true);
      }
      s.hintsUsed[m.id] = (s.hintsUsed[m.id] || 0) + 1; Game.save();
      const h = m.hints[this.hintIdx++];
      const more = this.hintIdx < m.hints.length ? `<div class="xs faint" style="margin-top:6px">The next hint costs 1 potion or 10 gold.</div>` : "";
      return `<b>Hint ${this.hintIdx} of ${m.hints.length}</b><br>${esc(h)}${more}`;
    },
    diagnose() {
      const res = this.ctx.getResults();
      if (!res) return "You haven't run your code yet. Press <b>Run</b> (or <code>Ctrl+Enter</code>) and I'll go through the results with you.";
      const bad = res.filter(r => !r.pass);
      if (!bad.length) return "Everything passes. Nothing to fix.";
      const f = bad[0];
      let tip = f.not ? `Your code still contains something it shouldn't: <b>${esc(f.msg)}</b>.` : `The check <b>“${esc(f.msg)}”</b> isn't passing yet.`;
      if (f.output !== undefined) tip = `Your program printed <code>${esc(f.output || "(nothing)")}</code>, but the expected output is <code>${esc(f.expected)}</code>.${f.error ? `<br>Error: <code>${esc(f.error)}</code>` : ""}`;
      const common = this.commonMistakes(this.ctx.getCode());
      return `${tip}${bad.length > 1 ? `<br><span class="faint xs">${bad.length - 1} more check${bad.length > 2 ? "s" : ""} after this one.</span>` : ""}${common ? `<br><br><b>Also:</b> ${common}` : ""}`;
    },
    commonMistakes(code) {
      const lang = this.ctx.language;
      if (/[“”‘’]/.test(code)) return "you have curly “smart quotes”. Code needs straight quotes: \" or '.";
      if (["java", "csharp", "cpp"].includes(lang) && /\w\s*\)\s*$/m.test(code) && !/;/.test(code)) return "this language needs a semicolon <code>;</code> at the end of each statement.";
      if (lang === "python" && /^\s*(if|for|def|else|elif|while)\b[^:\n]*$/m.test(code)) return "Python lines that start with <code>if</code>, <code>for</code>, <code>def</code> or <code>else</code> must end with a colon <code>:</code>.";
      if (/hello, hero/i.test(code) && !/Hello, Hero!/.test(code)) return "check capitalization and punctuation: <code>Hello, Hero!</code>";
      return "";
    },
    onRun(results, allPass) {
      if (allPass) { this.fails = 0; this.say(["All tests pass. Nicely done.", "Clean solution. That's how it's done.", "Perfect. On to the next one."][Math.random() * 3 | 0]); this.ping(); return; }
      this.fails++;
      if (this.fails === 2) { this.say("Two attempts so far. Want me to look? Ask <b>“Why is my code failing?”</b> or grab a hint."); this.ping(); }
      if (this.fails === 4) { this.toggle(true); this.say(this.diagnose()); }
    }
  };
  window.Mentor = Mentor;
})();
