// REFERENCE ONLY — this file is NOT deployed.
//
// This is the previous OpenAI version of the chat proxy, kept so it can be
// restored if needed. To go back to OpenAI:
//   1. Copy this file over netlify/functions/chat.js
//   2. Set OPENAI_API_KEY in the Netlify UI (Site settings > Environment variables)
//
// It lives outside netlify/functions/ on purpose, so the Gemini version in
// netlify/functions/chat.js is the only deployed endpoint.

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-5.4-mini";

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return json(500, {
      error: "Server is missing the OPENAI_API_KEY environment variable."
    });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Request body must be valid JSON." });
  }

  const messages = Array.isArray(payload.messages) ? payload.messages : [];
  if (!messages.length) {
    return json(400, { error: "Provide a non-empty 'messages' array." });
  }

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model: MODEL, messages })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail =
        (data && data.error && data.error.message) ||
        `OpenAI request failed with status ${response.status}.`;
      return json(response.status, { error: detail });
    }

    const reply =
      (data.choices && data.choices[0] && data.choices[0].message &&
        data.choices[0].message.content) || "";

    return json(200, { reply });
  } catch {
    return json(502, { error: "Could not reach the OpenAI API. Please try again." });
  }
};
