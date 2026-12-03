"use strict";

var statusText = document.getElementById("statusText");
var streakTimer = document.getElementById("streakTimer");
var streakSub = document.getElementById("streakSub");
var progressFill = document.getElementById("progressFill");
var progressLabel = document.getElementById("progressLabel");
var bestStreakEl = document.getElementById("bestStreak");
var relapseCountEl = document.getElementById("relapseCount");
var todayCountEl = document.getElementById("todayCount");
var totalBlockedEl = document.getElementById("totalBlocked");
var toggleBtn = document.getElementById("toggleBtn");
var resetBtn = document.getElementById("resetBtn");

var currentState = null;
var ticker = null;

function render(state) {
  currentState = state;
  statusText.textContent = state.enabled ? "Enabled" : "Disabled";
  statusText.classList.toggle("disabled", !state.enabled);
  toggleBtn.textContent = state.enabled ? "Disable" : "Enable";
  relapseCountEl.textContent = String(state.relapseCount);
  todayCountEl.textContent = String(state.todayCount);
  totalBlockedEl.textContent = String(state.blockCount);
  tick();
}

function tick() {
  if (!currentState) return;

  var best = currentState.bestStreak;

  if (!currentState.lastAttempt) {
    streakTimer.textContent = "—";
    if (!currentState.enabled) {
      streakSub.textContent = "tracking paused while disabled";
    } else if (currentState.relapseCount > 0) {
      streakSub.textContent = "streak reset — starting fresh";
    } else {
      streakSub.textContent = "no relapse attempts yet. keep it clean!";
    }
    progressFill.style.width = "0%";
    progressLabel.textContent = "Next milestone: 1 hour";
  } else {
    var elapsed = Date.now() - currentState.lastAttempt;
    var progress = PureBrowseStreak.milestoneProgress(elapsed);

    streakTimer.textContent = PureBrowseStreak.formatDuration(elapsed);
    streakSub.textContent = "since last relapse attempt";
    progressFill.style.width = progress.percent.toFixed(1) + "%";
    progressLabel.textContent =
      "Next milestone: " + progress.nextLabel + " (" + progress.percent.toFixed(0) + "%)";

    if (elapsed > best) best = elapsed;
  }

  bestStreakEl.textContent = best > 0
    ? PureBrowseStreak.formatDuration(best)
    : "—";
}

function startTicker() {
  if (ticker) clearInterval(ticker);
  ticker = setInterval(tick, 1000);
}

function refresh() {
  return browser.runtime.sendMessage({ type: "getState" }).then(render);
}

toggleBtn.addEventListener("click", function () {
  browser.runtime.sendMessage({ type: "getState" }).then(function (state) {
    return browser.runtime.sendMessage({
      type: "setEnabled",
      enabled: !state.enabled
    });
  }).then(render);
});

resetBtn.addEventListener("click", function () {
  browser.runtime.sendMessage({ type: "reset" }).then(render);
});

document.getElementById("calmBtn").addEventListener("click", function () {
  browser.tabs.create({ url: browser.runtime.getURL("background/healthy.html") });
});

document.getElementById("dailyQuote").textContent = PureBrowseQuotes.pickDaily();
document.getElementById("listCount").textContent =
  String(PureBrowseBlocklist.BLOCKED_DOMAINS.length);

refresh();
startTicker();
