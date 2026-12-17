require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(GROQ_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  if (!GROQ_API_KEY) {
    return res.status(503).json({
      error: "The Groq API key is not configured. Add GROQ_API_KEY to your .env file or hosting environment variables."
    });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Please provide at least one message." });
  }

  const safeMessages = messages.slice(-20).map((message) => ({
    role: ["system", "user", "assistant"].includes(message.role) ? message.role : "user",
    content: String(message.content || "").slice(0, 12000)
  }));

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content: "You are CART3R AI, a helpful, capable AI assistant. Be clear, practical, and friendly. When writing code, provide complete and usable examples."
          },
          ...safeMessages
        ],
        temperature: 0.7,
        max_tokens: 2048
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || `Groq returned HTTP ${response.status}.`;
      return res.status(response.status).json({ error: message });
    }

    const answer = data?.choices?.[0]?.message?.content;
    if (!answer) return res.status(502).json({ error: "Groq returned an empty response." });

    res.json({ answer, model: data.model || GROQ_MODEL });
  } catch (error) {
    console.error("Chat request failed:", error);
    res.status(500).json({ error: "Unable to reach Groq right now. Please try again." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`CART3R AI running at http://localhost:${PORT}`);
});
