const CACHE_KEY = 'finvest_market_cache_v1';
const TTL_MS = 5 * 60 * 1000; // 5-minute TTL

export const FALLBACK_QUOTES = [
  { id: 'NIFTY50', name: 'Nifty 50 Index Fund', assetClass: 'MF', sector: 'Index', price: 245.5, peakPrice: 252, cagr: 12.5 },
  { id: 'RELIANCE', name: 'Reliance Industries', assetClass: 'EQUITY', sector: 'Energy', price: 1295.4, peakPrice: 1420, cagr: 14.2 },
  { id: 'TCS', name: 'Tata Consultancy Services', assetClass: 'EQUITY', sector: 'IT', price: 4120.8, peakPrice: 4450, cagr: 13.8 },
  { id: 'GOLD', name: 'Sovereign Gold ETF', assetClass: 'GOLD', sector: 'Bullion', price: 76.4, peakPrice: 79, cagr: 9.5 },
];

function validateBtcPayload(data) {
  return (
    data &&
    data.bitcoin &&
    typeof data.bitcoin.inr === 'number' &&
    Number.isFinite(data.bitcoin.inr)
  );
}

export async function loadMarketQuotes() {
  const now = Date.now();

  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (now - parsed.fetchedAt < TTL_MS && Array.isArray(parsed.quotes)) {
        return {
          quotes: parsed.quotes,
          provenance: 'CACHED_TTL',
          asOf: parsed.asOf,
          note: 'Served from 5-min client TTL cache',
        };
      }
    }
  } catch {
    // ignore corrupt cache
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=inr',
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (res.status === 429) throw new Error('RATE_LIMITED');
    if (!res.ok) throw new Error(`HTTP_${res.status}`);

    const json = await res.json();
    if (!validateBtcPayload(json)) throw new Error('SCHEMA_MISMATCH');

    const asOf = new Date().toISOString();
    const quotes = [
      ...FALLBACK_QUOTES,
      {
        id: 'BTC',
        name: 'Bitcoin (CoinGecko Reference)',
        assetClass: 'EQUITY',
        sector: 'Digital',
        price: Math.round(json.bitcoin.inr),
        peakPrice: Math.round(json.bitcoin.inr * 1.12),
        cagr: 22.0,
      },
    ];

    localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: now, asOf, quotes }));
    return {
      quotes,
      provenance: 'LIVE_VERIFIED',
      asOf,
      note: 'Verified schema from CoinGecko public endpoint',
    };
  } catch (err) {
    clearTimeout(timeout);
    return {
      quotes: FALLBACK_QUOTES,
      provenance: 'SIMULATED_FALLBACK',
      asOf: new Date().toISOString(),
      note: `Fallback active (${err.message || 'network/CORS'}) — not live NSE/BSE feed`,
    };
  }
}