/* Social sign-in (Google, GitHub, Discord, Microsoft) via Supabase Auth. Configure in js/auth-config.js.
   After the provider redirects back to login.html, the Supabase session is linked to a local CodeQuest save,
   so progress, XP and settings work exactly like a username account. */
(function () {
  const CFG = window.CQ_AUTH || {};
  const SDK = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js";
  const PENDING = "cq_oauth_pending";
  const PROVIDERS = {
    google: { name: "Google", logo: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.44.35-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z"/></svg>` },
    github: { name: "GitHub", logo: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>` },
    discord: { name: "Discord", logo: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#5865F2" d="M20.32 4.37A19.8 19.8 0 0 0 15.4 2.8a13.7 13.7 0 0 0-.63 1.29 18.4 18.4 0 0 0-5.52 0A13 13 0 0 0 8.6 2.8a19.7 19.7 0 0 0-4.93 1.53C.55 9.04-.3 13.58.12 18.06a19.9 19.9 0 0 0 6.04 3.05c.49-.66.92-1.36 1.3-2.1a12.9 12.9 0 0 1-2.04-.98l.5-.39a14.2 14.2 0 0 0 12.16 0l.5.39c-.65.39-1.33.71-2.05.98.38.74.81 1.44 1.3 2.1a19.8 19.8 0 0 0 6.05-3.05c.5-5.18-.84-9.68-3.56-13.69zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.95-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42zm7.97 0c-1.19 0-2.16-1.08-2.16-2.42 0-1.33.95-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z"/></svg>` },
    azure: { name: "Microsoft", logo: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#F25022" d="M2 2h9.5v9.5H2z"/><path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z"/><path fill="#00A4EF" d="M2 12.5h9.5V22H2z"/><path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z"/></svg>` }
  };
  const configured = () => !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  let client = null;
  async function getClient() {
    if (client) return client;
    if (!window.supabase) await new Promise((res, rej) => { const s = document.createElement("script"); s.src = SDK; s.onload = res; s.onerror = () => rej(new Error("Couldn't load the sign-in service. Check your connection.")); document.head.append(s); });
    client = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } });
    return client;
  }

  /* Link a Supabase user to a local CodeQuest save (created on first sign-in) */
  function link(user) {
    const LS = Game.LS, provider = (user.app_metadata && user.app_metadata.provider) || "oauth", meta = user.user_metadata || {};
    const key = `${provider}_${user.id}`.replace(/[^\w-]/g, "").toLowerCase().slice(0, 64);
    const name = String(meta.full_name || meta.name || meta.user_name || meta.preferred_username || (user.email || "").split("@")[0] || "Scribe").slice(0, 32);
    const pic = typeof meta.avatar_url === "string" && /^https:\/\/[^\s"'<>]+$/.test(meta.avatar_url) ? meta.avatar_url : (typeof meta.picture === "string" && /^https:\/\/[^\s"'<>]+$/.test(meta.picture) ? meta.picture : null);
    const users = LS.get("cq_users", {});
    if (!users[key]) {
      users[key] = { name, provider, oauth: true, created: Date.now() }; LS.set("cq_users", users);
      const guest = LS.get("cq_save_guest", null), save = LS.get("cq_save_" + key, null) || Object.assign(guest && Object.keys(guest.done || {}).length ? guest : {}, { name });
      if (pic && !save.img) save.img = pic;
      LS.set("cq_save_" + key, save);
      if (guest && Object.keys(guest.done || {}).length) LS.del("cq_save_guest");
    }
    LS.set("cq_session", key);
  }

  window.Auth = {
    PROVIDERS, configured,
    enabled() { return (CFG.providers || []).filter(p => PROVIDERS[p]); },
    buttons() { return this.enabled().map(p => `<button type="button" class="btn btn-lg oauth-btn" data-provider="${p}">${PROVIDERS[p].logo}<span>${PROVIDERS[p].name}</span></button>`).join(""); },
    async signIn(provider) {
      if (!configured()) throw new Error(`${PROVIDERS[provider].name} sign-in isn't set up on this site yet. The site owner needs to add a Supabase project in js/auth-config.js (see the README).`);
      const sb = await getClient();
      sessionStorage.setItem(PENDING, location.search || "1");
      const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname, scopes: provider === "azure" ? "email" : undefined } });
      if (error) throw error;
    },
    /* Call on login.html. Resolves to true when a provider just signed the user in. */
    async complete() {
      const back = sessionStorage.getItem(PENDING);
      if (!configured() || !back) return false;
      const params = new URLSearchParams(location.search);
      if (params.get("error_description")) { sessionStorage.removeItem(PENDING); throw new Error(params.get("error_description")); }
      const sb = await getClient();
      let { data } = await sb.auth.getSession();
      if (!data.session && params.get("code")) { const r = await sb.auth.exchangeCodeForSession(params.get("code")); if (r.error) throw r.error; data = r.data; }
      sessionStorage.removeItem(PENDING);
      if (!data.session) return false;
      link(data.session.user);
      return back === "1" ? true : back;
    },
    async signOut() { if (configured()) { try { (await getClient()).auth.signOut(); } catch { } } }
  };
})();
