(function (root) {
  "use strict";

  var HOUR = 60 * 60 * 1000;
  var DAY = 24 * HOUR;

  var MILESTONES = [
    { ms: HOUR, label: "1 hour" },
    { ms: 6 * HOUR, label: "6 hours" },
    { ms: 12 * HOUR, label: "12 hours" },
    { ms: DAY, label: "1 day" },
    { ms: 3 * DAY, label: "3 days" },
    { ms: 7 * DAY, label: "1 week" },
    { ms: 14 * DAY, label: "2 weeks" },
    { ms: 30 * DAY, label: "1 month" },
    { ms: 60 * DAY, label: "2 months" },
    { ms: 90 * DAY, label: "3 months" }
  ];

  function formatDuration(ms) {
    if (ms < 0) ms = 0;
    var totalSec = Math.floor(ms / 1000);
    var days = Math.floor(totalSec / 86400);
    var hours = Math.floor((totalSec % 86400) / 3600);
    var minutes = Math.floor((totalSec % 3600) / 60);
    var seconds = totalSec % 60;

    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    if (days > 0) return days + "d " + pad(hours) + "h " + pad(minutes) + "m";
    if (hours > 0) return hours + "h " + pad(minutes) + "m " + pad(seconds) + "s";
    return minutes + "m " + pad(seconds) + "s";
  }

  function milestoneProgress(elapsedMs) {
    if (elapsedMs < 0) elapsedMs = 0;

    var prevMs = 0;
    for (var i = 0; i < MILESTONES.length; i++) {
      if (elapsedMs < MILESTONES[i].ms) {
        var span = MILESTONES[i].ms - prevMs;
        var percent = span > 0 ? ((elapsedMs - prevMs) / span) * 100 : 0;
        return {
          percent: Math.min(100, Math.max(0, percent)),
          nextLabel: MILESTONES[i].label,
          reachedLabel: i === 0 ? "just started" : MILESTONES[i - 1].label
        };
      }
      prevMs = MILESTONES[i].ms;
    }

    return {
      percent: 100,
      nextLabel: "3 months — you're unstoppable!",
      reachedLabel: "3 months"
    };
  }

  root.PureBrowseStreak = {
    MILESTONES: MILESTONES,
    formatDuration: formatDuration,
    milestoneProgress: milestoneProgress
  };
})(typeof self !== "undefined" ? self : this);
