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

// Turn any profile object into readable bullet lines. Reading the object's own
// keys means any field added to onboarding in the future is picked up
// automatically, without editing this function.
function labelFor(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .trim();
}

function describeValue(value) {
  if (Array.isArray(value)) {
    return value.filter(item => item !== null && item !== undefined && item !== "").join(", ");
  }
  if (value && typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function describeProfile(profile) {
  return Object.entries(profile || {})
    .filter(([, value]) => {
      if (value === null || value === undefined || value === "") return false;
      if (Array.isArray(value) && !value.filter(Boolean).length) return false;
      return true;
    })
    .map(([key, value]) => `- ${labelFor(key)}: ${describeValue(value)}`)
    .join("\n");
}

// A random creative angle, so back-to-back generations do not converge on the
// same idea when the profile barely changes.
const CREATIVE_ANGLES = [
  "work from memory",
  "work from observation",
  "use a limited palette",
  "combine two different materials",
  "work at a very small scale",
  "work large and gestural",
  "build the image from repetition or pattern",
  "start from a single continuous line",
  "explore negative space",
  "cut, tear and collage",
  "layer up and erase back",
  "make a set of quick studies",
  "abstract a familiar object",
  "use just one tool"
];

function buildPrompt(profile, recent) {
  const min = Number(profile.minDuration) || 0;
  const max = Number(profile.maxDuration) || 0;
  const angle = CREATIVE_ANGLES[Math.floor(Math.random() * CREATIVE_ANGLES.length)];

  const lines = [
    "You are an art teacher designing one short, personal creative activity.",
    "Here is everything the person shared during onboarding:",
    describeProfile(profile),
    "Design one activity that uses only the materials and tools listed above and respects the time they have available."
  ];

  if (min && max) lines.push(`The activity should take about ${min} to ${max} minutes.`);
  else if (max) lines.push(`The activity should take at most about ${max} minutes.`);

  if (recent.length) {
    lines.push(
      "They have recently been offered these activities:",
      ...recent.map(item => `- ${item}`),
      "Make this one clearly different from all of them — change the idea, the medium and the starting point, and do not reuse those titles or themes."
    );
  }

  lines.push(
    `For extra variety, steer this activity around the idea of "${angle}". Adapt or ignore it if it does not suit the materials available.`,
    "Follow these rules:",
    "- Give the activity one clear primary creative goal.",
    "- Be actionable but not prescriptive: offer possibilities, not instructions to follow exactly.",
    "- Encourage experimentation; there is no single correct outcome.",
    "- Do not assume any particular skill level.",
    "- Keep any colour or palette suggestion optional.",
    "- Avoid botanical or flower themes.",
    "Return a short engaging title, the goal, a one-sentence description, the main medium, the exact materials needed, a realistic duration label and its value in minutes, and 4 to 6 ordered steps.",
    "Also include a concrete starting point, an optional palette suggestion, and an optional short encouraging note."
  );

  return lines.join("\n");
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

  // Optional: recent activity summaries so the model can avoid repeating them.
  const recent = Array.isArray(payload.recent)
    ? payload.recent.map(item => String(item).trim()).filter(Boolean).slice(0, 10)
    : [];

  const body = {
    contents: [{ role: "user", parts: [{ text: buildPrompt(profile, recent) }] }],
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
