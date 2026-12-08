import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { Bio } from './data/bio.js';
import { Work } from './data/work.js';
import { Education } from './data/education.js';
import { Papers } from './data/papers.js';
import { Talks } from './data/talks.js';
import { Themes, SeasonByMonth } from './data/_themes.js';
import { Icons } from './icons.js';
import { SPRITE_DATA } from 'button-sounds';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(SRC, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const FONT_PACKAGES = [
  { name: 'bricolage-grotesque', dir: '@fontsource-variable/bricolage-grotesque' },
  { name: 'instrument-sans', dir: '@fontsource-variable/instrument-sans' },
];
const FONT_SUBSETS = ['latin', 'latin-ext'];
const PRELOAD_FONTS = ['bricolage-grotesque-latin-wght-normal.woff2', 'instrument-sans-latin-wght-normal.woff2'];
const SITE_URL = 'https://kaustubhhiware.in/';
const DOMAIN = 'kaustubhhiware.in';
const EMPLOYER = 'Mercari';
const DESCRIPTION = `${Bio.FullName} is a Senior Software Engineer at ${EMPLOYER} in Tokyo, working on search and product data.`;
const START_YEAR = 2021;
const RICKROLL_URL = 'https://youtu.be/dQw4w9WgXcQ';
const BIT_COUNT = 12;
const BUTTON_SOUNDS_PACKAGE = 'node_modules/button-sounds';
const SOUNDS_DIR = 'sounds';
const SOUNDS_FILE = 'data/sounds.json';
const PROFILE_IMAGE = '/images/profile.webp';
const PORTRAIT_IMAGE = '/images/profile-cutout.webp';
const PORTRAIT_SIZE = 800;
const DEFAULT_THEME_COLOR = '#FFE3B8';
const FAVICON_K = 'M18.5 14V46M40.5 14L18.5 31M26.5 25L41.5 46';
const FAVICON = { viewBox: '0 0 64 64', tile: 52, radius: 14, offset: 4, border: 3, stroke: 7 };
const JS_READY_TIMEOUT_MS = 4000;
const EASTER_EGG_TOTAL = 5;
const EASTER_EGG_LANG = 1;
const EASTER_EGG_THEME = 2;
const EASTER_EGG_LOVE = 3;
const EASTER_EGG_BUTTONS_TOTAL = 3;
const EASTER_EGG = (n, of) => `Easter egg! (${n}/${of})`;

const Sounds = JSON.parse(await readFile(path.join(SRC, SOUNDS_FILE), 'utf8'));
const SOUND_NAMES = [...new Set([...Sounds.map.map((item) => item.sound), Sounds.toggle.sound])];

const esc = (value = '') => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const icon = (name) => {
  const { viewBox, inner } = Icons[name];
  return `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${inner}</svg>`;
};

const link = (href, text, attrs = '') =>
  href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"${attrs}>${text}</a>` : text;

const reveal = (attrs = '') => `data-reveal${attrs}`;

const sectionHead = (id, title, lede = '') => `
        <h2 class="h2" id="${id}" ${reveal()}>${title}</h2>${lede ? `\n        <p class="lede" ${reveal()}>${lede}</p>` : ''}`;

const logoCell = (logo, width, height) =>
  `<div class="row__logo"><img src="${esc(logo)}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async"></div>`;

const workRow = (job) => `
          <li class="row row--logo" ${reveal()}>
            ${logoCell(job.Company.Logo, job.Company.LogoWidth, job.Company.LogoHeight)}
            <div>
              <h3 class="row__title">${esc(job.Role)}</h3>
              <p class="row__sub">${link(job.Company.URL, esc(job.Company.Name)) }</p>
            </div>
            <p class="row__when">${esc(job.When)}</p>
          </li>`;

const talkRow = (talk) => {
  const emoji = Talks.TypeEmojiMap[talk.Type] || '';
  const video = talk.URLs.Video
    ? link(talk.URLs.Video, `${icon('video')}`, ' class="icon-link" title="Video" aria-label="Video"')
    : '';
  const slides = talk.URLs.Slides
    ? link(talk.URLs.Slides, `${icon('slides')}`, ' class="icon-link" title="Slides" aria-label="Slides"')
    : '';
  return `
          <li class="row" data-talk-type="${esc(talk.Type)}" ${reveal()}>
            <div>
              <h3 class="row__title">${link(talk.URLs.Primary, esc(talk.Title)) }</h3>
              <p class="row__sub"><span>${esc(talk.Venue)}</span><span>${emoji} ${esc(talk.Type)}</span>${video}${slides}</p>
              <p class="row__desc">${esc(talk.Description)}</p>
            </div>
            <p class="row__when">${esc(talk.When)}</p>
          </li>`;
};

const paperRow = (paper) => `
          <li class="row" ${reveal()}>
            <div>
              <h3 class="row__title">${link(paper.URL, esc(paper.Title)) }</h3>
              <p class="row__sub">${esc(paper.Venue.Full)}</p>
            </div>
            <p class="row__when">${esc(paper.When)}</p>
          </li>`;

const educationRow = (school) => `
          <li class="row row--logo" ${reveal()}>
            ${logoCell(school.Logo, school.LogoWidth, school.LogoHeight)}
            <div>
              <h3 class="row__title">${link(school.URL, esc(school.Name)) }</h3>
              <p class="row__sub">${esc(school.Degree)}</p>
              <ul class="row__list">${school.Description.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
            </div>
            <p class="row__when">${esc(school.When)}</p>
          </li>`;

const socials = [
  { key: 'Twitter', label: 'Twitter', icon: 'twitter', href: Bio.URLs.Twitter },
  { key: 'LinkedIn', label: 'LinkedIn', icon: 'linkedin', href: Bio.URLs.LinkedIn },
  { key: 'Github', label: 'GitHub', icon: 'github', href: Bio.URLs.Github },
  { key: 'GoogleScholar', label: 'Scholar', icon: 'scholar', href: Bio.URLs.GoogleScholar },
];

const years = () => {
  const current = new Date().getFullYear();
  return START_YEAR === current ? `${START_YEAR}` : `${START_YEAR}-${current}`;
};

const talkTypes = Object.keys(Talks.TypeEmojiMap);
const talkCount = (type) => Talks.PreviousTalks.filter((talk) => talk.Type === type).length;

const fontCss = async () => {
  let css = '';
  for (const font of FONT_PACKAGES) {
    const source = await readFile(path.join(ROOT, 'node_modules', font.dir, 'wght.css'), 'utf8');
    for (const block of source.match(/\/\* [^*]+ \*\/\s*@font-face\s*{[^}]+}/g) || []) {
      const subset = FONT_SUBSETS.find((name) => block.startsWith(`/* ${font.name}-${name}-wght-normal */`));
      if (subset) css += block.replace(/url\(\.\/files\//g, 'url(/fonts/').replace(/^\/\*[^*]+\*\/\s*/, '');
    }
  }
  return css;
};

const minify = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{}:;,>])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();

