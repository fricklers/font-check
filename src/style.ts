export const css = `
:host { all: initial !important; position: fixed !important; inset: 0 auto auto 0 !important; overflow: visible !important; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
button { all: unset; box-sizing: border-box; cursor: pointer; border-radius: 10px; }
button:hover { background: #ffffff1a; }
button:focus-visible { outline: 2px solid #a9c1ff; }
small { color: #a5a5ad; font-size: 12px; }
.exit, .tip, .card { position: fixed; color: #f5f5f7; background: #2c2c30; font: 14px/20px system-ui, sans-serif; box-shadow: 0 8px 32px #0000002e; }
.exit { top: 16px; right: 16px; padding: 8px 16px; border-radius: 999px; }
.exit:hover { background: #45454b; }
.tip { display: grid; padding: 8px 14px; border-radius: 14px; pointer-events: none; white-space: nowrap; }
.card { width: 320px; padding: 18px; border-radius: 22px; display: grid; grid-auto-rows: max-content; gap: 14px; max-height: calc(100vh - 16px); overflow: auto; overscroll-behavior: contain; }
.row { display: flex; justify-content: space-between; align-items: center; }
.name { font-size: 22px; line-height: 30px; overflow-wrap: anywhere; }
.close { width: 28px; height: 28px; text-align: center; border-radius: 50%; }
a { color: #a9c1ff; font-size: 13px; text-decoration: none; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 0 -8px; }
.value { display: grid; align-content: start; padding: 4px 8px; overflow-wrap: anywhere; }
.swatch { display: inline-block; width: 12px; height: 12px; margin-right: 6px; border-radius: 4px; vertical-align: -1px; box-shadow: 0 0 0 1px #ffffff59; }
.stack { grid-column: 1 / -1; }
.sample { padding: 12px 14px; border-radius: 14px; background: #ffffff12; font-size: 20px; line-height: 28px; overflow: hidden; white-space: nowrap; }
.css { padding: 6px 14px; background: #ffffff1f; }
.css:hover { background: #ffffff33; }
`;
