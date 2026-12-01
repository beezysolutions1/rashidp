// Builds the favicon set from two source SVGs (white Cormorant Garamond "R" outline on black):
//   public/favicon.svg  – bold cut, readable at 16–48px (browser tabs, favicon.ico)
//   assets/app-icon.svg – medium cut, for large icons (home screens, Google results)
// Run with `npm run favicons` after changing either SVG; the outputs are committed.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const png = (src, size) => sharp(src, { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// favicon.ico holding 16, 32 and 48px PNGs (ICO allows embedded PNG images).
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png("public/favicon.svg", s)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1);        // width, height
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6); // planes, bits per pixel
  header.writeUInt32LE(images[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...images]));

writeFileSync("public/apple-touch-icon.png", await png("assets/app-icon.svg", 180));
writeFileSync("public/icon-192.png", await png("assets/app-icon.svg", 192));
writeFileSync("public/icon-512.png", await png("assets/app-icon.svg", 512));
console.log("[favicons] favicon.ico (16/32/48), apple-touch-icon.png, icon-192.png, icon-512.png");
