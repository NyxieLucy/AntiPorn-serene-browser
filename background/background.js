"use strict";

var BLOCKED_PAGE = browser.runtime.getURL("background/blocked.html");

var state = {
  enabled: true,
  blockCount: 0,
  todayCount: 0,
  todayDate: "",
  lastAttempt: 0,
  bestStreak: 0,
  relapseCount: 0,
  prevStreak: 0,
  newBest: false
};

var filter = {
  urls: ["<all_urls>"],
  types: ["main_frame", "sub_frame", "script", "xmlhttprequest", "media", "image"]
};

function todayKey() {
  var now = new Date();
  return now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
}

function rolloverToday() {
  var key = todayKey();
  if (state.todayDate !== key) {
    state.todayDate = key;
    state.todayCount = 0;
    return true;
  }
  return false;
}

function loadState() {
  return browser.storage.local
    .get({
      enabled: true,
      blockCount: 0,
      todayCount: 0,
      todayDate: "",
      lastAttempt: 0,
      bestStreak: 0,
      relapseCount: 0,
      prevStreak: 0,
      newBest: false
    })
    .then(function (stored) {
      state.enabled = stored.enabled;
      state.blockCount = stored.blockCount;
      state.todayCount = stored.todayCount;
      state.todayDate = stored.todayDate;
      state.lastAttempt = stored.lastAttempt;
      state.bestStreak = stored.bestStreak;
      state.relapseCount = stored.relapseCount;
      state.prevStreak = stored.prevStreak;
      state.newBest = stored.newBest;

      var dirty = rolloverToday();
      if (state.enabled && state.lastAttempt === 0) {
        state.lastAttempt = Date.now();
        dirty = true;
      }
      if (dirty) {
        return saveState();
      }
    });
}

function saveState() {
  return browser.storage.local.set({
    enabled: state.enabled,
    blockCount: state.blockCount,
    todayCount: state.todayCount,
    todayDate: state.todayDate,
    lastAttempt: state.lastAttempt,
    bestStreak: state.bestStreak,
    relapseCount: state.relapseCount,
    prevStreak: state.prevStreak,
    newBest: state.newBest
  });
}

var lastSafeUrl = {};

function handleRequest(details) {
  if (!state.enabled) {
    return {};
  }

  var blocked = PureBrowseBlocklist.isBlockedUrl(details.url);

  if (details.type === "main_frame" && !blocked) {
    if (details.tabId >= 0 && /^https?:/i.test(details.url)) {
      lastSafeUrl[details.tabId] = details.url;
    }
    return {};
  }

  if (!blocked) {
    return {};
  }

  if (details.type !== "main_frame") {
    return { cancel: true };
  }

  rolloverToday();
  state.blockCount += 1;
  state.todayCount += 1;

  var now = Date.now();
  if (state.lastAttempt > 0) {
    state.prevStreak = now - state.lastAttempt;
    if (state.prevStreak > state.bestStreak) {
      state.bestStreak = state.prevStreak;
      state.newBest = true;
    } else {
      state.newBest = false;
    }
  } else {
    state.prevStreak = 0;
    state.newBest = false;
  }
  state.lastAttempt = now;
  state.relapseCount += 1;

  return saveState().then(function () {
    return {
      redirectUrl:
        BLOCKED_PAGE +
        "?url=" + encodeURIComponent(details.url) +
        "&tabId=" + details.tabId
    };
  });
}

var stateReady = loadState().catch(function () {});

browser.webRequest.onBeforeRequest.addListener(
  function (details) {
    return stateReady.then(function () {
      return handleRequest(details);
    });
  },
  filter,
  ["blocking"]
);

browser.storage.onChanged.addListener(function (changes, area) {
  if (area !== "local") return;
  var fields = ["enabled", "blockCount", "todayCount", "todayDate", "lastAttempt", "bestStreak", "relapseCount", "prevStreak", "newBest"];
  fields.forEach(function (field) {
    if (changes[field]) state[field] = changes[field].newValue;
  });
});

function snapshot() {
  if (rolloverToday()) {
    saveState().catch(function () {});
  }
  return {
    enabled: state.enabled,
    blockCount: state.blockCount,
    todayCount: state.todayCount,
    lastAttempt: state.lastAttempt,
    bestStreak: state.bestStreak,
    relapseCount: state.relapseCount,
    prevStreak: state.prevStreak,
    newBest: state.newBest
  };
}

function handleMessage(message) {
  if (message.type === "getState") {
    return snapshot();
  }

  if (message.type === "getSafeUrl") {
    var safe = message.tabId >= 0 ? lastSafeUrl[message.tabId] : null;
    return { url: safe || null };
  }

  if (message.type === "setEnabled") {
    var want = !!message.enabled;
    if (state.enabled && !want) {
      if (state.lastAttempt > 0) {
        var streak = Date.now() - state.lastAttempt;
        state.prevStreak = streak;
        if (streak > state.bestStreak) {
          state.bestStreak = streak;
        }
      }
      state.lastAttempt = 0;
      state.newBest = false;
    } else if (!state.enabled && want && state.lastAttempt === 0) {
      state.lastAttempt = Date.now();
    }
    state.enabled = want;
    return saveState().then(snapshot);
  }

  if (message.type === "reset") {
    state.todayDate = todayKey();
    state.todayCount = 0;
    state.prevStreak = 0;
    state.newBest = false;
    state.lastAttempt = state.enabled ? Date.now() : 0;
    return saveState().then(snapshot);
  }

  return null;
}

browser.runtime.onMessage.addListener(function (message) {
  return stateReady.then(function () {
    return handleMessage(message);
  });
});

browser.tabs.onRemoved.addListener(function (tabId) {
  delete lastSafeUrl[tabId];
});
