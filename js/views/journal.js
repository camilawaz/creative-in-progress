// Journal list, recent-work list and the read-only detail view.
import { $, $$, escapeHTML, formatDate, icon } from "../utils.js";
import { appState, uiState } from "../state.js";
import { writeSavedState } from "../storage.js";

export function journalItemHTML(entry) {
  const imageUrl = entry.image ? URL.createObjectURL(entry.image) : "";
  // Each generated object URL is revoked on the next render.
  return `<article class="journal-item" data-entry-id="${escapeHTML(entry.id)}">
    <button class="journal-thumb journal-thumb-button" type="button" data-expand-image="${escapeHTML(entry.id)}" aria-label="Expand image">${imageUrl ? `<img src="${imageUrl}" alt="">` : `<span class="thumb-placeholder">${icon("image")}</span>`}</button>
    <div>
      <h3>${escapeHTML(entry.title)}</h3>
      <p>${escapeHTML(entry.reflection || "A creative session documented.")}</p>
      <span class="journal-date">${icon("calendar-blank")} ${formatDate(entry.date)}</span>
    </div>
    <button class="bookmark-button" type="button" data-favourite="${escapeHTML(entry.id)}" aria-label="Toggle favourite">${icon(appState.favourites.includes(entry.id) ? "bookmark-simple-fill" : "bookmark-simple")}</button>
  </article>`;
}

export function bindJournalItemActions(container) {
  container.querySelectorAll("[data-entry-id]").forEach(item => {
    item.addEventListener("click", event => {
      if (event.target.closest("[data-favourite], [data-expand-image]")) return;
      openEntry(item.dataset.entryId);
    });
  });
  container.querySelectorAll("[data-expand-image]").forEach(button => {
    button.addEventListener("click", event => { event.stopPropagation(); openImageLightbox(button.dataset.expandImage); });
  });
  container.querySelectorAll("[data-favourite]").forEach(button => {
    button.addEventListener("click", async event => {
      event.stopPropagation();
      const id = button.dataset.favourite;
      appState.favourites = appState.favourites.includes(id)
        ? appState.favourites.filter(value => value !== id)
        : [...appState.favourites, id];
      await writeSavedState();
      renderJournal();
      renderRecentWork();
    });
  });
}

export function renderJournal() {
  const list = $("#journalList");
  let entries = [...appState.completed].sort((a, b) => b.createdAt - a.createdAt);
  if (uiState.currentFilter === "recent") entries = entries.slice(0, 10);
  if (uiState.currentFilter === "favourites") entries = entries.filter(entry => appState.favourites.includes(entry.id));
  if (!entries.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">${icon("image")}</div><strong>${uiState.currentFilter === "favourites" ? "No favourites yet." : "Your journal is waiting for its first entry."}</strong><p class="subtle">Complete an activity and add a photo to keep a record of your creative process.</p></div>`;
    return;
  }
  list.innerHTML = entries.map(entry => journalItemHTML(entry)).join("");
  bindJournalItemActions(list);
}

export function renderRecentWork() {
  const recent = [...appState.completed].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
  const container = $("#recentWork");
  if (!recent.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">${icon("sparkle")}</div><strong>Your creative work will appear here.</strong><p class="subtle">Complete an activity and add a photo to start your journal.</p></div>`;
    return;
  }
  container.innerHTML = recent.map(entry => journalItemHTML(entry)).join("");
  bindJournalItemActions(container);
}

export async function openEntry(entryId) {
  const entry = appState.completed.find(item => item.id === entryId);
  if (!entry) return;
  uiState.activeEntryId = entryId;
  $("#detailTitle").textContent = entry.title;
  $("#detailDate").textContent = `Completed ${formatDate(entry.date)}`;
  $("#detailEyebrow").textContent = "Completed activity";
  $("#detailReflection").textContent = entry.reflection || "No reflection was added.";
  $("#detailGoal").textContent = entry.goal;
  $("#detailSteps").innerHTML = (entry.steps || []).map(step => `<li>${escapeHTML(step)}</li>`).join("");
  if (entry.image) {
    if (uiState.currentImageUrl) URL.revokeObjectURL(uiState.currentImageUrl);
    uiState.currentImageUrl = URL.createObjectURL(entry.image);
    $("#detailImage").src = uiState.currentImageUrl;
    $("#detailImage").alt = "Submitted artwork";
    $("#detailImage").classList.remove("hidden");
    $("#detailImage").onclick = () => openImageLightbox(entryId);
  } else {
    $("#detailImage").classList.add("hidden");
    $("#detailImage").onclick = null;
  }
  $$(".view").forEach(section => section.classList.remove("active"));
  $("#detailView").classList.add("active");
  $$(".nav-button").forEach(button => button.classList.toggle("active", button.dataset.view === "journal"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function openImageLightbox(entryId) {
  const entry = appState.completed.find(item => item.id === entryId);
  if (!entry || !entry.image) return;
  const dialog = $("#imageLightbox"); const image = $("#imageLightboxContent");
  if (uiState.lightboxImageUrl) URL.revokeObjectURL(uiState.lightboxImageUrl);
  uiState.lightboxImageUrl = URL.createObjectURL(entry.image); image.src = uiState.lightboxImageUrl; image.alt = entry.title || "Journal artwork";
  if (!dialog.open) dialog.showModal();
}

export function bindImageLightbox() {
  const dialog = $("#imageLightbox");
  $("#closeImageLightbox")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog?.addEventListener("close", () => { $("#imageLightboxContent").removeAttribute("src"); if (uiState.lightboxImageUrl) URL.revokeObjectURL(uiState.lightboxImageUrl); uiState.lightboxImageUrl = null; });
}
