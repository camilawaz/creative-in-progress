// Application state: the persisted data model plus transient UI state.
import { DEFAULT_PROFILE } from "./config.js";
import { localDateKey } from "./utils.js";

// Persisted data model, kept separate from UI rendering.
export const appState = {
  profile: structuredClone(DEFAULT_PROFILE),
  completed: [],
  favourites: [],
  recentActivities: [],
  testingProfile: false,
  activeView: "home"
};

// Transient state that is never written to storage.
export const uiState = {
  currentImageBlob: null,
  currentImageUrl: null,
  currentFilter: "recent",
  activeEntryId: null
};

// Reset the persisted model in place, so modules holding a reference to
// appState keep working after data is deleted.
export function resetAppState() {
  delete appState.generatedActivity;
  delete appState.onboarded;
  Object.assign(appState, {
    profile: structuredClone(DEFAULT_PROFILE),
    completed: [],
    favourites: [],
    recentActivities: [],
    testingProfile: false,
    activeView: "home"
  });
}

// Merge a saved record into the in-memory state, filling in any profile keys
// that may be missing from an older save.
export function hydrateAppState(saved) {
  Object.assign(appState, saved);
  appState.profile = { ...structuredClone(DEFAULT_PROFILE), ...(saved.profile || {}) };
}

export function getCompletedThisWeek() {
  const today = new Date();
  const monday = new Date(today);
  const day = (today.getDay() + 6) % 7;
  monday.setDate(today.getDate() - day);
  monday.setHours(0, 0, 0, 0);
  return appState.completed.filter(entry => new Date(`${entry.date}T12:00:00`) >= monday);
}

export function getStreak() {
  const dates = [...new Set(appState.completed.map(entry => entry.date))].sort().reverse();
  if (!dates.length) return 0;
  const today = new Date();
  const todayKey = localDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = localDateKey(yesterday);
  // A streak is active if the latest completion was today or yesterday.
  if (dates[0] !== todayKey && dates[0] !== yesterdayKey) return 0;
  let streak = 0;
  let expected = new Date(`${dates[0]}T12:00:00`);
  for (const date of dates) {
    if (date !== localDateKey(expected)) break;
    streak++;
    expected.setDate(expected.getDate() - 1);
  }
  return streak;
}

export function currentActivity() {
  const activity = appState.generatedActivity;
  if (!activity || activity.generatedOn !== localDateKey()) return null;
  return activity;
}
