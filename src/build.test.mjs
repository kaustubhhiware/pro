import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from './build.mjs';
import { Work } from './data/work.js';
import { Talks } from './data/talks.js';
import { Papers } from './data/papers.js';
import { Education } from './data/education.js';
import { Themes } from './data/_themes.js';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const AAA_TEXT_RATIO = 7;
const MUTED_INK_SHARE = 0.82;

const outDir = await build(await mkdtemp(path.join(tmpdir(), 'site-')));
const html = await readFile(path.join(outDir, 'index.html'), 'utf8');
const css = await readFile(path.join(SRC, 'globals.css'), 'utf8');

const count = (pattern) => (html.match(pattern) || []).length;

const channel = (value) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (rgbValue) => 0.2126 * channel(rgbValue[0]) + 0.7152 * channel(rgbValue[1]) + 0.0722 * channel(rgbValue[2]);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (a, b, share) => a.map((value, i) => value * share + b[i] * (1 - share));

const tokens = (theme) => {
  const block = css.match(new RegExp(`\\[data-theme="${theme}"\\]\\s*{([^}]+)}`))[1];
  const get = (name) => rgb(block.match(new RegExp(`--c-${name}:\\s*(#[0-9A-Fa-f]{6})`))[1]);
  return Object.fromEntries(['paper', 'paper-2', 'ink', 'accent', 'dark', 'on-dark', 'accent-on-dark'].map((name) => [name, get(name)]));
};

test('every row of the data files is on the page', () => {
  assert.equal(count(/class="row row--logo"/g), Work.length + Education.length);
  assert.equal(count(/data-talk-type=/g), Talks.PreviousTalks.length);
  assert.equal(count(/class="row" data-reveal/g), Papers.length);
});

test('the page has one h1, a main landmark and no duplicate ids', () => {
  assert.equal(count(/<h1[ >]/g), 1);
  assert.equal(count(/<main[ >]/g), 1);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('external links open safely', () => {
  const blank = [...html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)].map((match) => match[0]);
  assert.ok(blank.length > 0);
  blank.forEach((tag) => assert.match(tag, /rel="noopener noreferrer"/));
});

test('every season meets WCAG AAA for text', () => {
  Themes.forEach(({ Name }) => {
    const t = tokens(Name);
    const mutedOnPaper = mix(t.ink, t.paper, MUTED_INK_SHARE);
    const mutedOnPaper2 = mix(t.ink, t['paper-2'], MUTED_INK_SHARE);
    const mutedOnDark = mix(t['on-dark'], t.dark, MUTED_INK_SHARE);
    const pairs = {
      'ink on paper': ratio(t.ink, t.paper),
      'ink on paper 2': ratio(t.ink, t['paper-2']),
      'accent on paper': ratio(t.accent, t.paper),
      'accent on paper 2': ratio(t.accent, t['paper-2']),
      'paper on accent': ratio(t.paper, t.accent),
      'muted ink on paper': ratio(mutedOnPaper, t.paper),
      'muted ink on paper 2': ratio(mutedOnPaper2, t['paper-2']),
      'text on dark': ratio(t['on-dark'], t.dark),
      'accent on dark': ratio(t['accent-on-dark'], t.dark),
      'muted text on dark': ratio(mutedOnDark, t.dark),
    };
    Object.entries(pairs).forEach(([name, value]) => {
      assert.ok(value >= AAA_TEXT_RATIO, `${Name}: ${name} is ${value.toFixed(2)}:1`);
    });
  });
});

test('the page has no inline style attributes', () => {
  assert.equal(/<[^>]+ style="/.test(html), false);
});
