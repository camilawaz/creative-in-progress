// Netlify Function: server-side proxy to the Google Gemini API.
//
// The API key is read from the GEMINI_API_KEY environment variable, which is
// configured in the Netlify UI (Site settings > Environment variables) and is
// never shipped to the browser.
//
// The previous OpenAI version is kept for reference at netlify/openai-chat.js.

const MODEL = "gemini-flash-latest";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(500, {
      error: "Server is missing the GEMINI_API_KEY environment variable."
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

  // Gemini keeps the system prompt separate, and uses "model" instead of
  // "assistant" for replies. The client keeps sending OpenAI-style messages.
  const systemText = messages
    .filter((message) => message.role === "system")
    .map((message) => message.content)
    .join("\n\n");

  const contents = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }]
    }));

  const body = { contents };
  if (systemText) body.systemInstruction = { parts: [{ text: systemText }] };

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(body)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail =
        (data && data.error && data.error.message) ||
        `Gemini request failed with status ${response.status}.`;
      return json(response.status, { error: detail });
    }

    const parts =
      (data.candidates && data.candidates[0] && data.candidates[0].content &&
        data.candidates[0].content.parts) || [];
    const reply = parts.map((part) => part.text).filter(Boolean).join("").trim();

    if (!reply) {
      return json(502, { error: "Gemini returned an empty response. Please try again." });
    }

    return json(200, { reply });
  } catch {
    return json(502, { error: "Could not reach the Gemini API. Please try again." });
  }
};
