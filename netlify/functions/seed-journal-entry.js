// Netlify Function: generates one AI image and reflection for a seeded demo entry.
// Only archived seeded activities are accepted. GEMINI_API_KEY remains server-side.

const IMAGE_MODEL = "gemini-3.1-flash-image";
const TEXT_MODEL = "gemini-3.5-flash-lite";
const INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const TEXT_URL = `https://generativelanguage.googleapis.com/v1beta/models/${TEXT_MODEL}:generateContent`;

const ACTIVITIES = {
  a03: {
    title: "One letter, many personalities",
    goal: "Explore how changing the structure of a letter changes its personality.",
    steps: ["Pick one letter. A, G, R, S and M are good starting points.", "Draw it five different ways.", "Experiment with proportions, thickness, curves, angles and decorative details.", "Choose one version and enlarge it.", "Add a contrasting background or a few simple graphic elements."],
    visualPrompt: "Create an editorial art-study sheet showing five original interpretations of the capital letter A. Each version should have a distinct personality: geometric, rounded, condensed, expressive and playful. Use bold marker-like shapes, confident hand-drawn details and a restrained palette of black, warm cream, coral and electric blue. Make it feel like an achievable personal lettering exercise on paper, not a polished commercial logo. No captions, labels, borders or extra words."
  },
  a07: {
    title: "Make the letters dance",
    goal: "Explore rhythm and movement in lettering.",
    steps: ["Choose a short word: Hello, Magic, Happy, Move or Again.", "Write it in your usual handwriting.", "Rewrite it with exaggerated letter heights and sizes.", "Experiment with letters that stretch, overlap or connect.", "Try one final version with a more expressive baseline."],
    visualPrompt: "Create an expressive hand-lettering study of the word MOVE. Make the letters feel as if they are bouncing, leaning, stretching and floating along an energetic baseline. Use varied letter heights, brush-pen texture and playful connections between letterforms. Use a bold but limited palette of black, warm cream, vivid orange and lilac. The result should look like an achievable handmade lettering experiment on paper, not a corporate logo. Keep the word readable. No other words, captions, labels or borders."
  },
  a08: {
    title: "A pattern made from one shape",
    goal: "Explore repetition, rhythm and variation using a single basic shape.",
    steps: ["Choose a simple shape: circle, square, arch, triangle or wavy line.", "Fill a page by repeating that shape.", "Change its size, direction and spacing as you go.", "Introduce small variations, such as filling some shapes with dots or lines.", "Notice how the overall pattern changes."],
    visualPrompt: "Create an original abstract pattern study using only one basic shape: a rounded arch. Repeat the arch across a page, varying its scale, direction, spacing and occasional internal marks. Let the pattern become denser in one area and more open in another. Use a graphic hand-drawn marker aesthetic with black, warm cream, deep burgundy and bright pink. It should feel like a real, achievable sketchbook exercise made with a black pen or Posca markers. No text, captions, labels or borders."
  }
};

function json(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

function extractImage(data) {
  if (data?.output_image?.data) {
    return { data: data.output_image.data, mimeType: data.output_image.mime_type || "image/png" };
  }
  for (const step of data?.steps || []) {
    if (step.type !== "model_output") continue;
    for (const part of step.content || []) {
      if (part.type === "image" && part.data) return { data: part.data, mimeType: part.mime_type || "image/png" };
    }
  }
  return null;
}

async function startImage(apiKey, activity) {
  const response = await fetch(INTERACTIONS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      model: IMAGE_MODEL,
      input: [{ type: "text", text: activity.visualPrompt }],
      response_format: { type: "image", mime_type: "image/png", aspect_ratio: "4:5", image_size: "1K" },
      background: true,
      store: true
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || data?.message || `Gemini image generation failed (status ${response.status}).`);
  const image = extractImage(data);
  if (image) return { image };
  if (!data.id) throw new Error("Gemini did not return an image job identifier.");
  return { jobId: data.id, status: data.status || "queued" };
}

async function generateReflection(apiKey, activity) {
  const prompt = [
    "Write a short first-person reflection for a clearly fictional AI-generated demo Journal entry.",
    "Activity: " + activity.title,
    "Creative goal: " + activity.goal,
    "Instructions: " + activity.steps.join(" "),
    "Write 2 or 3 natural sentences (about 35–55 words) in plain English.",
    "Mention one specific observation about the process and one thing the person might try differently next time.",
    "Do not rate the artwork, claim exceptional results, or sound overly enthusiastic.",
    "Return only the reflection, with no heading or quotation marks."
  ].join("\n");
  const response = await fetch(TEXT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 140 }
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || `Gemini reflection generation failed (status ${response.status}).`);
  const parts = data.candidates?.[0]?.content?.parts || [];
  const reflection = parts.map(part => part.text || "").join("").trim();
  if (!reflection) throw new Error("Gemini did not return a reflection for this demo activity.");
  return reflection;
}

async function pollImage(apiKey, interactionId) {
  const response = await fetch(INTERACTIONS_URL + "/" + encodeURIComponent(interactionId), {
    headers: { "x-goog-api-key": apiKey }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || data?.message || `Could not check the Gemini image job (status ${response.status}).`);
  if (data.status === "failed" || data.status === "cancelled") throw new Error(data.error?.message || "Gemini image generation did not complete.");
  const image = extractImage(data);
  if (image) return json(200, { status: "completed", image });
  if (data.status === "completed") return json(502, { error: "Gemini completed the image job without returning an image." });
  return json(202, { status: data.status || "in_progress" });
}

exports.handler = async (event) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(500, { error: "Server is missing the GEMINI_API_KEY environment variable." });

  if (event.httpMethod === "GET") {
    const interactionId = event.queryStringParameters?.interactionId;
    if (!interactionId || interactionId.length > 200) return json(400, { error: "Provide a valid interactionId." });
    try { return await pollImage(apiKey, interactionId); }
    catch (error) {
      console.error("Demo Journal image polling failed:", error);
      return json(502, { error: error?.message || "Could not check image generation." });
    }
  }

  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed. Use POST or GET." });

  let payload;
  try { payload = JSON.parse(event.body || "{}"); }
  catch { return json(400, { error: "Request body must be valid JSON." }); }

  const activity = ACTIVITIES[String(payload.activityId || "")];
  if (!activity) return json(400, { error: "Unknown demo activity. Only the seeded Journal activities can be generated." });

  try {
    const [imageJob, reflection] = await Promise.all([startImage(apiKey, activity), generateReflection(apiKey, activity)]);
    return json(200, {
      activityId: payload.activityId,
      reflection,
      image: imageJob.image || null,
      interactionId: imageJob.jobId || null,
      imageStatus: imageJob.status || "completed"
    });
  } catch (error) {
    console.error("Demo Journal generation failed:", error);
    return json(502, { error: error?.message || "Could not generate this demo Journal entry." });
  }
};
