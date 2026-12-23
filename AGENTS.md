# Working on font-check

font-check is a small Chrome extension that shows which font a page uses. `README.md` explains what it does and where its answers can be wrong. This file covers what the code does not show.

## What good looks like

- **Small:** the whole extension is a few short files with no runtime dependencies, so anyone can read it before installing it. The best change is often the one that removes code.
- **Private:** it reaches a tab only after a click on its icon, stores nothing and sends nothing. The two permissions in `static/manifest.json` are enough for that, so check with the owner before adding a permission, a dependency or a network request.
- **Honest:** a wrong font name is worse than a missing feature, because nobody notices it. When a case cannot be measured reliably, the README says so.
- **A guest on the page:** pages are untrusted, so their text is added as text and never as HTML. The interface lives in a shadow root to keep page styles out, and leaving gives the page its clicks back.

Do what was asked. If you notice other work worth doing, list it at the end and leave it alone.

## Font detection

Chrome does not report which font it drew, so `src/content.ts` compares measurements against fallback fonts. Two choices there look like they could be simpler:

- Non-Latin letters have to differ from every fallback, while Latin needs only one. macOS picks a substitute font based on the font that failed, so a font without those letters can still look different from one fallback.
- The height and right edge of the letters are compared as well as the width, because many kanji fonts share the same width.

## Testing

There is one browser test on purpose. It walks through the main features: hover, click, copy, compare and exit. Extend it for a bug that was fixed or for something that would break without anyone noticing. Layout and rare cases do not need a check.

While working, run `bun run test:e2e` once for a code change. Run `bun run verify` once at the end. Skip benchmarks and repeat runs unless asked.

The test adds the built script to a page directly, so it does not cover the toolbar click in `src/background.ts`. After changing that file or the manifest, load `dist/` in Chromium and click the icon.

## Shipping

- A change to the extension bumps the version in both `package.json` and `static/manifest.json`. Docs and tests do not need a bump.
- `README.md` and its screenshots in `docs/` change together with the behavior they describe. Take screenshots on a made-up page.
- The repo is public, so names, local paths and private text stay out of code, screenshots and commits.
