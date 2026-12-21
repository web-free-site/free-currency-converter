#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  AFRICAN,
  MAJORS,
  CURRENCY_META,
  pairH1,
  pairPageTitle,
  pairPageDescription,
  tableAmountsFor,
  reverseTableAmounts,
  pairGuide,
  pairFaq,
  relatedPairs,
  pairTablesMarkup,
  faqJsonLd,
  breadcrumbJsonLd,
  formatConvertedAmount,
} from './pair-content.mjs';

const SITE = 'https://free-currency-converter.web-free.site';
const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const NAMES = Object.fromEntries(
  Object.entries(CURRENCY_META).map(([k, v]) => [k, v.name]),
);

const FOCUS = [...AFRICAN, ...MAJORS];

function pairs() {
  const out = [];
  for (const a of AFRICAN) {
    for (const b of MAJORS) {
      out.push([a, b]);
      out.push([b, a]);
    }
  }
  return out;
}

function slug(from, to) {
  return `${from.toLowerCase()}-to-${to.toLowerCase()}`;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function converterMarkup(lang, { pairBrand } = {}) {
  const isFr = lang === 'fr';
  const brandTitle = pairBrand
    ? `<p class="brand-heading" id="appTitle">${esc(pairBrand)}</p>`
    : `<h1 id="appTitle">${isFr ? 'Convertisseur de devises gratuit' : 'Free Currency Converter — Live African &amp; World Exchange Rates'}</h1>`;
  return `
<div class="topbar">
  <div class="topbar-left">
    <span class="fs-label" id="fsLabel">Aa</span>
    <div class="fs-controls">
      <button class="fs-btn active" data-fs="fs-sm" onclick="setFs('fs-sm',this)">A</button>
      <button class="fs-btn" data-fs="fs-md" onclick="setFs('fs-md',this)">A+</button>
      <button class="fs-btn" data-fs="fs-lg" onclick="setFs('fs-lg',this)">A++</button>
    </div>
  </div>
</div>
<div class="lang-scroll"><div class="lang-bar" id="langBar"></div></div>
<div class="quick-picks" aria-label="Popular African pairs">
  <button type="button" class="quick-pick" data-quick-from="USD" data-quick-to="RWF">USD→RWF</button>
  <button type="button" class="quick-pick" data-quick-from="EUR" data-quick-to="CDF">EUR→CDF</button>
  <button type="button" class="quick-pick" data-quick-from="USD" data-quick-to="XOF">USD→XOF</button>
  <button type="button" class="quick-pick" data-quick-from="USD" data-quick-to="KES">USD→KES</button>
  <button type="button" class="quick-pick" data-quick-from="USD" data-quick-to="UGX">USD→UGX</button>
  <button type="button" class="quick-pick" data-quick-from="USD" data-quick-to="TZS">USD→TZS</button>
</div>
<div class="card">
  <div class="card-header">
    <div class="brand">
      <img class="brand-icon" src="/logo.svg" alt="" width="34" height="34" decoding="async" aria-hidden="true">
      <div class="brand-text">
        ${brandTitle}
        <span id="appSub">${isFr ? 'Taux live · Sans clé API' : 'Live rates · No API key'}</span>
      </div>
    </div>
    <div class="live-badge"><div class="live-dot"></div><span id="liveBadge">${isFr ? 'EN DIRECT' : 'LIVE'}</span></div>
  </div>
  <div class="card-body">
    <div class="api-section">
      <span class="section-label" id="labelApiSource">${isFr ? 'Source de données' : 'Data Source'}</span>
      <div class="api-tabs">
        <button class="api-tab active" data-api="auto" onclick="switchApi('auto',this)">Open ER API</button>
        <button class="api-tab" data-api="fawaz" onclick="switchApi('fawaz',this)">Fawaz API</button>
        <button class="api-tab" data-api="frankfurter" onclick="switchApi('frankfurter',this)">Frankfurter</button>
      </div>
    </div>
    <div class="field">
      <span class="section-label" id="labelAmount">${isFr ? 'Montant' : 'Amount'}</span>
      <div class="input-row">
        <input class="amount-input" type="text" inputmode="decimal" id="amount" value="100" placeholder="0">
      </div>
    </div>
    <div class="currency-row">
      <div>
        <span class="section-label" id="labelFrom">${isFr ? 'De' : 'From'}</span>
        <div class="select-wrap"><select class="currency-select" id="from" onchange="onFromChange()"></select></div>
      </div>
      <button type="button" class="swap-btn" onclick="swapCurrencies()" title="Swap">⇄</button>
      <div>
        <span class="section-label" id="labelTo">${isFr ? 'Vers' : 'To'}</span>
        <div class="select-wrap"><select class="currency-select" id="to"></select></div>
      </div>
    </div>
    <div class="action-row">
      <button type="button" class="convert-btn" id="convertBtn" onclick="convert()">
        <span id="btnText">${isFr ? 'CONVERTIR' : 'CONVERT'}</span>
      </button>
      <button type="button" class="refresh-btn" id="refreshBtn" onclick="refreshRates()" title="Refresh">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>
      </button>
    </div>
    <div class="status-bar">
      <div class="status-left">
        <div class="status-dot" id="statusDot"></div>
        <span id="statusText">—</span>
      </div>
      <span class="status-right" id="statusTime"></span>
    </div>
    <div class="result" id="result">
      <div class="result-label" id="resultLabel">${isFr ? 'Résultat' : 'Result'}</div>
      <div class="result-amount" id="resultAmount">—</div>
      <div class="result-rate" id="resultRate"></div>
    </div>
    <div class="error-box" id="errorBox">
      <div id="errorMsg"></div>
      <div class="error-suggestion" id="errorSuggestion"></div>
    </div>
    <div class="ad-slot" data-ad-slot="nativeBelowResult" aria-label="Advertisement"><div class="ad-slot__label">${isFr ? 'Publicité' : 'Advertisement'}</div></div>
    <div class="ad-slot" data-ad-slot="content468x60" aria-label="Advertisement"><div class="ad-slot__label">${isFr ? 'Publicité' : 'Advertisement'}</div></div>
    <div class="ad-slot" data-ad-slot="content300x250" aria-label="Advertisement"><div class="ad-slot__label">${isFr ? 'Publicité' : 'Advertisement'}</div></div>
  </div>
</div>
<div class="footer" id="footerText"></div>`;
}

const LOGO_URL = `${SITE}/logo-512.png`;

function jsonLdApp() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Free Currency Converter',
    url: SITE,
    logo: LOGO_URL,
    image: LOGO_URL,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: 'Free online currency converter with live rates for RWF, CDF, XOF, XAF, KES, UGX, TZS, USD, EUR and 140+ currencies.',
  };
}

function jsonLdOrganization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Free Currency Converter',
    url: SITE,
    logo: LOGO_URL,
  };
}

function headBrandLinks() {
  return `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0d0d14">`;
}

function hreflangLinkTags({ canonical, hreflangHome, hreflangEn, hreflangFr }) {
  if (hreflangHome) {
    const en = hreflangEn || `${SITE}/`;
    const fr = hreflangFr || `${SITE}/fr/`;
    return `<link rel="alternate" hreflang="en" href="${esc(en)}">
<link rel="alternate" hreflang="fr" href="${esc(fr)}">
<link rel="alternate" hreflang="x-default" href="${esc(`${SITE}/`)}">`;
  }
  const enUrl = hreflangEn || canonical;
  return `<link rel="alternate" hreflang="en" href="${esc(enUrl)}">
<link rel="alternate" hreflang="x-default" href="${esc(enUrl)}">`;
}

