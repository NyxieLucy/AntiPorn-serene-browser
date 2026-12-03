(function (root) {
  "use strict";

  var BLOCKED_DOMAINS = [
    "pornhub.com",
    "xvideos.com",
    "xnxx.com",
    "xhamster.com",
    "tube8.com",
    "redtube.com",
    "youporn.com",
    "spankbang.com",
    "beeg.com",
    "brazzers.com",
    "onlyfans.com",
    "chaturbate.com",
    "stripchat.com",
    "cam4.com",
    "livejasmin.com",
    "bongacams.com",
    "myfreecams.com",
    "flirt4free.com",
    "seeking.com",
    "ashleymadison.com",
    "motherless.com",
    "xvideos2.com",
    "youjizz.com",
    "drtuber.com",
    "eporner.com",
    "hclips.com",
    "tubegalore.com",
    "tnaflix.com",
    "fuq.com",
    "thumbzilla.com",
    "porntube.com",
    "spankwire.com",
    "efukt.com",
    "theync.com",
    "thisvid.com",
    "sharevideos.com",
    "youporn.xxx",
    "porndig.com",
    "porndoe.com",
    "porncore.net",
    "hanime.tv",
    "nhentai.net",
    "e621.net",
    "gelbooru.com",
    "rule34.xxx",
    "danbooru.donmai.us",
    "hitomi.la",
    "kemono.su",
    "coomer.su",
    "simpcity.su",
    "f95zone.to",
    "literotica.com",
    "sex.com",
    "epicporntube.com",
    "madthumbs.com",
    "porndict.com",
    "tushy.com",
    "blowpass.co",
    "team-skeet.com",
    "wankz.com",
    "realitykings.com"
  ];

  var KEYWORDS = [
    "porn",
    "xxx",
    "xnxx",
    "xvideos",
    "hentai",
    "nsfw",
    "onlyfans",
    "chaturbate",
    "redtube",
    "youporn",
    "xhamster",
    "brazzers",
    "camgirl",
    "camgirls",
    "livejasmin",
    "rule34",
    "nhentai"
  ];

  function normalizeHost(hostname) {
    if (!hostname) return "";
    return hostname.toLowerCase().replace(/^www\./, "");
  }

  function hostMatches(blocked, host) {
    if (host === blocked) return true;
    return host.length > blocked.length + 1 &&
      host.slice(-(blocked.length + 1)) === "." + blocked;
  }

  function hostHasKeyword(host) {
    var tokens = host.split(/[.-]/);
    for (var i = 0; i < tokens.length; i++) {
      for (var j = 0; j < KEYWORDS.length; j++) {
        if (tokens[i].indexOf(KEYWORDS[j]) !== -1) return true;
      }
    }
    return false;
  }

  function isBlockedUrl(url) {
    var parsed;
    try {
      parsed = new URL(url);
    } catch (e) {
      return false;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }

    var host = normalizeHost(parsed.hostname);
    if (!host) return false;

    for (var i = 0; i < BLOCKED_DOMAINS.length; i++) {
      if (hostMatches(BLOCKED_DOMAINS[i], host)) return true;
    }

    return hostHasKeyword(host);
  }

  root.PureBrowseBlocklist = {
    BLOCKED_DOMAINS: BLOCKED_DOMAINS,
    KEYWORDS: KEYWORDS,
    isBlockedUrl: isBlockedUrl,
    normalizeHost: normalizeHost,
    hostMatches: hostMatches,
    hostHasKeyword: hostHasKeyword
  };
})(typeof self !== "undefined" ? self : this);
