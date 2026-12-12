const STR = {
  en: {
    title: 'Before you buy, check the token.',
    subtitle: 'Paste a Solana token address. We check its pools, holders and creator powers, then explain the risk in plain words. No wallet connection, no trading.',
    inputLabel: 'Token mint address or ticker', checkBtn: 'Check token', tryLabel: 'Try:',
    historyTitle: 'Your recent checks', howTitle: 'How the score works',
    howText: 'The safety score (0–100) is our own simple calculation from live CoinGecko data: money in pools, pool age, trading activity, buy/sell balance, holder concentration, and whether the creator can still mint or freeze tokens. It is a warning light, not a guarantee. A high score never means a token cannot fall.',
    attribution: 'Token and pool data by', finePrint: 'SafeSwap Check never connects to your wallet and cannot trade for you. This is not financial advice.',
    checking: 'Checking pools, holders and creator powers…',
    verdicts: { safer: 'Looks safer', caution: 'Be careful', avoid: 'Avoid' },
    verdictSub: {
      safer: 'No major red flags found. Still only buy what you can afford to lose.',
      caution: 'Some warning signs. Read the reasons before you decide.',
      avoid: 'Serious warning signs. Most people should stay away.',
    },
    scoreLabel: 'Safety score', whyTitle: 'Why this verdict?',
    facts: { price: 'Price', liquidity: 'Money in pools', volume: 'Traded in 24h', pools: 'Pools found', holders: 'Holders', top10: 'Top 10 holders own', age: 'Oldest pool', change: 'Price change 24h' },
    meaningTitle: 'What this means for you',
    meaning: {
      safer: 'Selling later is more likely to work because pools hold real money and the creator powers are off. The price can still fall — safer does not mean profitable.',
      caution: 'You might be able to sell, but the price could move against you fast, or a few big holders could dump. Use a small amount, or wait.',
      avoid: 'You could lose everything quickly: thin pools, new token, or creator powers still on. Skipping is a valid decision.',
    },
    checklistTitle: 'Before any swap',
    checklist: ['Compare the mint address with the official project page, character by character. Copycat tokens use the same name.', 'Start with a tiny test amount and try selling it back first.', 'Never buy because of a countdown, a DM, or a promised multiplier.', 'Only use money you can afford to lose completely.'],
    unavailable: 'Not available from source', days: 'days', day: 'day',
    largestPool: 'Biggest pool', viewToken: 'View token on Solscan', viewPool: 'View biggest pool on Solscan',
    matched: 'Ticker matched to', demoBanner: 'Demo mode: invented example token, not live data.',
    sources: 'Sources', fetched: 'Fetched', langBtn: 'Bahasa Indonesia',
  },
  id: {
    title: 'Sebelum membeli, cek tokennya.',
    subtitle: 'Tempel alamat token Solana. Kami memeriksa pool, holder, dan kekuasaan pembuatnya, lalu menjelaskan risikonya dengan bahasa sederhana. Tanpa koneksi wallet, tanpa trading.',
    inputLabel: 'Alamat mint token atau ticker', checkBtn: 'Cek token', tryLabel: 'Coba:',
    historyTitle: 'Cek terakhirmu', howTitle: 'Cara skor bekerja',
    howText: 'Skor keamanan (0–100) adalah perhitungan sederhana kami dari data live CoinGecko: uang di pool, umur pool, aktivitas trading, keseimbangan beli/jual, konsentrasi holder, dan apakah pembuatnya masih bisa mencetak atau membekukan token. Ini lampu peringatan, bukan jaminan. Skor tinggi tidak pernah berarti harga tidak bisa turun.',
    attribution: 'Data token dan pool oleh', finePrint: 'SafeSwap Check tidak pernah terhubung ke wallet kamu dan tidak bisa trading untukmu. Ini bukan nasihat keuangan.',
    checking: 'Memeriksa pool, holder, dan kekuasaan pembuatnya…',
    verdicts: { safer: 'Terlihat lebih aman', caution: 'Hati-hati', avoid: 'Hindari' },
    verdictSub: {
      safer: 'Tidak ditemukan tanda bahaya besar. Tetap hanya beli dengan uang yang siap kamu relakan.',
      caution: 'Ada beberapa tanda peringatan. Baca alasannya sebelum memutuskan.',
      avoid: 'Tanda bahaya serius. Kebanyakan orang sebaiknya menjauh.',
    },
    scoreLabel: 'Skor keamanan', whyTitle: 'Kenapa vonis ini?',
    facts: { price: 'Harga', liquidity: 'Uang di pool', volume: 'Diperdagangkan 24 jam', pools: 'Pool ditemukan', holders: 'Holder', top10: '10 holder teratas punya', age: 'Pool tertua', change: 'Perubahan harga 24 jam' },
    meaningTitle: 'Apa artinya buat kamu',
    meaning: {
      safer: 'Menjual nanti lebih mungkin berhasil karena pool-nya berisi uang sungguhan dan kekuasaan pembuatnya mati. Harga tetap bisa turun — lebih aman bukan berarti untung.',
      caution: 'Kamu mungkin bisa menjual, tapi harga bisa bergerak melawanmu dengan cepat, atau beberapa holder besar bisa membuang tokennya. Pakai jumlah kecil, atau tunggu.',
      avoid: 'Kamu bisa kehilangan semuanya dengan cepat: pool tipis, token baru, atau kekuasaan pembuat masih hidup. Melewatkan adalah keputusan yang sah.',
    },
    checklistTitle: 'Sebelum swap apa pun',
    checklist: ['Bandingkan alamat mint dengan halaman resmi proyek, karakter demi karakter. Token tiruan memakai nama yang sama.', 'Mulai dengan jumlah uji yang sangat kecil dan coba jual kembali dulu.', 'Jangan pernah membeli karena hitung mundur, DM, atau janji kelipatan.', 'Hanya pakai uang yang siap kamu relakan sepenuhnya.'],
    unavailable: 'Tidak tersedia dari sumber', days: 'hari', day: 'hari',
    largestPool: 'Pool terbesar', viewToken: 'Lihat token di Solscan', viewPool: 'Lihat pool terbesar di Solscan',
    matched: 'Ticker cocok dengan', demoBanner: 'Mode demo: token contoh karangan, bukan data live.',
    sources: 'Sumber', fetched: 'Diambil', langBtn: 'English',
  },
};

