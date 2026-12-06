// Home view: hero, weekly progress, streak and recent work.
import { $, localDateKey, icon } from "../utils.js";
import { getCompletedThisWeek, getStreak } from "../state.js";
import { renderRecentWork } from "./journal.js";

function renderWeek() {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const completedDates = new Set(getCompletedThisWeek().map(entry => entry.date));
  const todayKey = localDateKey();
  $("#weekDays").innerHTML = names.map((name, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const key = localDateKey(date);
    const done = completedDates.has(key);
    const today = key === todayKey;
    return `<div class="day ${done ? "done" : ""} ${today ? "today" : ""}">
      ${name}<span class="day-state">${icon(done ? "check" : "circle")}</span>
    </div>`;
  }).join("");
}

export function renderHome() {
  // Count distinct days with at least one completed activity this week.
  const completedDays = new Set(getCompletedThisWeek().map(entry => entry.date)).size;
  const weeklyProgress = Math.min(100, (completedDays / 7) * 100);
  $("#weeklyCount").textContent = completedDays;
  $("#weeklyRing").style.setProperty("--ring-progress", `${weeklyProgress}%`);
  $("#weeklyRing").setAttribute("aria-label", `${completedDays} of 7 days with creative activity`);
  $("#streakCount").textContent = getStreak();
  $("#streakMessage").textContent = `You've created on ${completedDays} ${completedDays === 1 ? "day" : "days"} so far. Keep the momentum!`;
  renderWeek();

  renderRecentWork();
}
