// SafeSwap Check core: normalize CoinGecko onchain payloads and score a token
// in plain language. The score is this project's own heuristic, not a
// CoinGecko field and not a guarantee of safety.

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function normalizePool(row, included = []) {
  const a = row?.attributes ?? {};
  const rel = row?.relationships ?? {};
  const dexId = rel.dex?.data?.id;
  const dex = included.find((i) => i.type === 'dex' && i.id === dexId);
  const h24 = a.transactions?.h24 ?? {};
  return {
    address: a.address,
    name: a.name,
    dex: dex?.attributes?.name ?? dexId ?? 'Unknown DEX',
    reserveUsd: num(a.reserve_in_usd),
    volume24hUsd: num(a.volume_usd?.h24),
    priceChange24hPct: num(a.price_change_percentage?.h24),
    buys24h: num(h24.buys),
    sells24h: num(h24.sells),
    buyers24h: num(h24.buyers),
    sellers24h: num(h24.sellers),
    createdAt: a.pool_created_at ?? null,
  };
}

export function ageDays(iso, now = Date.now()) {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, (now - t) / 86400000);
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Score 0-100. Components: liquidity 30, age 15, activity 15,
// buy/sell balance 10, holder concentration 15, authorities 15.
export function scoreToken(f) {
  const parts = [];
  const add = (key, points, max, en, id) => parts.push({ key, points: Math.round(points * 10) / 10, max, en, id });

  const liq = f.totalReserveUsd;
  const liqPts = liq >= 1000000 ? 30 : liq >= 250000 ? 26 : liq >= 50000 ? 20 : liq >= 10000 ? 13 : liq >= 1000 ? 6 : liq > 0 ? 2 : 0;
  add('liquidity', liqPts, 30,
    liq >= 50000 ? 'Plenty of money sits in its pools, so selling is usually possible without crashing the price.' : liq >= 10000 ? 'Pool money is modest. A medium sell could move the price a lot.' : 'Very little money sits in its pools. Selling even a small amount could crash the price or fail.',
    liq >= 50000 ? 'Uang di pool-nya banyak, jadi menjual biasanya bisa tanpa menjatuhkan harga.' : liq >= 10000 ? 'Uang di pool-nya sedang. Penjualan menengah bisa menggerakkan harga cukup jauh.' : 'Uang di pool-nya sangat sedikit. Menjual sedikit saja bisa menjatuhkan harga atau gagal.');

  const age = f.oldestPoolAgeDays;
  const agePts = age == null ? 4 : age >= 180 ? 15 : age >= 30 ? 12 : age >= 7 ? 8 : age >= 1 ? 4 : 1;
  add('age', agePts, 15,
    age == null ? 'We could not see how old its pools are.' : age >= 30 ? 'Its pools have existed for a while, not just since yesterday.' : age >= 7 ? 'Its pools are fairly new. New tokens fail far more often.' : 'Its pools are brand new. Most brand-new tokens go to zero.',
    age == null ? 'Umur pool-nya tidak terlihat.' : age >= 30 ? 'Pool-nya sudah ada cukup lama, bukan baru kemarin.' : age >= 7 ? 'Pool-nya cukup baru. Token baru jauh lebih sering gagal.' : 'Pool-nya baru sekali. Kebanyakan token baru berakhir nol.');

  const tx = f.buys24h + f.sells24h;
  const actPts = tx >= 1000 ? 15 : tx >= 200 ? 12 : tx >= 50 ? 8 : tx >= 10 ? 4 : tx > 0 ? 2 : 0;
  add('activity', actPts, 15,
    tx >= 200 ? 'Many people traded it in the last 24 hours.' : tx >= 50 ? 'Some people traded it in the last 24 hours.' : 'Almost nobody traded it in the last 24 hours.',
    tx >= 200 ? 'Banyak orang memperdagangkannya dalam 24 jam terakhir.' : tx >= 50 ? 'Ada sejumlah orang memperdagangkannya dalam 24 jam terakhir.' : 'Hampir tidak ada yang memperdagangkannya dalam 24 jam terakhir.');

  const sellShare = tx > 0 ? f.sells24h / tx : 0.5;
  const balPts = tx === 0 ? 3 : sellShare <= 0.55 ? 10 : sellShare <= 0.65 ? 7 : sellShare <= 0.75 ? 4 : 1;
  add('balance', balPts, 10,
    sellShare > 0.65 ? 'Far more sells than buys in the last 24 hours. People are rushing out.' : 'Buys and sells look reasonably balanced in the last 24 hours.',
    sellShare > 0.65 ? 'Penjualan jauh lebih banyak daripada pembelian dalam 24 jam terakhir. Orang-orang sedang buru-buru keluar.' : 'Pembelian dan penjualan terlihat cukup seimbang dalam 24 jam terakhir.');

  const top10 = f.top10HolderPct;
  const holdPts = top10 == null ? 6 : top10 <= 25 ? 15 : top10 <= 45 ? 11 : top10 <= 65 ? 6 : 2;
  add('holders', holdPts, 15,
    top10 == null ? 'Holder concentration was not available from the source.' : top10 <= 45 ? 'No small group of wallets controls most of the supply.' : 'A small group of wallets holds most of the supply. If they sell, the price can collapse.',
    top10 == null ? 'Konsentrasi holder tidak tersedia dari sumber.' : top10 <= 45 ? 'Tidak ada kelompok kecil wallet yang menguasai sebagian besar suplai.' : 'Kelompok kecil wallet memegang sebagian besar suplai. Jika mereka menjual, harga bisa runtuh.');

  let authPts = 0; let authEn; let authId;
  if (f.mintAuthority === 'no' && f.freezeAuthority === 'no') {
    authPts = 15;
    authEn = 'Nobody can create more of this token or freeze your wallet. Those powers are switched off.';
    authId = 'Tidak ada yang bisa mencetak token ini lagi atau membekukan wallet kamu. Kekuasaan itu sudah dimatikan.';
  } else if (f.mintAuthority == null && f.freezeAuthority == null) {
    authPts = 6;
    authEn = 'Mint and freeze authority were not available from the source, so we cannot confirm those powers are off.';
    authId = 'Otoritas mint dan freeze tidak tersedia dari sumber, jadi kami tidak bisa memastikan kekuasaan itu mati.';
  } else {
    authPts = (f.mintAuthority === 'no' ? 7 : 0) + (f.freezeAuthority === 'no' ? 8 : 0);
    authEn = 'Warning: someone may still be able to create more tokens or freeze wallets. That is a serious risk.';
    authId = 'Peringatan: seseorang mungkin masih bisa mencetak token lagi atau membekukan wallet. Itu risiko serius.';
  }
  if (f.isHoneypot === 'yes') { authPts = 0; authEn = 'This token is flagged as a honeypot: you may be able to buy but not sell.'; authId = 'Token ini terflag honeypot: kamu mungkin bisa membeli tapi tidak bisa menjual.'; }
  add('authorities', authPts, 15, authEn, authId);

  let score = clamp(parts.reduce((s, p) => s + p.points, 0), 0, 100);
  // Hard caps: thin liquidity or live authorities can never look "safe".
  if (liq < 10000) score = Math.min(score, 44);
  if (f.isHoneypot === 'yes') score = Math.min(score, 9);
  score = Math.round(score);

  const verdict = score >= 70 ? 'safer' : score >= 45 ? 'caution' : 'avoid';
  // Reasons: weakest components first, then strongest, 3-5 total.
  const sorted = [...parts].sort((a, b) => (a.points / a.max) - (b.points / b.max));
  const reasons = [...sorted.slice(0, 3), ...sorted.slice(-2).reverse()]
    .filter((p, i, arr) => arr.findIndex((x) => x.key === p.key) === i)
    .slice(0, 5)
    .map((p) => ({ key: p.key, good: p.points / p.max >= 0.6, en: p.en, id: p.id }));

  return { score, verdict, parts, reasons };
}

