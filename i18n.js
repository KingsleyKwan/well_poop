/**
 * Well Poop i18n — locale resolve, t(), DOM apply, language switcher.
 * Priority: localStorage choice > URL ?lang= > zh-HK (Cantonese).
 * URL only sets the default; an in-game choice overrides it later.
 */
import { MESSAGES } from './i18n-messages.js?v=20261226v1143b1';

export const LANG_STORAGE_KEY = 'well_poop_lang';
export const SUPPORTED_LOCALES = ['zh-HK', 'ja', 'en'];

const LOCALE_ALIASES = {
  'zh-hk': 'zh-HK',
  zh: 'zh-HK',
  'zh-tw': 'zh-HK',
  'zh-hant': 'zh-HK',
  cantonese: 'zh-HK',
  yue: 'zh-HK',
  ja: 'ja',
  jp: 'ja',
  japanese: 'ja',
  en: 'en',
  'en-us': 'en',
  'en-gb': 'en',
  english: 'en',
};

const listeners = new Set();
let currentLocale = 'zh-HK';
let choiceSource = 'default'; // 'stored' | 'url' | 'default' | 'user'

function normalizeLocale(raw) {
  if (!raw) return null;
  const key = String(raw).trim().toLowerCase();
  const mapped = LOCALE_ALIASES[key] || LOCALE_ALIASES[key.replace('_', '-')] || null;
  if (mapped && SUPPORTED_LOCALES.includes(mapped)) return mapped;
  if (SUPPORTED_LOCALES.includes(raw)) return raw;
  return null;
}

export function readUrlLangDefault() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = normalizeLocale(params.get('lang') || params.get('l') || params.get('locale'));
    if (fromQuery) return fromQuery;
    // Hash form: #lang=ja (also works if query is awkward)
    const hash = String(window.location.hash || '').replace(/^#/, '');
    if (hash) {
      const hp = new URLSearchParams(hash.includes('=') ? hash : '');
      const fromHash = normalizeLocale(hp.get('lang') || hp.get('l'));
      if (fromHash) return fromHash;
    }
  } catch (_) {}
  return null;
}

export function readStoredLang() {
  try {
    return normalizeLocale(localStorage.getItem(LANG_STORAGE_KEY));
  } catch (_) {
    return null;
  }
}

const OPENED_KEY = 'well_poop_opened_v1';
const SAVE_KEY = 'well_poop_save_v1';

function hasOpenedBefore() {
  try {
    if (localStorage.getItem(OPENED_KEY)) return true;
    if (localStorage.getItem(SAVE_KEY)) return true;
  } catch (_) {}
  return false;
}

function rememberVisit(locale) {
  try {
    localStorage.setItem(OPENED_KEY, '1');
    if (!normalizeLocale(localStorage.getItem(LANG_STORAGE_KEY))) {
      localStorage.setItem(LANG_STORAGE_KEY, locale);
    }
  } catch (_) {}
}

export function resolveInitialLocale() {
  const stored = readStoredLang();
  if (stored) {
    choiceSource = 'stored';
    rememberVisit(stored);
    return stored;
  }
  // Already opened the game before language was saved: keep the previous
  // Cantonese setting, and do not let a share-link language replace it.
  if (hasOpenedBefore()) {
    choiceSource = 'stored';
    rememberVisit('zh-HK');
    return 'zh-HK';
  }
  const fromUrl = readUrlLangDefault();
  if (fromUrl) {
    choiceSource = 'url';
    rememberVisit(fromUrl);
    return fromUrl;
  }
  choiceSource = 'default';
  rememberVisit('zh-HK');
  return 'zh-HK';
}

/** Put the language currently on screen into a share URL. */
export function withShareLang(url) {
  if (!url) return url;
  try {
    const parsed = new URL(url, window.location.href);
    const locale = currentLocale || 'zh-HK';
    parsed.searchParams.set('lang', locale);
    return parsed.toString();
  } catch (_) {
    return url;
  }
}

export function getLocale() {
  return currentLocale;
}

export function getLocaleSource() {
  return choiceSource;
}

export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  for (const fn of listeners) {
    try { fn(currentLocale); } catch (_) {}
  }
}

