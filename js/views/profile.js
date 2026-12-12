// Profile view: the prefilled testing profile (not onboarding).
import { $, escapeHTML } from "../utils.js";
import { appState } from "../state.js";

export function renderProfile() {
  const tags = list => (Array.isArray(list) ? list : []).map(item => `<span class="tag">${escapeHTML(item)}</span>`).join("");
  $("#profileMaterials").innerHTML = tags(appState.profile.physicalMaterials);
  $("#profileTools").innerHTML = tags(appState.profile.digitalTools);
  $("#profileInterests").innerHTML = tags(appState.profile.creativeInterests);
  $("#profileInfluences").innerHTML = tags(appState.profile.artisticInfluences);
  $("#profileGoals").innerHTML = tags(appState.profile.creativeGoals);
  $("#targetSlider").value = appState.profile.weeklyTarget;
  $("#targetValue").textContent = appState.profile.weeklyTarget;
  $("#profileDuration").textContent = `${appState.profile.minDuration}–${appState.profile.maxDuration} minutes`;
  const seedButton = $("#seedJournal");
  if (seedButton) seedButton.hidden = !appState.testingProfile;
}
