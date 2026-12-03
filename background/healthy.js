"use strict";

var quoteEl = document.getElementById("quote");
var streakTimer = document.getElementById("streakTimer");
var bestStreakEl = document.getElementById("bestStreak");
var breathPhase = document.getElementById("breathPhase");
var checklistEl = document.getElementById("checklist");
var newQuoteBtn = document.getElementById("newQuoteBtn");
var randomBtn = document.getElementById("randomBtn");

var params = new URLSearchParams(location.search);
var tabId = parseInt(params.get("tabId"), 10);
if (Number.isNaN(tabId)) tabId = -1;

var lastAttempt = 0;
var ticker = null;

function showRandomQuote() {
  quoteEl.textContent = PureBrowseQuotes.pickRandom();
}

newQuoteBtn.addEventListener("click", showRandomQuote);
quoteEl.textContent = PureBrowseQuotes.pickRandom();

function tick() {
  if (!lastAttempt) return;
  streakTimer.textContent = PureBrowseStreak.formatDuration(Date.now() - lastAttempt);
}

browser.storage.local
  .get({ lastAttempt: 0, bestStreak: 0 })
  .then(function (stored) {
    lastAttempt = stored.lastAttempt;
    bestStreakEl.textContent = stored.bestStreak > 0
      ? PureBrowseStreak.formatDuration(stored.bestStreak)
      : "—";
    tick();
    ticker = setInterval(tick, 1000);
  });

var BREATH_PHASES = [
  { label: "Breathe in", ms: 4000 },
  { label: "Hold", ms: 7000 },
  { label: "Breathe out", ms: 8000 }
];

var phaseIndex = 0;

function nextPhase() {
  phaseIndex = (phaseIndex + 1) % BREATH_PHASES.length;
  breathPhase.textContent = BREATH_PHASES[phaseIndex].label;
  setTimeout(nextPhase, BREATH_PHASES[phaseIndex].ms);
}

setTimeout(nextPhase, BREATH_PHASES[0].ms);

checklistEl.addEventListener("click", function (event) {
  var li = event.target.closest("li");
  if (!li) return;
  li.classList.toggle("done");
  li.querySelector(".checkbox").textContent = li.classList.contains("done") ? "✓" : "";
});

randomBtn.addEventListener("click", function () {
  var tiles = Array.prototype.slice.call(
    document.querySelectorAll(".link-tile")
  );
  var pick = tiles[Math.floor(Math.random() * tiles.length)];
  if (!pick) return;
  browser.tabs.update(tabId >= 0 ? tabId : undefined, { url: pick.href });
});