export function setLocale(locale, { persist = true, source = 'user' } = {}) {
  const next = normalizeLocale(locale) || 'zh-HK';
  // Clicking the language that is already on screen must not rewrite dynamic text.
  if (next === currentLocale) {
    if (persist) {
      try { localStorage.setItem(LANG_STORAGE_KEY, next); } catch (_) {}
    }
    updateLangSwitcherUI();
    return currentLocale;
  }
  const changed = next !== currentLocale;
  currentLocale = next;
  choiceSource = source;
  if (persist) {
    try { localStorage.setItem(LANG_STORAGE_KEY, next); } catch (_) {}
  }
  try {
    document.documentElement.lang = next === 'zh-HK' ? 'zh-HK' : next;
  } catch (_) {}
  applyDomI18n(document);
  updateLangSwitcherUI();
  updatePrivacyLinks();
  if (changed) notify();
  return currentLocale;
}

/** Simple {name} interpolation. Missing keys fall back to zh-HK, then the key. */
export function t(key, vars = {}) {
  const pack = MESSAGES[currentLocale] || MESSAGES['zh-HK'] || {};
  const fallback = MESSAGES['zh-HK'] || {};
  let s = pack[key];
  if (s == null) s = fallback[key];
  if (s == null) s = key;
  if (typeof s !== 'string') s = String(s);
  return s.replace(/\{(\w+)\}/g, (_, name) => {
    const v = vars[name];
    return v == null ? '' : String(v);
  });
}

/** Font stack for canvas-drawn text: Latin-first in English so curly quotes/ellipsis are not fullwidth. */
export function canvasFontStack() {
  if (currentLocale === 'en') return '"Noto Sans", "Noto Sans TC"';
  if (currentLocale === 'ja') return '"Noto Sans JP", "Noto Sans TC"';
  return '"PingFang HK", "Noto Sans TC"';
}

/** Translate a Cantonese source string for the active locale (identity on zh-HK). */
export function tr(zhText) {
  if (zhText == null) return zhText;
  const s = String(zhText);
  if (currentLocale === 'zh-HK') return s;
  const pack = MESSAGES[currentLocale] || {};
  const raw = pack._raw || {};
  if (Object.prototype.hasOwnProperty.call(raw, s)) return raw[s];
  return s;
}

export function hasMessage(key) {
  return !!(MESSAGES[currentLocale]?.[key] || MESSAGES['zh-HK']?.[key]);
}

/** Apply data-i18n / data-i18n-html / data-i18n-title / data-i18n-placeholder / data-i18n-aria */
export function applyDomI18n(root = document) {
  if (!root?.querySelectorAll) return;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    const text = t(key);
    if (el.childElementCount === 0) el.textContent = text;
    else {
      // Prefer updating a dedicated text node / leave structure; set textContent if simple
      el.textContent = text;
    }
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (key) el.innerHTML = t(key);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.setAttribute('title', t(key));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key));
  });
  root.querySelectorAll('[data-i18n-content]').forEach((el) => {
    const key = el.getAttribute('data-i18n-content');
    if (key) el.setAttribute('content', t(key));
  });
  root.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const key = el.getAttribute('data-i18n-alt');
    if (key) el.setAttribute('alt', t(key));
  });
  // Document title when keyed
  const titleEl = document.querySelector('title[data-i18n]');
  if (titleEl) document.title = t(titleEl.getAttribute('data-i18n'));
}

/** Privacy page link: carry the active language in the URL so it opens in the same language
 *  even when the language came from the URL and nothing is saved yet. */
export function updatePrivacyLinks() {
  try {
    document.querySelectorAll('a[href^="./privacy.html"]').forEach((a) => {
      a.setAttribute('href', currentLocale === 'zh-HK' ? './privacy.html' : './privacy.html?lang=' + encodeURIComponent(currentLocale));
    });
  } catch (_) {}
}

export function updateLangSwitcherUI() {
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    const lang = normalizeLocale(btn.getAttribute('data-set-lang'));
    const active = lang === currentLocale;
    btn.classList.toggle('lang-btn-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

export function bindLangSwitcher(root = document) {
  root.querySelectorAll('[data-set-lang]').forEach((btn) => {
    if (btn.dataset.i18nBound) return;
    btn.dataset.i18nBound = '1';
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-set-lang');
      setLocale(lang, { persist: true, source: 'user' });
    });
  });
  updateLangSwitcherUI();
}

