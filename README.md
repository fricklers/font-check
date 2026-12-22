# font-check

A small Chrome extension that shows which font a page uses.

![A card with the heading's font, size, line height, spacing, weight, color and font stack](docs/details.png)

## Install

1. Download or clone this repo, install [bun](https://bun.com) 1.5 or newer, then run `bun ci && bun run build`.
2. Open `chrome://extensions` and activate Developer mode.
3. Choose "Load unpacked" and select `dist/`.

After a code change, build again and press the reload icon on the extension card.

## Use

Click the toolbar icon, then point at text to see its font, size and weight. Click text for details, and click any value to copy it. Each click opens another card, so you can compare several. To leave, press "Exit font-check", Escape or the toolbar icon.

Hover for a quick look:

![A small tooltip under a heading that reads Fraunces, 46px, Semi Bold](docs/hover.png)

Click more than one text to compare:

![Two cards side by side, one for JetBrains Mono and one for Fraunces](docs/compare.png)

The font shown is the first one in the page's font stack that can draw the letters you point at. Chrome does not report this, so it is measured. Two cases can be wrong: text that mixes scripts, and non-Latin text drawn by the browser's default serif or monospace font. The Google Fonts link appears when the page loads that font with a Google Fonts `<link>`. Text inside embedded frames is not inspected. A `!` on the icon means Chrome does not allow extensions on that page.

The extension only gets access to a tab when you click its icon. It stores nothing and sends nothing.

## Checks

`bun run verify` formats, lints, type checks, tests and audits. The browser test needs `bunx playwright install chromium` once, and macOS, because it uses fonts that come with it. To fix formatting and lint findings, run `bun fmt && bun lint --fix`.

## Contributing

This project does not accept code contributions for now, so pull requests are off. You can report a problem as an issue, and you are welcome to fork it.

## License

MIT, see `LICENSE`.
