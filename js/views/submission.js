// Artwork selection, review and submission.
//
// Image files remain local. A preview URL is created only for the current
// session; the Blob is stored in IndexedDB.
import { $, showToast, localDateKey } from "../utils.js";
import { appState, uiState, currentActivity } from "../state.js";
import { writeSavedState } from "../storage.js";
import { renderHome } from "./home.js";
import { navigate } from "../navigation.js";

export function clearSubmissionDraft() {
  uiState.currentImageBlob = null;
  if (uiState.currentImageUrl) URL.revokeObjectURL(uiState.currentImageUrl);
  uiState.currentImageUrl = null;
  $("#imagePreview").src = "";
  $("#imagePreview").classList.add("hidden");
  $("#removeImage").classList.add("hidden");
  $("#uploadPrompt").textContent = "Upload your artwork or take a photo";
  $("#reflection").value = "";
  $("#reviewSubmission").disabled = true;
  $("#cameraInput").value = "";
  $("#fileInput").value = "";
}

export function removeSelectedImage() {
  uiState.currentImageBlob = null;
  if (uiState.currentImageUrl) URL.revokeObjectURL(uiState.currentImageUrl);
  uiState.currentImageUrl = null;
  $("#imagePreview").src = "";
  $("#imagePreview").classList.add("hidden");
  $("#removeImage").classList.add("hidden");
  $("#uploadPrompt").textContent = "Upload your artwork or take a photo";
  $("#reviewSubmission").disabled = true;
}

export async function processImage(file) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    showToast("Please choose an image file.");
    return;
  }
  // HEIC support varies by browser. Avoid pretending it was converted.
  if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
    showToast("HEIC may not be previewed by this browser. Please choose a JPEG or PNG.");
    return;
  }
  uiState.currentImageBlob = file;
  if (uiState.currentImageUrl) URL.revokeObjectURL(uiState.currentImageUrl);
  uiState.currentImageUrl = URL.createObjectURL(file);
  $("#imagePreview").src = uiState.currentImageUrl;
  $("#imagePreview").classList.remove("hidden");
  $("#removeImage").classList.remove("hidden");
  $("#uploadPrompt").textContent = file.name;
  $("#reviewSubmission").disabled = false;
}

export function openReview() {
  if (!uiState.currentImageBlob) return;
  const activity = currentActivity();
  if (!activity) {
    showToast("Generate an activity before adding a creation.");
    return;
  }
  $("#reviewActivityTitle").textContent = activity.title;
  $("#reviewReflection").textContent = $("#reflection").value.trim() || "No reflection added.";
  $("#reviewImage").src = uiState.currentImageUrl;
  $("#reviewDialog").showModal();
}

export async function confirmSubmission() {
  const activity = currentActivity();
  const entry = {
    id: `entry-${Date.now()}`,
    activityId: activity.id,
    title: activity.title,
    goal: activity.goal,
    steps: activity.steps,
    date: localDateKey(),
    createdAt: Date.now(),
    reflection: $("#reflection").value.trim(),
    image: uiState.currentImageBlob,
    favourite: false
  };
  // Save first. Only update the visible progress after storage succeeds.
  appState.completed.push(entry);
  try {
    await writeSavedState();
    $("#reviewDialog").close();
    $("#submissionPanel").classList.add("hidden");
    clearSubmissionDraft();
    renderHome();
    navigate("home");
    showToast("Added to your journal.");
  } catch (error) {
    appState.completed.pop();
    console.error(error);
    showToast("Couldn't save this image. Your submission is still open. Try a smaller file.");
  }
}
