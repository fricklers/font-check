import { cp, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await Bun.build({
  entrypoints: ['src/background.ts', 'src/content.ts'],
  outdir: 'dist',
  target: 'browser',
  format: 'iife',
});
await cp('static', 'dist', { recursive: true });
console.log('Built dist/');
