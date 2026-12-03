(function (root) {
  "use strict";

  var QUOTES = [
    "Discipline is choosing between what you want now and what you want most.",
    "You are not your urges. You are the one who outlasts them.",
    "Every 'no' to distraction is a 'yes' to the life you actually want.",
    "The urge lasts a few minutes. The pride lasts all day.",
    "What you feed grows. Starve the habit, feed the goal.",
    "You didn't come this far to be defeated by a screen.",
    "Strength is a muscle. Every blocked click is a rep.",
    "Your future self is watching you right now through memories.",
    "Fall down seven times, stand up eight.",
    "One moment of weakness can't erase the progress you've made.",
    "Clarity lives on the other side of the urge. Ride it out.",
    "You are building something worth protecting.",
    "Don't count the days. Make the days count.",
    "The pain of discipline weighs ounces; the pain of regret weighs tons.",
    "You've already proven you can do hard things. This is just one more.",
    "Protect your attention like your life depends on it. In many ways, it does.",
    "A slip is not a fall. Keep going.",
    "Master yourself and you master the world.",
    "The strongest version of you is one decision away.",
    "Your energy is a limited budget. Spend it on what matters.",
    "The urge is a wave. It rises, crests, and it will pass.",
    "You are rewriting years of habit. Be patient, but be relentless.",
    "Every temptation resisted rewires your brain a little more.",
    "The struggle you're in today is developing the strength you need tomorrow.",
    "You don't have to be perfect. You just have to keep showing up.",
    "Freedom isn't the absence of temptation — it's victory over it.",
    "The screen can't give you what real life is waiting to.",
    "You are someone's inspiration. Act like it.",
    "A moment of courage saves you an hour of regret.",
    "Don't let a few seconds of impulse cost you months of progress.",
    "Your habits are voting for the person you want to become.",
    "There is a version of you on the other side of this that you'll be proud of.",
    "It gets easier. But only if you keep choosing the hard thing.",
    "You were made for more than a screen.",
    "Recovery isn't linear. Every day clean is a victory.",
    "The best revenge against addiction is a life well lived."
  ];

  function pickRandom() {
    return QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }

  function pickDaily() {
    var now = new Date();
    var seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    return QUOTES[seed % QUOTES.length];
  }

  root.PureBrowseQuotes = {
    QUOTES: QUOTES,
    pickRandom: pickRandom,
    pickDaily: pickDaily
  };
})(typeof self !== "undefined" ? self : this);
