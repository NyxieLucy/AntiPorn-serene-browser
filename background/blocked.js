"use strict";

var quoteEl = document.getElementById("quote");
var streakTimer = document.getElementById("streakTimer");
var progressFill = document.getElementById("progressFill");
var progressLabel = document.getElementById("progressLabel");
var prevStreakEl = document.getElementById("prevStreak");
var bestStreakEl = document.getElementById("bestStreak");
var relapseCountEl = document.getElementById("relapseCount");
var todayCountEl = document.getElementById("todayCount");
var blockedUrlEl = document.getElementById("blockedUrl");
var backBtn = document.getElementById("backBtn");
var newBestEl = document.getElementById("newBest");
var newBestValueEl = document.getElementById("newBestValue");

var currentState = null;
var ticker = null;
var tabId = -1;

var params = new URLSearchParams(location.search);
var blockedUrl = params.get("url");
var parsedTabId = parseInt(params.get("tabId"), 10);
if (!Number.isNaN(parsedTabId)) {
  tabId = parsedTabId;
}
if (blockedUrl) {
  try {
    blockedUrlEl.textContent = "Attempted: " + new URL(blockedUrl).hostname;
  } catch (e) {
    blockedUrlEl.textContent = "";
  }
}

backBtn.addEventListener("click", function () {
  browser.runtime
    .sendMessage({ type: "getSafeUrl", tabId: tabId })
    .then(function (res) {
      var target = res && res.url ? res.url : "about:home";
      return browser.tabs.update(tabId >= 0 ? tabId : undefined, { url: target });
    })
    .catch(function () {
      browser.tabs.update(undefined, { url: "about:home" });
    });
});

var healthyBtn = document.getElementById("healthyBtn");
healthyBtn.addEventListener("click", function () {
  var target = browser.runtime.getURL("background/healthy.html") + "?tabId=" + tabId;
  browser.tabs.update(tabId >= 0 ? tabId : undefined, { url: target });
});

function tick() {
  if (!currentState || !currentState.lastAttempt) return;

  var elapsed = Date.now() - currentState.lastAttempt;
  var progress = PureBrowseStreak.milestoneProgress(elapsed);

  streakTimer.textContent = PureBrowseStreak.formatDuration(elapsed);
  progressFill.style.width = progress.percent.toFixed(1) + "%";
  progressLabel.textContent =
    "Next milestone: " + progress.nextLabel + " (" + progress.percent.toFixed(0) + "%)";
}

browser.runtime.sendMessage({ type: "getState" }).then(function (stored) {
  currentState = stored;

  prevStreakEl.textContent = stored.prevStreak > 0
    ? PureBrowseStreak.formatDuration(stored.prevStreak)
    : "—";
  bestStreakEl.textContent = stored.bestStreak > 0
    ? PureBrowseStreak.formatDuration(stored.bestStreak)
    : "—";
  relapseCountEl.textContent = String(stored.relapseCount);
  todayCountEl.textContent = String(stored.todayCount);

  if (stored.newBest && stored.prevStreak > 0) {
    newBestValueEl.textContent = PureBrowseStreak.formatDuration(stored.prevStreak);
    newBestEl.style.display = "block";
  }

  tick();
  ticker = setInterval(tick, 1000);
});

quoteEl.textContent = PureBrowseQuotes.pickRandom();