const faviconUrl = ({ Tile, Ink, Glyph }) => {
  const { viewBox, tile, radius, offset, border, stroke } = FAVICON;
  const box = (x, extra) => `<rect x="${x}" y="${x}" width="${tile}" height="${tile}" rx="${radius}" ${extra}/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${box(offset * 2, `fill="${Ink}"`)}${box(offset, `fill="${Tile}" stroke="${Ink}" stroke-width="${border}"`)}<path d="${FAVICON_K}" fill="none" stroke="${Glyph}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
const FAVICONS = Object.fromEntries(Themes.map((theme) => [theme.Name, faviconUrl(theme)]));

const HEAD_SCRIPT = `var t=${JSON.stringify(SeasonByMonth)}[new Date().getMonth()];document.documentElement.dataset.theme=t;document.getElementById('favicon').href=${JSON.stringify(FAVICONS)}[t];document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.contains('ready')||document.documentElement.classList.remove('js')},${JS_READY_TIMEOUT_MS});`;

export const renderPage = (css) => {
  const siteData = {
    themes: Themes.map((theme) => ({ name: theme.Name, emoji: theme.Emoji, favicon: FAVICONS[theme.Name] })),
    names: Bio.Name.map((name) => ({ name: name.Name, code: name.Code, emoji: name.Emoji })),
    email: Bio.URLs.Email,
    analyticsId: Bio.GATrackingID,
    sound: { ...Sounds, sprites: Object.fromEntries(SOUND_NAMES.map((name) => [name, SPRITE_DATA[name]])) },
  };
  const nextLang = Bio.Name[1];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: Bio.FullName,
    jobTitle: Bio.Role,
    worksFor: { '@type': 'Organization', name: EMPLOYER },
    url: SITE_URL,
    image: `${SITE_URL}${PROFILE_IMAGE.slice(1)}`,
    sameAs: socials.map((item) => item.href),
  };

  return `<!doctype html>
