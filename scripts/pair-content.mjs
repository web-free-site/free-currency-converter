/** Per-currency metadata and English pair-page copy (used by build-site.mjs). */

export const AFRICAN = ['RWF', 'CDF', 'XOF', 'XAF', 'KES', 'UGX', 'TZS'];
export const MAJORS = ['USD', 'EUR'];

export const CURRENCY_META = {
  RWF: {
    name: 'Rwandan Franc',
    aliases: ['FRW', 'Rwanda franc', 'Rwandan francs'],
    symbol: 'FRw',
    countries: 'Rwanda',
    issuer: 'National Bank of Rwanda',
    tableAmounts: [1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 6_000_000, 10_000_000, 100_000_000],
    context:
      'The Rwandan franc is the legal tender of Rwanda. Prices in Kigali and across the country are quoted in francs, and mobile-money wallets such as MTN MoMo are widely used alongside banks.',
  },
  CDF: {
    name: 'Congolese Franc',
    aliases: ['Franc congolais', 'Congolese francs'],
    symbol: 'FC',
    countries: 'Democratic Republic of the Congo',
    issuer: 'Central Bank of Congo',
    tableAmounts: [1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000, 10_000_000],
    context:
      'The Congolese franc circulates in the Democratic Republic of the Congo. Dollar quoting still appears in parts of the economy, but everyday retail and salary payments commonly use CDF.',
  },
  XOF: {
    name: 'West African CFA Franc',
    aliases: ['CFA franc BCEAO', 'Franc CFA', 'West African CFA'],
    symbol: 'CFA',
    countries:
      'Benin, Burkina Faso, Côte d\'Ivoire, Guinea-Bissau, Mali, Niger, Senegal, and Togo (West African Economic and Monetary Union)',
    issuer: 'Central Bank of West African States (BCEAO)',
    tableAmounts: [500, 1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000],
    context:
      'XOF is the CFA franc issued by BCEAO for eight West African countries. It is pegged to the euro through the broader CFA framework, so cross-rates to USD move with euro-dollar markets as well as local liquidity.',
  },
  XAF: {
    name: 'Central African CFA Franc',
    aliases: ['CFA franc BEAC', 'Franc CFA', 'Central African CFA'],
    symbol: 'FCFA',
    countries:
      'Cameroon, Central African Republic, Chad, Republic of the Congo, Equatorial Guinea, and Gabon (CEMAC)',
    issuer: 'Bank of Central African States (BEAC)',
    tableAmounts: [500, 1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000],
    context:
      'XAF serves Central African CEMAC member states. Like XOF, it is a CFA franc variant; the ISO codes XOF and XAF are not interchangeable even though both are called CFA francs.',
  },
  KES: {
    name: 'Kenyan Shilling',
    aliases: ['Kenya shilling', 'Kenyan shillings'],
    symbol: 'KSh',
    countries: 'Kenya',
    issuer: 'Central Bank of Kenya',
    tableAmounts: [100, 500, 1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000],
    context:
      'The Kenyan shilling is used throughout Kenya, including M-Pesa and other mobile-money rails that often price in KSh even when the underlying commerce references USD.',
  },
  UGX: {
    name: 'Ugandan Shilling',
    aliases: ['Uganda shilling', 'Ugandan shillings'],
    symbol: 'USh',
    countries: 'Uganda',
    issuer: 'Bank of Uganda',
    tableAmounts: [1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000, 10_000_000],
    context:
      'The Ugandan shilling is the everyday currency in Uganda. Large shilling integers are normal; always check where the decimal belongs when comparing to USD or EUR.',
  },
  TZS: {
    name: 'Tanzanian Shilling',
    aliases: ['Tanzania shilling', 'Tanzanian shillings'],
    symbol: 'TSh',
    countries: 'Tanzania',
    issuer: 'Bank of Tanzania',
    tableAmounts: [1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000, 10_000_000],
    context:
      'The Tanzanian shilling is legal tender in mainland Tanzania and Zanzibar. Tourism, agriculture, and mobile-money volumes keep high daily turnover in TZS.',
  },
  USD: {
    name: 'US Dollar',
    aliases: ['United States dollar', 'American dollar'],
    symbol: '$',
    countries: 'United States and widely used as an international quote currency',
    issuer: 'Federal Reserve System',
    tableAmounts: [1, 10, 100, 1_000, 10_000, 100_000],
    context:
      'The US dollar is the world\'s most held reserve currency and the default quote for many remittance corridors into Africa.',
  },
  EUR: {
    name: 'Euro',
    aliases: ['European euro', 'EU euro'],
    symbol: '€',
    countries: 'Euro area member states and official currency in several European microstates',
    issuer: 'European Central Bank',
    tableAmounts: [1, 10, 100, 1_000, 10_000, 50_000],
    context:
      'The euro is the second most traded reserve currency. CFA franc zones are pegged to the euro, so EUR pairs with West and Central African currencies are economically linked.',
  },
};