/** Localize catalog display fields without mutating gameplay ids. */
export function localizeStool(stool) {
  if (!stool?.id) return stool;
  const id = stool.id;
  return {
    ...stool,
    name: hasMessage(`stool.${id}.name`) ? t(`stool.${id}.name`) : stool.name,
    tag: hasMessage(`stool.${id}.tag`) ? t(`stool.${id}.tag`) : stool.tag,
    desc: hasMessage(`stool.${id}.desc`) ? t(`stool.${id}.desc`) : stool.desc,
  };
}

export function localizeToilet(toilet) {
  if (!toilet?.id) return toilet;
  const id = toilet.id;
  return {
    ...toilet,
    name: hasMessage(`toilet.${id}.name`) ? t(`toilet.${id}.name`) : toilet.name,
    desc: hasMessage(`toilet.${id}.desc`) ? t(`toilet.${id}.desc`) : toilet.desc,
  };
}

export function localizeDepth(depth) {
  if (!depth?.id) return depth;
  const id = depth.id;
  return {
    ...depth,
    name: hasMessage(`depth.${id}.name`) ? t(`depth.${id}.name`) : depth.name,
  };
}

export function localizeSeatTemp(seatTemp) {
  if (!seatTemp?.id) return seatTemp;
  const id = seatTemp.id;
  return {
    ...seatTemp,
    name: hasMessage(`seat.${id}.name`) ? t(`seat.${id}.name`) : seatTemp.name,
    shortLabel: hasMessage(`seat.${id}.short`) ? t(`seat.${id}.short`) : seatTemp.shortLabel,
  };
}

function keepJaOrdinal(text) {
  if (currentLocale !== 'ja' || typeof text !== 'string') return text;
  return text.replace(/第(\d)/g, '第\u2060$1');
}

export function localizeLevel(level) {
  if (!level?.id) return level;
  const id = level.id;
  const pick = (field, original) =>
    hasMessage(`level.${id}.${field}`) ? t(`level.${id}.${field}`) : original;
  return {
    ...level,
    chapter: keepJaOrdinal(pick('chapter', level.chapter)),
    timePlace: pick('timePlace', level.timePlace),
    title: keepJaOrdinal(pick('title', level.title)),
    subtitle: pick('subtitle', level.subtitle),
    storyText: pick('storyText', level.storyText),
    tip: pick('tip', level.tip),
  };
}

export function localizeTitle(title) {
  if (!title?.id) return title;
  const id = title.id;
  return {
    ...title,
    name: hasMessage(`title.${id}.name`) ? t(`title.${id}.name`) : title.name,
    hint: hasMessage(`title.${id}.hint`) ? t(`title.${id}.hint`) : title.hint,
  };
}

export function localizePollQuestion(q) {
  if (!q?.id) return q;
  const id = q.id;
  const options = (q.options || []).map((opt, i) =>
    hasMessage(`poll.${id}.opt.${i}`) ? t(`poll.${id}.opt.${i}`) : opt
  );
  const majorityLines = (q.majorityLines || []).map((line, i) =>
    hasMessage(`poll.${id}.maj.${i}`) ? t(`poll.${id}.maj.${i}`) : line
  );
  return {
    ...q,
    question: hasMessage(`poll.${id}.question`) ? t(`poll.${id}.question`) : q.question,
    options,
    majorityLines,
    closeLine: hasMessage(`poll.${id}.close`) ? t(`poll.${id}.close`) : q.closeLine,
  };
}

/** Boot: resolve locale once, apply DOM, bind switcher. Call before UI paint if possible. */
export function initI18n() {
  currentLocale = resolveInitialLocale();
  try {
    document.documentElement.lang = currentLocale === 'zh-HK' ? 'zh-HK' : currentLocale;
  } catch (_) {}
  applyDomI18n(document);
  bindLangSwitcher(document);
  updatePrivacyLinks();
  return currentLocale;
}

// Auto-init when loaded as module in browser
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initI18n(), { once: true });
  } else {
    initI18n();
  }
}
