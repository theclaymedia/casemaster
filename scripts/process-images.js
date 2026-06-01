// Strip backgrounds from product photos + extract clean logo from the brand banner.
// Run with: node scripts/process-images.js
const sharp = require("sharp");
const fs = require("fs/promises");
const path = require("path");

const IMG_DIR = path.join(__dirname, "..", "assets", "images");

const PRODUCTS = [
  "cue-qvault-2butt.jpg",
  "cue-qvault-1butt.jpg",
  "cue-parallax-black.jpg",
  "cue-parallax-blue.jpg",
  "cue-parallax-green.jpg",
  "dart-ternion.jpg",
  "dart-accolade.jpg",
  "dart-pro-leatherette.jpg",
  "dart-classic-nylon.jpg",
  "dart-plazma-pro.jpg",
];

// Knock out near-white pixels. Anti-aliased edge: pixels darker than `solid`
// remain opaque; pixels between `solid` and `cutoff` get a graduated alpha.
async function removeWhite(input, output, { cutoff = 248, solid = 225 } = {}) {
  const img = sharp(input).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);
  const range = cutoff - solid;
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i], g = out[i + 1], b = out[i + 2];
    const lightness = Math.min(r, g, b);
    if (lightness >= cutoff) {
      out[i + 3] = 0;
    } else if (lightness > solid) {
      const t = (lightness - solid) / range;
      out[i + 3] = Math.round((1 - t) * 255);
    }
  }
  await sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(output);
}

// Mirror of removeWhite but for near-black pixels (used for logo extraction).
async function removeBlack(input, output, { cutoff = 30, solid = 70 } = {}) {
  const img = sharp(input).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);
  const range = solid - cutoff;
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i], g = out[i + 1], b = out[i + 2];
    const lightness = Math.max(r, g, b);
    if (lightness <= cutoff) {
      out[i + 3] = 0;
    } else if (lightness < solid) {
      const t = (lightness - cutoff) / range;
      out[i + 3] = Math.round(t * 255);
    }
  }
  await sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(output);
}

async function main() {
  // 1) Product photos → transparent PNGs
  for (const file of PRODUCTS) {
    const inp = path.join(IMG_DIR, file);
    const out = path.join(IMG_DIR, file.replace(/\.jpg$/, ".png"));
    await removeWhite(inp, out);
    console.log("  ✓", path.basename(out));
  }

  // 2) Logo extraction — crop the right-hand wordmark from the 2560x1080 banner,
  //    then knock out the black background.
  const banner = path.join(IMG_DIR, "casemaster-banner.png");
  const logoCropped = path.join(IMG_DIR, "_logo-cropped.png");
  const logoFinal = path.join(IMG_DIR, "casemaster-logo.png");

  await sharp(banner)
    .extract({ left: 1540, top: 420, width: 800, height: 240 })
    .toFile(logoCropped);
  await removeBlack(logoCropped, logoFinal);
  await fs.unlink(logoCropped);
  console.log("  ✓ casemaster-logo.png (extracted from banner)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
