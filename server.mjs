// SafeSwap Check server: zero-dependency Node HTTP server.
// Reads COINGECKO_API_KEY from .env server-side; demo mode without a key.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildFacts, scoreToken } from './src/checker.mjs';
import { fetchToken, fetchTokenInfo, fetchTokenPools, fetchTopHolders, searchTokenMint, CoinGeckoError } from './src/coingecko.mjs';
import { demoLookup } from './src/demo-data.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));

// Minimal .env loader (KEY=value lines), never overrides real environment.
const envPath = join(root, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const PORT = Number(process.env.PORT || 3000);
const hasKey = Boolean(process.env.COINGECKO_API_KEY);
const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const cache = new Map();

async function check(query) {
  const cacheKey = query.trim().toLowerCase();
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < 60000) return hit.data;

  let facts; let sources; let demo = false; let matched = null;
  if (!hasKey) {
    demo = true;
    const entry = demoLookup(query);
    facts = buildFacts(entry);
    sources = ['Demo dataset (invented example tokens, no API key set)'];
  } else {
    sources = [];
    let mint = query.trim();
    if (!MINT_RE.test(mint)) {
      const found = await searchTokenMint(mint);
      mint = found.mint;
      matched = { name: found.matchedName, symbol: found.matchedSymbol };
      sources.push(found.source);
    }
    const [tokenRes, poolsRes] = await Promise.all([fetchToken(mint), fetchTokenPools(mint)]);
    sources.push(tokenRes.source, poolsRes.source);
    let info = null; let holders = null;
    try { const r = await fetchTokenInfo(mint); info = r.info; sources.push(r.source); } catch { /* shown as unavailable */ }
    try { const r = await fetchTopHolders(mint); holders = r.holders; sources.push(r.source); } catch { /* shown as unavailable */ }
    facts = buildFacts({ token: tokenRes.token, info, pools: poolsRes.pools, holders });
  }

  const { score, verdict, parts, reasons } = scoreToken(facts);
  const data = {
    demo, matched, fetchedAt: new Date().toISOString(), sources,
    token: {
      name: facts.name, symbol: facts.symbol, mint: facts.mint, imageUrl: facts.imageUrl,
      priceUsd: facts.priceUsd, marketCapUsd: facts.marketCapUsd,
      totalReserveUsd: facts.totalReserveUsd, volume24hUsd: facts.volume24hUsd,
      poolCount: facts.poolCount, holderCount: facts.holderCount,
      top10HolderPct: facts.top10HolderPct, gtScore: facts.gtScore, gtVerified: facts.gtVerified,
      mintAuthority: facts.mintAuthority, freezeAuthority: facts.freezeAuthority, isHoneypot: facts.isHoneypot,
      buys24h: facts.buys24h, sells24h: facts.sells24h, priceChange24hPct: facts.priceChange24hPct,
      oldestPoolAgeDays: facts.oldestPoolAgeDays, largestPoolSharePct: facts.largestPoolSharePct,
      largestPool: facts.largestPool ? {
        address: facts.largestPool.address, name: facts.largestPool.name, dex: facts.largestPool.dex,
        reserveUsd: facts.largestPool.reserveUsd, createdAt: facts.largestPool.createdAt,
      } : null,
    },
    score, verdict, parts, reasons,
  };
  cache.set(cacheKey, { at: Date.now(), data });
  return data;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (status, body, type = 'application/json') => {
    res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
    res.end(body);
  };
  try {
    if (url.pathname === '/api/health') return send(200, JSON.stringify({ ok: true, mode: hasKey ? 'live' : 'demo' }));
    if (url.pathname === '/api/check') {
      if (req.method !== 'GET') return send(405, JSON.stringify({ error: 'Method not allowed' }));
      const q = (url.searchParams.get('q') || '').trim();
      if (!q) return send(400, JSON.stringify({ error: 'Paste a token mint address or ticker first.' }));
      return send(200, JSON.stringify(await check(q)));
    }
    if (url.pathname.startsWith('/api/')) return send(404, JSON.stringify({ error: 'Not found' }));
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const file = normalize(join(root, 'public', rel));
    if (!file.startsWith(join(root, 'public'))) return send(404, 'Not found', 'text/plain');
    const body = await readFile(file);
    return send(200, body, TYPES[extname(file)] || 'application/octet-stream');
  } catch (err) {
    if (err instanceof CoinGeckoError) return send(err.status, JSON.stringify({ error: err.message }));
    if (err?.code === 'ENOENT') return send(404, 'Not found', 'text/plain');
    return send(500, JSON.stringify({ error: 'Something went wrong. Try again.' }));
  }
});

server.listen(PORT, () => {
  console.log(`SafeSwap Check on http://localhost:${PORT} (${hasKey ? 'live CoinGecko' : 'demo mode, no API key'})`);
});
