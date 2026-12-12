# CodeQuest — Learn to Code by Playing

A game-like coding academy that runs entirely as a static website, ready for **GitHub Pages**.
Complete steps, defeat Wardens, earn XP, gold and gems, keep your streak alive, and get help from **Byte**, your AI mentor.

## The world

Every course is a region of **Meridian**, a world the Architects wrote as one huge program and then abandoned. Its code has been rotting into **Wardens**, bugs that grew minds of their own, and the Lantern Guild trains Scribes to put them down. Each region has its own story (`story` in `js/data.js`) and its own Warden boss: Sumbrand the Tallykeeper (Python), Filtra the Sifting Moth (JavaScript), Joinrath, Keeper of Rows (SQL), Tabulon the Table Kraken (Lua), and so on. Ranks go Initiate, Scribe, Journeyman, Artificer, Architect, Luminary.

## Features

- **20 courses:** Python, JavaScript, TypeScript, HTML & CSS, SQL & Databases, Java, C#, C++, Go, Rust, Lua, Bash & Linux, Git, Algorithms & Interviews, AI & ML, Minecraft Modding, DLL Scripting, Reverse Engineering, Ethical Hacking, 3D Modeling
- **Career paths** (Frontend, Backend, Data & AI, DevOps & Cloud, Game Development, Cybersecurity, Interview Ready) on the landing page and as a catalog filter; every course lists the roles it leads to (`CAREER_PATHS` and `careers` in `js/data.js`)
- **80 hands-on steps, including 20 boss fights** (Chapter 1 of every course is playable; later chapters are on the roadmap)
- **Always know where you are:** breadcrumbs, "Chapter 1 · Step 2 of 4" labels and a step tracker on every lesson
- **Recommended prerequisites** on every course (for example, "Recommended: complete C++ first"). These are suggestions only: learners can start any course, and "I already know this" hides the warning
- **A real tool for every course** instead of one generic editor:
  - 3D Modeling: a hands-on 3D modeler, no code. Blender's own shortcuts (Shift+A add, G/R/S with X/Y/Z and typed numbers, Shift+D, X, Ctrl+Z), outliner, properties with numeric transforms and materials, Solid/Rendered views with shadows. Steps are graded on the scene (`js/modeler.js`)
  - Lua: real Lua 5.3 (Fengari) with an infinite-loop guard; TypeScript: compiled and type-checked in strict mode by Monaco's TS worker, then run
  - SQL: a real SQLite database (sql.js) with `heroes` and `quests` tables; your result is compared with a reference query
  - HTML & CSS: live preview, graded on the rendered page and computed styles
  - Bash & Linux: a terminal over a virtual filesystem with pipes, redirection, grep, wc, cp, mv and more
  - Algorithms & Interviews: real Python with hidden test cases, including large inputs
  - Git: an interactive terminal with a working Git simulator (branches, merges, real conflicts, `nano` to fix them) and a live commit graph
  - Ethical Hacking: a Kali-style lab VM terminal (scope-aware `nmap`/`ping`), Python exploit/defense labs with real security tests, and a vulnerability-report editor with live preview
  - Minecraft Modding: mod source + a 3D block-world game preview + game log (your item and block appear in the world)
  - DLL Scripting: build output + module viewer (exports table, loader events, process timeline)
  - Reverse Engineering (16 steps, 6 chapters): ethics and law, hex and endianness, string extraction, x86 assembly (disassembly listing, decompiler pane, x86-64 emulator), writing a tiny CPU emulator, PE header parsing, patching a practice crackme, Java class files and the constant pool, Minecraft obfuscation mappings, scanning mod JARs for malware patterns (as in fractureiser), entropy and packer detection, and known-plaintext XOR config extraction. Python steps are graded by hidden tests on generated binaries.
  - Python and AI: real CPython in the browser (AI uses a notebook look); answers are checked by running your code
  - JavaScript: browser devtools console; Java, C#, C++, Go, Rust: build terminals