function pageShell({
  lang = 'en',
  title,
  description,
  canonical,
  hreflangHome = false,
  hreflangEn,
  hreflangFr,
  extraJsonLd = [],
  preset,
  pageLang,
  bodyMain,
  footerExtra = '',
  pairScripts = '',
}) {
  const jsonBlocks = [jsonLdApp(), jsonLdOrganization(), ...extraJsonLd];
  const presetScript = preset
    ? `<script>window.PAGE_PRESET=${JSON.stringify(preset)};</script>`
    : '';
  const langScript = pageLang ? `<script>window.PAGE_LANG=${JSON.stringify(pageLang)};</script>` : '';

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${hreflangLinkTags({ canonical, hreflangHome, hreflangEn, hreflangFr })}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/app.css">
<link rel="stylesheet" href="/css/site.css">
${headBrandLinks()}
${jsonBlocks.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
<script data-cfasync="false" src="https://abscloud.org/1/f4ba04e0e743a026b2d3079d34478657"></script>
<script src="https://ref.web-free.site/r.js" defer></script>
<meta property="og:image" content="https://free-currency-converter.web-free.site/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:image" content="https://free-currency-converter.web-free.site/og.png">
</head>
<body class="has-sidebar">
<header class="site-header">
  <div class="site-header__inner">
    <a class="site-title" href="${lang === 'fr' ? '/fr/' : '/'}"><img class="site-logo" src="/logo.svg" alt="" width="32" height="32" decoding="async" aria-hidden="true"><span>Free Currency Converter</span></a>
    <nav class="site-nav" aria-label="Main">
      <a href="${lang === 'fr' ? '/' : '/fr/'}">${lang === 'fr' ? 'English' : 'Français'}</a>
      <a href="/how-to/">${lang === 'fr' ? 'Mode d\'emploi' : 'How-to'}</a>
      <a href="/faq/">FAQ</a>
      <a href="/about/">${lang === 'fr' ? 'À propos' : 'About'}</a>
      <a href="/contact/">${lang === 'fr' ? 'Contact' : 'Contact'}</a>
    </nav>
  </div>
</header>
<div class="ad-slot" data-ad-slot="header728x90" aria-label="Advertisement"><div class="ad-slot__label">${lang === 'fr' ? 'Publicité' : 'Advertisement'}</div></div>
<div class="page-layout">
  <div class="converter-wrap">
    ${bodyMain}
    ${footerExtra}
  </div>
  <aside>
    <div class="ad-slot" data-ad-slot="sidebar160x600" aria-label="Advertisement"><div class="ad-slot__label">${lang === 'fr' ? 'Publicité' : 'Advertisement'}</div></div>
    <div class="ad-slot" data-ad-slot="sidebar160x300" aria-label="Advertisement"><div class="ad-slot__label">${lang === 'fr' ? 'Publicité' : 'Advertisement'}</div></div>
  </aside>
</div>
<div class="ad-slot between" data-ad-slot="betweenToolContent728x90" aria-label="Advertisement"><div class="ad-slot__label">${lang === 'fr' ? 'Publicité' : 'Advertisement'}</div></div>
<p id="smartlink" hidden><a href="#" target="_blank" rel="sponsored noopener noreferrer">Sponsored</a></p>
<footer class="site-footer">
  <p>© ${new Date().getFullYear()} Free Currency Converter · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a></p>
  <p>${lang === 'fr' ? 'Taux indicatifs — pas pour virements officiels.' : 'Rates are indicative, not for official bank transfers.'}</p>
</footer>
<div class="ad-mobile-sticky"><div class="ad-slot" data-ad-slot="mobileSticky320x50" aria-label="Advertisement"></div></div>
<script data-cfasync="false" src="https://bauval.org/14/dc64b82b70180149584005ed6a5f1a9c"></script>
${presetScript}
${langScript}
${pairScripts}
<script src="/js/app.js" defer></script>
<script src="/js/ads.js" defer></script>
</body>
</html>`;
}

function writePage(relDir, file, html) {
  const dir = path.join(PUBLIC, relDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), html);
}

const HOME_FAQ = [
  {
    q: 'Where does this currency converter get its exchange rates?',
    a: 'With Open ER API selected (the default), your browser requests the latest table from open.er-api.com/v6. If that request fails, the tool automatically tries Fawaz Ahmed’s currency-api on jsDelivr, then pages.dev. You can also choose Fawaz API or Frankfurter manually in the Data Source tabs.',
  },
  {
    q: 'How often do the rates update on the homepage?',
    a: 'Each time you load the page, change the “From” currency, switch data sources, or click the refresh control, the converter fetches a new rate table and caches it in your browser session until you refresh again. The status bar shows the source name and the time of the last successful fetch.',
  },
  {
    q: 'Do I need an account or API key to convert currencies?',
    a: 'No. The converter runs entirely in your web browser. You do not sign up, log in, or paste an API key. Enter an amount, pick currencies, and convert—amounts you type are not stored on our servers for the conversion itself.',
  },
  {
    q: 'Can I use these rates for bank transfers or official accounting?',
    a: 'No. Rates are indicative mid-market style figures from free public feeds. Banks, mobile-money agents, and card processors apply their own spreads, fees, and cut-off times, so always confirm the final amount with your provider before sending money.',
  },
  {
    q: 'Which African and world currencies are supported?',
    a: 'The dropdown lists more than 140 ISO codes, including Rwandan franc (RWF), Congolese franc (CDF), West and Central African CFA (XOF/XAF), Kenyan shilling (KES), Ugandan shilling (UGX), Tanzanian shilling (TZS), plus majors such as USD, EUR, GBP, and many others across Africa, Asia, Europe, and the Americas.',
  },
];

function homeFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function homeFaqHtml() {
  return HOME_FAQ.map(
    ({ q, a }) => `
  <div class="faq-item">
    <h3>${esc(q)}</h3>
    <p>${esc(a)}</p>
  </div>`,
  ).join('');
}

function homeSeoEn() {
  const pairLinks = pairs()
    .map(([f, t]) => `<a href="/${slug(f, t)}/">${f} → ${t}</a>`)
    .join(' · ');
  return `
<section class="seo-block" id="homepage-guide">
  <h2>What this free currency converter does</h2>
  <p>Free Currency Converter is a browser-based tool that turns one amount from any supported ISO currency code into another using live exchange rates. It is built for travelers, freelancers, and anyone comparing African and world currencies without installing an app or creating an account. The interface highlights East and West African markets—Rwandan franc, Congolese franc, CFA franc zones, and East African shillings—while still supporting global majors such as US dollar and euro.</p>
  <p>Conversions happen on your device: you enter a number, choose “From” and “To” currencies, and the page multiplies by the cross-rate from the selected public data feed. Results are indicative only; they help you budget, compare quotes, and sanity-check a mobile-money rate before you commit to a transfer.</p>

  <h2>How to use the converter</h2>
  <ol>
    <li>Type the amount you want to convert in the <strong>Amount</strong> field (decimals are allowed).</li>
    <li>Select the source currency under <strong>From</strong> and the target under <strong>To</strong>, or tap a quick-pick chip such as USD→RWF for common African pairs.</li>
    <li>Leave <strong>Open ER API</strong> selected for the default feed with automatic Fawaz fallback, or switch tabs if you want to force Fawaz API or Frankfurter.</li>
    <li>Press <strong>Convert</strong>. Use the circular refresh button beside it to pull a fresh rate table without reloading the whole page.</li>
  </ol>
  <p>For a deeper walkthrough focused on African currencies, see <a href="/how-to-convert-african-currencies-in-your-browser/">how to convert African currencies in your browser</a>.</p>

  <h2>Currencies covered</h2>
  <p>The currency dropdown includes <strong>140+ ISO codes</strong>. African units featured on this site include <strong>RWF</strong> (Rwandan franc), <strong>CDF</strong> (Congolese franc), <strong>XOF</strong> and <strong>XAF</strong> (West and Central African CFA francs), <strong>KES</strong> (Kenyan shilling), <strong>UGX</strong> (Ugandan shilling), and <strong>TZS</strong> (Tanzanian shilling). Majors such as <strong>USD</strong>, <strong>EUR</strong>, <strong>GBP</strong>, <strong>ZAR</strong>, <strong>NGN</strong>, and <strong>GHS</strong> are available as well, so you can chain conversions through any supported base currency the APIs return.</p>
  <p>Dedicated landing pages preload popular pairs—for example <a href="/usd-to-rwf/">USD to RWF</a>, <a href="/rwf-to-usd/">RWF to USD</a>, <a href="/usd-to-kes/">USD to KES</a>, <a href="/eur-to-xof/">EUR to XOF</a>, and <a href="/cdf-to-usd/">CDF to USD</a>—so you can share a direct link instead of setting dropdowns manually. Converting millions of francs? See <a href="/million-rwf-to-usd/">million RWF to USD</a> for reference tables from 1 to 500 million Rwandan francs, or <a href="/million-xof-to-usd/">million XOF to USD</a> for West African CFA amounts in the same scale.</p>

  <h2>Where live rates come from and how they refresh</h2>
  <p>The default <strong>auto</strong> mode calls <a href="https://open.er-api.com/">open.er-api.com</a> at <code>/v6/latest/{base}</code> with no API key. If that HTTP request fails or returns an empty table, the script falls back to <a href="https://github.com/fawazahmed0/currency-api">Fawaz Ahmed currency-api</a> on jsDelivr, then on <code>latest.currency-api.pages.dev</code>. Choosing <strong>Fawaz API</strong> uses those CDNs directly; choosing <strong>Frankfurter</strong> loads European Central Bank–style data from <code>api.frankfurter.app</code>.</p>
  <p>Rates are cached per “From” currency in your browser session. Changing the from-currency, switching data sources, or clicking refresh clears the cache and triggers a new fetch; the status line shows the active source label and a local “Updated” timestamp after each successful download. There is no fixed server-side cron on this static site—the numbers you see reflect the moment your browser last requested the feed.</p>

  <h2>Tips for reading an exchange rate</h2>
  <p>The result panel shows how much target currency you get for your typed amount and displays the implied cross-rate. Remember that buy and sell prices at a bureau or bank are often different from a mid-market quote, and that CFA zones use two codes—XOF west of Nigeria and XAF in Central Africa—even though both are CFA francs. Our guide <a href="/how-to-read-an-exchange-rate/">how to read an exchange rate</a> explains base versus quote currency, spreads, and why weekend quotes can be stale.</p>

  <h2>Privacy, no sign-up, runs in your browser</h2>
  <p>You do not need to register or paste credentials to use this tool. Amounts you enter are handled in the page for arithmetic; we do not operate a login system for conversions. Live rate requests go from your browser to the public APIs listed above (and to ad or analytics partners described in our <a href="/privacy/">Privacy</a> page). For similar free utilities that also run client-side, browse the <a href="https://web-free.site/?ref=currency-converter">web-free.site</a> hub.</p>

  <h2>Popular conversion pages</h2>
  <div class="pair-links">${pairLinks}</div>

  <h2>Frequently asked questions</h2>
  ${homeFaqHtml()}
</section>`;
}

function homeSeo(lang) {
  if (lang === 'en') return homeSeoEn();
  return `
<section class="seo-block">
  <h2>Convertisseur de devises gratuit en ligne</h2>
  <p>Convertissez le franc rwandais (RWF), le franc congolais (CDF), le franc CFA (XOF/XAF), le shilling kenyan (KES), le shilling ougandais (UGX) et le shilling tanzanien (TZS) vers USD et EUR avec des taux mis à jour via open.er-api.com (secours Fawaz).</p>
  <h2>Paires populaires</h2>
  <div class="pair-links">${pairs().slice(0, 14).map(([f, t]) => `<a href="/${slug(f, t)}/">${f} → ${t}</a>`).join(' · ')}</div>
</section>`;
}

const buildRateCache = new Map();

async function fetchRatesForBuild(from) {
  if (buildRateCache.has(from)) return buildRateCache.get(from);
  const date = new Date().toISOString().slice(0, 10);
  try {
    const r = await fetch(`https://open.er-api.com/v6/latest/${from}`);
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json();
    const rates = d.rates || {};
    if (!Object.keys(rates).length) throw new Error('empty');
    rates[from] = 1;
    const payload = { rates, source: 'open.er-api.com', date };
    buildRateCache.set(from, payload);
    return payload;
  } catch {
    try {
      const fl = from.toLowerCase();
      let r = await fetch(
        `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${fl}.json`,
      );
      if (!r.ok) {
        r = await fetch(`https://latest.currency-api.pages.dev/v1/currencies/${fl}.json`);
      }
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      const raw = d[fl] || {};
      const rates = {};
      Object.keys(raw).forEach((k) => {
        rates[k.toUpperCase()] = raw[k];
      });
      rates[from] = 1;
      const payload = { rates, source: 'Fawaz API', date };
      buildRateCache.set(from, payload);
      return payload;
    } catch {
      buildRateCache.set(from, null);
      return null;
    }
  }
}

