// Netlify Function: generates one personalised creative activity with Gemini.
//
// The browser sends the onboarding profile stored locally on the device.
// The API key is read from GEMINI_API_KEY (set in the Netlify UI) and never
// reaches the client. Gemini is asked for structured JSON so the activity can
// be rendered directly.
//
// A Flash-Lite model is used on purpose: Netlify cuts synchronous functions
// off at 10s, and the full Flash models (Gemini 3.x) now "think" before
// answering, which pushed generation past that limit (504). Flash-Lite is
// fast and pins an explicit version instead of a -latest alias that can
// change under us.

const MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    goal: { type: "string" },
    description: { type: "string" },
    medium: { type: "string" },
    category: { type: "string" },
    materials: { type: "array", items: { type: "string" } },
    durationLabel: { type: "string" },
    minutes: { type: "integer" },
    steps: { type: "array", items: { type: "string" } },
    startingPoint: { type: "string" },
    palette: { type: "string" },
    note: { type: "string" }
  },
  required: ["title", "goal", "description", "medium", "materials", "durationLabel", "minutes", "steps"],
  propertyOrdering: ["title", "goal", "description", "medium", "category", "materials", "durationLabel", "minutes", "steps", "startingPoint", "palette", "note"]
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  };
}

function buildPrompt(profile) {
  const materials = [...(profile.physicalMaterials || []), ...(profile.digitalTools || [])].filter(Boolean);
  const min = Number(profile.minDuration) || 15;
  const max = Number(profile.maxDuration) || 30;

  return [
    "You are an art teacher designing one short, personal creative activity.",
    `The person has these materials and tools available: ${materials.join(", ") || "basic drawing materials"}.`,
    `The activity must fit within about ${min} to ${max} minutes and use only the materials listed above.`,
    "Follow these rules:",
    "- Give the activity one clear primary creative goal.",
    "- Be actionable but not prescriptive: offer possibilities, not instructions to follow exactly.",
    "- Encourage experimentation; there is no single correct outcome.",
    "- Do not assume any particular skill level.",
    "- Keep any colour or palette suggestion optional.",
    "- Avoid botanical or flower themes.",
    "Return a short engaging title, the goal, a one-sentence description, the main medium, the exact materials needed, a realistic duration label and its value in minutes, and 4 to 6 ordered steps.",
    "Also include a concrete starting point, an optional palette suggestion, and an optional short encouraging note."
  ].join("\n");
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(500, { error: "Server is missing the GEMINI_API_KEY environment variable." });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Request body must be valid JSON." });
  }

  const profile = payload.profile && typeof payload.profile === "object" ? payload.profile : null;
  if (!profile) {
    return json(400, { error: "Provide a 'profile' object with the onboarding info." });
  }

  const body = {
    contents: [{ role: "user", parts: [{ text: buildPrompt(profile) }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.9
    }
  };

  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail = (data && data.error && data.error.message) || `Gemini request failed with status ${response.status}.`;
      return json(response.status, { error: detail });
    }

    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const text = parts.map(part => part.text).filter(Boolean).join("").trim();
    if (!text) {
      return json(502, { error: "Gemini returned an empty response." });
    }

    let activity;
    try {
      activity = JSON.parse(text);
    } catch {
      return json(502, { error: "Gemini returned an activity that could not be read." });
    }

    return json(200, { activity });
  } catch {
    return json(502, { error: "Could not reach the Gemini API. Please try again." });
  }
};
