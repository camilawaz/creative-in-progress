// Loads static demo Journal content for the testing profile.
// Artwork and reflections are committed assets. This module never calls an AI API.
import { $, localDateKey, showToast } from "../utils.js";
import { appState } from "../state.js";
import { writeSavedState } from "../storage.js";
import { renderJournal, renderRecentWork } from "./journal.js";
import { renderHome } from "./home.js";

const CONTENT_URL = "../assets/demo-journal/journal-entries.json";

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
  const image = await imageResponse.blob();

  return {
    id: content.id,
    activityId: content.activityId,
    title: content.title,
    goal: content.goal,
    description: content.description,
    medium: content.medium,
    category: content.category,
    duration: content.duration,
    minutes: content.durationMinutes,
    materials: content.materials,
    steps: content.steps,
    startingPoint: content.startingPoint,
    note: content.note,
    date: localDateKey(date),
    createdAt: date.getTime(),
    reflection: content.reflection,
    image,
    favourite: false,
    isDemo: true,
    source: "static-demo"
  };
}

export async function seedTestingJournal({ silent = false } = {}) {
  if (!appState.testingProfile) return;

  try {
    const response = await fetch(CONTENT_URL);
    if (!response.ok) throw new Error("Could not load the demo Journal content.");
    const data = await response.json();

    // Refresh only these three demo records. Other Journal entries and
    // favourite state are left untouched. Dates move with the local calendar.
    for (let index = 0; index < data.entries.length; index++) {
      const content = data.entries[index];
      const entry = await loadEntry(content, index + 3);
      const existingIndex = appState.completed.findIndex(item => item.id === entry.id);
      if (existingIndex === -1) {
        appState.completed.push(entry);
      } else {
        entry.favourite = appState.completed[existingIndex].favourite || false;
        appState.completed[existingIndex] = entry;
      }
    }

    await writeSavedState();
    renderJournal();
    renderRecentWork();
    renderHome();

    const status = $("#seedJournalStatus");
    if (status) status.textContent = "Three static demo entries are included in the testing profile. Their dates update automatically.";
  } catch (error) {
    console.error("Could not load static demo Journal content:", error);
    const status = $("#seedJournalStatus");
    if (status) status.textContent = "Demo Journal content could not be loaded. Check the static assets.";
    if (!silent) showToast("Could not load the demo Journal content.");
  }
}
