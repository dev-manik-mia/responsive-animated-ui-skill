#!/usr/bin/env node
// Usage: node check.mjs <page.html | http://url> [--out check-output]
// Needs Playwright: npm i -D playwright && npx playwright install chromium
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const oi = args.indexOf('--out');
const out = oi > -1 ? args.splice(oi, 2)[1] : 'check-output';
if (!args[0]) { console.error('Usage: node check.mjs <page.html | url> [--out dir]'); process.exit(2); }
const url = /^https?:|^file:/.test(args[0]) ? args[0] : pathToFileURL(resolve(args[0])).href;

let chromium;
try { ({ chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM || process.cwd(), 'x.js'))('playwright')); }
catch { console.error('Playwright not found. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

mkdirSync(out, { recursive: true });
const fails = new Set();
const browser = await chromium.launch();

async function open(width, height, extra = {}) {
  const page = await browser.newPage({ viewport: { width, height }, ...extra });
  page.on('console', m => m.type() === 'error' && fails.add(`console error: ${m.text().slice(0, 160)}`));
  page.on('pageerror', e => fails.add(`script error: ${e.message.slice(0, 160)}`));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  return page;
}

// Scroll like a visitor so reveals fire and lazy images load.
async function walk(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(page.viewportSize().height * 0.6);
  for (let y = 0; y <= h; y += step) { await page.evaluate(v => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(160); }
  await page.waitForTimeout(1600);
}

const audit = () => {
  const found = [];
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '');
  // Off screen on purpose: inside a scroller, or visually hidden.
  const tucked = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (p !== e && /auto|scroll|hidden|clip/.test(s.overflowX) && p.tagName !== 'MAIN' && p.tagName !== 'FOOTER') return true; if (s.clipPath === 'inset(50%)') return true; } return false; };
  const shown = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const all = [...document.body.querySelectorAll('*')];
  if (!document.querySelector('meta[name=viewport]')) found.push('missing viewport meta tag');
  const wide = all.filter(e => shown(e) && !tucked(e) && e.getBoundingClientRect().right > innerWidth + 1);
  if (wide.length) found.push(`wider than screen: ${[...new Set(wide.map(name))].slice(0, 4).join(', ')}`);
  for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary')) {
    if (!shown(e) || tucked(e) || getComputedStyle(e).display === 'inline') continue;
    const r = (e.matches('[type=radio],[type=checkbox]') ? e.closest('label') || e : e).getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) found.push(`touch target under 44px: ${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  for (const e of all) if (shown(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12) found.push(`text under 12px: ${name(e)}`);
  for (const i of document.images) { if (!i.hasAttribute('alt')) found.push(`image without alt: ${i.getAttribute('src')}`); if (i.complete && !i.naturalWidth) found.push(`broken image: ${i.getAttribute('src')}`); }
  for (const e of document.querySelectorAll('[data-fx],[data-split]')) if (shown(e) && !e.closest('.scene,.rail,[hidden]') && !e.classList.contains('in')) found.push(`never revealed: ${name(e)}`);
  return found;
};

for (const [width, height] of [[320, 640], [375, 812], [768, 1024], [1280, 800], [1920, 1080]]) {
  const page = await open(width, height);
  await walk(page);
  (await page.evaluate(audit)).forEach(f => fails.add(`${width}px  ${f}`));
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${width}-first.png` });
  await page.screenshot({ path: `${out}/${width}-full.png`, fullPage: true });
  await page.close();
}

// Reduced motion: every word of the page must be readable without scrolling effects.
const calm = await open(375, 812, { reducedMotion: 'reduce' });
(await calm.evaluate(() => [...document.querySelectorAll('[data-fx],[data-split] .sp>i')]
  .filter(e => { const s = getComputedStyle(e); return s.opacity === '0' || (s.transform !== 'none' && e.matches('.sp>i')); })
  .map(e => `reduced motion: content still hidden (${e.textContent.trim().slice(0, 30) || e.tagName})`))).forEach(f => fails.add(f));

// Scripts off: text and pictures must not be cut off by a fixed height box.
const bare = await open(375, 812, { javaScriptEnabled: false });
(await bare.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,li,figcaption,img')].filter(e => {
  const r = e.getBoundingClientRect(); if (!r.height || e.closest('[hidden],details,[data-loader],.sr')) return false;
  for (let a = e.parentElement; a && !/^(MAIN|BODY|HTML|FOOTER)$/.test(a.tagName); a = a.parentElement) {
    if (!/hidden|clip/.test(getComputedStyle(a).overflowY)) continue;
    const b = a.getBoundingClientRect(); if (r.top >= b.bottom - 1 || r.bottom <= b.top + 1) return true;
  }
  return false;
}).map(e => `scripts off: content cut off (${(e.textContent.trim() || e.getAttribute('alt') || e.tagName).slice(0, 30)})`))).forEach(f => fails.add(f));

await browser.close();
if (fails.size) { console.log([...fails].join('\n')); console.log(`\nFAILED: ${fails.size} problem(s). Screenshots in ${out}/`); process.exit(1); }
console.log(`ALL PASSED. Screenshots in ${out}/`);