async function buildFallbackRate(from, to) {
  const table = await fetchRatesForBuild(from);
  if (!table?.rates?.[to]) return null;
  return {
    rate: table.rates[to],
    source: table.source,
    date: table.date,
  };
}

function pairFaqHtml(items) {
  return items
    .map(
      ({ q, a }) => `
  <div class="faq-item">
    <h3>${esc(q)}</h3>
    <p>${esc(a)}</p>
  </div>`,
    )
    .join('');
}

function pairPage(from, to, buildFallback) {
  const title = pairPageTitle(from, to);
  const description = pairPageDescription(from, to);
  const url = `${SITE}/${slug(from, to)}/`;
  const h1 = pairH1(from, to);
  const faqItems = pairFaq(from, to);
  const related = relatedPairs(from, to, slug, pairs);
  const relatedLinks = related
    .map(([f, t]) => `<a href="/${slug(f, t)}/">${f} → ${t}</a>`)
    .join(' · ');
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
  };
  const pairTablesConfig = {
    from,
    to,
    baseAmounts: tableAmountsFor(from),
    quoteAmounts: reverseTableAmounts(from, to),
    buildFallback: buildFallback || null,
  };
  const pairScripts = `<script>window.PAGE_PAIR=true;</script>
<script>window.PAGE_PAIR_TABLES=${JSON.stringify(pairTablesConfig)};</script>`;
  const rwfTodayNote =
    from === 'RWF' && to === 'USD'
      ? `<p>If your search is specifically for <strong>today’s</strong> indicative quote (when it updates, and how it compares to banks or mobile money), see our <a href="/rwf-usd-exchange-rate-today/">RWF USD exchange rate today</a> page.</p>`
      : '';
  const millionRwfLink =
    (from === 'RWF' && to === 'USD') || (from === 'USD' && to === 'RWF')
      ? `<p>Converting millions of francs? See <a href="/million-rwf-to-usd/">million RWF to USD</a>.</p>`
      : '';
  const millionXofLink =
    (from === 'XOF' && to === 'USD') || (from === 'USD' && to === 'XOF')
      ? `<p>Converting millions of CFA francs? See <a href="/million-xof-to-usd/">million XOF to USD</a>.</p>`
      : '';

  return pageShell({
    title,
    description,
    canonical: url,
    preset: { from, to, amount: tableAmountsFor(from)[0] || 1000 },
    pairScripts,
    bodyMain:
      converterMarkup('en', { pairBrand: `${from} → ${to}` }) +
      `
<section class="seo-block pair-page-content">
  <h1>${esc(h1)}</h1>
  <div class="pair-guide">
    ${pairGuide(from, to)}
    ${rwfTodayNote}
    ${millionRwfLink}
    ${millionXofLink}
  </div>
  ${pairTablesMarkup(from, to, buildFallback)}
  <h2>Related converters</h2>
  <p>Reverse pair: <a href="/${slug(to, from)}/">${to} to ${from}</a>. Also see <a href="/">free currency converter homepage</a> for all African pairs, or jump to ${relatedLinks}.</p>
  <h2>Frequently asked questions</h2>
  ${pairFaqHtml(faqItems)}
</section>`,
    extraJsonLd: [
      webPage,
      breadcrumbJsonLd(from, to, SITE, slug),
      faqJsonLd(faqItems),
    ],
  });
}

const RWF_TODAY_FAQ = [
  {
    q: 'What does “RWF to USD exchange rate today” mean on this page?',
    a: 'It is the indicative mid-market-style cross-rate from public feeds (open.er-api.com by default, with Fawaz fallback) as loaded in your browser right now—not an official National Bank of Rwanda fixing or a bank teller price. The converter and tables show the same number once rates are fetched.',
  },
  {
    q: 'When does the rate shown here update?',
    a: 'Your browser downloads a fresh currency table when you open the page, change the From currency, pick a different data source, or click the circular refresh button beside Convert. Until then, the session cache holds the last successful download; the status bar shows the source and time.',
  },
  {
    q: 'Why is my bank, bureau, or MTN MoMo rate different from today’s figure?',
    a: 'Retail providers quote buy and sell prices with spreads, fees, and rounding. Mobile-money cash-in or cash-out in Rwanda may also use agent margins. This page shows a reference mid-market level so you can compare how far a quoted price sits from that benchmark.',
  },
  {
    q: 'Is a “FRW to USD today” search the same as RWF to USD?',
    a: 'Yes in everyday language. FRW is an older label for the Rwandan franc; the ISO code is RWF. This page presets the converter to RWF → USD so FRW and RWF queries land on the same live pair.',
  },
  {
    q: 'Can I use today’s rate on this page for payroll or invoices?',
    a: 'Only as a planning estimate. For contracts, tax, or audited accounts, use the exchange rate your bank, employer, or payment platform actually applies on the value date, plus any fees. Treat the live number here as a sanity check before you sign off.',
  },
  {
    q: 'How do I estimate a US dollar amount for a specific RWF salary or transfer?',
    a: 'Enter the franc amount in the converter with From set to RWF and To to USD, then press Convert. For common sizes, use the quick-reference tables below—they fill from the same rate as the converter after your browser loads data.',
  },
];

