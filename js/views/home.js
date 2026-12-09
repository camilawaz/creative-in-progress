// Home view: hero, weekly progress, streak and recent work.
import { $, localDateKey, icon } from "../utils.js";
import { appState, getCompletedThisWeek, getStreak } from "../state.js";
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

// Copy for the streak card. Every state has a handful of variants; one is picked
// per week so the wording rotates over time but stays stable while you're using it.
const STREAK_MESSAGES = {
  none: [
    "No streak yet — one session today gets it started.",
    "Your first mark is still to come. Make something small today.",
    "Nothing logged yet — today is a good day to begin.",
    "A quiet week so far. One creative session changes that."
  ],
  paused: [
    "Your streak has paused. Create something today to start a new one.",
    "The streak took a break. Pick it back up whenever you're ready.",
    "No streak right now — today could be day one again.",
    "Ready to start again? One session today is all it takes."
  ],
  day1: [
    "Day one. Showing up is the hardest part — well done.",
    "One day in. A lovely place to begin.",
    "Day one done. See you tomorrow.",
    "You started — that's the whole trick."
  ],
  building: [
    streak => `${streak} days in a row. A rhythm is forming.`,
    streak => `${streak} in a row — the momentum is building.`,
    streak => `${streak} days running. Nicely done.`,
    streak => `${streak} days straight. Keep it rolling.`
  ],
  rolling: [
    streak => `${streak} days in a row. You're on a roll.`,
    streak => `${streak} days straight — that's real consistency.`,
    streak => `${streak} days running. Really solid.`,
    streak => `${streak} in a row and counting.`
  ],
  strong: [
    streak => `${streak} days in a row.`,
    streak => `${streak} days straight — an impressive run.`,
    streak => `${streak} days in a row and still going.`,
    streak => `${streak} days running. What a run.`
  ]
};

function streakMessage(streak, hasAnyActivity) {
  let group;
  if (streak === 0) group = hasAnyActivity ? STREAK_MESSAGES.paused : STREAK_MESSAGES.none;
  else if (streak === 1) group = STREAK_MESSAGES.day1;
  else if (streak < 4) group = STREAK_MESSAGES.building;
  else if (streak < 7) group = STREAK_MESSAGES.rolling;
  else group = STREAK_MESSAGES.strong;

  // Rotate once per week so the copy changes over time but not on every render.
  const week = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  const choice = group[week % group.length];
  return typeof choice === "function" ? choice(streak) : choice;
}

export function renderHome() {
  // Greet the user by the name captured during onboarding.
  $("#homeName").textContent = (appState.profile.name || "").trim() || "there";
  // Count distinct days with at least one completed activity this week.
  const completedDays = new Set(getCompletedThisWeek().map(entry => entry.date)).size;
  const weeklyProgress = Math.min(100, (completedDays / 7) * 100);
  $("#weeklyCount").textContent = completedDays;
  $("#weeklyRing").style.setProperty("--ring-progress", `${weeklyProgress}%`);
  $("#weeklyRing").setAttribute("aria-label", `${completedDays} of 7 days with creative activity`);
  const streak = getStreak();
  $("#streakCount").textContent = streak;
  $("#streakMessage").textContent = streakMessage(streak, appState.completed.length > 0);
  renderWeek();

  renderRecentWork();
}
