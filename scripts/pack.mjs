import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const version = manifest.version;

const runtimeEntries = [
  'manifest.json',
  'background.js',
  'popup.html',
  'popup.css',
  'popup.js',
  '_locales',
  'data',
  'lib',
  'icons',
];

for (const entry of runtimeEntries) {
  if (!fs.existsSync(path.join(root, entry))) {
    throw new Error(`Missing runtime entry: ${entry}`);
  }
}

const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const zipName = `scada-codec-extension-v${version}.zip`;
const zipPath = path.join(distDir, zipName);
fs.rmSync(zipPath, { force: true });

execFileSync('zip', ['-rq', zipPath, ...runtimeEntries], { cwd: root, stdio: 'inherit' });
console.log(`[ok] Built ${path.relative(root, zipPath)} (manifest v${version})`);