function rwfTodayBreadcrumbJsonLd() {
  const pageUrl = `${SITE}/rwf-usd-exchange-rate-today/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'RWF to USD exchange rate today', item: pageUrl },
    ],
  };
}

function rwfUsdExchangeRateTodayPage(buildFallback) {
  const from = 'RWF';
  const to = 'USD';
  const url = `${SITE}/rwf-usd-exchange-rate-today/`;
  const title = 'RWF to USD Exchange Rate Today — Live Rwanda Franc vs US Dollar';
  const description =
    'See today’s indicative Rwanda franc to US dollar rate with a live RWF→USD converter, quick amount tables, and plain guidance on banks, MTN MoMo, and mid-market feeds—free, no signup.';
  const pairTablesConfig = {
    from,
    to,
    baseAmounts: tableAmountsFor(from),
    quoteAmounts: reverseTableAmounts(from, to),
    buildFallback: buildFallback || null,
  };
  const pairScripts = `<script>window.PAGE_PAIR=true;</script>
<script>window.PAGE_PAIR_TABLES=${JSON.stringify(pairTablesConfig)};</script>`;
  const faqHtml = pairFaqHtml(RWF_TODAY_FAQ);
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
  };

  return pageShell({
    title,
    description,
    canonical: url,
    preset: { from, to, amount: 10_000 },
    pairScripts,
    bodyMain:
      converterMarkup('en', { pairBrand: `${from} → ${to}` }) +
      `
<section class="seo-block pair-page-content">
  <h1>Rwanda franc to US dollar exchange rate today</h1>
  <p>People searching for <strong>RWF USD exchange rate today</strong>, <strong>Rwanda franc to US dollar exchange rate today</strong>, or even <strong>FRW to USD today</strong> usually want one thing: a current number they can trust enough to budget a payment, compare a quote, or sense-check mobile money before they commit. This page shows that figure in the converter above—preset to <strong>RWF → USD</strong>—and explains what “today” actually means when the data comes from a free public feed cached in your browser rather than from a bank counter in Kigali.</p>

  <h2>What you are looking at</h2>
  <p>The Rwandan franc (ISO code <strong>RWF</strong>, often written FRw) is legal tender in Rwanda. The US dollar is the global quote currency many freelancers, NGOs, and importers use when invoices are denominated in USD. The live line in the tool is a <em>mid-market-style reference</em>: one unit of RWF expressed in USD using cross-rates from open.er-api.com when available, with automatic fallback to Fawaz Ahmed’s currency-api if the primary request fails. It is the same machinery as our dedicated <a href="/rwf-to-usd/">RWF to USD</a> pair page, arranged here for “today” intent queries.</p>
  <p>Nothing on this page is a promise from a licensed dealer. It does not replace a PDF rate sheet from your bank, a negotiated FX desk quote, or the tariff MTN MoMo or Airtel Money shows at cash-out time. It <em>does</em> give you a reproducible benchmark: load the page, note the source and timestamp in the status bar, and compare any retail offer against that level. For a fuller tour of bid/ask spreads and mid-market wording, see <a href="/how-to-read-an-exchange-rate/">how to read an exchange rate</a>.</p>

  <h2>What “today’s rate” means with a browser-based feed</h2>
  <p>Financial news headlines sometimes speak as if there is a single official “today” price for every currency pair. In practice, free aggregator APIs publish periodic tables derived from market data. When you visit this page, your device requests the latest table your chosen source exposes. That download might align with calendar “today” in your time zone, or it might reflect the provider’s last server update a few hours earlier—always read the <strong>Updated</strong> time beside the green status dot.</p>
  <p>After a successful fetch, the rate is held in memory for your session so repeat conversions do not hammer the network. It changes when you explicitly refresh (page reload, data-source tab change, From-currency change, or the circular refresh control). If you leave the tab open overnight and come back without refreshing, you may still see yesterday’s cached table until you pull a new one. That behaviour is normal for a lightweight client-side tool without a paid real-time terminal.</p>

  <h2>Why banks, bureaux, and mobile money differ from the live mid-market line</h2>
  <p>Commercial banks in Rwanda and international correspondents quote <strong>buy</strong> and <strong>sell</strong> prices around a mid level. They earn margin on the spread and may add wire fees, SWIFT charges, or minimum ticket sizes. A forex bureau on a high street can be faster for cash but builds its rent and risk into a wider spread. Neither is “wrong”; they are retail products layered on top of interbank references.</p>
  <p><strong>MTN MoMo</strong> and <strong>Airtel Money</strong> paths add another layer: agent commissions, tier limits, and sometimes USD wallets quoted differently from franc cash-in. A diaspora sender might see an attractive USD→RWF corridor rate while the recipient’s cash-out in francs embeds a different effective cross-rate. Use the converter here to translate a proposed franc salary or invoice into USD at the mid-market reference, then ask your provider for their all-in franc or dollar figure and measure the gap.</p>

  <h2>Using this page for salaries, invoices, and transfers</h2>
  <p><strong>Salary estimate.</strong> If a Kigali employer quotes net pay in francs and you report to a USD-denominated lender, enter the monthly franc total in the Amount field, keep RWF→USD selected, and convert. Round mentally for tax withholding you already know applies outside this tool.</p>
  <p><strong>Invoice in USD, payment in francs.</strong> Start from the invoice’s USD line items, flip the pair mentally with our <a href="/usd-to-rwf/">USD to RWF</a> page if you need the reverse direction, or swap currencies in the widget. Compare the franc total to what your bank expects on the value date.</p>
  <p><strong>Incoming remittance.</strong> Before you accept a quote from a money transfer operator, refresh rates here and record the mid-market USD equivalent of the franc amount you expect to receive. If the operator’s fee-inclusive rate is more than a few percent away, you have a concrete question to ask before sending.</p>

  <h2>Worked example from the live rate</h2>
  <p id="pairLiveExample" data-amount="2500000">Loading example using the displayed RWF→USD rate…</p>
  <p>The sentence above recalculates when your browser loads or refreshes the rate table—it uses the same mid-market factor as the converter, not a hardcoded historical fixing. You can change the amount field to <strong>2,500,000</strong> yourself to mirror the example in the result panel.</p>

  ${pairTablesMarkup(from, to, buildFallback)}

  <h2>Related tools</h2>
  <p>Stable pair landing pages: <a href="/rwf-to-usd/">RWF to USD</a> and <a href="/usd-to-rwf/">USD to RWF</a>. Converting millions of francs? See <a href="/million-rwf-to-usd/">million RWF to USD</a>. Educational background: <a href="/how-to-read-an-exchange-rate/">how to read an exchange rate</a>.</p>

  <h2>Frequently asked questions about today’s RWF→USD rate</h2>
  ${faqHtml}
</section>`,
    extraJsonLd: [webPage, rwfTodayBreadcrumbJsonLd(), faqJsonLd(RWF_TODAY_FAQ)],
  });
}

const MILLION_RWF_TIERS = [1, 2, 5, 6, 10, 20, 25, 50, 100, 200, 500];
const MILLION_USD_REVERSE = [1_000, 10_000, 100_000, 1_000_000];

const MILLION_RWF_FAQ = [
  {
    q: 'How much is 100 million RWF in US dollars?',
    a: 'At the mid-market reference rate shown in the converter and million-RWF table on this page, divide 100,000,000 francs by the implied RWF-per-USD level—or read the 100 million row directly. Banks and remittance firms may quote a lower net USD amount after spreads and fees.',
  },
  {
    q: 'How much is 6 million Rwandan francs in dollars?',
    a: 'Six million francs equals 6,000,000 RWF. Use the 6 million row in the table below or type 6000000 in the converter with From set to RWF and To to USD. The figure updates when your browser loads or refreshes the public rate feed.',
  },
  {
    q: 'Is FRW the same as RWF when converting to USD?',
    a: 'Yes. FRW, Frw, and RWF refer to the same Rwandan franc in everyday speech and on many mobile-money screens. The ISO 4217 code is RWF; searches for “frw to usd” or “rwanda currency to usd” map to the same conversion.',
  },
  {
    q: 'What rate should I expect for a large RWF to USD transfer?',
    a: 'This page shows a mid-market-style reference from open.er-api.com (with Fawaz fallback). Commercial banks, forex bureaux, and international remittance corridors quote retail buy/sell rates with margins. For multi-million-franc deals, ask for an all-in USD figure and compare it to the mid-market table before you sign.',
  },
  {
    q: 'How do I write one million Rwandan francs?',
    a: 'One million francs is written 1,000,000 RWF (or 1,000,000 FRW). In tables people often say “1 million RWF” instead of counting every zero. This page labels amounts in millions while the converter accepts the full integer.',
  },
  {
    q: 'Do the million-franc table numbers update automatically?',
    a: 'Yes. Cells are filled at build time from a rate snapshot, then your browser replaces them with the same live mid-market factor the converter uses when rates load or when you tap refresh.',
  },
];

function millionRwfBreadcrumbJsonLd() {
  const pageUrl = `${SITE}/million-rwf-to-usd/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Million RWF to USD', item: pageUrl },
    ],
  };
}

function millionRwfFwdCell(rwfAmount, buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') return '…';
  return `${formatConvertedAmount(rwfAmount * buildFallback.rate)} USD`;
}