- **Themes:** Midnight, Rainbow (animated rainbow accents and cursor glow), Ocean, Ember, Forest, Sakura, Graphite, each in dark or light mode
- **VS Code–style editor** (Monaco): syntax highlighting, auto-closing brackets and quotes, smart indentation, Ctrl+/ to comment, Ctrl+Enter to run. Falls back to a lightweight editor with the same auto-pairing if the CDN is unreachable
- **Audio lessons:** every lesson can be read aloud with highlighting, speed control and a voice picker. The most natural voice available is chosen automatically (Edge "Natural" neural voices, Google voices, macOS Premium voices), and text is read sentence by sentence. Set `localStorage.cq_tts_endpoint` to a TTS server URL (POST `{text, voice}`, returns audio) for studio-quality voices
- **Byte, the AI mentor**, on every signed-in page: course recommendations, hints, test diagnosis, lesson summaries. Works offline and can connect to a real LLM (see below)
- **Accounts:** sign up, log in, guest mode, password change, display name, and **PNG/JPG avatar upload** (auto-cropped)
- **XP, levels and ranks**, boss HP bars, daily quests, streaks, shop (hint potions, streak freezes, titles, avatar frames), 13 achievements, activity heatmap and a practice league
- **Motion and sound:** customizable cursor glow, page reveals, count-up numbers, particle bursts, boss hit effects, and synthesized sound effects (mutable)
- JavaScript steps really run in a sandboxed Web Worker; other languages are checked by pattern tests
- Dark/light theme, responsive layout, respects reduced-motion settings

## Pages

| File | What it is |
|---|---|
| `index.html` | Landing page |
| `login.html` | Log in, sign up (with avatar upload) or continue as guest |
| `map.html` | Dashboard: continue learning, stats, daily quests, league |
| `courses.html` | Course catalog with level filter and search |
| `course.html?c=python` | Course overview: chapters, steps, your position, recommendations |
| `mission.html?m=python-1` | Lesson + audio + editor + tests + Byte |
| `profile.html` | Overview, achievements, shop and account settings |

## Run locally

Serve the folder with any static server, for example:

```powershell
py -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly from disk also works, but the Monaco editor needs internet access to load.)

## Put it on GitHub Pages

```powershell
git init
git add .
git commit -m "CodeQuest"
git branch -M main
git remote add origin https://github.com/<you>/codequest.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / root**. Your site will be at `https://<you>.github.io/codequest/`.

## About the login

GitHub Pages only hosts static files, so the built-in login stores accounts and progress **in the visitor's browser** (localStorage, with salted SHA-256 password hashes). It's perfect for a demo or personal use, but progress doesn't sync across devices.

For real cloud accounts, swap the `signup`, `login`, `load` and `save` functions in `js/game.js` for [Supabase](https://supabase.com) or Firebase auth + a database table that stores each user's save JSON (use row-level security so users can only read their own save).

## Give Byte a real AI brain (optional)

1. Deploy `server/byte-worker.js` as a Cloudflare Worker and add your Anthropic API key as the `ANTHROPIC_API_KEY` secret. **Never put an API key in the website files.**
2. In the site, open the browser console and run:
   ```js
   localStorage.setItem("cq_byte_endpoint", "https://<your-worker>.workers.dev")
   ```
Byte will now answer free-form questions with the AI while still using built-in hints for the 💡 button.

## Adding missions

All content lives in `js/data.js`. Add an object to a course's `missions` array:

```js
{
  title: "My New Mission", xp: 50,
  lore: "Story flavor text.",
  lesson: `<p>Explain the concept.</p>`,
  task: `What the learner must do.`,
  starter: `// starter code\n`,
  checks: [{ re: /regex the code must match/, msg: "what this test checks" }],
  expect: "exact console output (JavaScript only, optional)",
  hints: ["first hint (free)", "second hint"]
}
```

Add `boss: true` for a boss fight, and `not: true` on a check for something the code must **not** contain.

## Safety note

The Reverse Engineering, DLL Scripting and Ethical Hacking regions teach with your own code, self-built practice binaries and intentionally vulnerable labs only, and stress getting written permission before testing anything.

---

See `PROMPT.md` for the full product vision used to build this.

## Social sign-in (Google, GitHub, Discord, Microsoft)

GitHub Pages can't run a server, so the OAuth handshake goes through [Supabase Auth](https://supabase.com/docs/guides/auth/social-login) (free tier is fine). Until it's configured, the provider buttons explain that sign-in isn't set up yet; username accounts and guest mode work without it.

1. Create a Supabase project. Put its **Project URL** and **anon public key** in `js/auth-config.js`. The anon key is meant to be public; never commit the `service_role` key.
2. Supabase → Authentication → URL Configuration: add your login page as a redirect URL, for example `https://you.github.io/codequest/login.html` (and `http://localhost:8765/login.html` for local testing).
3. Supabase → Authentication → Providers: enable each provider and paste the client ID and secret from:
   - Google: Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web)
   - GitHub: Settings → Developer settings → OAuth Apps
   - Discord: Discord Developer Portal → your application → OAuth2
   - Microsoft: Azure portal → App registrations (Supabase calls this provider `azure`)
   Each provider asks for a callback URL: use the one Supabase shows on that provider's settings page.
4. Remove providers you don't use from `providers` in `js/auth-config.js` so their buttons are hidden.

On first sign-in a local CodeQuest profile is created with the provider's name and avatar. Guest progress carries over.