<html lang="en" data-theme="${SeasonByMonth[new Date().getMonth()]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(Bio.FullName)}</title>
<meta name="description" content="${esc(DESCRIPTION)}">
<meta name="author" content="${esc(Bio.FullName)}">
<meta name="theme-color" content="${DEFAULT_THEME_COLOR}">
<link rel="canonical" href="${SITE_URL}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link id="favicon" rel="icon" type="image/svg+xml" href="${FAVICONS[SeasonByMonth[new Date().getMonth()]]}">
<link rel="apple-touch-icon" href="/logo192.png">
<link rel="manifest" href="/manifest.json">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(Bio.FullName)}">
<meta property="og:title" content="${esc(Bio.FullName)}">
<meta property="og:description" content="${esc(DESCRIPTION)}">
<meta property="og:url" content="${SITE_URL}">
<meta property="og:image" content="${SITE_URL}${PROFILE_IMAGE.slice(1)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(Bio.FullName)}">
<meta name="twitter:description" content="${esc(DESCRIPTION)}">
<meta name="twitter:image" content="${SITE_URL}${PROFILE_IMAGE.slice(1)}">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${PRELOAD_FONTS.map((file) => `<link rel="preload" href="/fonts/${file}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="preload" as="image" href="${PORTRAIT_IMAGE}" fetchpriority="high">
<script>${HEAD_SCRIPT}</script>
<style>${css}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
<div class="bits" aria-hidden="true">${'<span class="bit"></span>'.repeat(BIT_COUNT)}</div>

<header class="nav">
  <a class="nav__brand" href="#top">${esc(Bio.FullName)}</a>
  <nav class="nav__links" aria-label="Sections">
    <a href="#work">Work</a><a href="#talks">Talks</a><a href="#publications">Papers</a><a href="#education">Education</a>
  </nav>
  <div class="nav__tools">
    <button class="icon-btn" id="sound-toggle" type="button" aria-label="Sound" aria-pressed="true"></button>
    <button class="icon-btn tip" id="lang-switcher" type="button" aria-label="Switch name language" data-tip="${EASTER_EGG(EASTER_EGG_LANG, EASTER_EGG_BUTTONS_TOTAL)}">${nextLang.Emoji}</button>
    <button class="icon-btn tip" id="themer" type="button" aria-label="Switch season" data-tip="${EASTER_EGG(EASTER_EGG_THEME, EASTER_EGG_BUTTONS_TOTAL)}"></button>
  </div>
</header>

<main id="main">
  <section class="sheet sheet--hero" id="top">
    <div class="sheet__in glitch hero">
      <div>
        <h1 class="hero__name" id="lang-name-text" lang="${Bio.Name[0].Code}">${esc(Bio.Name[0].Name)}</h1>
        <div class="hero__intro">${Bio.Intro.map((line) => `<p>${esc(line.trim())}</p>`).join('')}</div>
        <ul class="links">
          ${socials.map((item) => `<li><a class="btn" href="${esc(item.href)}" target="_blank" rel="noopener noreferrer">${icon(item.icon)}${item.label}</a></li>`).join('\n          ')}
          <li><a class="btn" href="mailto:${esc(Bio.URLs.Email)}">${icon('mail')}Email</a></li>
        </ul>
      </div>
      <div class="hero__art">
        <div class="hero__photo">
          <img class="portrait" src="${PORTRAIT_IMAGE}" width="${PORTRAIT_SIZE}" height="${PORTRAIT_SIZE}" alt="${esc(Bio.FullName)} smiling, wearing a striped sweater" fetchpriority="high" decoding="async">
          <span class="bit bit--hero" aria-hidden="true"></span>
        </div>
        <p class="tags"><span class="pill pill--tilt-a">${esc(Bio.Role)}</span><span class="pill pill--tilt-b">${esc(Bio.Location)}</span></p>
      </div>
    </div>
  </section>

  <section class="sheet sheet--alt" aria-labelledby="work">
    <div class="sheet__in glitch">${sectionHead('work', 'Work experience')}
      <ol class="rows section-body">${Work.map(workRow).join('')}
      </ol>
    </div>
  </section>

  <section class="sheet" aria-labelledby="talks">
    <div class="sheet__in glitch">${sectionHead('talks', 'Talks', esc('As a speaker, I strive for a balance between information and entertainment. Infotainment, if you will.'))}
      <div class="filters no-js-hide" role="group" aria-label="Filter talks by type">
        <button class="btn" type="button" data-filter="" aria-pressed="true">All [${Talks.PreviousTalks.length}]</button>
        ${talkTypes.map((type) => `<button class="btn" type="button" data-filter="${esc(type)}" aria-pressed="false">${Talks.TypeEmojiMap[type]} ${esc(type)} [${talkCount(type)}]</button>`).join('\n        ')}
      </div>
      <ol class="rows">${Talks.PreviousTalks.map(talkRow).join('')}
      </ol>
    </div>
  </section>

  <section class="sheet sheet--alt" aria-labelledby="publications">
    <div class="sheet__in glitch">${sectionHead('publications', 'Publications', `Fun fact: I have an ${link(Bio.Erdos.URL, 'Erdős')} number of ${esc(Bio.Erdos.Number)}.`)}
      <ol class="rows section-body">${Papers.map(paperRow).join('')}
      </ol>
    </div>
  </section>

  <section class="sheet sheet--dark" aria-labelledby="education">
    <div class="sheet__in glitch">${sectionHead('education', 'Education')}
      <ol class="rows section-body">${Education.map(educationRow).join('')}
      </ol>
    </div>
  </section>
</main>

<footer class="sheet sheet--accent footer">
  <div class="sheet__in glitch">
    <p>Made with <a class="tip tip--up" href="${RICKROLL_URL}" target="_blank" rel="noopener noreferrer" aria-label="Love" data-tip="${EASTER_EGG(EASTER_EGG_LOVE, EASTER_EGG_TOTAL)}">${icon('heart')}</a> by ${link(SITE_URL, esc(Bio.FullName))} &copy; ${years()}</p>
  </div>
</footer>

<script type="application/json" id="site-data">${JSON.stringify(siteData)}</script>
<script type="module" src="/main.js"></script>
</body>
</html>
`;
};

const copySounds = async (outDir) => {
  const soundsOut = path.join(outDir, SOUNDS_DIR);
  await mkdir(soundsOut, { recursive: true });
  for (const name of SOUND_NAMES) {
    await cp(path.join(ROOT, BUTTON_SOUNDS_PACKAGE, 'assets', `${name}.mp3`), path.join(soundsOut, `${name}.mp3`));
  }
  await cp(path.join(ROOT, BUTTON_SOUNDS_PACKAGE, 'LICENSE'), path.join(soundsOut, 'LICENSE-button-sounds.txt'));
};

const copyFonts = async (outDir) => {
  const fontsOut = path.join(outDir, 'fonts');
  await mkdir(fontsOut, { recursive: true });
  for (const font of FONT_PACKAGES) {
    const dir = path.join(ROOT, 'node_modules', font.dir, 'files');
    for (const file of await readdir(dir)) {
      if (FONT_SUBSETS.some((subset) => file === `${font.name}-${subset}-wght-normal.woff2`)) {
        await cp(path.join(dir, file), path.join(fontsOut, file));
      }
    }
  }
};

export const build = async (outDir = path.join(ROOT, 'docs')) => {
  const css = minify((await readFile(path.join(SRC, 'globals.css'), 'utf8')).replace('/* @fonts */', await fontCss()));
  await rm(outDir, { recursive: true, force: true });
  await mkdir(path.join(outDir, 'js'), { recursive: true });
  await cp(PUBLIC_DIR, outDir, { recursive: true });
  await copyFonts(outDir);
  await copySounds(outDir);
  await cp(path.join(ROOT, 'node_modules/powerglitch/lib/index.esm.js'), path.join(outDir, 'js/powerglitch.js'));
  await cp(path.join(SRC, 'main.js'), path.join(outDir, 'main.js'));
  await writeFile(path.join(outDir, 'index.html'), renderPage(css));
  await writeFile(path.join(outDir, 'CNAME'), `${DOMAIN}\n`);
  return outDir;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Built ${await build()}`);
}