function millionRwfRevCell(usdAmount, buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') return '…';
  const rwf = usdAmount / buildFallback.rate;
  const millions = rwf / 1_000_000;
  return `${millions.toLocaleString('en-US', { maximumFractionDigits: 2 })} million RWF`;
}

function millionRwfTablesMarkup(buildFallback) {
  const fwdRows = MILLION_RWF_TIERS.map((m) => {
    const rwf = m * 1_000_000;
    const label = `${m.toLocaleString('en-US')} million RWF`;
    return `<tr><td>${label}</td><td class="pair-table-val" data-pair-fwd="${rwf}">${millionRwfFwdCell(rwf, buildFallback)}</td></tr>`;
  }).join('');
  const revRows = MILLION_USD_REVERSE.map((usd) => {
    const label = `${usd.toLocaleString('en-US')} USD`;
    return `<tr><td>${label}</td><td class="pair-table-val" data-pair-rev="${usd}">${millionRwfRevCell(usd, buildFallback)}</td></tr>`;
  }).join('');
  const fbNote = buildFallback
    ? `Build-time snapshot: 1 RWF = ${buildFallback.rate} USD (${buildFallback.source}, ${buildFallback.date}).`
    : 'Live rate loading…';

  return `
  <h2>Millions of RWF to USD — quick reference</h2>
  <p class="pair-rate-meta" id="pairRateMeta">${fbNote} Tables below update from the same live rate as the converter.</p>
  <h3>RWF (millions) → USD</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="Millions of RWF to USD">
      <thead><tr><th>Rwandan francs</th><th>≈ US dollars</th></tr></thead>
      <tbody>${fwdRows}</tbody>
    </table>
  </div>
  <p class="pair-rate-meta">US dollar equivalents use the ${buildFallback ? `${buildFallback.date} ${buildFallback.source}` : 'live'} mid-market snapshot for whole-million franc amounts; your browser refreshes them with the converter.</p>
  <h3>USD → RWF (millions)</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="US dollars to millions of RWF">
      <thead><tr><th>US dollars</th><th>≈ Rwandan francs</th></tr></thead>
      <tbody>${revRows}</tbody>
    </table>
  </div>
  <p class="pair-rate-meta">Reverse rows express franc totals in millions of RWF for easier reading on large-dollar amounts.</p>`;
}

function millionRwfWorkedExamples(buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') {
    return '<p>Worked examples appear once the build-time rate snapshot is available.</p>';
  }
  const rate = buildFallback.rate;
  const src = `${buildFallback.source}, ${buildFallback.date}`;
  const ex6m = 6_000_000 * rate;
  const ex100m = 100_000_000 * rate;
  return `<p><strong>6 million RWF example.</strong> Six million francs is 6,000,000 RWF. At the snapshot mid-market rate of <strong>1 RWF = ${rate} USD</strong> (${src}), that is about <strong>${formatConvertedAmount(ex6m)} USD</strong> before any bank spread, wire fee, or mobile-money margin. Your provider’s quote can differ; treat this as a benchmark.</p>
  <p><strong>100 million RWF example.</strong> One hundred million francs (100,000,000 RWF) converts to roughly <strong>${formatConvertedAmount(ex100m)} USD</strong> at the same snapshot rate. Searches for “100 million rwf to usd” usually want this scale—use the 100 million row in the table or type the full integer in the converter. Rates move over time; refresh before you rely on a figure for a contract or transfer.</p>`;
}

function millionRwfToUsdPage(buildFallback) {
  const from = 'RWF';
  const to = 'USD';
  const url = `${SITE}/million-rwf-to-usd/`;
  const title =
    'Million RWF to USD — Convert 1 to 500 Million Rwandan Francs (FRW) to Dollars';
  const description =
    'Convert 1 to 500 million Rwandan francs (RWF/FRW) to US dollars with build-time and live mid-market tables, transfer guidance for large amounts, and an RWF→USD converter—free, no signup.';
  const pairTablesConfig = {
    from,
    to,
    baseAmounts: MILLION_RWF_TIERS.map((m) => m * 1_000_000),
    quoteAmounts: MILLION_USD_REVERSE,
    buildFallback: buildFallback || null,
    revRwfAsMillions: true,
  };
  const pairScripts = `<script>window.PAGE_PAIR=true;</script>
<script>window.PAGE_PAIR_TABLES=${JSON.stringify(pairTablesConfig)};</script>`;
  const faqHtml = pairFaqHtml(MILLION_RWF_FAQ);
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
  };

  return pageShell({
    title,
    description,
    canonical: url,
    preset: { from, to, amount: 6_000_000 },
    pairScripts,
    bodyMain:
      converterMarkup('en', { pairBrand: `${from} → ${to}` }) +
      `
<section class="seo-block pair-page-content">
  <h1>Million RWF to USD: Rwandan francs (FRW) in millions to US dollars</h1>
  <p>Searches such as <strong>100 million rwf to usd</strong>, <strong>6 million rwandan francs to dollars</strong>, <strong>frw to usd</strong>, <strong>rwandan francs to us dollars</strong>, and <strong>rwanda currency to usd</strong> usually involve large franc totals—project budgets, property deposits, NGO grants, or salary caps expressed in millions rather than thousands. This page translates those million-scale amounts into US dollars using the same mid-market-style feed as the <a href="/rwf-to-usd/">RWF to USD</a> converter above, with reference tables from <strong>1 million through 500 million RWF</strong> and plain guidance on naming, rounding, and retail spreads on big transfers.</p>

  <h2>How to read million-franc amounts</h2>
  <p>In Rwanda, <strong>1,000,000 RWF equals one million francs</strong>. People write “1 million RWF” in proposals but payment systems often expect the full integer <strong>1000000</strong>. The converter accepts either style: type the complete number, or pick a row from the table and mirror that value in the Amount field. When you see <strong>6 million</strong>, that is <strong>6,000,000 RWF</strong>; <strong>100 million</strong> is <strong>100,000,000 RWF</strong>. Consistency matters on large wires—off-by-one-zero mistakes are costly.</p>

  <h2>RWF, FRW, and Frw — the same currency</h2>
  <p>The legal tender of Rwanda is the <strong>Rwandan franc</strong>. The ISO 4217 code is <strong>RWF</strong>. Older invoices, SMS receipts, and some diaspora forums still say <strong>FRW</strong> or <strong>Frw</strong>; mobile-money screens may show either label. All of them refer to the same unit when you convert <strong>rwanda currency to usd</strong>. This site standardises on RWF in markup and tables, but the math is identical for FRW queries.</p>

  <h2>Mid-market reference vs bank, mobile money, and remittance rates</h2>
  <p>The live line in the tool is an indicative <em>mid-market-style</em> cross-rate from <strong>open.er-api.com</strong> when available, with automatic fallback to <strong>Fawaz</strong> currency-api—the same stack documented on our <a href="/rwf-usd-exchange-rate-today/">RWF USD exchange rate today</a> page. It is not a National Bank of Rwanda fixing, a forex bureau buy price, or an MTN MoMo cash-out quote.</p>
  <p>For <strong>large transfers</strong>, retail providers widen spreads, add flat wire fees, and may round to the nearest dollar or hundred francs. A remittance quote that looks generous on “today’s rate” can shrink once fees land. Use the tables here as a benchmark, then ask your bank or operator for an <em>all-in</em> USD or RWF total. If the gap is more than a few percent, negotiate or compare corridors before you move six- or seven-figure franc amounts.</p>

  <h2>Rounding and display</h2>
  <p>Tables round US dollar equivalents to match the converter’s display rules (more decimals for small totals, fewer for very large dollar lines). Cumulative rounding on multi-million-franc rows can differ slightly from multiplying the rate by hand on a spreadsheet—always treat the converter result after a fresh rate fetch as the live check. For legal documents, use the rate your institution stamps on the value date.</p>

  <h2>Worked examples at the build-time snapshot rate</h2>
  ${millionRwfWorkedExamples(buildFallback)}
  <p id="pairLiveExample" data-amount="6000000">Loading live example using the displayed RWF→USD rate…</p>
  <p>The live sentence above follows the same mid-market factor as the converter when your browser refreshes rates. Exchange rates change daily—reload this page or use the circular refresh control beside Convert before you rely on a figure.</p>

  ${millionRwfTablesMarkup(buildFallback)}

  <h2>Use the converter for any franc total</h2>
  <p>Need an amount that is not a round million? The widget at the top is preset to <strong>RWF → USD</strong>. Enter any integer (for example <strong>3500000</strong> for 3.5 million francs) and press Convert. For smaller day-to-day amounts and the full quick-reference ladder, visit the dedicated <a href="/rwf-to-usd/">RWF to USD</a> pair page or flip direction on <a href="/usd-to-rwf/">USD to RWF</a>.</p>

  <h2>Related pages</h2>
  <p><a href="/">Free Currency Converter homepage</a> · <a href="/rwf-to-usd/">RWF to USD</a> · <a href="/usd-to-rwf/">USD to RWF</a> · <a href="/rwf-usd-exchange-rate-today/">RWF USD exchange rate today</a> · West African CFA at million scale: <a href="/million-xof-to-usd/">million XOF to USD</a></p>

  <h2>Frequently asked questions</h2>
  ${faqHtml}
</section>`,
    extraJsonLd: [webPage, millionRwfBreadcrumbJsonLd(), faqJsonLd(MILLION_RWF_FAQ)],
  });
}