let lang = localStorage.getItem('safeswap-lang') || 'en';
let lastResult = null;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (v) => v == null ? '—' : v >= 1000 ? '$' + Math.round(v).toLocaleString('en-US') : '$' + Number(v).toPrecision(3);
const pct = (v) => v == null ? '—' : Number(v).toFixed(1) + '%';

function applyLang() {
  const t = STR[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t[el.dataset.i18n] ?? el.textContent; });
  $('#lang-toggle').textContent = t.langBtn;
  if (lastResult) render(lastResult);
  renderHistory();
}

function render(data) {
  lastResult = data;
  const t = STR[lang];
  const tok = data.token;
  const age = tok.oldestPoolAgeDays == null ? t.unavailable
    : `${Math.floor(tok.oldestPoolAgeDays)} ${Math.floor(tok.oldestPoolAgeDays) === 1 ? t.day : t.days}`;
  const facts = [
    [t.facts.price, money(tok.priceUsd)],
    [t.facts.liquidity, money(tok.totalReserveUsd)],
    [t.facts.volume, money(tok.volume24hUsd)],
    [t.facts.pools, tok.poolCount],
    [t.facts.holders, tok.holderCount == null ? t.unavailable : Number(tok.holderCount).toLocaleString('en-US')],
    [t.facts.top10, tok.top10HolderPct == null ? t.unavailable : pct(tok.top10HolderPct)],
    [t.facts.age, age],
    [t.facts.change, tok.priceChange24hPct == null ? t.unavailable : pct(tok.priceChange24hPct)],
  ];
  $('#result').hidden = false;
  $('#result').innerHTML = `
    ${data.demo ? `<p class="status error">${esc(t.demoBanner)}</p>` : ''}
    ${data.matched ? `<p class="status">${esc(t.matched)} ${esc(data.matched.name)} (${esc(data.matched.symbol)}). ${esc(t.checklist[0])}</p>` : ''}
    <section class="verdict ${data.verdict}" aria-label="${esc(t.verdicts[data.verdict])}">
      <div class="verdict-head">
        <div>
          <div class="token-name">${esc(tok.name)} ${tok.symbol ? `(${esc(tok.symbol)})` : ''}</div>
          <div class="mint">${esc(tok.mint)}</div>
          <div class="big-verdict">${esc(t.verdicts[data.verdict])}</div>
          <p>${esc(t.verdictSub[data.verdict])}</p>
        </div>
        <div class="score"><b>${data.score}</b><span>${esc(t.scoreLabel)} / 100</span></div>
      </div>
      <h2>${esc(t.whyTitle)}</h2>
      <ul class="reasons">
        ${data.reasons.map((r) => `<li class="${r.good ? 'good' : 'bad'}">${esc(r[lang])}</li>`).join('')}
      </ul>
    </section>
    <section class="cards">
      ${facts.map(([k, v]) => `<div class="card"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
    </section>
    <section class="panel">
      <h2>${esc(t.meaningTitle)}</h2>
      <p>${esc(t.meaning[data.verdict])}</p>
      ${tok.largestPool ? `<p>${esc(t.largestPool)}: <b>${esc(tok.largestPool.name)}</b> on ${esc(tok.largestPool.dex)} · ${money(tok.largestPool.reserveUsd)}</p>` : ''}
      <p>
        <a href="https://solscan.io/token/${encodeURIComponent(tok.mint)}" rel="noopener">${esc(t.viewToken)}</a>
        ${tok.largestPool ? ` · <a href="https://solscan.io/account/${encodeURIComponent(tok.largestPool.address)}" rel="noopener">${esc(t.viewPool)}</a>` : ''}
      </p>
    </section>
    <section class="panel">
      <h2>${esc(t.checklistTitle)}</h2>
      <ul class="checklist">${t.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <p class="sources">${esc(t.sources)}: ${data.sources.map(esc).join(' · ')}<br>${esc(t.fetched)}: ${esc(new Date(data.fetchedAt).toLocaleString())} · CoinGecko</p>
    </section>`;
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem('safeswap-history') || '[]'); } catch { return []; }
}
function saveHistory(entry) {
  const list = [entry, ...getHistory().filter((h) => h.mint !== entry.mint)].slice(0, 6);
  localStorage.setItem('safeswap-history', JSON.stringify(list));
  renderHistory();
}
function renderHistory() {
  const list = getHistory();
  $('#history-box').hidden = list.length === 0;
  $('#history-list').innerHTML = list.map((h) =>
    `<li><button type="button" data-mint="${esc(h.mint)}"><span>${esc(h.name)} (${esc(h.symbol)})</span><b>${esc(STR[lang].verdicts[h.verdict] ?? h.verdict)} · ${h.score}</b></button></li>`).join('');
  document.querySelectorAll('#history-list button').forEach((b) =>
    b.addEventListener('click', () => { $('#token-input').value = b.dataset.mint; check(b.dataset.mint); }));
}

async function check(query) {
  const t = STR[lang];
  $('#status').className = 'status';
  $('#status').textContent = t.checking;
  $('#check-btn').disabled = true;
  try {
    const res = await fetch(`/api/check?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Check failed');
    $('#status').textContent = '';
    render(data);
    saveHistory({ mint: data.token.mint, name: data.token.name, symbol: data.token.symbol, verdict: data.verdict, score: data.score });
    const url = new URL(location.href);
    url.searchParams.set('token', query);
    history.replaceState(null, '', url);
  } catch (err) {
    $('#status').className = 'status error';
    $('#status').textContent = err.message;
  } finally {
    $('#check-btn').disabled = false;
  }
}

$('#check-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('#token-input').value.trim();
  if (q) check(q);
});
document.querySelectorAll('[data-example]').forEach((b) =>
  b.addEventListener('click', () => { $('#token-input').value = b.dataset.example; check(b.dataset.example); }));
$('#lang-toggle').addEventListener('click', () => {
  lang = lang === 'en' ? 'id' : 'en';
  localStorage.setItem('safeswap-lang', lang);
  applyLang();
});

fetch('/api/health').then((r) => r.json()).then((h) => {
  const badge = $('#mode-badge');
  badge.textContent = h.mode === 'live' ? 'Live · CoinGecko' : 'Demo mode';
  badge.classList.toggle('demo', h.mode !== 'live');
  if (h.mode === 'live') document.querySelectorAll('[data-demo-only]').forEach((el) => el.remove());
}).catch(() => { $('#mode-badge').textContent = ''; });

applyLang();
const initial = new URLSearchParams(location.search).get('token');
if (initial) { $('#token-input').value = initial; check(initial); }
