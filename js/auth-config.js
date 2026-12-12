/* Social sign-in settings (Google, GitHub, Discord, Microsoft) through Supabase Auth.
   GitHub Pages has no server, so a hosted auth service handles the OAuth handshake. Supabase's free tier is enough.

   Setup (about 10 minutes, see README "Social sign-in"):
   1. Create a project at supabase.com. Copy the Project URL and the anon public key into the two fields below.
      The anon key is designed to be public; never put the service_role key here.
   2. In Supabase: Authentication → URL Configuration → add your site URL, e.g. https://you.github.io/codequest/login.html
   3. In Supabase: Authentication → Providers → enable each provider and paste its client ID and secret
      (created in Google Cloud Console, GitHub Developer Settings, Discord Developer Portal, Azure portal).
   4. Remove any provider you don't enable from `providers`, so its button is hidden. */
window.CQ_AUTH = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  providers: ["google", "github", "discord", "azure"]
};
