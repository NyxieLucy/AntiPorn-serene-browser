# AntiPorn: serenity

A calm, privacy-respecting adult-content blocker for Firefox. Built for people who want to take back their attention and keep a clear head, not just slam a door on a page.

[Install from Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/purebrowse-anti-porn/)

---

## Overview

AntiPorn: serenity blocks adult websites in real time and replaces them with a quieter destination: a short quote, a live streak counter, and a "calm space" with guided breathing, a quick-reset checklist, and better places to spend the next five minutes.

Everything runs locally in your browser. There are no accounts, no servers, no analytics, and no data collection.

## Features

- **Real-time blocking** across main pages, embedded frames, scripts, media, and XHR/image requests.
- **Curated blocklist** of 61 adult domains plus 17 keyword heuristics applied to hostnames.
- **A block screen that helps** instead of just scolding: motivational quotes, streak stats, and a one-click path to the calm space.
- **Calm space** with 4-7-8 breathing, a short action checklist, and a grid of genuinely better links (Wikipedia, Hacker News, Gutenberg, TED, and more).
- **Streak tracking**: current clean streak, best streak, total attempts, blocked today, and blocked total.
- **Popup controls**: enable/disable protection, reset today's count and the streak clock, open the calm space, and read a daily quote.
- **Local-only storage** using `browser.storage.local`. Nothing leaves the device.
- **No telemetry.** The extension declares `data_collection_permissions: none`.

## Install

### From Firefox Add-ons

Visit the listing and click **Add to Firefox**:

https://addons.mozilla.org/en-US/firefox/addon/purebrowse-anti-porn/

### Load temporarily for development

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on**.
3. Select `manifest.json` from this folder.

Temporary add-ons are removed when Firefox restarts. For a persistent install, use the Add-ons listing or a signed build.

### Package a `.zip` for signing

```bash
zip -r anti-porn-serenity.zip . -x '.git/*' '*.zip' '*.xpi' 'node_modules/*'
```

The repository already ignores packaged archives via `.gitignore`.

## How it works

1. `background/background.js` registers a blocking `webRequest.onBeforeRequest` listener.
2. Each request URL is checked by `shared/blocklist.js`:
   - Exact/subdomain matches against the curated domain list.
   - Keyword heuristics matched against hostname tokens (not URL paths), which keeps false positives low.
3. Blocked main pages are redirected to `background/blocked.html`, where the streak and stats are displayed.
4. Blocked subresources (frames, images, media, scripts, XHR) are cancelled outright.
5. A content script also hides any blocked iframes or media that still make it into the DOM.
6. State is persisted in `browser.storage.local`, so streaks survive reloads and restarts.

## Project structure

```
manifest.json            Extension manifest (Manifest V2, Firefox)
background/
  background.js          Request blocking, state, messaging
  blocked.html/.js       Block screen with streak stats
  healthy.html/.js       Calm space: breathing, checklist, links
content/
  content.js             Hides blocked embeds in the page
popup/
  popup.html/.js/.css    Toolbar popup and controls
shared/
  blocklist.js           Domains, keywords, URL matching
  quotes.js              Motivational quotes (daily + random)
  streak.js              Duration formatting and milestones
icons/                   Extension icons
```

## Privacy

- No network requests are made by the extension itself.
- No browsing history, URLs, or counters are transmitted anywhere.
- Blocking decisions happen entirely on-device.
- Statistics are stored only in your browser's local extension storage.

## Limitations

- The blocklist is curated and not exhaustive. New sites appear constantly; keyword heuristics help but are not perfect.
- Keyword matching is intentionally scoped to hostnames to avoid breaking legitimate pages, so it favors fewer false positives over catching every possible path-based name.
- A determined user can disable or remove the extension. It is a tool for support, not an unbreakable lock.
- This build targets Manifest V2, which Firefox still supports but is gradually moving away from.

## Contributing

Suggestions and pull requests are welcome, especially:

- Additional domains or keywords for the blocklist.
- False-positive reports for the hostname keyword matching.
- Bug reports with the Firefox version and steps to reproduce.

Please keep discussion and example links non-explicit when filing issues.

## License

MIT. See [LICENSE](LICENSE).
