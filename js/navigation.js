// View switching. All main sections are views in this single HTML document.
import { $, $$ } from "./utils.js";
import { appState, currentActivity } from "./state.js";
import { renderHome } from "./views/home.js";
import { renderJournal } from "./views/journal.js";

export function navigate(viewName) {
  const target = $(`#${viewName}View`);
  if (!target) return;
  $$(".view").forEach(section => section.classList.remove("active"));
  target.classList.add("active");
  $$(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
  appState.activeView = viewName;
  $("#regenerateActivity").classList.toggle("hidden", viewName !== "activity" || !currentActivity());
  if (viewName === "journal") renderJournal();
  if (viewName === "home") renderHome();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
