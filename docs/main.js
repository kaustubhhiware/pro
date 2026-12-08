const SITE = JSON.parse(document.getElementById('site-data').textContent);
const { sprites, volume, pitchVariation, keyReleaseMs, map: SOUND_MAP, toggle: TOGGLE, whoop: WHOOP } = SITE.sound;

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
const GLITCH_DURATION_MS = 1500;
const THEME_SWITCH_DELAY_MS = 1000;
const NAV_HIDE_AFTER_PX = 120;
const REVEAL_STAGGER_MAX = 6;
const ANALYTICS_IDLE_TIMEOUT_MS = 5000;
const ANALYTICS_FALLBACK_DELAY_MS = 2000;
const SOUND_PATH = '/sounds';
const SOUND_MUTE_KEY = 'sfx-muted';
const SOUND_TOGGLE_SELECTOR = '#sound-toggle';
const SOUND_ON_ICON = '🔊';
const SOUND_OFF_ICON = '🔇';
const SOUND_UNLOCK_EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'keydown'];
const SILENCE = 0.0001;
const GLITCH_SELECTOR = '.glitch';
const FIRST_ROW_CLASS = 'row--first';
const THEME_COLOR_SELECTOR = 'meta[name="theme-color"]';
const FAVICON_SELECTOR = '#favicon';

const root = document.documentElement;
root.classList.add('js', 'ready');
root.querySelector(THEME_COLOR_SELECTOR).content = getComputedStyle(root).getPropertyValue('--c-paper').trim();
const $ = (selector) => document.querySelector(selector);
const next = (index, length) => (index + 1) % length;

console.log('Easter egg 4/5 - The links light up like a bulb when you hover over them.');
console.log("Easter egg 5/5 - You have to find that yourself. It's different on desktop and mobile.");
console.log("Once you find it, email me with the title 'Easter egg 5 ?????' at", SITE.email);

/* Theme switch: glitch the page, then swap the season with a hard cut */
const themeButton = $('#themer');
let themeIndex = Math.max(0, SITE.themes.findIndex((theme) => theme.name === root.dataset.theme));
let switching = false;

const showNextTheme = () => {
  themeButton.textContent = SITE.themes[next(themeIndex, SITE.themes.length)].emoji;
};

const setTheme = (index) => {
  themeIndex = index;
  root.dataset.theme = SITE.themes[index].name;
  $(THEME_COLOR_SELECTOR).content = getComputedStyle(root).getPropertyValue('--c-paper').trim();
  $(FAVICON_SELECTOR).href = SITE.themes[index].favicon;
  showNextTheme();
  switching = false;
};

const glitch = async () => {
  try {
    const { PowerGlitch } = await import('./js/powerglitch.js');
    const { containers } = PowerGlitch.glitch(GLITCH_SELECTOR, {
      playMode: 'always',
      timing: { duration: GLITCH_DURATION_MS, iterations: 1 },
    });
    // the copies are visual only: hide them from screen readers and drop duplicate ids
    containers.forEach((container) => {
      [...container.firstElementChild.children].slice(1).forEach((copy) => {
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        copy.removeAttribute('id');
        copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      });
    });
  } catch (error) {
    console.log(error);
  }
};

themeButton.addEventListener('click', async () => {
  if (switching) return;
  switching = true;
  const target = next(themeIndex, SITE.themes.length);
  if (REDUCED_MOTION.matches) {
    setTheme(target);
    return;
  }
  await glitch();
  setTimeout(() => setTheme(target), THEME_SWITCH_DELAY_MS);
});
showNextTheme();

/* Name language switch */
const langButton = $('#lang-switcher');
const nameEl = $('#lang-name-text');
const brandEl = $('.nav__brand');
let langIndex = 0;

const showLang = () => {
  const current = SITE.names[langIndex];
  nameEl.textContent = current.name;
  nameEl.lang = current.code;
  brandEl.textContent = current.name;
  brandEl.lang = current.code;
  langButton.textContent = SITE.names[next(langIndex, SITE.names.length)].emoji;
};
langButton.addEventListener('click', () => {
  langIndex = next(langIndex, SITE.names.length);
  showLang();
});
showLang();

/* Talk filters */
const filters = document.querySelectorAll('[data-filter]');
const talks = document.querySelectorAll('[data-talk-type]');
filters.forEach((button) => {
  button.addEventListener('click', () => {
    const type = button.dataset.filter;
    filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    let first = null;
    talks.forEach((talk) => {
      talk.hidden = type !== '' && talk.dataset.talkType !== type;
      talk.classList.remove(FIRST_ROW_CLASS);
      if (!talk.hidden && !first) first = talk;
    });
    first?.classList.add(FIRST_ROW_CLASS);
  });
});

/* Staged reveal for sections below the fold */
const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !REDUCED_MOTION.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealItems.forEach((item, index) => {
    item.style.setProperty('--i', String(index % REVEAL_STAGGER_MAX));
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add('in'));
}

/* The nav hides on scroll down and shows on scroll up */
const nav = $('.nav');
let lastScroll = window.scrollY;
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const goingDown = y > lastScroll;
    nav.classList.toggle('nav--hidden', goingDown && y > NAV_HIDE_AFTER_PX && !nav.contains(document.activeElement));
    lastScroll = y;
    ticking = false;
  });
}, { passive: true });

