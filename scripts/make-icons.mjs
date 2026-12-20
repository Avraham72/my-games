// Makes the PNG app icons from public/icon.svg.
// - icon-192/512: as drawn (rounded corners), for browsers.
// - apple-touch-icon: a full square - iPhone rounds the corners itself and fills transparent corners with black.
// - icon-maskable-512: a full square with the drawing shrunk to 80%, so Android's circle/squircle mask doesn't cut it.
import { readFileSync } from "node:fs";
import sharp from "sharp";

const svg = readFileSync("public/icon.svg", "utf8");
// the background is the first <rect>; drop the rounded corners (of it and of any full-size layer on it) for the square versions
const square = svg.replace(/(<rect (?:class="shine" )?width="512" height="512") rx="112"/g, '$1 rx="0"');
const bg = /<rect width="512" height="512"[^>]*\/>/.exec(square)?.[0] ?? "";
const defs = /<defs>[\s\S]*?<\/defs>/.exec(svg)?.[0] ?? "";
// layers marked class="shine" stay full size on the background; class="frame" (an edge line) is left out, since
// Android's round mask would cut it
const shine = square.match(/<rect class="shine"[^>]*\/>/g)?.join("") ?? "";
const inner = square
  .replace(/<svg[^>]*>/, "")
  .replace("</svg>", "")
  .replace(defs, "")
  .replace(bg, "")
  .replace(/<rect class="(shine|frame)"[^>]*\/>/g, "");
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}${bg}${shine}<g transform="translate(51.2 51.2) scale(0.8)">${inner}</g></svg>`;

const out = [
  ["icon-192.png", svg, 192],
  ["icon-512.png", svg, 512],
  ["apple-touch-icon.png", square, 180],
  ["icon-maskable-512.png", maskable, 512],
];
for (const [file, src, size] of out) {
  await sharp(Buffer.from(src)).resize(size, size).flatten(file === "icon-192.png" || file === "icon-512.png" ? false : { background: "#ffffff" }).png().toFile(`public/${file}`);
  console.log("wrote public/" + file);
}
