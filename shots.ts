// Captures the four demo scenes at 1280x800 with headless Chromium into screenshots/.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const chrome = join(process.env.HOME ?? '', '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const outDir = join(here, 'screenshots');
mkdirSync(outDir, { recursive: true });

const scenes: [string, string][] = [
  ['01-cover.png', '1'],
  ['02-pump-dial.png', '2'],
  ['03-parrot-loft.png', '3'],
  ['04-vault-ending.png', '4'],
];
for (const [file, scene] of scenes) {
  const url = `file://${join(here, 'game/index.html')}?demo=1&scene=${scene}`;
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files',
    '--window-size=1280,800', '--virtual-time-budget=4000',
    `--screenshot=${join(outDir, file)}`, url,
  ], { stdio: 'inherit' });
  console.log(`shot ${file} (scene ${scene})`);
}