const MILLION_XOF_TIERS = [1, 2, 5, 10, 20, 50, 100, 200, 500];
const SUBMILLION_XOF_AMOUNTS = [100_000, 250_000, 500_000];
const MILLION_USD_REVERSE_XOF = [1_000, 10_000, 100_000, 1_000_000];

const MILLION_XOF_FAQ = [
  {
    q: 'How much is 1 million CFA francs in US dollars?',
    a: 'One million West African CFA francs equals 1,000,000 XOF. At the mid-market reference rate in the converter and tables on this page, divide by the implied XOF-per-USD level—or read the 1 million row directly. Banks, forex desks, and remittance corridors may quote fewer dollars after spreads and fees.',
  },
  {
    q: 'How much is 5 million XOF in USD?',
    a: 'Five million francs is 5,000,000 XOF. Use the 5 million row in the table below or type 5000000 in the converter with From set to XOF and To to USD. The figure updates when your browser loads or refreshes the public rate feed.',
  },
  {
    q: 'Is XOF the same as the West African CFA franc (FCFA)?',
    a: 'Yes. XOF is the ISO 4217 code for the West African CFA franc issued by BCEAO (Banque Centrale des États de l’Afrique de l’Ouest). People say “CFA”, “FCFA”, or “franc CFA” in contracts and on Orange Money or Wave screens—the unit is the same for conversion to USD.',
  },
  {
    q: 'Why does the XOF to USD rate change when the euro moves?',
    a: 'XOF is pegged to the euro at exactly 655.957 XOF per 1 EUR. There is no separate daily XOF fixing against the dollar: the XOF→USD cross-rate is derived from that euro peg and the live EUR/USD market. When the dollar strengthens against the euro, each XOF buys slightly fewer USD, and vice versa.',
  },
  {
    q: 'Can I spend West African XOF in Central African XAF countries?',
    a: 'No. XOF (BCEAO, West Africa) and XAF (BEAC, Central Africa) have the same face value per franc—1 XOF equals 1 XAF in theory—but they are separate currencies with different banknotes and clearing systems. For dollar conversion of Central African CFA, use the XAF to USD pair page on this site.',
  },
  {
    q: 'Do the million-XOF table numbers update automatically?',
    a: 'Yes. Cells are filled at build time from a rate snapshot, then your browser replaces them with the same live mid-market factor the converter uses when rates load or when you tap refresh.',
  },
];

