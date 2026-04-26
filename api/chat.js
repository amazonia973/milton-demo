// Vercel Serverless Function — Milton Immobilier Chat Agent
// Handles POST requests, calls the Anthropic Claude API with property data + system prompt.

import fs from 'fs';
import path from 'path';

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-5"; // sweet spot pour qualité/coût
const MAX_TOKENS = 1024;

// Load the system prompt and property data from disk at cold start
let SYSTEM_PROMPT = null;
let PROPERTIES = null;

function loadSystemContext() {
  if (SYSTEM_PROMPT && PROPERTIES) return;

  const promptPath = path.join(process.cwd(), "system_prompt.txt");
  const dataPath = path.join(process.cwd(), "data", "milton_properties.json");

  SYSTEM_PROMPT = fs.readFileSync(promptPath, "utf8");
  PROPERTIES = fs.readFileSync(dataPath, "utf8");
}

function buildFullSystemPrompt() {
  loadSystemContext();
  return SYSTEM_PROMPT.replace(
    "[Le catalogue JSON sera injecté ici à chaque appel — biens en vente et en location]",
    PROPERTIES
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages } = req.body || {};
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Missing or invalid 'messages'" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY not configured" });
  }

  try {
    const systemPrompt = buildFullSystemPrompt();

    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: systemPrompt,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content
        }))
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", response.status, errText);
      return res.status(500).json({ error: `Anthropic API error: ${response.status}` });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || "Désolé, je n'ai pas compris votre demande. Pouvez-vous reformuler ?";

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Handler error:", err);
    return res.status(500).json({ error: err.message });
  }
}
