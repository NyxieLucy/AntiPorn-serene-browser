"use strict";

(function () {
  if (!PureBrowseBlocklist) return;

  function hideElement(el) {
    el.style.setProperty("display", "none", "important");
    el.setAttribute("data-purebrowse", "hidden");
  }

  function checkFrame(frame) {
    var src = frame.getAttribute("src");
    if (!src) return;
    var abs;
    try {
      abs = new URL(src, location.href).href;
    } catch (e) {
      return;
    }
    if (PureBrowseBlocklist.isBlockedUrl(abs)) {
      hideElement(frame);
    }
  }

  function checkMedia(el) {
    var src = el.currentSrc || el.getAttribute("src");
    if (!src) return;
    var abs;
    try {
      abs = new URL(src, location.href).href;
    } catch (e) {
      return;
    }
    if (PureBrowseBlocklist.isBlockedUrl(abs)) {
      hideElement(el);
    }
  }

  function scan(root) {
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.tagName === "IFRAME") checkFrame(root);
    if (root.tagName === "VIDEO" || root.tagName === "AUDIO" || root.tagName === "IMG") {
      checkMedia(root);
    }
    root.querySelectorAll("iframe, video, audio, img").forEach(function (el) {
      if (el.tagName === "IFRAME") checkFrame(el);
      else checkMedia(el);
    });
  }

  function startObserver() {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType === Node.ELEMENT_NODE) scan(node);
        });
        if (mutation.type === "attributes" && mutation.target.nodeType === Node.ELEMENT_NODE) {
          scan(mutation.target);
        }
      });
    });

    observer.observe(document.documentElement || document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"]
    });
  }

  if (document.documentElement) {
    scan(document.documentElement);
    startObserver();
  } else {
    document.addEventListener("DOMContentLoaded", function () {
      scan(document.documentElement);
      startObserver();
    });
  }
})();