function millionXofBreadcrumbJsonLd() {
  const pageUrl = `${SITE}/million-xof-to-usd/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Million XOF to USD', item: pageUrl },
    ],
  };
}

function millionXofFwdCell(xofAmount, buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') return '…';
  return `${formatConvertedAmount(xofAmount * buildFallback.rate)} USD`;
}

function millionXofRevCell(usdAmount, buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') return '…';
  const xof = usdAmount / buildFallback.rate;
  const millions = xof / 1_000_000;
  return `${millions.toLocaleString('en-US', { maximumFractionDigits: 2 })} million XOF`;
}

function millionXofFwdLabel(xofAmount) {
  if (xofAmount >= 1_000_000) {
    const m = xofAmount / 1_000_000;
    const mLabel =
      Number.isInteger(m) ? m.toLocaleString('en-US') : String(m);
    return `${mLabel} million XOF`;
  }
  return `${xofAmount.toLocaleString('en-US')} XOF`;
}

function millionXofTablesMarkup(buildFallback) {
  const subRows = SUBMILLION_XOF_AMOUNTS.map((xof) => {
    const label = millionXofFwdLabel(xof);
    return `<tr><td>${label}</td><td class="pair-table-val" data-pair-fwd="${xof}">${millionXofFwdCell(xof, buildFallback)}</td></tr>`;
  }).join('');
  const fwdRows = MILLION_XOF_TIERS.map((m) => {
    const xof = m * 1_000_000;
    const label = `${m.toLocaleString('en-US')} million XOF`;
    return `<tr><td>${label}</td><td class="pair-table-val" data-pair-fwd="${xof}">${millionXofFwdCell(xof, buildFallback)}</td></tr>`;
  }).join('');
  const revRows = MILLION_USD_REVERSE_XOF.map((usd) => {
    const label = `${usd.toLocaleString('en-US')} USD`;
    return `<tr><td>${label}</td><td class="pair-table-val" data-pair-rev="${usd}">${millionXofRevCell(usd, buildFallback)}</td></tr>`;
  }).join('');
  const fbNote = buildFallback
    ? `Build-time snapshot: 1 XOF = ${buildFallback.rate} USD (${buildFallback.source}, ${buildFallback.date}).`
    : 'Live rate loading…';

  return `
  <h2>Millions of XOF to USD — quick reference</h2>
  <p class="pair-rate-meta" id="pairRateMeta">${fbNote} Tables below update from the same live rate as the converter.</p>
  <h3>Common sub-million amounts (XOF → USD)</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="Sub-million XOF to USD">
      <thead><tr><th>West African CFA francs</th><th>≈ US dollars</th></tr></thead>
      <tbody>${subRows}</tbody>
    </table>
  </div>
  <h3>XOF (millions) → USD</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="Millions of XOF to USD">
      <thead><tr><th>West African CFA francs</th><th>≈ US dollars</th></tr></thead>
      <tbody>${fwdRows}</tbody>
    </table>
  </div>
  <p class="pair-rate-meta">US dollar equivalents use the ${buildFallback ? `${buildFallback.date} ${buildFallback.source}` : 'live'} mid-market snapshot for whole-million franc amounts; your browser refreshes them with the converter.</p>
  <h3>USD → XOF (millions)</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="US dollars to millions of XOF">
      <thead><tr><th>US dollars</th><th>≈ West African CFA francs</th></tr></thead>
      <tbody>${revRows}</tbody>
    </table>
  </div>
  <p class="pair-rate-meta">Reverse rows express franc totals in millions of XOF for easier reading on large-dollar amounts.</p>`;
}

function millionXofWorkedExamples(buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') {
    return '<p>Worked examples appear once the build-time rate snapshot is available.</p>';
  }
  const rate = buildFallback.rate;
  const src = `${buildFallback.source}, ${buildFallback.date}`;
  const exCar = 3_500_000 * rate;
  const exSalary = 250_000 * rate;
  const exPlot = 50_000_000 * rate;
  const ex1m = 1_000_000 * rate;
  const spreadPct = 0.03;
  const bankUsd = ex1m * (1 - spreadPct);
  return `<p><strong>3.5 million XOF car example.</strong> A used import listed at <strong>3,500,000 XOF</strong> in Dakar or Abidjan is 3.5 million francs on the sticker. At the snapshot mid-market rate of <strong>1 XOF = ${rate} USD</strong> (${src}), that list price is about <strong>${formatConvertedAmount(exCar)} USD</strong> before registration, customs, or dealer financing fees priced separately in francs.</p>
  <p><strong>250,000 XOF monthly salary example.</strong> Net pay of <strong>250,000 XOF</strong> per month is a common band for mid-level roles in franc-zone capitals. At the same snapshot rate, one month’s pay converts to roughly <strong>${formatConvertedAmount(exSalary)} USD</strong> at the mid-market reference—useful when you report income to a USD lender or compare with a remote contract quoted in dollars. Multiply by twelve for a crude annual USD equivalent, then adjust for bonuses and taxes your employer handles outside this tool.</p>
  <p><strong>50 million XOF land plot example.</strong> Peri-urban plots and residential lots are often quoted at <strong>50,000,000 XOF</strong> (50 million) or more. At the snapshot rate, 50 million francs is about <strong>${formatConvertedAmount(exPlot)} USD</strong>. Notary fees, survey costs, and mobile-money limits on a single transaction may apply on top; treat the USD line as a planning figure, not a legal settlement amount.</p>
  <p><strong>Bank spread illustration on 1 million XOF.</strong> Suppose the mid-market table shows <strong>1,000,000 XOF ≈ ${formatConvertedAmount(ex1m)} USD</strong>. A bank might sell you dollars at a <strong>3%</strong> weaker effective rate plus a flat wire fee. On francs alone, 3% margin would shrink the dollar side to about <strong>${formatConvertedAmount(bankUsd)} USD</strong> before fees—always ask for an all-in quote and compare to the live converter on this page.</p>`;
}

function millionXofToUsdPage(buildFallback) {
  const from = 'XOF';
  const to = 'USD';
  const url = `${SITE}/million-xof-to-usd/`;
  const title =
    'Million XOF to USD — Convert 1 to 500 Million CFA Francs (BCEAO) to Dollars';
  const description =
    'Convert 1 to 500 million West African CFA francs (XOF/FCFA, BCEAO) to US dollars with build-time and live mid-market tables, euro-peg context, transfer guidance, and an XOF→USD converter—free, no signup.';
  const allFwdAmounts = [
    ...SUBMILLION_XOF_AMOUNTS,
    ...MILLION_XOF_TIERS.map((m) => m * 1_000_000),
  ];
  const pairTablesConfig = {
    from,
    to,
    baseAmounts: allFwdAmounts,
    quoteAmounts: MILLION_USD_REVERSE_XOF,
    buildFallback: buildFallback || null,
    revXofAsMillions: true,
  };
  const pairScripts = `<script>window.PAGE_PAIR=true;</script>
<script>window.PAGE_PAIR_TABLES=${JSON.stringify(pairTablesConfig)};</script>`;
  const faqHtml = pairFaqHtml(MILLION_XOF_FAQ);
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
  };

  return pageShell({
    title,
    description,
    canonical: url,
    preset: { from, to, amount: 5_000_000 },
    pairScripts,
    bodyMain:
      converterMarkup('en', { pairBrand: `${from} → ${to}` }) +
      `
<section class="seo-block pair-page-content">
  <h1>Million XOF to USD: West African CFA francs in millions to US dollars</h1>
  <p>People search <strong>convert xof to dollars</strong>, <strong>1 million cfa to usd</strong>, <strong>million cfa francs to dollars</strong>, and <strong>5 million xof to usd</strong> when salaries, rent, school fees, cars, and land deals in Senegal, Côte d’Ivoire, Mali, Burkina Faso, Benin, Togo, Niger, or Guinea-Bissau are quoted in hundreds of thousands or millions of <strong>francs CFA</strong>. This page turns those large <strong>XOF</strong> totals into <strong>US dollars</strong> using the same mid-market-style feed as the <a href="/xof-to-usd/">XOF to USD</a> converter above, with reference tables from sub-million amounts through <strong>500 million XOF</strong>, context on the euro peg, and plain notes on spreads when you move real money.</p>

  <h2>How to read large CFA amounts in West Africa</h2>
  <p>In the BCEAO zone, <strong>1,000,000 XOF is one million francs</strong>. Colloquially you hear “<strong>un million</strong>”, “<strong>1 M FCFA</strong>”, or “<strong>1 million CFA</strong>”. French-language invoices may space digits as <strong>1 000 000</strong> (thin spaces between groups of three). Payment APIs and bank wires usually want the plain integer <strong>1000000</strong> without spaces. The converter at the top accepts any integer; the tables label rows in “million XOF” for readability while storing the full franc count in the markup.</p>
  <p>When a broker quotes <strong>50 million</strong> for a plot in the Dakar banlieue or Abidjan suburbs, that means <strong>50,000,000 XOF</strong>, not fifty thousand. Off-by-one-zero errors are expensive on property and vehicle imports—cross-check the written figure against the numeric field before you sign.</p>

  <h2>XOF, CFA, and FCFA — the same West African franc</h2>
  <p>The ISO code for the West African CFA franc is <strong>XOF</strong>. It circulates in the eight member states of the West African Economic and Monetary Union under the supervision of <strong>BCEAO</strong>. Daily speech uses <strong>CFA</strong> or <strong>FCFA</strong> interchangeably with XOF on <strong>Orange Money</strong>, <strong>Wave</strong>, <strong>MTN MoMo</strong> where available, and at forex bureaus. This site uses XOF in tables and metadata, but queries like “cfa to dollars” or “convert xof to dollars” refer to the same unit.</p>

  <h2>Why XOF→USD follows the euro (655.957 peg)</h2>
  <p>West African CFA francs are <strong>pegged to the euro</strong> at a fixed rate of <strong>655.957 XOF = 1 EUR</strong>. That peg is not a market quote—it is the anchor of the currency board arrangement. There is no independent daily “XOF fixing” against the US dollar in the same way as a free-floating naira or rand.</p>
  <p>To think in dollars, combine the peg with the live <strong>EUR/USD</strong> rate your data feed provides. If the euro buys <strong>U</strong> US dollars on the market, then one US dollar is worth about <strong>655.957 ÷ U</strong> francs, and one franc is worth about <strong>U ÷ 655.957</strong> dollars before spreads. When the dollar strengthens against the euro, each XOF converts to slightly fewer USD; when the dollar weakens, franc totals map to more dollars even though the franc–euro rate never moves.</p>
  <p>Our converter and tables show the implied <strong>XOF/USD cross</strong> from public APIs (<strong>open.er-api.com</strong> with <strong>Fawaz</strong> fallback)—the same stack as on <a href="/xof-to-usd/">XOF to USD</a>. For euro-side budgeting, open <a href="/xof-to-eur/">XOF to EUR</a> where the peg should appear as a stable reference near 655.957 francs per euro aside from rounding.</p>

  <h2>XOF (West Africa) versus XAF (Central Africa)</h2>
  <p><strong>XAF</strong> is the Central African CFA franc under <strong>BEAC</strong> (Cameroon, Gabon, Chad, Congo, CAR, Equatorial Guinea). Parity is <strong>1 XOF = 1 XAF</strong> in value, but the currencies are <strong>not interchangeable</strong>: different banknote series, different central banks, and different clearing when you cross regions. A contract in Yaoundé is in XAF; a salary in Lomé is in XOF. For Central African francs to dollars, use <a href="/xaf-to-usd/">XAF to USD</a>. For importing goods priced in Dakar versus Douala, pick the code that matches the invoice.</p>

  <h2>Mid-market reference versus banks, bureaux, and mobile money</h2>
  <p>The live line on this page is an indicative <em>mid-market-style</em> cross-rate, not a BCEAO auction, not a street <em>change</em> buy price, and not an international remittance “receive” rate after hidden margin. Commercial banks in the UEMOA zone quote retail <strong>buy</strong> and <strong>sell</strong> USD with spreads that widen on large tickets. Forex bureaus near markets may be faster for cash but embed rent and inventory risk. <strong>Wave</strong>, <strong>Orange Money</strong>, and partner banks may cap single transfers or price USD liquidity differently from franc cash-in.</p>
  <p>For <strong>multi-million-franc</strong> deals—vehicle imports, supplier prepayments, school fee bundles—ask for an <em>all-in</em> dollar or franc total on the value date. If the gap versus the table exceeds a few percent, negotiate or compare corridors (SWIFT, regional bank partners, diaspora remittance brands) before you commit. The worked spread illustration below shows how a modest percentage margin changes the dollar side on one million francs.</p>

  <h2>Worked examples at the build-time snapshot rate</h2>
  ${millionXofWorkedExamples(buildFallback)}
  <p id="pairLiveExample" data-amount="5000000">Loading live example using the displayed XOF→USD rate…</p>
  <p>The live sentence above follows the same mid-market factor as the converter when your browser refreshes rates. Exchange rates change with EUR/USD—reload this page or use the circular refresh control beside Convert before you rely on a figure for a contract or transfer.</p>

  ${millionXofTablesMarkup(buildFallback)}

  <h2>Use the converter for any franc total</h2>
  <p>Need an amount that is not a round million? The widget is preset to <strong>XOF → USD</strong> with <strong>5,000,000</strong> as a starting value—you can replace it with <strong>3500000</strong>, <strong>750000</strong>, or any integer. For smaller ladders and everyday amounts, visit <a href="/xof-to-usd/">XOF to USD</a> or flip direction on <a href="/usd-to-xof/">USD to XOF</a>. The <a href="/">homepage converter</a> supports every supported ISO code in one place.</p>

  <h2>Countries where these million-scale quotes matter</h2>
  <p>Large franc integers appear constantly in <strong>Senegal</strong> (FCFA in Dakar and Saint-Louis), <strong>Côte d’Ivoire</strong> (Abidjan business and cocoa sector payments), <strong>Mali</strong> and <strong>Burkina Faso</strong> (rent and trade in Bamako and Ouagadougou), <strong>Benin</strong> and <strong>Togo</strong> (Cotonou and Lomé corridors), <strong>Niger</strong>, and <strong>Guinea-Bissau</strong>. Diaspora senders often think in USD while families budget in francs—this page bridges that gap at million scale without replacing your bank’s stamped rate on wire day.</p>

  <h2>Related pages</h2>
  <p><a href="/">Free Currency Converter homepage</a> · <a href="/xof-to-usd/">XOF to USD</a> · <a href="/usd-to-xof/">USD to XOF</a> · <a href="/xof-to-eur/">XOF to EUR</a> · <a href="/xaf-to-usd/">XAF to USD</a></p>

  <h2>Frequently asked questions</h2>
  ${faqHtml}
</section>`,
    extraJsonLd: [webPage, millionXofBreadcrumbJsonLd(), faqJsonLd(MILLION_XOF_FAQ)],
  });
}

function legalPage(kind) {
  const pages = {
    about: {
      title: 'About — Free Currency Converter',
      h1: 'About Free Currency Converter',
      body: `<p>Free Currency Converter is a free browser tool to convert 140+ world currencies with emphasis on African markets: RWF, CDF, XOF, XAF, KES, UGX, and TZS versus USD and EUR.</p>
<h2>Open-source base</h2>
<p>The converter UI is based on <a href="https://github.com/SeyyidKadir/fx-currency-converter" rel="noopener">SeyyidKadir/fx-currency-converter</a>. The original README grants MIT terms (no separate LICENSE file in that repository). We added a full MIT LICENSE in this project and credit SeyyidKadir in the footer.</p>
<h2>Exchange rate data</h2>
<p>Default data comes from <a href="https://open.er-api.com/">open.er-api.com</a> (no API key). If that endpoint fails, we automatically fall back to <a href="https://github.com/fawazahmed0/currency-api">Fawaz Ahmed currency-api</a> on jsDelivr, then pages.dev.</p>
<p>Rates are indicative only and may differ from your bank or mobile-money provider.</p>`,
    },
    privacy: {
      title: 'Privacy Policy — Free Currency Converter',
      h1: 'Privacy Policy',
      body: `<p>Free Currency Converter runs entirely in your browser for conversions. We do not store amounts you enter.</p>
<h2>Third parties</h2>
<p>Live rates are requested from open.er-api.com and, when needed, Fawaz currency-api CDNs. Advertisements are served by Adsterra partners listed in <code>/ads.json</code>. Those providers may set cookies or collect usage data under their own policies.</p>
<h2>Contact</h2>
<p>Questions: <a href="mailto:gentil@quevvy.com">gentil@quevvy.com</a> or the <a href="/contact">contact page</a>.</p>`,
    },
    terms: {
      title: 'Terms of Use — Free Currency Converter',
      h1: 'Terms of Use',
      body: `<p>This site is provided free of charge for personal and informational use. Exchange rates are indicative and not offers to transact foreign exchange.</p>
<p>Do not rely on this tool for accounting, tax, or legal compliance without independent verification. We disclaim liability for losses arising from rate errors or service outages.</p>`,
    },
    contact: {
      title: 'Contact — Free Currency Converter',
      h1: 'Contact',
      body: `<p>Email: <a href="mailto:gentil@quevvy.com">gentil@quevvy.com</a></p>
<p>For privacy or advertising inquiries about free-currency-converter.web-free.site, include the page URL in your message.</p>`,
    },
    faq: {
      title: 'FAQ — Free Currency Converter',
      h1: 'Frequently Asked Questions',
      body: `<div itemscope itemtype="https://schema.org/FAQPage">
<div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question"><h2 itemprop="name">Are rates accurate for bank transfers?</h2><div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer"><p itemprop="text">No. We show indicative mid-market style rates from free public APIs. Banks and money transfer services add spreads and fees.</p></div></div>
<div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question"><h2 itemprop="name">Which API do you use?</h2><div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer"><p itemprop="text">We call open.er-api.com v6 first. If it fails, we fall back to Fawaz Ahmed currency-api on jsDelivr and pages.dev.</p></div></div>
<div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question"><h2 itemprop="name">Do you support RWF and CFA francs?</h2><div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer"><p itemprop="text">Yes. RWF, CDF, XOF, XAF, KES, UGX, and TZS are included in the default feed and in our SEO landing pages.</p></div></div>
</div>`,
      faqJson: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          { '@type': 'Question', name: 'Are rates accurate for bank transfers?', acceptedAnswer: { '@type': 'Answer', text: 'No. Rates are indicative from free public APIs.' } },
          { '@type': 'Question', name: 'Which API do you use?', acceptedAnswer: { '@type': 'Answer', text: 'open.er-api.com first, then Fawaz currency-api as fallback.' } },
          { '@type': 'Question', name: 'Do you support RWF and CFA francs?', acceptedAnswer: { '@type': 'Answer', text: 'Yes, along with CDF, KES, UGX, and TZS.' } },
        ],
      },
    },
    'how-to': {
      title: 'How to Use the Currency Converter',
      h1: 'How to convert currencies',
      body: `<ol>
<li>Enter an amount.</li>
<li>Choose source and target currencies (e.g. RWF → USD).</li>
<li>Keep <strong>Open ER API</strong> selected for the default feed with automatic Fawaz fallback.</li>
<li>Click <strong>Convert</strong>. Results use live rates cached for your session until you refresh.</li>
</ol>
<p>Rates are indicative — not for official remittances.</p>`,
    },
  };
  const p = pages[kind];
  const url = `${SITE}/${kind}/`;
  return pageShell({
    title: p.title,
    description: p.title,
    canonical: url,
    bodyMain: `<article class="legal-page"><h1>${p.h1}</h1>${p.body}</article>`,
    extraJsonLd: p.faqJson ? [p.faqJson] : [],
  });
}

async function build() {
  const buildLastmod = new Date().toISOString().slice(0, 10);
  writePage('', 'index.html', pageShell({
    title: 'Free Currency Converter — Live RWF, CDF, XOF, KES Rates',
    description: 'Convert 140+ currencies with live rates for RWF, CDF, XOF, XAF, KES, UGX, TZS, USD, EUR and more. Free browser tool—no signup or API key. Indicative rates from open public feeds.',
    canonical: `${SITE}/`,
    hreflangHome: true,
    bodyMain: converterMarkup('en') + homeSeo('en'),
    extraJsonLd: [homeFaqJsonLd()],
  }));

  writePage('fr', 'index.html', pageShell({
    lang: 'fr',
    pageLang: 'fr',
    title: 'Convertisseur de devises gratuit — RWF, CDF, XOF, KES',
    description: 'Convertisseur gratuit avec taux en direct pour franc rwandais, franc CFA, shilling kenyan, ougandais, tanzanien, USD et EUR. Sans clé API.',
    canonical: `${SITE}/fr/`,
    hreflangHome: true,
    hreflangEn: `${SITE}/`,
    hreflangFr: `${SITE}/fr/`,
    bodyMain: converterMarkup('fr') + homeSeo('fr'),
  }));

  const pairList = pairs();
  for (const [from, to] of pairList) {
    const dir = slug(from, to);
    const fallback = await buildFallbackRate(from, to);
    writePage(dir, 'index.html', pairPage(from, to, fallback));
  }

  for (const kind of ['about', 'privacy', 'terms', 'contact', 'faq', 'how-to']) {
    const dir = kind;
    const file = 'index.html';
    const html = legalPage(kind);
    writePage(dir, file, html);
  }
  const rwfTodayFallback = await buildFallbackRate('RWF', 'USD');
  const xofTodayFallback = await buildFallbackRate('XOF', 'USD');
  writePage('rwf-usd-exchange-rate-today', 'index.html', rwfUsdExchangeRateTodayPage(rwfTodayFallback));
  writePage('million-rwf-to-usd', 'index.html', millionRwfToUsdPage(rwfTodayFallback));
  writePage('million-xof-to-usd', 'index.html', millionXofToUsdPage(xofTodayFallback));

  const urls = [
    '/',
    '/fr/',
    '/about/',
    '/privacy/',
    '/terms/',
    '/contact/',
    '/faq/',
    '/how-to/',
    '/rwf-usd-exchange-rate-today/',
    '/million-rwf-to-usd/',
    '/million-xof-to-usd/',
    '/how-to-read-an-exchange-rate/',
    '/how-to-convert-african-currencies-in-your-browser/',
    ...pairs().map(([f, t]) => `/${slug(f, t)}/`),
  ];
  const pairUrlSet = new Set(pairList.map(([f, t]) => `/${slug(f, t)}/`));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => {
      const lastmod = pairUrlSet.has(u) ? `\n    <lastmod>${buildLastmod}</lastmod>` : '';
      return `  <url><loc>${SITE}${u}</loc>${lastmod}\n  </url>`;
    })
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(PUBLIC, 'sitemap.xml'), sitemap);
  fs.writeFileSync(
    path.join(PUBLIC, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
  );
  console.log('Built', urls.length, 'URLs');
}

build().catch((e) => {
  console.error(e);
  process.exit(1);
});