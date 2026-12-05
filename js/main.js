// Entry point: wires up event listeners and initialises the app.
import { $, $$, showToast } from "./utils.js";
import { appState, uiState, resetAppState, hydrateAppState } from "./state.js";
import { readSavedState, writeSavedState, deleteSavedState } from "./storage.js";
import { navigate } from "./navigation.js";
import { renderHome } from "./views/home.js";
import { renderActivity, generateActivity } from "./views/activity.js";
import { renderJournal } from "./views/journal.js";
import { renderProfile } from "./views/profile.js";
import { removeSelectedImage, processImage, openReview, confirmSubmission } from "./views/submission.js";

function bindEvents() {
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
    // Generate today's activity on first visit; otherwise show the saved one.
    if (!appState.generatedActivity) await generateActivity();
  });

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
  $("#confirmDelete").addEventListener("click", async () => {
    try {
      await deleteSavedState();
      resetAppState();
      $("#deleteDialog").close();
      renderProfile();
      renderHome();
      renderJournal();
      navigate("home");
      showToast("Local app data deleted.");
    } catch (error) {
      console.error(error);
      showToast("Couldn't delete local data. Please try again.");
    }
  });
}

// Load saved data or create the prefilled testing profile.
async function initialise() {
  $("#todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  try {
    const saved = await readSavedState();
    if (saved) {
      hydrateAppState(saved);
    } else {
      await writeSavedState();
    }
  } catch (error) {
    console.error(error);
    showToast("Local storage is unavailable. Changes may not persist.");
  }
  renderHome();
  renderActivity();
  renderJournal();
  renderProfile();
}

bindEvents();
initialise();
