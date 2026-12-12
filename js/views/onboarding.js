// First-run onboarding wizard. Collects the creative profile across a
// short multi-step flow, then hands off to the main app.
//
// Kept self-contained so a future login step can sit in front of it without
// this module assuming device-only storage. See project-specs/onboarding-specs.md.
import { $, $$, escapeHTML, showToast, icon } from "../utils.js";
import { appState } from "../state.js";
import { DEFAULT_PROFILE, PROFILE_OPTIONS } from "../config.js";
import { writeSavedState } from "../storage.js";
import { navigate } from "../navigation.js";
import { renderHome } from "./home.js";
import { renderProfile } from "./profile.js";

const STEPS = [
  { kind: "welcome", title: "Let's set up your practice", subtitle: "A few quick questions so your activities fit your interests, materials and time. You can change any of this later." },
  { kind: "chips", title: "What are you hoping for?", subtitle: "Pick everything that resonates.", field: "creativeGoals", options: "creativeGoals" },
  { kind: "chips", title: "What sparks your interest?", subtitle: "Pick the areas you'd like more of.", field: "creativeInterests", options: "creativeInterests", extra: "influences" },
  { kind: "materials", title: "What do you have to work with?", subtitle: "Activities only use materials you actually have." },
  { kind: "duration", title: "How much time do you usually have?", subtitle: "Activities are generated to fit this window." },
  { kind: "target", title: "How many creative days a week?", subtitle: "A flexible goal. You can always do more." },
  { kind: "review", title: "You're all set", subtitle: "Here's what we'll build your activities from." }
];

let draft = null;
let index = 0;
let bound = false;

function emptyDraft() {
  const first = PROFILE_OPTIONS.durationPresets[1];
  return {
    name: "",
    creativeGoals: [],
    creativeInterests: [],
    artisticInfluences: [],
    physicalMaterials: [],
    digitalTools: [],
    minDuration: first.min,
    maxDuration: first.max,
    weeklyTarget: 5
  };
}

function draftFromProfile(profile) {
  const base = emptyDraft();
  return {
    ...base,
    name: profile.name || "",
    creativeGoals: [...(profile.creativeGoals || [])],
    creativeInterests: [...(profile.creativeInterests || [])],
    artisticInfluences: [...(profile.artisticInfluences || [])],
    physicalMaterials: [...(profile.physicalMaterials || [])],
    digitalTools: [...(profile.digitalTools || [])],
    minDuration: Number(profile.minDuration) || base.minDuration,
    maxDuration: Number(profile.maxDuration) || base.maxDuration,
    weeklyTarget: Number(profile.weeklyTarget) || base.weeklyTarget
  };
}

function splitList(value) {
  return value.split(/[,\n]/).map(item => item.trim()).filter(Boolean);
}

function isStepValid(step) {
  switch (step.kind) {
    case "welcome": return draft.name.trim().length > 0;
    case "chips": return draft[step.field].length > 0;
    case "materials": return draft.physicalMaterials.length + draft.digitalTools.length > 0;
    default: return true;
  }
}

function chipGroup(field, options) {
  // Include any custom values the user added, so they render as chips too.
  const extras = draft[field].filter(value => !options.includes(value));
  return `<div class="choice-grid">${[...options, ...extras].map(option => {
    const active = draft[field].includes(option);
    return `<button type="button" class="choice ${active ? "active" : ""}" data-choice="${field}"
      data-value="${escapeHTML(option)}" aria-pressed="${active}">${escapeHTML(option)}</button>`;
  }).join("")}</div>`;
}

function chipAdd(field, placeholder) {
  return `<div class="chip-add">
    <input type="text" class="onboarding-input chip-add-input" data-add-field="${field}"
      placeholder="${escapeHTML(placeholder)}" aria-label="${escapeHTML(placeholder)}">
    <button type="button" class="button outline chip-add-button" data-add-field="${field}">Add</button>
  </div>`;
}

function reviewItem(label, value, step) {
  const text = String(value || "").trim();
  return `<div class="review-item">
    <div class="review-item-text">
      <span class="review-label">${escapeHTML(label)}</span>
      <span class="review-value ${text ? "" : "empty"}">${text ? escapeHTML(text) : "Not set"}</span>
    </div>
    <button type="button" class="review-edit" data-edit-step="${step}"
      aria-label="Edit ${escapeHTML(label)}">${icon("pencil")}</button>
  </div>`;
}