export function buildFacts({ token, info, pools, holders, now = Date.now() }) {
  const sorted = [...pools].sort((a, b) => b.reserveUsd - a.reserveUsd);
  const largest = sorted[0] ?? null;
  const ages = pools.map((p) => ageDays(p.createdAt, now)).filter((v) => v != null);
  const totalReserve = token?.totalReserveUsd > 0 ? token.totalReserveUsd : pools.reduce((s, p) => s + p.reserveUsd, 0);
  return {
    name: token?.name ?? info?.name ?? 'Unknown token',
    symbol: token?.symbol ?? info?.symbol ?? '',
    mint: token?.address ?? info?.address ?? '',
    imageUrl: info?.imageUrl ?? token?.imageUrl ?? null,
    priceUsd: token?.priceUsd ?? 0,
    marketCapUsd: token?.marketCapUsd ?? 0,
    fdvUsd: token?.fdvUsd ?? 0,
    totalReserveUsd: totalReserve,
    volume24hUsd: token?.volume24hUsd ?? pools.reduce((s, p) => s + p.volume24hUsd, 0),
    poolCount: pools.length,
    largestPool: largest,
    largestPoolSharePct: largest && totalReserve > 0 ? (largest.reserveUsd / totalReserve) * 100 : null,
    oldestPoolAgeDays: ages.length ? Math.max(...ages) : null,
    buys24h: pools.reduce((s, p) => s + p.buys24h, 0),
    sells24h: pools.reduce((s, p) => s + p.sells24h, 0),
    priceChange24hPct: largest?.priceChange24hPct ?? null,
    mintAuthority: info?.mintAuthority ?? null,
    freezeAuthority: info?.freezeAuthority ?? null,
    isHoneypot: info?.isHoneypot ?? null,
    gtScore: info?.gtScore ?? null,
    gtVerified: info?.gtVerified ?? null,
    holderCount: holders?.count ?? info?.holderCount ?? null,
    top10HolderPct: holders?.top10Pct ?? info?.top10HolderPct ?? null,
    topHolders: holders?.top ?? [],
  };
}
