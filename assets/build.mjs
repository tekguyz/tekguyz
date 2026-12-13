// Builds the SVG images for the tekguyz/tekguyz profile README.
// Usage: node build.mjs <path to tekguyz-one> <output assets dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [, , one, out] = process.argv;
mkdirSync(out, { recursive: true });

// Live brand values (tekguyz-one brand/media lockups and the current README stripe).
const C = {
  ink: '#111111',
  paper: '#FFFFFF',
  wordOnInk: '#F5F5F5',
  connector: '#7B8291',
  muteOnInk: '#B4B8C0',
  muteOnPaper: '#43474F',
  blue: '#3B6FE0',
  violet: '#7C6FE0',
  amber: '#F2A93C',
  teal: '#2FA679',
};
const FONT = "Geist, Inter, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

// The outlined Geist 800 wordmark, taken from the brand lockup so no font is needed.
const wordPath = (file) => readFileSync(join(one, 'brand/media', file), 'utf8').match(/<path[^>]*d="([^"]+)"/)[1];
const WORD = wordPath('lockup-universal-ink.svg');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const write = (name, svg) => writeFileSync(join(out, name), svg.trim() + '\n');

function mark(cx, cy, s) {
  // Connected Nodes: four dots in a diamond, joined by hairlines. Source grid is 64 units.
  const p = (x, y) => [cx + (x - 32) * s, cy + (y - 32) * s];
  const [t, r, b, l] = [p(32, 12), p(52, 32), p(32, 52), p(12, 32)];
  const line = (a, z) => `<line x1="${a[0]}" y1="${a[1]}" x2="${z[0]}" y2="${z[1]}" stroke="${C.connector}" stroke-width="${2 * s}"/>`;
  const dot = (a, fill) => `<circle cx="${a[0]}" cy="${a[1]}" r="${7 * s}" fill="${fill}"/>`;
  return [line(t, l), line(t, r), line(l, b), line(r, b), dot(t, C.blue), dot(r, C.violet), dot(b, C.amber), dot(l, C.teal)].join('\n  ');
}

function stripe(y, w, h) {
  const q = w / 4;
  return [C.blue, C.violet, C.amber, C.teal].map((c, i) => `<rect x="${i * q}" y="${y}" width="${q}" height="${h}" fill="${c}"/>`).join('\n  ');
}

// Header banner. It is always the opposite ground of the page it sits on.
function banner(ground) {
  const onInk = ground === 'ink';
  const bg = onInk ? C.ink : C.paper;
  const fg = onInk ? C.wordOnInk : C.ink;
  const soft = onInk ? C.muteOnInk : C.muteOnPaper;
  const W = 1280, H = 400;
  // Wordmark path spans x 92..310.7, y 15.4..48.6 in lockup units.
  const ws = 2.6;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">TEKGUYZ. We build tech that actually works.</title>
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <g transform="translate(${80 - 92 * ws} ${92 - 15.4 * ws}) scale(${ws})"><path fill="${fg}" d="${WORD}"/></g>
  <text x="80" y="256" font-family="${FONT}" font-size="44" font-weight="600" fill="${fg}" textLength="660" lengthAdjust="spacing">We build tech that actually works.</text>
  <text x="80" y="306" font-family="${FONT}" font-size="26" font-weight="400" fill="${soft}" textLength="452" lengthAdjust="spacing">South Florida, remote nationwide</text>
  ${mark(1040, 190, 5)}
  ${stripe(H - 14, W, 14)}
</svg>`;
}

// One flat field per Solution, in its own color, name in ink.
function field(name, color) {
  const W = 880, H = 72;
  const len = Math.round(name.length * 17.2);
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">${esc(name)}</title>
  <rect width="${W}" height="${H}" fill="${color}"/>
  <text x="28" y="47" font-family="${FONT}" font-size="30" font-weight="700" fill="${C.ink}" textLength="${len}" lengthAdjust="spacing">${esc(name)}</text>
</svg>`;
}

// Buttons: opposite ground of the page, never a Solution color.
function button(label, ground) {
  const onInk = ground === 'ink';
  const len = Math.round(label.length * 10.6);
  const W = len + 56, H = 52;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">${esc(label)}</title>
  <rect width="${W}" height="${H}" fill="${onInk ? C.ink : C.paper}"/>
  <text x="28" y="33" font-family="${FONT}" font-size="20" font-weight="600" fill="${onInk ? C.paper : C.ink}" textLength="${len}" lengthAdjust="spacing">${esc(label)}</text>
</svg>`;
}

// File names say which page they sit on: on-light for GitHub's light theme, on-dark for dark.
write('banner-on-light.svg', banner('ink'));
write('banner-on-dark.svg', banner('paper'));
for (const [slug, name, color] of [
  ['smart-operations', 'Smart Operations', C.blue],
  ['ai-voice-agents', 'AI Voice Agents', C.violet],
  ['business-systems', 'Business Systems', C.amber],
  ['custom-web-apps', 'Custom Web Apps', C.teal],
]) {
  write(`solution-${slug}.svg`, field(name, color));
  // A small dot in the Solution's color, to tag each build in the list.
  write(`dot-${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" role="img" aria-labelledby="t"><title id="t">${esc(name)}</title><circle cx="12" cy="12" r="10" fill="${color}"/></svg>`);
}
for (const [slug, label] of [
  ['site', 'Visit tekguyz.com'],
  ['builds', 'Open the live builds'],
  ['book', 'Book a free first conversation'],
]) {
  write(`button-${slug}-on-light.svg`, button(label, 'ink'));
  write(`button-${slug}-on-dark.svg`, button(label, 'paper'));
}
console.log('done');
