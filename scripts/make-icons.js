// One-off generator for favicon.ico, apple-touch-icon.png and og-image.png.
// Usage: node scripts/make-icons.js scripts/logo-mark.png
// Outputs go to src/assets/ (favicon.ico to src/). Re-run only when the logo changes.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import site from "../src/_data/site.js";

const [markPath] = process.argv.slice(2);
if (!markPath) {
  console.error("Usage: node scripts/make-icons.js <logo-mark.png>");
  process.exit(1);
}

const assets = new URL("../src/assets/", import.meta.url);
const assetPath = (name) => fileURLToPath(new URL(name, assets));
const white = { r: 255, g: 255, b: 255, alpha: 1 };
const clear = { r: 0, g: 0, b: 0, alpha: 0 };

const squareMark = (size, padding, background) =>
  sharp(markPath)
    .resize(size - padding * 2, size - padding * 2, { fit: "contain", background: clear })
    .extend({ top: padding, bottom: padding, left: padding, right: padding, background })
    .png()
    .toBuffer();

// ICO container holding PNG images (supported by every current browser).
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

const icoSizes = [16, 32, 48];
const icoPngs = await Promise.all(icoSizes.map(async (size) => ({ size, data: await squareMark(size, 0, clear) })));
fs.writeFileSync(fileURLToPath(new URL("../src/favicon.ico", import.meta.url)), ico(icoPngs));

await sharp(await squareMark(180, 18, white)).toFile(assetPath("apple-touch-icon.png"));

// Social share image: logo on a white card over the brand color.
const logo = await sharp(assetPath("actq_logo.png")).resize({ width: 820 }).png().toBuffer();
const { height: logoH } = await sharp(logo).metadata();
const card = await sharp({ create: { width: 940, height: logoH + 120, channels: 4, background: white } })
  .composite([{ input: logo, top: 60, left: 60 }])
  .png()
  .toBuffer();
const text = Buffer.from(
  `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <text x="600" y="545" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="600" fill="#ffffff">Tax preparation · Accounting · Payroll · ${site.address.locality}, ${site.address.region}</text>
  </svg>`,
);
await sharp({ create: { width: 1200, height: 630, channels: 4, background: site.themeColor } })
  .composite([
    { input: card, top: Math.round((630 - (logoH + 120)) / 2) - 40, left: 130 },
    { input: text, top: 0, left: 0 },
  ])
  .png()
  .toFile(assetPath("og-image.png"));

console.log("Wrote favicon.ico, apple-touch-icon.png, og-image.png");