/* Sounds: clicks from the MIT button-sounds library (Josh Comeau), a synthesized whoop for the nav scroll */
const sfx = (() => {
  const buffers = new Map();
  let ctx = null;
  let noise = null;
  const isMuted = () => localStorage.getItem(SOUND_MUTE_KEY) === '1';
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const load = (name) => {
    if (!buffers.has(name)) {
      buffers.set(name, fetch(`${SOUND_PATH}/${name}.mp3`)
        .then((response) => response.arrayBuffer())
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null));
    }
    return buffers.get(name);
  };
  const unlock = () => {
    if (ctx) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ctx = new Context();
    Object.keys(sprites).forEach(load);
  };
  SOUND_UNLOCK_EVENTS.forEach((type) => window.addEventListener(type, unlock, { once: true, passive: true }));

  const play = async (name, variant, rate = 1) => {
    unlock();
    if (isMuted() || !ctx) return;
    ctx.resume?.();
    const buffer = await load(name);
    if (!buffer) return;
    const sprite = sprites[name];
    const [start, length] = sprite[pick(Object.keys(sprite).filter((id) => id.startsWith(variant)))];
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * pitchVariation);
    gain.gain.value = volume;
    source.connect(gain).connect(ctx.destination);
    source.start(0, start / 1000, length / 1000);
  };

  const noiseBuffer = () => {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
    }
    return noise;
  };
  const swell = (param, peak, now, end) => {
    param.setValueAtTime(SILENCE, now);
    param.exponentialRampToValueAtTime(peak * volume, now + WHOOP.attackSeconds);
    param.exponentialRampToValueAtTime(SILENCE, end);
  };
  const whoop = (rising) => {
    unlock();
    if (isMuted() || !ctx) return;
    ctx.resume?.();
    const now = ctx.currentTime;
    const end = now + WHOOP.seconds;
    const order = (pair) => (rising ? pair : [...pair].reverse());
    const tone = ctx.createOscillator();
    const toneGain = ctx.createGain();
    const [toneFrom, toneTo] = order(WHOOP.toneHz);
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(toneFrom, now);
    tone.frequency.exponentialRampToValueAtTime(toneTo, end);
    swell(toneGain.gain, WHOOP.toneGain, now, end);
    tone.connect(toneGain).connect(ctx.destination);
    const air = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const airGain = ctx.createGain();
    const [airFrom, airTo] = order(WHOOP.noiseHz);
    air.buffer = noiseBuffer();
    air.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = WHOOP.noiseQ;
    filter.frequency.setValueAtTime(airFrom, now);
    filter.frequency.exponentialRampToValueAtTime(airTo, end);
    swell(airGain.gain, WHOOP.noiseGain, now, end);
    air.connect(filter).connect(airGain).connect(ctx.destination);
    [tone, air].forEach((node) => { node.start(now); node.stop(end); });
  };

  // pointer presses play the down sample, releases the up sample. A key press plays both.
  const wire = (element, onDown, onUp) => {
    element.addEventListener('pointerdown', onDown);
    if (onUp) element.addEventListener('pointerup', onUp);
    element.addEventListener('click', (event) => {
      if (event.detail !== 0) return;
      onDown();
      if (onUp) setTimeout(onUp, keyReleaseMs);
    });
  };
  return { isMuted, play, whoop, wire };
})();

SOUND_MAP.forEach(({ selector, sound: name }) => {
  document.querySelectorAll(selector).forEach((element) => sfx.wire(element, () => sfx.play(name, 'down'), () => sfx.play(name, 'up')));
});
document.querySelectorAll(WHOOP.selector).forEach((link) => {
  sfx.wire(link, () => {
    const target = document.querySelector(link.hash);
    sfx.whoop(!target || target.getBoundingClientRect().top >= 0);
  });
});

const soundButton = $(SOUND_TOGGLE_SELECTOR);
const showSound = () => {
  const on = !sfx.isMuted();
  soundButton.textContent = on ? SOUND_ON_ICON : SOUND_OFF_ICON;
  soundButton.setAttribute('aria-pressed', String(on));
};
soundButton.addEventListener('click', () => {
  const turningOff = !sfx.isMuted();
  if (turningOff) sfx.play(TOGGLE.sound, 'down', TOGGLE.offRate);
  localStorage.setItem(SOUND_MUTE_KEY, turningOff ? '1' : '0');
  if (!turningOff) sfx.play(TOGGLE.sound, 'down');
  showSound();
});
showSound();

/* Analytics after load, in idle time */
const loadAnalytics = () => {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', SITE.analyticsId);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${SITE.analyticsId}`;
  document.head.appendChild(script);
};
const scheduleAnalytics = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadAnalytics, { timeout: ANALYTICS_IDLE_TIMEOUT_MS });
  } else {
    setTimeout(loadAnalytics, ANALYTICS_FALLBACK_DELAY_MS);
  }
};
if (document.readyState === 'complete') scheduleAnalytics();
else window.addEventListener('load', scheduleAnalytics);
