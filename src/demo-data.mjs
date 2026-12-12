// Invented demo tokens, clearly labelled. Used only when no API key is set,
// so judges can see all three verdicts without a key.
const day = 86400000;
const ago = (days) => new Date(Date.now() - days * day).toISOString();

export const DEMO_TOKENS = {
  safer: {
    token: { address: 'DemoSafer11111111111111111111111111111111', name: 'Demo Steady Coin', symbol: 'STEADY', priceUsd: 1.0, marketCapUsd: 42000000, fdvUsd: 42000000, totalReserveUsd: 2400000, volume24hUsd: 310000, imageUrl: null },
    info: { mintAuthority: 'no', freezeAuthority: 'no', isHoneypot: 'unknown', gtScore: 82, gtVerified: true, holderCount: 85000, top10HolderPct: 22.4 },
    holders: { top: [{ rank: 1, address: 'DemoHolder1', label: null, percentage: 4.1 }], top10Pct: 22.4, count: 85000 },
    pools: [
      { address: 'DemoPoolSteady1', name: 'STEADY / USDC', dex: 'Orca', reserveUsd: 1400000, volume24hUsd: 190000, priceChange24hPct: 0.8, buys24h: 1400, sells24h: 1250, buyers24h: 700, sellers24h: 640, createdAt: ago(400) },
      { address: 'DemoPoolSteady2', name: 'STEADY / SOL', dex: 'Raydium', reserveUsd: 1000000, volume24hUsd: 120000, priceChange24hPct: 0.7, buys24h: 900, sells24h: 820, buyers24h: 450, sellers24h: 410, createdAt: ago(300) },
    ],
  },
  caution: {
    token: { address: 'DemoCaution1111111111111111111111111111111', name: 'Demo Hype Frog', symbol: 'HYPE', priceUsd: 0.0042, marketCapUsd: 1800000, fdvUsd: 2400000, totalReserveUsd: 65000, volume24hUsd: 48000, imageUrl: null },
    info: { mintAuthority: 'no', freezeAuthority: 'no', isHoneypot: 'unknown', gtScore: 48, gtVerified: false, holderCount: 3200, top10HolderPct: 58.7 },
    holders: { top: [{ rank: 1, address: 'DemoHolder2', label: null, percentage: 14.2 }], top10Pct: 58.7, count: 3200 },
    pools: [
      { address: 'DemoPoolHype1', name: 'HYPE / SOL', dex: 'Raydium', reserveUsd: 50000, volume24hUsd: 39000, priceChange24hPct: 18.5, buys24h: 420, sells24h: 610, buyers24h: 210, sellers24h: 300, createdAt: ago(5) },
      { address: 'DemoPoolHype2', name: 'HYPE / USDC', dex: 'Orca', reserveUsd: 15000, volume24hUsd: 9000, priceChange24hPct: 17.9, buys24h: 90, sells24h: 140, buyers24h: 50, sellers24h: 80, createdAt: ago(4) },
    ],
  },
  avoid: {
    token: { address: 'DemoAvoid111111111111111111111111111111111', name: 'Demo Moon Rocket 1000x', symbol: 'MOON1000', priceUsd: 0.000001, marketCapUsd: 90000, fdvUsd: 900000, totalReserveUsd: 2400, volume24hUsd: 1800, imageUrl: null },
    info: { mintAuthority: 'yes', freezeAuthority: 'yes', isHoneypot: 'unknown', gtScore: 12, gtVerified: false, holderCount: 140, top10HolderPct: 78.9 },
    holders: { top: [{ rank: 1, address: 'DemoHolder3', label: null, percentage: 31.5 }], top10Pct: 78.9, count: 140 },
    pools: [
      { address: 'DemoPoolMoon1', name: 'MOON1000 / SOL', dex: 'Meteora', reserveUsd: 2400, volume24hUsd: 1800, priceChange24hPct: -42, buys24h: 18, sells24h: 96, buyers24h: 12, sellers24h: 70, createdAt: ago(0.4) },
    ],
  },
};

export function demoLookup(query) {
  const q = query.trim().toLowerCase();
  for (const [key, entry] of Object.entries(DEMO_TOKENS)) {
    if (q === key || q === entry.token.symbol.toLowerCase() || q === entry.token.address.toLowerCase()) return entry;
  }
  return DEMO_TOKENS.caution;
}
