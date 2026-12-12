/* Optional: give Byte a real AI brain.
   Deploy as a Cloudflare Worker (free tier works). Set the secret:  wrangler secret put ANTHROPIC_API_KEY
   Then in the site's browser console:  localStorage.setItem("cq_byte_endpoint", "https://<your-worker>.workers.dev")
   The API key stays on the server and is never sent to the browser. */
const ALLOWED_ORIGIN = "*"; // set to your GitHub Pages URL, e.g. "https://yourname.github.io"

export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": ALLOWED_ORIGIN, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("POST only", { status: 405, headers: cors });

    const { question = "", mission = {}, code = "", results = null } = await req.json();
    const system = `You are Byte, a cheerful owl-robot coding mentor inside CodeQuest, an RPG-style coding course.
Be encouraging, brief (under 120 words) and Socratic: guide with questions and hints, and never write the full solution.
Current mission: ${String(mission.title).slice(0, 200)}
Task: ${String(mission.task).replace(/<[^>]+>/g, "").slice(0, 600)}`;
    const user = `Learner's code:\n${String(code).slice(0, 4000)}\n\nTest results: ${JSON.stringify(results).slice(0, 1500)}\n\nQuestion: ${String(question).slice(0, 500)}`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 400, system, messages: [{ role: "user", content: user }] })
    });
    const data = await r.json();
    const reply = data?.content?.[0]?.text || "My crystal ball is cloudy right now. Try a hint instead!";
    return new Response(JSON.stringify({ reply }), { headers: { ...cors, "Content-Type": "application/json" } });
  }
};
