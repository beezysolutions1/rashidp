// Builds the favicon set. Two looks are available — set MODE and run `npm run favicons`:
//   "photo"    – a square crop of assets/portrait.jpg, grayscale + contrast like the site's photos
//   "monogram" – white Cormorant Garamond "R" outline on black
//                (public/favicon.svg = bold cut for tabs, assets/app-icon.svg = medium cut for large icons)
// The generated files are committed.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const MODE = "monogram";
const PHOTO = {
  file: "assets/portrait.jpg",
  crop: { left: 460, top: 160, width: 580, height: 580 },      // head & shoulders, for large icons
  tightCrop: { left: 560, top: 300, width: 360, height: 360 }, // face only, so it still reads at 16–48px
};

const photo = (size) =>
  sharp(PHOTO.file).extract(size <= 48 ? PHOTO.tightCrop : PHOTO.crop)
    .grayscale().linear(1.25, -32) // matches .mono-img (grayscale, contrast 125%)
    .resize(size, size, { kernel: "lanczos3" }).sharpen(size <= 48 ? { sigma: 0.6 } : undefined)
    .toColourspace("b-w") // single grey channel: same look, much smaller files
    .png({ compressionLevel: 9 }).toBuffer();
const vector = (src, size) => sharp(src, { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const small = (s) => (MODE === "photo" ? photo(s) : vector("public/favicon.svg", s)); // tab sizes
const large = (s) => (MODE === "photo" ? photo(s) : vector("assets/app-icon.svg", s)); // home-screen sizes

// favicon.ico holding 16, 32 and 48px PNGs (ICO allows embedded PNG images).
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(small));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1);            // width, height
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6); // planes, bits per pixel
  header.writeUInt32LE(images[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...images]));
writeFileSync("public/favicon-32.png", await small(32));
writeFileSync("public/apple-touch-icon.png", await large(180));
writeFileSync("public/icon-192.png", await large(192));
writeFileSync("public/icon-512.png", await large(512));
console.log(`[favicons] mode=${MODE}: favicon.ico (16/32/48), favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png`);
