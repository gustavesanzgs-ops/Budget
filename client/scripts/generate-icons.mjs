import sharp from 'sharp';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');
const svgBuffer = readFileSync(path.join(publicDir, 'favicon.svg'));

const BRAND = '#4f46e5';
const WHITE = '#ffffff';

async function makeIcon({ file, size, background, iconScale }) {
  const iconSize = Math.round(size * iconScale);
  const icon = await sharp(svgBuffer, { density: 1200 })
    .resize(iconSize, iconSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background,
    },
  })
    .composite([{ input: icon, gravity: 'center' }])
    .png()
    .toFile(path.join(publicDir, file));

  console.log(`wrote ${file}`);
}

await makeIcon({ file: 'icon-192.png', size: 192, background: WHITE, iconScale: 0.72 });
await makeIcon({ file: 'icon-512.png', size: 512, background: WHITE, iconScale: 0.72 });
await makeIcon({ file: 'icon-maskable-512.png', size: 512, background: BRAND, iconScale: 0.5 });
await makeIcon({ file: 'apple-touch-icon.png', size: 180, background: WHITE, iconScale: 0.72 });

console.log('done');