function aliasParenthetical(code) {
  const m = CURRENCY_META[code];
  if (!m?.aliases?.length) return '';
  const primary = m.aliases[0];
  if (primary.length <= 5 && primary.toUpperCase() === primary) {
    return ` (${primary})`;
  }
  return '';
}

export function pairH1(from, to) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  return `${from} to ${to} — ${f.name}${aliasParenthetical(from)} to ${t.name} Converter`;
}

export function pairPageTitle(from, to) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  const candidates = [
    `${from} to ${to} — ${f.name} to ${t.name}`,
    `${from} to ${to} — Live ${from}/${to} Exchange Rate`,
    `${from} to ${to} Converter — Live Rate`,
  ];
  return candidates.find((c) => c.length <= 60) || candidates[1];
}

export function pairPageDescription(from, to) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  const alias = f.aliases?.[0];
  const aliasBit = alias ? ` (${alias})` : '';
  return `Convert ${f.name}${aliasBit} (${from}) to ${t.name} (${to}) with a live mid-market reference rate, quick amount tables, and transfer tips. Free, no signup.`;
}

export function tableAmountsFor(code) {
  return CURRENCY_META[code]?.tableAmounts || [1, 10, 100, 1_000, 10_000];
}

export function reverseTableAmounts(from, to) {
  if (to === 'USD' || to === 'EUR') return [1, 10, 100, 1_000];
  if (from === 'USD' || from === 'EUR') return tableAmountsFor(to).slice(0, 6);
  return [1, 10, 100, 1_000];
}

export function formatAmountLabel(code, amount) {
  return `${Number(amount).toLocaleString('en-US')} ${code}`;
}

/** Match client-side fmt() in public/js/app.js for prerendered table cells. */
export function formatConvertedAmount(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return '0';
  const decimals = num >= 1000 ? 2 : num >= 1 ? 4 : 6;
  return num.toLocaleString('en-US', { maximumFractionDigits: decimals });
}

function prerenderedCell(convertedAmount, currencyCode, buildFallback) {
  if (!buildFallback || typeof buildFallback.rate !== 'number') return '…';
  return `${formatConvertedAmount(convertedAmount)} ${currencyCode}`;
}

function pairTableCaptionFwd(from, to, buildFallback) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  if (!buildFallback) {
    return `Mid-market ${f.name} to ${t.name} references appear here once rates load; your browser then keeps them aligned with the live converter above.`;
  }
  return `Figures in this table use the ${buildFallback.source} mid-market snapshot from ${buildFallback.date} for ${f.name} amounts in ${t.name}; your browser replaces them with a live rate when the converter loads.`;
}

