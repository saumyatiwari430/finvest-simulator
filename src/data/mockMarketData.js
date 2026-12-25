export const ASSETS = [
  {
    id: 'NIFTY50',
    name: 'Nifty 50 Index Fund',
    type: 'Mutual Fund',
    price: 245.5,
    change: 1.24,
    cagr: 12.5,
    returnSource: 'Last 10Y Avg Return: 12.5% | Source: NSE',
    sparkline: [232, 235, 234, 239, 242, 240, 245.5],
  },
  {
    id: 'RELIANCE',
    name: 'Reliance Industries',
    type: 'Stock',
    price: 1295.4,
    change: -0.45,
    cagr: 14.2,
    returnSource: 'Last 10Y Avg Return: 14.2% | Source: NSE / Filings',
    sparkline: [1310, 1308, 1302, 1298, 1305, 1290, 1295.4],
  },
  {
    id: 'TCS',
    name: 'Tata Consultancy Services',
    type: 'Stock',
    price: 4120.8,
    change: 2.1,
    cagr: 13.8,
    returnSource: 'Last 10Y Avg Return: 13.8% | Source: NSE / Filings',
    sparkline: [3980, 4010, 4035, 4020, 4080, 4105, 4120.8],
  },
  {
    id: 'PARAG',
    name: 'Parag Parikh Flexi Cap',
    type: 'Mutual Fund',
    price: 88.2,
    change: 0.85,
    cagr: 16.5,
    returnSource: 'Last 10Y Avg Return: 16.5% | Source: AMFI / Factsheet',
    sparkline: [83, 84.5, 84, 86, 86.8, 87.5, 88.2],
  },
  {
    id: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    type: 'Stock',
    price: 1745.0,
    change: 0.62,
    cagr: 11.4,
    returnSource: 'Last 10Y Avg Return: 11.4% | Source: NSE / Filings',
    sparkline: [1710, 1720, 1715, 1730, 1725, 1740, 1745],
  },
  {
    id: 'SMALLCAP',
    name: 'Nippon Small Cap Fund',
    type: 'Mutual Fund',
    price: 172.9,
    change: -1.12,
    cagr: 19.2,
    returnSource: 'Last 10Y Avg Return: 19.2% | Source: AMFI / Factsheet',
    sparkline: [178, 179, 176, 175, 174, 171.5, 172.9],
  },
  {
    id: 'GOLD',
    name: 'Sovereign Gold ETF',
    type: 'Commodity',
    price: 76.4,
    change: 0.94,
    cagr: 9.5,
    returnSource: 'Last 10Y Avg Return: 9.5% | Source: MCX / Bullion Avg',
    sparkline: [72, 73, 74, 73.5, 75, 75.8, 76.4],
  },
];

const DEMO_BTC_ASSET = {
  id: 'BTC',
  name: 'Bitcoin (Demo Feed)',
  type: 'Crypto',
  price: 7450000,
  change: 1.4,
  cagr: 22.0,
  returnSource: 'Demo Fallback Feed (CoinGecko unavailable/rate-limited)',
  sparkline: [7120000, 7190000, 7160000, 7280000, 7340000, 7400000, 7450000],
};

export async function fetchAssetsWithFallback() {
  const asOf = new Date().toISOString();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=inr&include_24hr_change=true',
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP_${res.status}`);
    const json = await res.json();
    if (!json?.bitcoin || typeof json.bitcoin.inr !== 'number') {
      throw new Error('SCHEMA_MISMATCH');
    }

    const refBtc = {
      id: 'BTC',
      name: 'Bitcoin (Ref)',
      type: 'Crypto',
      price: Math.round(json.bitcoin.inr),
      change: Number((json.bitcoin.inr_24h_change ?? 0).toFixed(2)),
      cagr: 22.0,
      returnSource: 'CoinGecko Reference Feed (Verified Schema; not NSE/BSE)',
      sparkline: [
        Math.round(json.bitcoin.inr * 0.96),
        Math.round(json.bitcoin.inr * 0.97),
        Math.round(json.bitcoin.inr * 0.965),
        Math.round(json.bitcoin.inr * 0.985),
        Math.round(json.bitcoin.inr * 0.99),
        Math.round(json.bitcoin.inr * 0.995),
        Math.round(json.bitcoin.inr),
      ],
    };

    return {
      assets: [...ASSETS, refBtc],
      isLive: true,
      provenanceMeta: {
        provenance: 'LIVE_VERIFIED',
        asOf,
        note: 'CoinGecko crypto reference active (NSE/BSE not live)',
      },
    };
  } catch (err) {
    return {
      assets: [...ASSETS, DEMO_BTC_ASSET],
      isLive: false,
      provenanceMeta: {
        provenance: 'SIMULATED_FALLBACK',
        asOf,
        note: `Fallback active (${err?.message || 'network/CORS'}) — not a live NSE/BSE feed`,
      },
    };
  }
}

export const generateChartData = ({
  mode,
  amount,
  rate,
  years,
  stepUpEnabled,
  stepUpRate,
  inflationEnabled,
  inflationRate,
}) => {
  const effectiveRate = inflationEnabled
    ? Math.max(0.5, rate - inflationRate)
    : rate;
  const goldRate = inflationEnabled ? Math.max(0.5, 9.5 - inflationRate) : 9.5;
  const fdRate = inflationEnabled ? Math.max(0.5, 6.8 - inflationRate) : 6.8;

  const data = [];
  let currentSip = amount;
  let totalInvested = mode === 'LUMPSUM' ? amount : 0;
  let fundValue = totalInvested;
  let goldValue = totalInvested;
  let fdValue = totalInvested;

  for (let y = 0; y <= years; y++) {
    if (y > 0) {
      if (mode === 'SIP') {
        for (let m = 1; m <= 12; m++) {
          totalInvested += currentSip;
          fundValue = (fundValue + currentSip) * (1 + effectiveRate / 100 / 12);
          goldValue = (goldValue + currentSip) * (1 + goldRate / 100 / 12);
          fdValue = (fdValue + currentSip) * (1 + fdRate / 100 / 12);
        }
        if (stepUpEnabled) {
          currentSip = currentSip * (1 + stepUpRate / 100);
        }
      } else {
        totalInvested = amount;
        fundValue = fundValue * (1 + effectiveRate / 100);
        goldValue = goldValue * (1 + goldRate / 100);
        fdValue = fdValue * (1 + fdRate / 100);
      }
    }

    data.push({
      label: y === 0 ? 'Start' : `${y}Y`,
      year: y,
      invested: Math.round(totalInvested),
      value: Math.round(fundValue),
      gold: Math.round(goldValue),
      fd: Math.round(fdValue),
      profit: Math.round(fundValue - totalInvested),
    });
  }
  return data;
};