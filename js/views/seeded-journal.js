// Generates three clearly labelled demo Journal entries for the testing profile.
import { $, showToast, localDateKey } from "../utils.js";
import { appState } from "../state.js";
import { writeSavedState } from "../storage.js";
import { renderJournal, renderRecentWork } from "./journal.js";
import { renderHome } from "./home.js";

const SEED_ENDPOINT = "/.netlify/functions/seed-journal-entry";

const SEEDED_ACTIVITIES = [
  {
    id: "a03", title: "One letter, many personalities",
    goal: "Explore how changing the structure of a letter changes its personality.",
    description: "Treat a letter as an illustration and explore how its structure can change its personality.",
    medium: "Posca pens or brush pens", category: "Typography", duration: "20 min", minutes: 20,
    materials: ["Posca / acrylic markers", "Brush pens", "Paper"],
    steps: ["Pick one letter. A, G, R, S and M are good starting points.", "Draw it five different ways.", "Experiment with proportions, thickness, curves, angles and decorative details.", "Choose one version and enlarge it.", "Add a contrasting background or a few simple graphic elements."],
    startingPoint: "Try making one version very geometric, another rounded and another exaggerated or playful.",
    note: "Think of the letter as an illustration, not just something you write.", daysAgo: 3
  },
  {
    id: "a07", title: "Make the letters dance",
    goal: "Explore rhythm and movement in lettering.",
    description: "Give a short word a sense of movement by changing the scale, shape and baseline of its letters.",
    medium: "Brush pen", category: "Lettering exercise", duration: "15–20 min", minutes: 20,
    materials: ["Brush pens", "Paper"],
    steps: ["Choose a short word: Hello, Magic, Happy, Move or Again.", "Write it in your usual handwriting.", "Rewrite it with exaggerated letter heights and sizes.", "Experiment with letters that stretch, overlap or connect.", "Try one final version with a more expressive baseline."],
    startingPoint: "Imagine the letters are moving. Some might bounce, lean, stretch or appear to float.",
    note: "The goal is to experiment with letter structure, not produce perfect calligraphy.", daysAgo: 2
  },
  {
    id: "a08", title: "A pattern made from one shape",
    goal: "Explore repetition, rhythm and variation using a single basic shape.",
    description: "Fill a page with one repeating shape and notice how small changes affect the overall pattern.",
    medium: "Black pen or Posca", category: "Mindfulness drawing", duration: "15–20 min", minutes: 20,
    materials: ["Black pen or Posca", "Paper"],
    steps: ["Choose a simple shape: circle, square, arch, triangle or wavy line.", "Fill a page by repeating that shape.", "Change its size, direction and spacing as you go.", "Introduce small variations, such as filling some shapes with dots or lines.", "Notice how the overall pattern changes."],
    startingPoint: "Try keeping the shapes close together in one area and spreading them out in another.",
    note: "This is an open-ended drawing exercise. There is no final composition you need to reach.", daysAgo: 1
  }
];

let isSeeding = false;
function dateForDaysAgo(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(12, 0, 0, 0);
  return date;
}

async function pollForImage(interactionId) {
  const maxAttempts = 45;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const response = await fetch(SEED_ENDPOINT + "?interactionId=" + encodeURIComponent(interactionId));
    const data = await response.json().catch(() => ({}));
    if (response.status === 202) continue;
    if (!response.ok) throw new Error(data?.error || "Could not retrieve the generated image.");
    if (data.image?.data) return data.image;
    throw new Error("Gemini finished without returning an image.");
  }
  throw new Error("Image generation is taking longer than expected. Please try again.");
}

async function createEntry(activity) {
  const date = dateForDaysAgo(activity.daysAgo);
  const response = await fetch(SEED_ENDPOINT, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activityId: activity.id })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || "Could not generate " + activity.title + ".");
  if (!data.reflection) throw new Error("The generated Journal entry did not include a reflection.");

  const imageData = data.image?.data ? data.image : data.interactionId ? await pollForImage(data.interactionId) : null;
  if (!imageData?.data) throw new Error("The generated Journal entry did not include an image.");

  const binary = atob(imageData.data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);

  return {
    id: "demo-" + activity.id, activityId: activity.id, title: activity.title,
    goal: activity.goal, description: activity.description, medium: activity.medium,
    category: activity.category, duration: activity.duration, minutes: activity.minutes,
    materials: activity.materials, steps: activity.steps, startingPoint: activity.startingPoint,
    note: activity.note, date: localDateKey(date), createdAt: date.getTime(),
    reflection: data.reflection, image: new Blob([bytes], { type: imageData.mimeType || "image/png" }),
    favourite: false, isDemo: true, source: "ai-demo"
  };
}

export async function seedTestingJournal({ silent = false } = {}) {
  if (!appState.testingProfile || isSeeding) return;
  const pending = SEEDED_ACTIVITIES.filter(activity =>
    !appState.completed.some(entry => entry.id === "demo-" + activity.id)
  );
  const button = $("#seedJournal");
  const status = $("#seedJournalStatus");
  if (!pending.length) {
    if (status) status.textContent = "Your three AI-generated demo entries are already in the Journal.";
    if (!silent) showToast("The demo Journal already has all three entries.");
    return;
  }

  isSeeding = true;
  if (button) button.disabled = true;
  try {
    for (let index = 0; index < pending.length; index++) {
      const activity = pending[index];
      if (status) status.textContent = "Generating " + (index + 1) + " of " + pending.length + ": " + activity.title + "...";
      const entry = await createEntry(activity);
      appState.completed.push(entry);
      await writeSavedState();
      renderJournal();
      renderRecentWork();
      renderHome();
    }
    if (status) status.textContent = "Three AI-generated demo entries have been added to your Journal.";
    if (!silent) showToast("Demo Journal entries generated.");
  } catch (error) {
    console.error(error);
    if (status) status.textContent = error?.message || "Could not generate the demo Journal. Try again.";
    showToast(error?.message || "Could not generate the demo Journal. Try again.");
  } finally {
    isSeeding = false;
    if (button) button.disabled = false;
  }
}
