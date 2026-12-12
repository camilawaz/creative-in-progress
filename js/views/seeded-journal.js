// Loads static demo Journal content for the testing profile.
// Artwork and reflections are committed assets. No AI API is called here.
import { $, localDateKey, showToast } from "../utils.js";
import { appState } from "../state.js";
import { writeSavedState } from "../storage.js";
import { renderJournal, renderRecentWork } from "./journal.js";
import { renderHome } from "./home.js";

const CONTENT_URL = new URL("../../assets/demo-journal/journal-entries.json", import.meta.url);

function dateForOffset(daysAgo) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

async function loadEntry(content, daysAgo) {
  const date = dateForOffset(daysAgo);
  const imageResponse = await fetch(new URL(content.image, CONTENT_URL));
  if (!imageResponse.ok) throw new Error("Could not load demo artwork: " + content.image);

  return {
    id: content.id, activityId: content.activityId, title: content.title,
    goal: content.goal, description: content.description, medium: content.medium,
    category: content.category, duration: content.duration, minutes: content.minutes,
    materials: content.materials, steps: content.steps,
    startingPoint: content.startingPoint, note: content.note,
    date: localDateKey(date), createdAt: date.getTime(),
    reflection: content.reflection, image: await imageResponse.blob(),
    favourite: false, isDemo: true, source: "static-demo"
  };
}

export async function seedTestingJournal({ silent = false } = {}) {
  if (!appState.testingProfile) return;
  try {
    const response = await fetch(CONTENT_URL);
    if (!response.ok) throw new Error("Could not load the demo Journal content.");
    const data = await response.json();

    // Refresh only the seeded records so their dates always reflect the
    // previous three local calendar days. Preserve favourites and user entries.
    for (let index = 0; index < data.entries.length; index++) {
      const entry = await loadEntry(data.entries[index], 3 - index);
      const existingIndex = appState.completed.findIndex(item => item.id === entry.id);
      if (existingIndex < 0) appState.completed.push(entry);
      else {
        entry.favourite = appState.completed[existingIndex].favourite || false;
        appState.completed[existingIndex] = entry;
      }
    }
    await writeSavedState();
    renderJournal();
    renderRecentWork();
    renderHome();
    const status = $("#seedJournalStatus");
    if (status) status.textContent = "Three demo entries are included. Their dates update automatically.";
  } catch (error) {
    console.error("Could not load static demo Journal content:", error);
    const status = $("#seedJournalStatus");
    if (status) status.textContent = "Demo Journal content could not be loaded. Check the static assets.";
    if (!silent) showToast("Could not load the demo Journal content.");
  }
}