function pairTableCaptionRev(from, to, buildFallback) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  if (!buildFallback) {
    return `Mid-market ${t.name} to ${f.name} references fill in from the same live feed as the converter once your browser fetches rates.`;
  }
  return `These ${t.name} to ${f.name} equivalents use the ${buildFallback.date} ${buildFallback.source} mid-market snapshot and refresh live in your browser with the converter.`;
}

export function pairGuide(from, to) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  const aliasList = f.aliases?.slice(0, 3).join(', ') || 'none commonly used';
  const pegNote =
    from === 'XOF' || from === 'XAF' || to === 'XOF' || to === 'XAF'
      ? ' CFA francs are pegged to the euro; USD cross-rates therefore reflect both euro-dollar movement and market liquidity.'
      : '';
  return `<p>The ${f.name} (<strong>${from}</strong>, symbol ${f.symbol}) is the currency of ${f.countries}. ${f.context}</p>
<p>The ${t.name} (<strong>${to}</strong>, symbol ${t.symbol}) is used in ${t.countries}. ${t.context}${pegNote}</p>
<p>On this page, <strong>1 ${from} → ${to}</strong> in the converter and quick-reference tables means one ${f.name} expressed in ${t.name} using the same live mid-market-style feed as the tool above (open.er-api.com with automatic Fawaz and optional Frankfurter sources). That number is a reference point—not a bank buy/sell quote.</p>
<p>When you send or receive money, banks, card processors, and mobile-money agents typically apply spreads, flat fees, and sometimes different rounding from the mid-market level shown here. Compare their all-in price to the live table before you confirm a transfer, especially for large amounts such as six- or seven-figure ${from} totals.</p>
<p>Older spellings and codes still appear in search queries: ${aliasList} all refer to ${f.name} amounts in everyday language. The official ISO code remains <strong>${from}</strong>.</p>`;
}

export function pairFaq(from, to) {
  const f = CURRENCY_META[from];
  const t = CURRENCY_META[to];
  const items = [];

  if (from === 'RWF' && to === 'USD') {
    items.push({
      q: 'How much is 100 million RWF in US dollars?',
      a: 'Use the live quick-reference table on this page: the row for 100,000,000 RWF shows the US dollar equivalent at the current mid-market rate. You can also type 100000000 in the converter for an exact figure at fetch time.',
    });
    items.push({
      q: 'Is FRW the same as RWF?',
      a: 'Yes. FRW is an older or informal code for the Rwandan franc; the ISO 4217 code is RWF. Banks and mobile-money screens may show either label for the same currency.',
    });
    items.push({
      q: 'How much is 6 million Rwandan francs in dollars?',
      a: 'Check the 6,000,000 RWF row in the conversion table below the converter, or enter 6000000 in the amount field. The result updates when your browser loads a fresh rate from the selected data source.',
    });
  }

  if (from === 'XOF' && to === 'USD') {
    items.push({
      q: 'How do I convert XOF to dollars?',
      a: 'Enter an amount in West African CFA francs (XOF), set From to XOF and To to USD, then press Convert. The quick-reference table lists common CFA amounts and matching US dollar equivalents at the live mid-market rate.',
    });
    items.push({
      q: 'What are XOF exchange rates today?',
      a: 'This page fetches today\'s table when you load or refresh it. The status bar shows the data source (for example open.er-api.com) and the time of the last successful download in your browser.',
    });
  }

  items.push({
    q: `What is the mid-market ${from} to ${to} rate?`,
    a: `The converter and tables on this page show the mid-market reference rate from your selected public feed—multiply any ${from} amount by that rate to estimate ${to}. Refresh the page or tap the circular refresh control beside Convert to pull a new table.`,
  });

  items.push({
    q: `Do banks and mobile money use the same ${from} to ${to} rate?`,
    a: `Usually no. This tool shows a mid-market-style reference. ${f.issuer} and commercial banks publish retail rates with spreads; mobile-money agents and remittance partners add their own margins. Treat these numbers as a benchmark before you agree to a transfer.`,
  });

  if (f.aliases?.length && !(from === 'RWF' && to === 'USD')) {
    items.push({
      q: `Is ${f.aliases[0]} the same as ${from}?`,
      a: `In everyday language people search for “${f.aliases[0]}” when they mean the ${f.name}. The official ISO code is ${from}; always confirm the code on your transfer receipt.`,
    });
  }

  items.push({
    q: `How do I convert ${f.name} to ${t.name}?`,
    a: `Use the converter at the top: enter your amount, choose ${from} as From and ${to} as To, and press Convert. For preset amounts, scroll to the quick-reference tables, which fill automatically from the same live rate.`,
  });

  return items.slice(0, 5);
}

