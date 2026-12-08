import { createRequire } from "node:module";
import fs from "node:fs";
// Buat favicon + ikon PWA dari logo label harga + logo Tel-U.
// Pakai: node scripts/buat-ikon.mjs   (jalankan dari root project)
const root = process.cwd();
const require = createRequire(fs.realpathSync(root + "/node_modules/next/package.json"));
const sharp = require("sharp");

const RED = "#b5121b";
// Logo Tel-U dari user (latar putih, 267x388), ditaruh tegak di badan label harga.
const TELU = "data:image/png;base64," + fs.readFileSync(`${root}/scripts/aset/logo-telu.png`).toString("base64");
const ROT = -20;
// Label harga (tanda "barang dijual") dengan lubang tali di ujung dan logo Tel-U di badannya.
const tag = (s) => `
  <g transform="translate(244 262) scale(${s}) rotate(${ROT}) translate(-256 -256)">
    <path d="M96 256 L176 168 H408 V344 H176 Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
    <circle cx="150" cy="256" r="18" fill="${RED}"/>
    <g transform="translate(296 256) rotate(${-ROT})"><image href="${TELU}" x="-62" y="-90" width="124" height="180"/></g>
  </g>`;
const svg = ({ rx = 0, s = 1 }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="${RED}"/>${tag(s)}</svg>`;

const any = svg({ rx: 112, s: 0.92 });
const full = svg({ s: 0.92 });           // iOS memotong sudut sendiri
const maskable = svg({ s: 0.72 });       // muat di safe zone lingkaran 80%
const png = (src, n) => sharp(Buffer.from(src), { density: 300 }).resize(n, n).png().toBuffer();

fs.writeFileSync(`${root}/src/app/icon.svg`, any);
fs.writeFileSync(`${root}/public/icons/icon-192.png`, await png(any, 192));
fs.writeFileSync(`${root}/public/icons/icon-512.png`, await png(any, 512));
fs.writeFileSync(`${root}/public/icons/icon-maskable-512.png`, await png(maskable, 512));
fs.writeFileSync(`${root}/public/apple-touch-icon.png`, await png(full, 180));

// favicon.ico berisi PNG 16/32/48
const sizes = [16, 32, 48];
const imgs = await Promise.all(sizes.map((n) => png(any, n)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let off = head.length;
sizes.forEach((n, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(n, e); head.writeUInt8(n, e + 1); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(imgs[i].length, e + 8); head.writeUInt32LE(off, e + 12); off += imgs[i].length;
});
fs.writeFileSync(`${root}/src/app/favicon.ico`, Buffer.concat([head, ...imgs]));
console.log("ok");
