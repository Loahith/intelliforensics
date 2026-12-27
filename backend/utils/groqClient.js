// utils/groqClient.js
const fetch = require("node-fetch");
require("dotenv").config();

const API_KEY = process.env.GROQ_API_KEY;
const CHAT_MODEL = process.env.GROQ_CHAT_MODEL || "openai/gpt-oss-120b";
const BASE_URL = "https://api.groq.com/openai/v1/chat/completions";

async function generateText(prompt, options = {}) {
  if (!API_KEY) throw new Error("GROQ_API_KEY is not set in .env. Get a free key at https://console.groq.com/keys");
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: options.temperature ?? 0.2,
      max_tokens: options.maxOutputTokens ?? 1024,
    }),
  });
  if (!res.ok) throw new Error(`Groq error (${res.status}): ${await res.text()}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "";
  if (!text) throw new Error("Groq returned an empty response");
  return text;
}

module.exports = { generateText };
