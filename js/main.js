// Entry point: wires up event listeners and initialises the app.
import { $, $$, showToast } from "./utils.js";
import { appState, uiState, resetAppState, hydrateAppState, currentActivity } from "./state.js";
import { readSavedState, writeSavedState, deleteSavedState } from "./storage.js";
import { navigate } from "./navigation.js";
import { renderHome } from "./views/home.js";
import { renderActivity, generateActivity, showActivityLoader } from "./views/activity.js";
import { renderJournal, bindImageLightbox } from "./views/journal.js";
import { renderProfile } from "./views/profile.js";
import { removeSelectedImage, processImage, openReview, confirmSubmission } from "./views/submission.js";
import { openOnboarding, useTestingProfile } from "./views/onboarding.js";
import { DEFAULT_PROFILE } from "./config.js";
import { seedTestingJournal } from "./views/seeded-journal.js";

function bindEvents() {
  bindImageLightbox();
  $$("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
      const view = button.dataset.view;
      if (view === "activity") {
        renderActivity();
        navigate("activity");
      } else {
        navigate(view);
      }
    });
  });

  $("#startToday").addEventListener("click", async () => {
    renderActivity();
    navigate("activity");
    // Home is the primary entry point: generate today's activity if needed.
    // Direct navigation from the menu never starts generation automatically.
    if (!currentActivity()) await generateActivity();
  });
  $("#viewTodaysActivity").addEventListener("click", generateActivity);

  $("#startSubmission").addEventListener("click", () => {
    $("#submissionPanel").classList.remove("hidden");
    $("#submissionPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#cameraInput").addEventListener("change", event => processImage(event.target.files[0]));
  $("#fileInput").addEventListener("change", event => processImage(event.target.files[0]));
  $("#removeImage").addEventListener("click", removeSelectedImage);
  $("#reviewSubmission").addEventListener("click", openReview);
  $("#editSubmission").addEventListener("click", () => $("#reviewDialog").close());
  $("#confirmSubmission").addEventListener("click", confirmSubmission);
  $("#regenerateActivity").addEventListener("click", generateActivity);
  window.addEventListener("testing-profile-ready", () => seedTestingJournal({ silent: true }));

  $$(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      uiState.currentFilter = button.dataset.filter;
      $$(".filter-button").forEach(item => item.classList.toggle("active", item === button));
      renderJournal();
    });
  });

  $("#targetSlider").addEventListener("input", event => {
    appState.profile.weeklyTarget = Number(event.target.value);
    $("#targetValue").textContent = event.target.value;
    renderHome();
    writeSavedState().catch(console.error);
  });

  $("#deleteAllData").addEventListener("click", () => $("#deleteDialog").showModal());
  $("#cancelDelete").addEventListener("click", () => $("#deleteDialog").close());
  $("#redoOnboarding").addEventListener("click", () => openOnboarding({ prefill: true }));
  $("#createProfile").addEventListener("click", () => {
    hideWelcome();
    openOnboarding({ prefill: false });
  });
  $("#skipToTesting").addEventListener("click", () => {
    hideWelcome();
    useTestingProfile();
  });
  $("#confirmDelete").addEventListener("click", async () => {
    try {
      await deleteSavedState();
      resetAppState();
      $("#deleteDialog").close();
      renderProfile();
      renderHome();
      renderJournal();
      navigate("home");
      // Data is gone, so return the user to the entry page as if it were a
      // first visit, rather than showing the app with default profile data.
      showWelcome();
    } catch (error) {
      console.error(error);
      showToast("Couldn't delete local data. Please try again.");
    }
  });
}

// Localhost and Netlify deploy-preview/branch hosts. Used to skip onboarding
// with the testing profile so the flow is not in the way during development.
// Production always runs the real onboarding.
function isPreviewEnvironment() {
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" ||
    host.startsWith("deploy-preview-") || host.includes("--");
}

// Entry page shown before onboarding on first run.
function showWelcome() {
  $("#welcomeView").hidden = false;
  document.body.classList.add("welcome-active");
}

function hideWelcome() {
  $("#welcomeView").hidden = true;
  document.body.classList.remove("welcome-active");
}

async function initialise() {
  const params = new URLSearchParams(window.location.search);
  const forceOnboarding = params.get("onboarding") === "1";
  const forceTest = params.get("test") === "1";
  const forceLoader = params.get("loader") === "1";

  try {
    const saved = await readSavedState();
    if (saved) hydrateAppState(saved);
  } catch (error) {
    console.error(error);
    showToast("Local storage is unavailable. Changes may not persist.");
  }

  if (forceOnboarding) {
    // ?onboarding=1 — force the real first-run wizard, even if a profile exists.
    appState.onboarded = false;
    appState.testingProfile = false;
  } else if (forceTest) {
    // ?test=1 — always use the testing profile and skip onboarding.
    appState.profile = structuredClone(DEFAULT_PROFILE);
    appState.onboarded = true;
    appState.testingProfile = true;
  } else if (appState.onboarded !== true && isPreviewEnvironment()) {
    // On localhost and deploy previews, skip onboarding with the testing profile.
    appState.profile = structuredClone(DEFAULT_PROFILE);
    appState.onboarded = true;
    appState.testingProfile = true;
  }

  $("#todayLabel").textContent = new Date().toLocaleDateString(undefined, {
    weekday: "short", day: "numeric", month: "short"
  });
  renderHome();
  renderActivity();
  renderJournal();
  renderProfile();

  if (appState.onboarded !== true && !forceLoader) {
    showWelcome();
  }

  // ?loader=1 - pin the activity loading screen open to work on its design.
  if (forceLoader) showActivityLoader(true);

  try {
    await writeSavedState();
  } catch (error) {
    console.error(error);
  }

  if (appState.testingProfile) seedTestingJournal({ silent: true });
}

bindEvents();
initialise();
