import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const source = readFileSync(join(root, 'babis-v-rohliku.user.js'), 'utf8');
const version = source.match(/@version\s+(\S+)/)[1];
const code = source.replace(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\s*/, '');
const manifest = JSON.parse(readFileSync(join(root, 'extension/manifest.json'), 'utf8'));

const targets = {
  chrome: { minimum_chrome_version: '105' },
  firefox: {
    browser_specific_settings: {
      gecko: {
        id: 'babis-v-rohliku@babisvrohliku.cz',
        strict_min_version: '140.0',
        data_collection_permissions: { required: ['none'] },
      },
      gecko_android: { strict_min_version: '142.0' },
    },
  },
  safari: {},
};

for (const [name, extra] of Object.entries(targets)) {
  const dir = join(dist, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(root, 'extension/icons'), join(dir, 'icons'), { recursive: true });
  cpSync(join(root, 'LICENSE'), join(dir, 'LICENSE'));
  writeFileSync(join(dir, 'content.js'), code);
  writeFileSync(join(dir, 'manifest.json'), `${JSON.stringify({ ...manifest, version, ...extra }, null, 2)}\n`);
  if (name === 'safari') continue;
  const zip = join(dist, `babis-v-rohliku-${name}-${version}.zip`);
  rmSync(zip, { force: true });
  execFileSync('zip', ['-qrX', zip, '.'], { cwd: dir });
}
const project = join(root, 'safari/Babis v Rohliku/Babis v Rohliku.xcodeproj/project.xcproj');
const xcode = readFileSync(project, 'utf8');
const versioned = xcode.replace(/("MARKETING_VERSION": )"[^"]*"/g, `$1"${version}"`);
if (versioned !== xcode) writeFileSync(project, versioned);
console.log(`Built ${version} into dist/`);