function stepBody(step) {
  switch (step.kind) {
    case "welcome":
      return `
        <label class="field-label" for="onboardingName">Your first name <span class="subtle">Used to greet you</span></label>
        <input class="onboarding-input" id="onboardingName" type="text" autocomplete="given-name"
          placeholder="e.g. Camila" value="${escapeHTML(draft.name)}">
        <button class="onboarding-skip" id="useTestingProfile" type="button">Use the testing profile instead</button>`;

    case "chips":
      return chipGroup(step.field, PROFILE_OPTIONS[step.options]) +
        chipAdd(step.field, "Add your own") +
        (step.extra === "influences" ? `
        <h3 class="onboarding-subhead">Artists or accounts that inspire you <span class="subtle">Optional</span></h3>
        ${chipGroup("artisticInfluences", [])}
        ${chipAdd("artisticInfluences", "Add an artist or account")}` : "");

    case "materials":
      return `
        <h3 class="onboarding-subhead">Physical materials</h3>
        ${chipGroup("physicalMaterials", PROFILE_OPTIONS.physicalMaterials)}
        ${chipAdd("physicalMaterials", "Add your own material")}
        <h3 class="onboarding-subhead">Digital tools</h3>
        ${chipGroup("digitalTools", PROFILE_OPTIONS.digitalTools)}
        ${chipAdd("digitalTools", "Add your own tool")}`;

    case "duration":
      return `<div class="choice-grid">${PROFILE_OPTIONS.durationPresets.map((preset, i) => {
        const active = draft.minDuration === preset.min && draft.maxDuration === preset.max;
        return `<button type="button" class="choice duration ${active ? "active" : ""}" data-duration="${i}" aria-pressed="${active}">
          <strong>${preset.label}</strong><span>${preset.detail}</span></button>`;
      }).join("")}</div>`;

    case "target":
      return `
        <div class="target-control">
          <input id="onboardingTarget" type="range" min="1" max="7" step="1" value="${draft.weeklyTarget}">
          <span class="target-value" id="onboardingTargetValue">${draft.weeklyTarget}</span>
        </div>
        <p class="subtle">Your target helps track progress. It never blocks you.</p>`;

    case "review":
      return `<div class="review-list">${[
        reviewItem("Name", draft.name.trim(), 0),
        reviewItem("Goals", draft.creativeGoals.join(", "), 1),
        reviewItem("Interests", draft.creativeInterests.join(", "), 2),
        reviewItem("Influences", draft.artisticInfluences.join(", "), 2),
        reviewItem("Materials", [...draft.physicalMaterials, ...draft.digitalTools].join(", "), 3),
        reviewItem("Time", `${draft.minDuration} to ${draft.maxDuration} minutes`, 4),
        reviewItem("Weekly target", `${draft.weeklyTarget} days`, 5)
      ].join("")}</div>`;

    default:
      return "";
  }
}

function renderProgress() {
  $("#onboardingProgress").innerHTML = STEPS.map((_, i) =>
    `<span class="onboarding-dot ${i < index ? "done" : ""} ${i === index ? "current" : ""}"></span>`
  ).join("");
}

function updateFooter() {
  $("#onboardingBack").classList.toggle("hidden", index === 0);
  const next = $("#onboardingNext");
  next.textContent = index === STEPS.length - 1 ? "Start creating" : "Next";
  next.disabled = !isStepValid(STEPS[index]);
}

function renderStep() {
  const step = STEPS[index];
  $("#onboardingBody").innerHTML = `
    <div class="onboarding-head">
      <div class="eyebrow">Step ${index + 1} of ${STEPS.length}</div>
      <h2 class="serif onboarding-title" tabindex="-1">${escapeHTML(step.title)}</h2>
      <p class="intro">${escapeHTML(step.subtitle)}</p>
    </div>
    ${stepBody(step)}`;
  renderProgress();
  updateFooter();
  const heading = $(".onboarding-title");
  if (heading) heading.focus();
}

function toggleChoice(field, value) {
  const list = draft[field];
  const at = list.indexOf(value);
  if (at === -1) list.push(value); else list.splice(at, 1);
  $$(`.choice[data-choice="${field}"]`).forEach(button => {
    const on = draft[field].includes(button.dataset.value);
    button.classList.toggle("active", on);
    button.setAttribute("aria-pressed", String(on));
  });
  updateFooter();
}

