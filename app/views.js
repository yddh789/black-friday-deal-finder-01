// HTML for the deal finder, built from the deal data. Every value is escaped
// before it goes into the page, and every price is formatted the same way.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const pct = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const when = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }) + " UTC";

const VERDICTS = {
  "new-low": { label: "New low", hint: "Lowest price reported this season" },
  strong: { label: "Strong deal", hint: "A deep, real cut" },
  good: { label: "Good deal", hint: "A fair cut, worth it if you need it" },
  weak: { label: "Weak deal", hint: "A small cut, or the value is availability" },
};

export const categories = (deals) => [...new Set(deals.map((d) => d.category))].sort();
export const stores = (deals) => [...new Set(deals.map((d) => d.store))].sort();

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict] || VERDICTS.good;
  return `<span class="verdict verdict-${escape(d.verdict)}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

export function card(d) {
  return `<article class="card">
  <a class="card-main" href="#/deal/${encodeURIComponent(d.id)}">
    <span class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></span>
    <h3>${escape(d.title)}</h3>
    <span class="price-row"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="off">${pct(d)}% off</span></span>
    <span class="save">Save ${usd(saved(d))}</span>
    ${verdictBadge(d)}
  </a>
  <a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a>
  <span class="checked">Checked ${when(d.checked)}</span>
</article>`;
}

function stats(deals) {
  const totalSaved = deals.reduce((s, d) => s + saved(d), 0);
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  const med = [...deals].map((d) => pct(d)).sort((a, b) => a - b)[Math.floor(deals.length / 2)];
  return `<section class="stats" aria-label="Board summary">
  <div><strong>${deals.length}</strong><span>deals checked</span></div>
  <div><strong>${lows}</strong><span>new lows</span></div>
  <div><strong>${med}%</strong><span>median discount</span></div>
  <div><strong>${usd(totalSaved)}</strong><span>total savings</span></div>
</section>`;
}

export function toolbar(deals, f) {
  const catOpts = ["", ...categories(deals)].map((c) => `<option value="${escape(c)}"${f.cat === c ? " selected" : ""}>${c === "" ? "All categories" : escape(c)}</option>`).join("");
  const storeOpts = ["", ...stores(deals)].map((s) => `<option value="${escape(s)}"${f.store === s ? " selected" : ""}>${s === "" ? "All stores" : escape(s)}</option>`).join("");
  const minOpts = [0, 20, 30, 40, 50, 60].map((m) => `<option value="${m}"${f.min === m ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`).join("");
  const sortOpts = [
    ["pct", "Biggest % off"],
    ["saved", "Biggest $ saved"],
    ["price", "Lowest price"],
    ["name", "Name A–Z"],
  ].map(([v, l]) => `<option value="${v}"${f.sort === v ? " selected" : ""}>${l}</option>`).join("");
  return `<section class="toolbar">
  <label class="search">Search <input id="q" type="search" placeholder="Try “Dyson”, “TV”, “LEGO”…” value="${escape(f.q)}"></label>
  <label>Category <select id="cat">${catOpts}</select></label>
  <label>Store <select id="store">${storeOpts}</select></label>
  <label>Discount <select id="min">${minOpts}</select></label>
  <label>Sort <select id="sort">${sortOpts}</select></label>
  <label class="lows"><input id="lows" type="checkbox"${f.lows ? " checked" : ""}> New lows only</label>
</section>`;
}

export function applyFilters(deals, f) {
  const q = f.q.trim().toLowerCase();
  let out = deals.filter(
    (d) =>
      (f.cat === "" || d.category === f.cat) &&
      (f.store === "" || d.store === f.store) &&
      pct(d) >= f.min &&
      (!f.lows || d.verdict === "new-low") &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    pct: (a, b) => pct(b) - pct(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || pct(b) - pct(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  }[f.sort] || ((a, b) => pct(b) - pct(a));
  return [...out].sort(by);
}

export function listView(deals, f) {
  const shown = applyFilters(deals, f);
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">Every price below was read at the store or in a deals roundup that names the store on 28 Nov 2026. The badge on each deal says whether it is really a deal — and why.</p>
${stats(deals)}
${toolbar(deals, f)}
<p class="count">${shown.length} of ${deals.length} deals</p>
${shown.length === 0 ? '<p class="empty">No deal matches those filters. Loosen one and try again.</p>' : `<div class="grid">${shown.map(card).join("")}</div>`}
<section class="method">
<h2>How the verdict works</h2>
<p><span class="verdict verdict-new-low">New low</span> the source calls it an all-time or record low, or the cut is 60% or more. <span class="verdict verdict-strong">Strong deal</span> is a 30–59% cut. <span class="verdict verdict-good">Good deal</span> is 15–29% — fair if you need it. <span class="verdict verdict-weak">Weak deal</span> is under 15%: the value is availability, not the discount. “Was” is the store's own list or comparable price as shown where the deal was read; a store can inflate that anchor, so the verdict also weighs what the source said.</p>
<p>Prices move fast on Black Friday. Check the store page before you buy — the link on each card goes straight there.</p>
</section>`;
}

export function dealView(d, deals) {
  const v = VERDICTS[d.verdict] || VERDICTS.good;
  const sameCat = deals.filter((x) => x.id !== d.id && x.category === d.category);
  const sameStore = deals.filter((x) => x.id !== d.id && x.category !== d.category && x.store === d.store);
  const others = [...sameCat, ...sameStore].slice(0, 4);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <span class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></span>
  <h1>${escape(d.title)}</h1>
  <p class="detail-price"><span class="price big">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${pct(d)}% off</span></p>
  <p class="save big">You save ${usd(saved(d))}</p>
  ${verdictBadge(d)}
  <p class="evidence"><strong>Why ${escape(v.label.toLowerCase())}:</strong> ${escape(d.evidence)}</p>
  ${d.note ? `<p class="note">${escape(d.note)}</p>` : ""}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${when(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a></p>
</article>
${others.length ? `<h2>More in ${escape(d.category)} / ${escape(d.store)}</h2><div class="grid">${others.map(card).join("")}</div>` : ""}`;
}

export function missingView() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
