#!/usr/bin/env node
/**
 * Rasterize public/logo.svg into PNG/ICO assets (requires cairosvg + Pillow).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const SVG = path.join(PUBLIC, 'logo.svg');

function cairosvg(out, size) {
  execFileSync(
    'python3',
    [
      '-c',
      `import cairosvg; cairosvg.svg2png(url=${JSON.stringify(SVG)}, write_to=${JSON.stringify(out)}, output_width=${size}, output_height=${size})`,
    ],
    { stdio: 'inherit' },
  );
}

function writeFaviconIco(png32, icoPath) {
  execFileSync(
    'python3',
    [
      '-c',
      `
from PIL import Image
import sys
src = Image.open(sys.argv[1]).convert('RGBA')
sizes = [(16, 16), (32, 32), (48, 48)]
imgs = [src.resize(s, Image.Resampling.LANCZOS) for s in sizes]
imgs[0].save(sys.argv[2], format='ICO', sizes=[(i.width, i.height) for i in imgs], append_images=imgs[1:])
`,
      png32,
      icoPath,
    ],
    { stdio: 'inherit' },
  );
}

if (!fs.existsSync(SVG)) {
  console.error('Missing', SVG);
  process.exit(1);
}

const targets = [
  ['logo-512.png', 512],
  ['logo-192.png', 192],
  ['apple-touch-icon.png', 180],
];

for (const [name, size] of targets) {
  cairosvg(path.join(PUBLIC, name), size);
}

const favicon32 = path.join(PUBLIC, '.favicon-32.png');
cairosvg(favicon32, 32);
writeFaviconIco(favicon32, path.join(PUBLIC, 'favicon.ico'));
fs.unlinkSync(favicon32);

const manifest = {
  name: 'Free Currency Converter',
  short_name: 'FX Convert',
  icons: [
    { src: '/logo-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
  theme_color: '#0d0d14',
  background_color: '#0d0d14',
  display: 'standalone',
  start_url: '/',
};
fs.writeFileSync(path.join(PUBLIC, 'site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);

console.log('Logo assets written to public/');