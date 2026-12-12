// Server-side CoinGecko Analyst client. The API key comes from the local
// .env (COINGECKO_API_KEY) and is never sent to the browser.
import { normalizePool } from './checker.mjs';

const BASE = process.env.COINGECKO_BASE_URL || 'https://pro-api.coingecko.com/api/v3';

export class CoinGeckoError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function get(path, params = {}) {
  const key = process.env.COINGECKO_API_KEY;
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  let res;
  try {
    res = await fetch(url, {
      headers: { accept: 'application/json', 'x-cg-pro-api-key': key },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new CoinGeckoError(502, 'Could not reach CoinGecko. Check your connection and try again.');
  }
  if (res.status === 404) throw new CoinGeckoError(404, 'Token not found on Solana. Check the address and try again.');
  if (res.status === 401 || res.status === 403) throw new CoinGeckoError(502, 'CoinGecko rejected the API key or plan. An Analyst key is needed for these endpoints.');
  if (res.status === 429) throw new CoinGeckoError(502, 'CoinGecko rate limit reached. Wait a minute and try again.');
  if (!res.ok) throw new CoinGeckoError(502, `CoinGecko returned HTTP ${res.status}.`);
  return res.json();
}

const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

export async function fetchToken(mint) {
  const payload = await get(`/onchain/networks/solana/tokens/${mint}`);
  const a = payload?.data?.attributes ?? {};
  return {
    source: 'GET /onchain/networks/solana/tokens/{mint}',
    token: {
      address: a.address, name: a.name, symbol: a.symbol,
      priceUsd: num(a.price_usd), marketCapUsd: num(a.market_cap_usd),
      fdvUsd: num(a.fdv_usd), totalReserveUsd: num(a.total_reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24), imageUrl: a.image_url ?? null,
    },
  };
}

export async function fetchTokenInfo(mint) {
  // Verified live 12 Dec 2026: includes mint_authority, freeze_authority,
  // is_honeypot, gt_score, gt_verified and holder distribution.
  const payload = await get(`/onchain/networks/solana/tokens/${mint}/info`);
  const a = payload?.data?.attributes ?? {};
  return {
    source: 'GET /onchain/networks/solana/tokens/{mint}/info',
    info: {
      address: a.address, name: a.name, symbol: a.symbol,
      imageUrl: a.image_url ?? null,
      mintAuthority: a.mint_authority ?? null,
      freezeAuthority: a.freeze_authority ?? null,
      isHoneypot: a.is_honeypot ?? null,
      gtScore: a.gt_score != null ? num(a.gt_score) : null,
      gtVerified: a.gt_verified ?? null,
      holderCount: a.holders?.count ?? null,
      top10HolderPct: a.holders?.distribution_percentage?.top_10 != null
        ? num(a.holders.distribution_percentage.top_10) : null,
    },
  };
}

export async function fetchTokenPools(mint) {
  const payload = await get(`/onchain/networks/solana/tokens/${mint}/pools`, { page: 1, include: 'base_token,dex' });
  const included = payload?.included ?? [];
  return {
    source: 'GET /onchain/networks/solana/tokens/{mint}/pools',
    pools: (payload?.data ?? []).map((row) => normalizePool(row, included)),
  };
}

export async function fetchTopHolders(mint) {
  const payload = await get(`/onchain/networks/solana/tokens/${mint}/top_holders`);
  const list = payload?.data?.attributes?.holders ?? [];
  return {
    source: 'GET /onchain/networks/solana/tokens/{mint}/top_holders',
    holders: {
      top: list.slice(0, 5).map((h) => ({ rank: h.rank, address: h.address, label: h.label ?? null, percentage: num(h.percentage) })),
      top10Pct: list.length ? list.slice(0, 10).reduce((s, h) => s + num(h.percentage), 0) : null,
      count: null,
    },
  };
}

export async function searchTokenMint(query) {
  const payload = await get('/onchain/search/pools', { query, network: 'solana', include: 'base_token,dex' });
  const included = payload?.included ?? [];
  const q = query.trim().toLowerCase();
  const tokens = included.filter((i) => i.type === 'token');
  const exact = tokens.find((t) => (t.attributes?.symbol ?? '').toLowerCase() === q)
    ?? tokens.find((t) => (t.attributes?.name ?? '').toLowerCase() === q)
    ?? tokens[0];
  if (!exact) throw new CoinGeckoError(404, `No Solana token found for "${query}". Paste the mint address instead to be certain.`);
  return {
    source: 'GET /onchain/search/pools?query=…&network=solana',
    mint: exact.attributes.address,
    matchedName: exact.attributes.name,
    matchedSymbol: exact.attributes.symbol,
  };
}
