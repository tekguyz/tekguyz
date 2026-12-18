// Builds the SVG images for the tekguyz/tekguyz profile README.
// Usage: node build.mjs <path to tekguyz-one> <output assets dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [, , one, out] = process.argv;
mkdirSync(out, { recursive: true });

// Brand tokens from tekguyz-web/DESIGN.md and tekguyz-one/brand/design/DESIGN.md.
const C = {
  ground: '#eef0f2',
  ink: '#111418',
  ink2: '#4a515b',
  band2: '#a9b0b9',
  bandLine: '#2b3139',
  calls: '#f35b32',
  cal: '#ffc93d',
  paid: '#2fd59a',
  jobs: '#7c6bff',
};
const FONT = "'Mona Sans', ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

// Extract the outlined Mona Sans wide 850 wordmark shapes from tekguyz-one/brand/media.
function wordmarkInner(file) {
  const svg = readFileSync(join(one, 'brand/media', file), 'utf8');
  return svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>[\s\S]*$/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}
const WORD_ON_LIGHT = wordmarkInner('lockup-universal-ink.svg');
const WORD_ON_DARK = wordmarkInner('lockup-universal-white.svg');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const write = (name, svg) => writeFileSync(join(out, name), svg.trim() + '\n');

function stripe(y, w, h) {
  const q = w / 4;
  return [C.calls, C.cal, C.paid, C.jobs]
    .map((c, i) => `<rect x="${i * q}" y="${y}" width="${q}" height="${h}" fill="${c}"/>`)
    .join('\n    ');
}

// Header banner. Always dark ink (#111418) to match the brand's dark covers.
// On dark GitHub themes, add a subtle hairline border so it separates from the page.
function banner(theme) {
  const onDarkPage = theme === 'dark';
  const W = 1280;
  const H = 360;
  const clipId = `clip-${theme}`;
  const border = onDarkPage
    ? `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="13.5" fill="none" stroke="${C.bandLine}"/>`
    : '';
  // Wordmark viewBox is 752x124; scale 0.92 gives ~692x114.
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">TEKGUYZ. We build tech that actually works.</title>
  <defs>
    <clipPath id="${clipId}">
      <rect width="${W}" height="${H}" rx="14"/>
    </clipPath>
  </defs>
  <g clip-path="url(#${clipId})">
    <rect width="${W}" height="${H}" fill="${C.ink}"/>
    <g transform="translate(68 62) scale(0.92)">${WORD_ON_DARK}</g>
    <text x="80" y="240" font-family="${FONT}" font-size="40" font-weight="700" letter-spacing="-0.8" fill="${C.ground}">We build tech that actually works.</text>
    <text x="80" y="288" font-family="${FONT}" font-size="24" font-weight="400" fill="${C.band2}">South Florida, remote nationwide</text>
    ${stripe(H - 12, W, 12)}
  </g>
  ${border}
</svg>`;
}

// One flat field per problem, in its own color, name in ink.
function problemField(name, color) {
  const W = 880;
  const H = 72;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">${esc(name)}</title>
  <rect width="${W}" height="${H}" rx="10" fill="${color}"/>
  <text x="28" y="46" font-family="${FONT}" font-size="28" font-weight="700" letter-spacing="-0.5" fill="${C.ink}">${esc(name)}</text>
</svg>`;
}

// Buttons: ink on light, ground on dark, 8px radius, never a problem color.
function button(label, ground) {
  const onInk = ground === 'ink';
  const textWidth = Math.round(label.length * 10.8);
  const W = textWidth + 56;
  const H = 52;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">${esc(label)}</title>
  <rect width="${W}" height="${H}" rx="8" fill="${onInk ? C.ink : C.ground}"/>
  <text x="${W / 2}" y="33" text-anchor="middle" font-family="${FONT}" font-size="19" font-weight="600" fill="${onInk ? C.ground : C.ink}">${esc(label)}</text>
</svg>`;
}

write('banner-on-light.svg', banner('light'));
write('banner-on-dark.svg', banner('dark'));

for (const [slug, name, color] of [
  ['calls', 'Never Miss a Call', C.calls],
  ['cal', 'Fill Your Calendar', C.cal],
  ['paid', 'Get Paid Faster', C.paid],
  ['jobs', 'See Every Job', C.jobs],
]) {
  write(`problem-${slug}.svg`, problemField(name, color));
  write(`dot-${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" role="img" aria-labelledby="t"><title id="t">${esc(name)}</title><circle cx="12" cy="12" r="8" fill="${color}"/></svg>`);
}

for (const [slug, label] of [
  ['work', 'See our work'],
  ['book', 'Book a chat'],
  ['site', 'Visit tekguyz.com'],
]) {
  write(`button-${slug}-on-light.svg`, button(label, 'ink'));
  write(`button-${slug}-on-dark.svg`, button(label, 'ground'));
}

console.log('done');
