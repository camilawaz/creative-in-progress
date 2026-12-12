// Activity view. Shows the current generated activity, and regenerates it.
//
// The browser sends the saved onboarding profile to the Netlify Function,
// which adds the API key and asks Gemini for a new activity. The key never
// reaches the client.
import { $, escapeHTML, showToast, icon, localDateKey } from "../utils.js";
import { appState, currentActivity } from "../state.js";
import { writeSavedState } from "../storage.js";
import { GENERATE_ENDPOINT } from "../config.js";

export function renderActivity() {
  const activity = currentActivity();
  const hasActivity = Boolean(activity);
  $("#activityEmptyState").hidden = hasActivity;
  $("#activityView > .back-link").hidden = !hasActivity;
  $("#activityContent").hidden = !hasActivity;
  $("#submissionPanel").classList.add("hidden");
  $("#regenerateActivity")?.classList.toggle("hidden", !hasActivity);

  if (!activity) {
    $("#activityTitle").textContent = "Ready when you are";
    $("#activityDescription").textContent = "Generate a personalised creative activity that fits your materials, goals and available time.";
    $("#activityDuration").innerHTML = `${icon("clock")} Not set`;
    $("#activityMedium").innerHTML = `${icon("palette")} Not set`;
    $("#activityCategory").textContent = "AI activity";
    $("#activityGoal").textContent = "Generate a personalised activity to get started.";
    $("#activitySteps").innerHTML = "";
    $("#activityMaterials").innerHTML = "";
    $("#activityExtra").innerHTML = "";
    return;
  }

  $("#activityTitle").textContent = activity.title;
  $("#activityDescription").textContent = activity.description;
  $("#activityDuration").innerHTML = `${icon("clock")} ${escapeHTML(activity.duration)}`;
  $("#activityMedium").innerHTML = `${icon("palette")} ${escapeHTML(activity.medium)}`;
  $("#activityCategory").textContent = activity.category;
  $("#activityGoal").textContent = activity.goal;
  $("#activitySteps").innerHTML = activity.steps.map(step => `<li>${escapeHTML(step)}</li>`).join("");
  $("#activityMaterials").innerHTML = activity.materials.map(material => `<span class="tag">${escapeHTML(material)}</span>`).join("");

  const extra = [];
  if (activity.startingPoint) extra.push(`<p><strong>Starting point:</strong> ${escapeHTML(activity.startingPoint)}</p>`);
  if (activity.palette) extra.push(`<p><strong>Palette ideas:</strong> ${escapeHTML(activity.palette)}</p>`);
  if (activity.tutorial) extra.push(`<p><strong>If you need guidance:</strong> ${escapeHTML(activity.tutorial)}</p>`);
  if (activity.reference) {
    const referenceText = escapeHTML(activity.reference);
    extra.push(activity.referenceUrl
      ? `<p><strong>Reference:</strong> <a href="${escapeHTML(activity.referenceUrl)}" target="_blank" rel="noopener noreferrer">${referenceText}</a></p>`
      : `<p><strong>Reference:</strong> ${referenceText}</p>`);
  }
  if (activity.note) extra.push(`<p><em>${escapeHTML(activity.note)}</em></p>`);
  $("#activityExtra").innerHTML = extra.join("");
}

function normaliseGeneratedActivity(raw) {
  if (!raw || typeof raw !== "object") return null;
  const title = String(raw.title || "").trim();
  const steps = Array.isArray(raw.steps) ? raw.steps.map(step => String(step).trim()).filter(Boolean) : [];
  if (!title || !steps.length) return null;
  const minutes = Number(raw.minutes) || null;
  const toList = value => Array.isArray(value) ? value.map(item => String(item).trim()).filter(Boolean) : [];
  return {
    id: `ai-${Date.now()}`,
    title,
    goal: String(raw.goal || "").trim(),
    description: String(raw.description || "").trim(),
    medium: String(raw.medium || "").trim(),
    category: String(raw.category || raw.medium || "AI activity").trim(),
    materials: toList(raw.materials),
    duration: String(raw.durationLabel || (minutes ? `${minutes} min` : "")).trim(),
    minutes,
    steps,
    startingPoint: String(raw.startingPoint || "").trim(),
    palette: String(raw.palette || "").trim(),
    tutorial: String(raw.tutorial || "").trim(),
    reference: String(raw.reference || "").trim(),
    referenceUrl: String(raw.referenceUrl || "").trim(),
    note: String(raw.note || "").trim()
  };
}

// Show or hide the full-screen activity loading screen. Exported so it can be
// forced open with ?loader=1 to work on its design locally.
export function showActivityLoader(isLoading) {
  const loader = $("#activityLoader");
  if (loader) loader.classList.toggle("is-hidden", !isLoading);
  // Lock scrolling and return to the top so the header stays visible.
  document.body.classList.toggle("loader-active", isLoading);
  if (isLoading) window.scrollTo(0, 0);
}

// While an activity is generating, show the full-screen loader rather than a
// loading state on the regenerate button.
function setGenerating(isGenerating) {
  const button = $("#regenerateActivity");
  if (button) {
    button.disabled = isGenerating;
    button.setAttribute("aria-busy", isGenerating ? "true" : "false");
  }
  showActivityLoader(isGenerating);
}

// Summaries of what was generated or submitted recently, so the generator can
// deliberately avoid repeating itself. Generated activities are kept in a
// rolling list because only the current one survives in appState.
function recentActivitySummaries() {
  const fromJournal = [...appState.completed]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .map(item => [item.title, item.medium, item.goal].filter(Boolean).join(", "));
  const combined = [...(appState.recentActivities || []), ...fromJournal].filter(Boolean);
  return combined.filter((item, index) => combined.indexOf(item) === index).slice(0, 8);
}

export async function generateActivity() {
  setGenerating(true);
  try {
    const response = await fetch(GENERATE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile: appState.profile, recent: recentActivitySummaries() })
    });

    let data = {};
    try { data = await response.json(); } catch { /* non-JSON response */ }

    if (!response.ok) {
      throw new Error(data?.error || `The generator is unavailable right now (status ${response.status}).`);
    }

    const activity = normaliseGeneratedActivity(data?.activity);
    if (!activity) throw new Error("The generator returned an activity we could not read.");

    activity.generatedOn = localDateKey();
    appState.generatedActivity = activity;
    const summary = [activity.title, activity.medium, activity.goal].filter(Boolean).join(", ");
    appState.recentActivities = [summary, ...(appState.recentActivities || [])].slice(0, 6);
    await writeSavedState();
    renderActivity();
    showToast("New activity generated.");
  } catch (error) {
    showToast(error?.message || "Could not generate an activity. Check your connection and try again.");
  } finally {
    setGenerating(false);
  }
}
