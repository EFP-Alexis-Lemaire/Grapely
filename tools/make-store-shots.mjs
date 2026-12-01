// ============================================================
// Rovinna — Générateur de visuels App Store (6,9" : 1320 x 2868)
// Usage : dépose les captures brutes dans assets/store/raw/
//   (shot-home.png, shot-lesson.png, shot-tasting.png,
//    shot-memo.png, shot-sommelier.png)
// puis : node tools/make-store-shots.mjs
// Sorties : assets/store/01-accueil.png ... 05-sommelier.png
// ============================================================
import fs from 'node:fs';
import sharp from 'file:///C:/Users/Alexis/AppData/Local/Temp/opencode/node_modules/sharp/dist/index.mjs';

const RAW = 'C:/Users/Alexis/Desktop/vinea/assets/store/raw';
const OUT = 'C:/Users/Alexis/Desktop/vinea/assets/store';
const FRAG = 'C:/Users/Alexis/AppData/Local/Temp/opencode/goutte-body.svg';

const W = 1320;
const H = 2868;

const frag = fs.readFileSync(FRAG, 'utf8');
const defs = (frag.match(/<defs>[\s\S]*?<\/defs>/) || [''])[0];
const shapes = frag
  .replace(/<defs>[\s\S]*?<\/defs>/, '')
  .replace(/<\/?g[^>]*>/g, '')
  .trim();
const goutte = (s, x, y) =>
  `<g transform="translate(${x},${y}) scale(${s / 120})">${shapes}</g>`;

const SHOTS = [
  {
    file: 'shot-home.png',
    out: '01-accueil.png',
    kicker: 'APPRENDRE',
    title: 'Le vin, pas à pas,\nà ton rythme',
    sub: '26 régions · Leçons, examens & badges',
    bg1: '#FBF7F4',
    bg2: '#F3E4E6',
    accent: '#8B0030',
  },
  {
    file: 'shot-lesson.png',
    out: '02-lecon.png',
    kicker: 'JOUER',
    title: 'Des quiz qui donnent\nsoif d\u2019apprendre',
    sub: 'QCM, cartes, blind-tests · +XP à chaque win',
    bg1: '#FBF7F4',
    bg2: '#EFE6F2',
    accent: '#6B4C9A',
  },
  {
    file: 'shot-community.png',
    out: '03-communaute.png',
    kicker: 'PARTAGER',
    title: 'Défie tes amis,\nmontre tes bouteilles',
    sub: 'Mur, mentions & badges entre amis',
    bg1: '#1A0008',
    bg2: '#4A0018',
    accent: '#C0A060',
    dark: true,
  },
  {
    file: 'shot-memo.png',
    out: '04-memos.png',
    kicker: 'MÉMORISER',
    title: 'La répétition qui\nrentre toute seule',
    sub: 'Fiches intelligentes · 10 cartes par jour',
    bg1: '#FBF7F4',
    bg2: '#E9F3EA',
    accent: '#2E7D32',
  },
  {
    file: 'shot-sommelier.png',
    out: '05-sommelier.png',
    kicker: 'QUESTION ?',
    title: 'Ton sommelier IA,\n24h/24',
    sub: 'Accords mets-vins · Cave · Cadeaux',
    bg1: '#FBF7F4',
    bg2: '#FBEEDF',
    accent: '#B25E09',
  },
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

async function build(cfg) {
  const src = `${RAW}/${cfg.file}`;
  if (!fs.existsSync(src)) {
    console.log('skip (manquant):', cfg.file);
    return;
  }
  const meta = await sharp(src).metadata();
  const maxPhoneH = H - 900;
  let phoneH = Math.round((980 * meta.height) / meta.width);
  if (phoneH > maxPhoneH) phoneH = maxPhoneH;
  const phoneW = Math.round((phoneH * meta.width) / meta.height);
  const phoneX = Math.round((W - phoneW) / 2);
  const phoneY = H - phoneH - 130;
  const shotBuf = await sharp(src).resize(phoneW, phoneH).png().toBuffer();
  const shotB64 = shotBuf.toString('base64');

  const fg = cfg.dark ? '#F5E6C8' : '#1A0008';
  const sub = cfg.dark ? '#C9A96A' : '#6E5A5E';
  const lines = cfg.title.split('\n');

  const svg =
`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="${cfg.bg1}"/>
<stop offset="100%" stop-color="${cfg.bg2}"/>
</linearGradient>
<clipPath id="phone"><rect x="${phoneX}" y="${phoneY}" width="${phoneW}" height="${phoneH}" rx="96"/></clipPath>
${defs}
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<text x="90" y="330" font-family="Arial, sans-serif" font-size="44" font-weight="bold" letter-spacing="8" fill="${cfg.accent}">${esc(cfg.kicker)}</text>
${lines.map((l, i) => `<text x="88" y="${430 + i * 108}" font-family="Georgia, 'Times New Roman', serif" font-size="88" fill="${fg}">${esc(l)}</text>`).join('')}
<text x="90" y="${430 + lines.length * 108}" font-family="Arial, sans-serif" font-size="42" fill="${sub}">${esc(cfg.sub)}</text>
<g transform="translate(1080,150) scale(1.5) translate(-60,-60)">${shapes}</g>
<rect x="${phoneX}" y="${phoneY}" width="${phoneW}" height="${phoneH}" rx="96" fill="none" stroke="${cfg.accent}" stroke-opacity="0.35" stroke-width="6"/>
<image href="data:image/png;base64,${shotB64}" x="${phoneX}" y="${phoneY}" width="${phoneW}" height="${phoneH}" clip-path="url(#phone)" preserveAspectRatio="xMidYMid slice"/>
<rect x="${phoneX}" y="${phoneY}" width="${phoneW}" height="${phoneH}" rx="96" fill="none" stroke="#000000" stroke-opacity="0.12" stroke-width="3"/>
<text x="${W / 2}" y="${H - 48}" font-family="Georgia, serif" font-size="40" font-style="italic" fill="${sub}" text-anchor="middle">Rovinna · Découvre le vin, défie tes amis</text>
</svg>`;

  await sharp(Buffer.from(svg)).png().toFile(`${OUT}/${cfg.out}`);
  console.log('ok:', cfg.out);
}

fs.mkdirSync(OUT, { recursive: true });
for (const cfg of SHOTS) await build(cfg);
console.log('done');