export function relatedPairs(from, to, slugFn, pairsFn) {
  const result = [];
  const seen = new Set([slugFn(from, to)]);
  const push = (f, t) => {
    const s = slugFn(f, t);
    if (seen.has(s)) return;
    seen.add(s);
    result.push([f, t]);
  };

  push(to, from);
  if (AFRICAN.includes(from)) {
    push(from, to === 'USD' ? 'EUR' : 'USD');
    for (const a of AFRICAN) {
      if (a === from) continue;
      push(a, to);
      if (result.length >= 5) break;
    }
  } else {
    for (const a of AFRICAN) {
      if (a === to) continue;
      push(from, a);
      if (result.length >= 5) break;
    }
    if (result.length < 5) {
      const otherMajor = from === 'USD' ? 'EUR' : 'USD';
      push(otherMajor, to);
    }
  }
  return result.slice(0, 5);
}

export function pairTablesMarkup(from, to, buildFallback) {
  const fwd = tableAmountsFor(from);
  const rev = reverseTableAmounts(from, to);
  const rate =
    buildFallback && typeof buildFallback.rate === 'number' ? buildFallback.rate : null;
  const inv = rate > 0 ? 1 / rate : null;
  const fwdRows = fwd
    .map((amt) => {
      const cell = prerenderedCell(amt * rate, to, buildFallback);
      return `<tr><td>${formatAmountLabel(from, amt)}</td><td class="pair-table-val" data-pair-fwd="${amt}">${cell}</td></tr>`;
    })
    .join('');
  const revRows = rev
    .map((amt) => {
      const cell = prerenderedCell(amt * inv, from, buildFallback);
      return `<tr><td>${formatAmountLabel(to, amt)}</td><td class="pair-table-val" data-pair-rev="${amt}">${cell}</td></tr>`;
    })
    .join('');
  const fbNote = buildFallback
    ? `Build-time snapshot: 1 ${from} = ${buildFallback.rate} ${to} (${buildFallback.source}, ${buildFallback.date}).`
    : 'Live rate loading…';

  return `
  <h2>Quick reference: ${from} to ${to}</h2>
  <p class="pair-rate-meta" id="pairRateMeta">${fbNote} Tables below update from the same live rate as the converter.</p>
  <h3>${from} → ${to}</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="${from} to ${to} amounts">
      <thead><tr><th>Amount</th><th>≈ ${to}</th></tr></thead>
      <tbody>${fwdRows}</tbody>
    </table>
  </div>
  <p class="pair-rate-meta">${pairTableCaptionFwd(from, to, buildFallback)}</p>
  <h3>${to} → ${from}</h3>
  <div class="pair-table-wrap">
    <table class="pair-table" aria-label="${to} to ${from} amounts">
      <thead><tr><th>Amount</th><th>≈ ${from}</th></tr></thead>
      <tbody>${revRows}</tbody>
    </table>
  </div>
  <p class="pair-rate-meta">${pairTableCaptionRev(from, to, buildFallback)}</p>`;
}

export function faqJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export function breadcrumbJsonLd(from, to, siteUrl, slugFn) {
  const pageUrl = `${siteUrl}/${slugFn(from, to)}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: `${from} to ${to}`, item: pageUrl },
    ],
  };
}