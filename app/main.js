// DealSleuth: a Black Friday deal finder that runs from static files.
// Routes on the hash, so every view is a plain link and the page needs no
// network after its first load:
//
//   #/                        the board, filters in the query part
//   #/?cat=Audio&min=40       the board, pre-filtered
//   #/deal/<id>               one deal, with its verdict and evidence
//
// Filter state lives in the hash query, so a filtered board is shareable and
// a reload keeps it. window.__shotReady is false while a page renders and
// true once it is on screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { listView, dealView, missingView } from "./views.js";

const app = document.getElementById("app");

const DEFAULTS = { q: "", cat: "", store: "", min: 0, lows: false, sort: "pct" };

function readFilters() {
  const f = { ...DEFAULTS };
  const query = (location.hash.split("?")[1] || "").split("&");
  for (const pair of query) {
    const [k, v] = pair.split("=");
    if (k === undefined || v === undefined) continue;
    const val = decodeURIComponent(v.replace(/\+/g, " "));
    if (k === "q") f.q = val;
    if (k === "cat") f.cat = val;
    if (k === "store") f.store = val;
    if (k === "min") f.min = Number(val) || 0;
    if (k === "lows") f.lows = val === "1";
    if (k === "sort") f.sort = val;
  }
  return f;
}

function writeFilters(f) {
  const parts = [];
  if (f.q) parts.push(`q=${encodeURIComponent(f.q)}`);
  if (f.cat) parts.push(`cat=${encodeURIComponent(f.cat)}`);
  if (f.store) parts.push(`store=${encodeURIComponent(f.store)}`);
  if (f.min) parts.push(`min=${f.min}`);
  if (f.lows) parts.push("lows=1");
  if (f.sort !== "pct") parts.push(`sort=${encodeURIComponent(f.sort)}`);
  const hash = "#/" + (parts.length ? "?" + parts.join("&") : "");
  if (location.hash !== hash) history.replaceState(null, "", hash);
}

function bindToolbar(f) {
  const get = (id) => app.querySelector(`#${id}`);
  const sync = () => {
    f.q = get("q").value;
    f.cat = get("cat").value;
    f.store = get("store").value;
    f.min = Number(get("min").value) || 0;
    f.lows = get("lows").checked;
    f.sort = get("sort").value;
    writeFilters(f);
    render(false);
  };
  for (const id of ["q", "cat", "store", "min", "sort"]) {
    get(id).addEventListener("input", sync);
    get(id).addEventListener("change", sync);
  }
  get("lows").addEventListener("change", sync);
}

function render(bind = true) {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | DealSleuth`;
    app.innerHTML = found ? dealView(found, deals) : missingView();
  } else {
    const f = readFilters();
    document.title = "DealSleuth — Black Friday deals, checked today";
    app.innerHTML = listView(deals, f);
    if (bind) bindToolbar(f);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", () => render(true));
render(true);