function addCustomChoice(field) {
  const input = $(`.chip-add-input[data-add-field="${field}"]`);
  if (!input) return;
  const values = splitList(input.value).filter(value => !draft[field].includes(value));
  if (!values.length) return;
  values.forEach(value => draft[field].push(value));
  renderStep();
}

function jumpToStep(target) {
  if (Number.isInteger(target) && target >= 0 && target < STEPS.length) {
    index = target;
    renderStep();
  }
}

function selectDuration(i) {
  const preset = PROFILE_OPTIONS.durationPresets[i];
  if (!preset) return;
  draft.minDuration = preset.min;
  draft.maxDuration = preset.max;
  $$(".choice.duration").forEach(button => {
    const on = Number(button.dataset.duration) === i;
    button.classList.toggle("active", on);
    button.setAttribute("aria-pressed", String(on));
  });
  updateFooter();
}

async function commitAndEnter() {
  appState.onboarded = true;
  closeOnboarding();
  renderHome();
  renderProfile();
  navigate("home");
  try {
    await writeSavedState();
    if (appState.testingProfile) window.dispatchEvent(new Event("testing-profile-ready"));
    showToast("Your creative profile is ready.");
  } catch (error) {
    console.error(error);
    showToast("Couldn't save your profile. Please try again.");
  }
}

function finishOnboarding() {
  appState.testingProfile = false;
  delete appState.demoJournalSeedAnchor;
  appState.completed = appState.completed.filter(entry => !entry.isDemo);
  appState.favourites = appState.favourites.filter(id => !String(id).startsWith("demo-"));
  appState.profile = {
    ...appState.profile,
    name: draft.name.trim(),
    creativeGoals: [...draft.creativeGoals],
    creativeInterests: [...draft.creativeInterests],
    artisticInfluences: [...draft.artisticInfluences],
    physicalMaterials: [...draft.physicalMaterials],
    digitalTools: [...draft.digitalTools],
    minDuration: draft.minDuration,
    maxDuration: draft.maxDuration,
    weeklyTarget: draft.weeklyTarget
  };
  // The profile changed, so any activity generated for the old one is stale.
  // Clearing it makes the next visit generate a fresh activity for this profile.
  delete appState.generatedActivity;
  return commitAndEnter();
}

export function useTestingProfile() {
  appState.testingProfile = true;
  appState.profile = structuredClone(DEFAULT_PROFILE);
  delete appState.generatedActivity;
  return commitAndEnter();
}

export function openOnboarding({ prefill = false } = {}) {
  draft = prefill ? draftFromProfile(appState.profile) : emptyDraft();
  index = 0;
  $("#onboardingView").hidden = false;
  document.body.classList.add("onboarding-active");
  renderStep();
}

function closeOnboarding() {
  $("#onboardingView").hidden = true;
  document.body.classList.remove("onboarding-active");
}

function bindEvents() {
  const body = $("#onboardingBody");

  body.addEventListener("click", event => {
    if (event.target.closest("#useTestingProfile")) { useTestingProfile(); return; }
    const editButton = event.target.closest("[data-edit-step]");
    if (editButton) { jumpToStep(Number(editButton.dataset.editStep)); return; }
    const addButton = event.target.closest(".chip-add-button");
    if (addButton) { addCustomChoice(addButton.dataset.addField); return; }
    const choice = event.target.closest("[data-choice]");
    if (choice) { toggleChoice(choice.dataset.choice, choice.dataset.value); return; }
    const duration = event.target.closest("[data-duration]");
    if (duration) selectDuration(Number(duration.dataset.duration));
  });

  body.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.classList.contains("chip-add-input")) {
      event.preventDefault();
      addCustomChoice(event.target.dataset.addField);
    }
  });

  body.addEventListener("input", event => {
    if (event.target.id === "onboardingName") {
      draft.name = event.target.value;
      updateFooter();
    } else if (event.target.id === "onboardingTarget") {
      draft.weeklyTarget = Number(event.target.value);
      $("#onboardingTargetValue").textContent = event.target.value;
    }
  });

  $("#onboardingBack").addEventListener("click", () => {
    if (index > 0) { index--; renderStep(); }
  });

  $("#onboardingNext").addEventListener("click", () => {
    if (!isStepValid(STEPS[index])) return;
    if (index === STEPS.length - 1) finishOnboarding();
    else { index++; renderStep(); }
  });
}

if (!bound) {
  bindEvents();
  bound = true;
}
