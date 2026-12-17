/* ============================================================
   Build: data/company.json + data/machines.json  ->  static site
   Usage:  node build.mjs
   Pages: home, products, about, services, contact,
          one page per machine, cart, checkout
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const ORIGIN = "https://kareeem01000.github.io/laptops";

/* ---------------- data ---------------- */
const data = JSON.parse(readFileSync(join(ROOT, "data/machines.json"), "utf8"));
const CO = JSON.parse(readFileSync(join(ROOT, "data/company.json"), "utf8"));
const machines = data.machines.slice();

const SITE = {
  nameAr: CO.nameAr,
  nameLatin: CO.nameLatin,
  phoneDisplay: CO.phoneDisplay,
  tel: CO.tel,
  wa: CO.wa,
  description: CO.description,
};

/* ---------------- helpers ---------------- */
const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const money = (n) => Number(n).toLocaleString("en-US");
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const arNum = (n) => String(n).split("").map((c) => (/[0-9]/.test(c) ? AR_DIGITS[+c] : c)).join("");
const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const arDate = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return `${arNum(d)} ${AR_MONTHS[m - 1]} ${arNum(y)}`;
};
const url = (m) => `${m.form}/${m.id}/`;
const fullName = (m) => (m.title.includes(m.brand) ? m.title : `${m.brand} ${m.title}`);
const short = (s, n = 20) => (String(s).length > n ? String(s).slice(0, n - 1).trim() + "…" : String(s));
/* two units can carry the same model name; each is its own machine in stock */
const sameTitle = (m) => machines.filter((x) => x.title === m.title && x.id !== m.id);
/* availability is per machine, tied to the date we last saw it in a source */
const availLabel = (m) => (m.checked ? `متوفر · آخر تحديث ${arDate(m.checked)}` : "اسأل عن التوفر");
const availShort = (m) => (m.checked ? `متوفر · تحديث ${arDate(m.checked)}` : "اسأل عن التوفر");
/* narrow screens get a quieter label: no year, no dot */
const arDayMonth = (iso) => {
  const [, m, d] = String(iso).split("-").map(Number);
  return `${arNum(d)} ${AR_MONTHS[m - 1]}`;
};
const availMini = (m) => (m.checked ? `متوفر · ${arDayMonth(m.checked)}` : "اسأل عن التوفر");
const availClass = (m) => (m.checked ? "is-in" : "is-ask");
const waHref = (m) =>
  `https://wa.me/${SITE.wa}?text=${encodeURIComponent(
    `أهلاً، عايز أعرف تفاصيل ${fullName(m)}${m.variant ? " — " + m.variant : ""} — السعر ${money(m.price)} جنيه. لسه متاح؟`
  )}`;
const waGeneral = `https://wa.me/${SITE.wa}?text=${encodeURIComponent("أهلاً، عايز أعرف الأجهزة المتاحة دلوقتي.")}`;

/* company facts we do not have yet: recorded for the build report, never rendered */
const NEEDED = [
  ["facebook", "رابط صفحة فيسبوك"],
  ["youtube", "رابط قناة يوتيوب"],
  ["address", "العنوان"],
  ["hours", "مواعيد العمل"],
  ["founded", "سنة التأسيس"],
  ["extra_services", "خدمات إضافية"],
].filter(([k]) => !CO[k]);

/* one row of a definition list; a row with no value is not rendered at all */
const coRow = (label, value) => (value ? `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>` : "");

/* ---------------- icons ---------------- */
const I = {
  wa: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2.5c-5.24 0-9.5 4.24-9.5 9.46 0 1.67.44 3.3 1.28 4.74L2.5 21.5l4.94-1.29a9.55 9.55 0 0 0 4.6 1.17h.01c5.24 0 9.5-4.24 9.5-9.46 0-2.53-.99-4.9-2.79-6.69a9.44 9.44 0 0 0-6.72-2.73Zm0 17.33h-.01a7.9 7.9 0 0 1-4.03-1.1l-.29-.17-3 .78.8-2.92-.19-.3a7.86 7.86 0 0 1-1.21-4.2c0-4.35 3.55-7.89 7.93-7.89 2.11 0 4.1.82 5.6 2.32a7.83 7.83 0 0 1 2.32 5.58c0 4.35-3.55 7.9-7.92 7.9Zm4.35-5.91c-.24-.12-1.41-.69-1.63-.77-.22-.08-.38-.12-.54.12-.16.24-.62.77-.76.93-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.41-1.33-1.65-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.29-.74-1.77-.19-.46-.39-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.58.18 1.1.16 1.52.1.46-.07 1.41-.58 1.61-1.13.2-.56.2-1.03.14-1.13-.06-.1-.22-.16-.46-.28Z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5h2.2l1.5 3.7-1.7 1.3a11 11 0 0 0 5.4 5.4l1.3-1.7 3.7 1.5v2.2c0 1.2-1 2.2-2.2 2.2A14.5 14.5 0 0 1 4.4 5.7c0-1.2 1-2.2 2.2-2.2Z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="m15.8 15.8 4.2 4.2"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H6"/><path d="m11 6-6 6 6 6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.5 4.6 4.6L19.5 6.8"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5h10v9h-10z"/><path d="M12.5 9.5h4l3 3v3h-7z"/><circle cx="6.5" cy="18" r="1.7"/><circle cx="16.5" cy="18" r="1.7"/></svg>`,
  cash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 20.5 7v10L12 21.2 3.5 17V7Z"/><path d="M3.5 7 12 11.4 20.5 7M12 11.4v9.8"/></svg>`,
  doc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h7.5L19 9v11.5H6Z"/><path d="M13.5 3.5V9H19"/><path d="M9 13h6M9 16.5h4"/></svg>`,
  cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5h2.2l2.3 10.2h10.1l2-7.1H6.1"/><circle cx="9.4" cy="19" r="1.5"/><circle cx="17.6" cy="19" r="1.5"/></svg>`,
  laptop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.6" y="4.6" width="14.8" height="10.4" rx="1.6"/><path d="M2.6 18.8h18.8"/></svg>`,
  desktop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="4" width="18.4" height="11.4" rx="1.6"/><path d="M9 19.6h6M12 15.4v4.2"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.8h15"/><path d="M9.4 6.8V4.6h5.2v2.2"/><path d="M6.6 6.8 7.5 20h9l.9-13.2"/><path d="M10.4 10.4v6M13.6 10.4v6"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.6" y="8.6" width="11" height="11" rx="1.8"/><path d="M15.4 5.4H6.2a1.8 1.8 0 0 0-1.8 1.8v9.2"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/></svg>`,
  fb: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.87.24-1.46 1.5-1.46h1.6V4.35c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.4-3.9 3.98v2.2H7.7v3h2.66V21h3.14Z"/></svg>`,
  yt: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z"/></svg>`,
};

/* ---------------- media: photo, or an honest plate ---------------- */
const NOTE_ILLUS = "الصور للطراز، والجهاز نفسه بيتأكد قبل الشحن.";
const NOTE_ACTUAL = "صورة الجهاز نفسه، والجهاز بيتأكد قبل الشحن.";
const NOTE_PLATE = "الصورة قريباً · والجهاز نفسه بيتأكد قبل الشحن";

const PLATE_ART = `<svg class="plate-art" viewBox="0 0 88 60" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="18" y="7.5" width="52" height="34" rx="2.6"/><path d="M18 41.5 11 51h66l-7-9.5"/></svg>`;
const PLATE_ART_DESKTOP = `<svg class="plate-art" viewBox="0 0 88 60" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="12" y="6" width="64" height="38" rx="2.6"/><path d="M44 44v9"/><path d="M32 53h24"/></svg>`;

const plate = (m) => {
  let h = 0;
  for (const ch of m.id) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `<div class="plate" style="--pl-a:${100 + (h % 80)}deg">
      <span class="plate-pattern" aria-hidden="true"></span>
      <span class="plate-brand">${esc(m.brand)}</span>
    </div>`;
};

const mediaTile = (m, opts = {}) => {
  const rel = opts.rel || "";
  const big = opts.big ? " tile-big" : "";
  if (m.images && m.images.length) {
    const kind = m.image_kind === "actual" ? "actual" : "illustrative";
    return `<div class="tile tile-photo${big} is-${kind}">
        <img src="${rel}${esc(m.images[0])}" alt="${esc(opts.alt || fullName(m))}" loading="eager">
      </div>
      ${opts.note === false ? "" : `<p class="media-note">${kind === "actual" ? NOTE_ACTUAL : NOTE_ILLUS}</p>`}`;
  }
  return `<div class="tile tile-plate${big}">${plate(m)}</div>
      <p class="media-note">${NOTE_PLATE}</p>`;
};

/* wrap Latin runs so mixed Arabic/Latin values keep their logical order in RTL */
const bidi = (v) => esc(String(v)).replace(/([A-Za-z][A-Za-z0-9.+\/]*(?:\s+[A-Za-z0-9][A-Za-z0-9.+\/]*)*)/g, "<bdi>$1</bdi>");

const condLine = (m) => {
  const bits = [];
  if (m.uncertain && m.uncertain.includes("model")) bits.push("الموديل بيتأكد عند الطلب");
  if (m.condition) bits.push(m.condition);
  return bits.join(" · ") || "مستعمل مستورد · بنبعتلك صورته ووصف حالته على واتساب قبل الشحن";
};

/* ---------------- card ---------------- */
const cardChips = (m) => {
  const pick = (label) => ((m.specs.find((s) => s.label === label) || {}).value || "");
  const cpu = pick("المعالج").split("—")[0].trim().replace(/^Core\s+/i, "").trim();
  const ram = pick("الرامات").replace(/\s*DDR\d.*$/i, "").trim();
  const disk = pick("التخزين").replace(/\s*(NVMe\s*)?(M\.2\s*)?SSD$/i, "").trim();
  const gpu = pick("كرت الشاشة").split("—").pop().trim();
  const out = [cpu, ram, disk].filter(Boolean);
  /* the graphics card is already named on the variant line, so the chips stay at three */
  if (out.length < 3 && gpu) out.push(gpu);
  return out.slice(0, 3);
};

const card = (m, rel = "") => `<article class="card" data-brand="${esc(m.brand)}" data-price="${m.price}" data-form="${m.form}"
  data-q="${esc([m.brand, m.title, m.variant || "", m.condition || "", m.form === "laptop" ? "لابتوب laptop" : "كمبيوتر مكتبي desktop", ...m.specs.map((s) => s.value)].join(" ").toLowerCase())}">
  <a class="card-media" href="${rel}${url(m)}" tabindex="-1" aria-hidden="true">${mediaTile(m, { rel, note: false })}</a>
  <div class="card-body">
    <a class="card-head" href="${rel}${url(m)}">
      <span class="card-brand">${esc(m.brand)}</span>
      <h3 class="card-title">${esc(m.title)}</h3>
      <span class="card-var">${esc(m.variant || "")}</span>
    </a>
    <ul class="card-chips">${cardChips(m).map((c) => `<li>${esc(short(c, 18))}</li>`).join("")}</ul>
    <div class="card-buy">
      <span class="card-price">${money(m.price)}<i>ج.م</i></span>
      <button class="card-add" type="button" data-add="${esc(m.id)}">${I.cart}<span>أضف للسلة</span></button>
    </div>
    <p class="card-meta">${availShort(m)}</p>
  </div>
</article>`;

/* the one machine the page wants the eye to land on */
const spotlight = (m, rel = "") => `<section class="spot" id="spot">
  <div class="wrap spot-in">
    <div class="spot-body">
      <p class="spot-tag">وصل حديثاً</p>
      <span class="card-brand">${esc(m.brand)}</span>
      <h2 class="spot-title">${esc(m.title)}</h2>
      <dl class="spot-specs">${m.specs.slice(0, 4).map((sp) => `<div><dt>${esc(sp.label)}</dt><dd>${bidi(sp.value)}</dd></div>`).join("")}</dl>
      <p class="spot-price">${money(m.price)}<i>ج.م</i></p>
      <div class="spot-cta">
        <button class="btn btn-primary" type="button" data-add="${esc(m.id)}">${I.cart}<span>أضف للسلة</span></button>
        <a class="btn btn-ghost" href="${rel}${url(m)}">كل التفاصيل</a>
      </div>
      <p class="spot-meta">${availLabel(m)}</p>
    </div>
    <a class="spot-media" href="${rel}${url(m)}" tabindex="-1" aria-hidden="true">${mediaTile(m, { rel, big: true, eager: true, note: false })}</a>
  </div>
</section>`;

/* ---------------- ordering of the catalogue ---------------- */
const byNewest = (a, b) => (b.added || "").localeCompare(a.added || "") || b.price - a.price;
/* every machine in stock is listed; one with no photo shows the plate instead of a picture */
const listed = machines.slice().sort(byNewest);
const sorted = listed;
const laptops = listed.filter((m) => m.form === "laptop");
const desktops = listed.filter((m) => m.form === "desktop");
/* hierarchy rule: the newest machine that has a photo gets the spotlight row */
const featured = listed.find((m) => m.images && m.images.length) || listed[0] || machines[0];
const rest = listed.filter((m) => m.id !== featured.id);
const showcase = rest.slice(0, 2);
const shortLabel = (m) => {
  const g = m.variant && m.variant.match(/(NVIDIA|AMD)\s+(\d+)/);
  return g ? `${m.title} · ${g[1]} ${g[2]}G` : m.title;
};

const brands = [...new Set(listed.map((m) => m.brand))].sort();
const brandCount = (b) => listed.filter((m) => m.brand === b).length;
const bands = [
  { id: "b1", label: "أقل من 10 آلاف جنيه", test: (p) => p < 10000 },
  { id: "b2", label: "من 10 لـ 20 ألف جنيه", test: (p) => p >= 10000 && p < 20000 },
  { id: "b3", label: "من 20 لـ 30 ألف جنيه", test: (p) => p >= 20000 && p < 30000 },
  { id: "b4", label: "من 30 ألف جنيه وأكثر", test: (p) => p >= 30000 },
];
const bandCount = (b) => listed.filter((m) => b.test(m.price)).length;
/* a filter row with nothing behind it is dead weight */
const bandsOn = bands.filter((b) => bandCount(b) > 0);
/* the grid lists every machine, so each chip count equals the cards a filter shows */
const gridMachines = listed;
const gridLaptops = gridMachines.filter((m) => m.form === "laptop").length;
const gridDesktops = gridMachines.filter((m) => m.form === "desktop").length;
const gridBrands = [...new Set(gridMachines.map((m) => m.brand))].sort();
const gridBrandCount = (b) => gridMachines.filter((m) => m.brand === b).length;
const gridBandCount = (b) => gridMachines.filter((m) => b.test(m.price)).length;
const gridBands = bands.filter((b) => gridBandCount(b) > 0);
/* Arabic count wording: one device, two devices, then the plural */
const arCount = (n) => (n === 1 ? "جهاز واحد" : n === 2 ? "جهازين" : `${arNum(n)} أجهزة`);

/* ---------------- chrome ---------------- */
const NAV = [
  { href: "index.html", key: "home", label: "الرئيسية" },
  { href: "products/index.html", key: "products", label: "المنتجات" },
  { href: "about/index.html", key: "about", label: "عن الشركة" },
  { href: "services/index.html", key: "services", label: "الخدمات" },
  { href: "contact/index.html", key: "contact", label: "تواصل" },
];

const head = ({ title, desc, rel = "", canonical, ogType = "website", bodyClass = "", base = "", noindex = false }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ORIGIN}/assets/img/og.png">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary_large_image">
${noindex ? '<meta name="robots" content="noindex,follow">' : ""}
<link rel="icon" href="${rel}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${rel}assets/img/apple-touch-icon.png">
<link rel="preload" href="${rel}assets/fonts/almarai-arabic-400-56057d4b.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}assets/fonts.css">
<link rel="stylesheet" href="${rel}assets/styles.css">
</head>
<body class="${bodyClass}" data-base="${base}">
<a class="skip" href="#main">تخطي إلى المحتوى</a>`;

const header = (rel = "", active = "", searchAction = null) => `<div class="util">
  <div class="wrap util-in">
    <p>الدفع عند الاستلام · شحن لكل المحافظات</p>
    <a href="tel:${SITE.tel}" dir="ltr">${SITE.phoneDisplay}</a>
  </div>
</div>
<header class="hdr" id="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="${rel}index.html" aria-label="${SITE.nameAr}">
      <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="currentColor"/><rect x="8.6" y="8.6" width="14.8" height="10.6" rx="1.6" fill="none" stroke="#fff" stroke-width="2"/><path d="M6.4 24.2h19.2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
      <span class="brand-txt"><b>${SITE.nameAr}</b><i>${SITE.nameLatin}</i></span>
    </a>
    <nav class="hnav" aria-label="أقسام الموقع">
      ${NAV.map((n) => `<a href="${rel}${n.href}"${n.key === active ? ' class="on" aria-current="page"' : ""}>${n.label}</a>`).join("")}
    </nav>
    <form class="hsearch" role="search" action="${searchAction ?? rel + "products/index.html"}" method="get">
      <label class="sr" for="q">ابحث في الأجهزة</label>
      <input id="q" type="search" name="q" placeholder="ابحث بالماركة أو الموديل أو المعالج" autocomplete="off">
      <button type="submit" aria-label="بحث">${I.search}</button>
    </form>
    <a class="btn btn-wa btn-sm hdr-wa" href="${waGeneral}">${I.wa}<span>واتساب</span></a>
    <a class="hdr-cart" href="${rel}cart/" data-cart-link aria-label="سلة المشتريات">${I.cart}<span class="cart-badge" data-cart-count hidden>0</span></a>
    <a class="hdr-tel" href="tel:${SITE.tel}" aria-label="اتصال ${SITE.phoneDisplay}">${I.phone}</a>
  </div>
</header>`;

const footer = (rel = "") => `<footer class="ftr">
  <div class="wrap ftr-in">
    <div class="ftr-brand">
      <span class="brand-txt"><b>${SITE.nameAr}</b><i>${SITE.nameLatin}</i></span>
      <p>${esc(SITE.description)}</p>
      <div class="ftr-social">
        ${CO.facebook ? `<a href="${esc(CO.facebook)}" aria-label="فيسبوك" target="_blank" rel="noopener noreferrer">${I.fb}</a>` : ""}
        ${CO.youtube ? `<a href="${esc(CO.youtube)}" aria-label="يوتيوب">${I.yt}</a>` : ""}
        <a href="${waGeneral}" aria-label="واتساب">${I.wa}</a>
      </div>
    </div>
    <nav class="ftr-col" aria-label="الموقع">
      <b>الموقع</b>
      <a href="${rel}index.html">الرئيسية</a>
      <a href="${rel}products/index.html">كل الأجهزة</a>
      <a href="${rel}about/index.html">عن الشركة</a>
      <a href="${rel}services/index.html">الخدمات</a>
      <a href="${rel}contact/index.html">تواصل</a>
    </nav>
    <nav class="ftr-col" aria-label="المنتجات">
      <b>المنتجات</b>
      <a href="${rel}products/index.html?form=laptop">لابتوبات</a>
      <a href="${rel}products/index.html?form=desktop">كمبيوتر مكتبي</a>
      ${brands.map((b) => `<a href="${rel}products/index.html?brand=${encodeURIComponent(b)}">${esc(b)}</a>`).join("")}
    </nav>
    <div class="ftr-col">
      <b>تواصل</b>
      <a href="tel:${SITE.tel}" dir="ltr">${SITE.phoneDisplay}</a>
      <a href="${waGeneral}">واتساب</a>
      <span>توصيل لكل المحافظات · الطلب والشحن على واتساب</span>
    </div>
  </div>
  <div class="wrap ftr-bot">
    <span>© ${arNum(2026)} ${SITE.nameAr} — كل الحقوق محفوظة</span>
    <span>الأسعار بالجنيه المصري · الدفع عند الاستلام · مفيش ضمان مكتوب على الأجهزة المستعملة</span>
  </div>
</footer>`;

const layout = ({ body, rel = "", base = "", active = "", searchAction = null, scripts = "", ...rest }) =>
  `${head({ ...rest, rel, base })}
${header(rel, active, searchAction)}
<main id="main">
${body}
</main>
${footer(rel)}
<script src="${rel}assets/data.js"></script>
<script src="${rel}assets/app.js" defer></script>
${scripts}
</body>
</html>`;

/* ---------------- shared sections ---------------- */
const secHead = (title, sub, more) => `<div class="sec-head sec-head-row">
  <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>
  ${more ? `<a class="link-more" href="${more.href}">${more.label} ${I.arrow}</a>` : ""}
</div>`;

const trustStrip = () => `<section class="strip" aria-label="مزايا">
  <div class="wrap strip-in">
    <div class="strip-item"><span class="strip-ic">${I.cash}</span><div><b>الدفع عند الاستلام</b><span>بتستلم وتدفع، مفيش تحويل قبل ما تشوف الجهاز.</span></div></div>
    <div class="strip-item"><span class="strip-ic">${I.truck}</span><div><b>شحن لكل المحافظات</b><span>الشحن بيتحدد حسب المحافظة وبنأكده على واتساب.</span></div></div>
    <div class="strip-item"><span class="strip-ic">${I.doc}</span><div><b>مواصفات مكتوبة بالكامل</b><span>كل تفصيلة في صفحة الجهاز، من غير مبالغة.</span></div></div>
    <div class="strip-item"><span class="strip-ic">${I.box}</span><div><b>التوفر بتاريخه</b><span>كل جهاز مكتوب جنبه تاريخ آخر تحديث، وبنأكد التوفر على واتساب.</span></div></div>
  </div>
</section>`;

const reasons = () => `<section class="reasons">
  <div class="wrap">
    <div class="sec-head">
      <h2>ليه تشتري مننا</h2>
      <p>بنبيع أجهزة مستوردة مستعملة، وبنقول بالظبط إيه اللي بتشتريه.</p>
    </div>
    <div class="reasons-grid">
      <div class="reason"><span>01</span><b>مواصفات مكتوبة بصراحة</b><p>المعالج والرامات والتخزين وكارت الشاشة، كلهم مكتوبين. لو حاجة مش مؤكدة بنقول عليها بدل ما نخمّنها.</p></div>
      <div class="reason"><span>02</span><b>السعر ظاهر ومكتوب</b><p>سعر الجهاز مكتوب في صفحته، والشحن بيتحدد حسب المحافظة وبنأكده معاك على واتساب قبل الشحن.</p></div>
      <div class="reason"><span>03</span><b>بتشوف الجهاز قبل ما تدفع</b><p>بتستلم، تشوف الجهاز بمواصفاته، وبعدها بتدفع. وأي استفسار بعد كده بتكلّمنا عليه.</p></div>
      <div class="reason"><span>04</span><b>مفيش وعود مش مضمونة</b><p>مفيش ضمان مكتوب على الأجهزة المستعملة، وبنقولها من الأول قبل ما تشتري.</p></div>
    </div>
  </div>
</section>`;

const ctaBand = (title, sub) => `<section class="cta-band">
  <div class="wrap cta-in">
    <div>
      <h2>${title}</h2>
      <p>${sub}</p>
    </div>
    <div class="cta-acts">
      <a class="btn btn-wa" href="${waGeneral}">${I.wa} كلّمنا على واتساب</a>
      <a class="btn btn-ghost" href="tel:${SITE.tel}">${I.phone} <span dir="ltr">${SITE.phoneDisplay}</span></a>
    </div>
  </div>
</section>`;

const pageHero = (crumb, title, sub, rel = "") => `<section class="page-hero">
  <div class="wrap">
    <nav class="crumbs" aria-label="مسار">
      <a href="${rel}index.html">الرئيسية</a><span>/</span><span class="crumb-here">${esc(crumb)}</span>
    </nav>
    <h1>${title}</h1>
    ${sub ? `<p class="page-sub">${sub}</p>` : ""}
  </div>
</section>`;

/* ============================================================
   HOME
   ============================================================ */
const homePage = () => layout({
  title: `${SITE.nameAr} — ووركستيشن ولابتوبات مستوردة بمواصفات مكتوبة`,
  desc: SITE.description,
  canonical: `${ORIGIN}/`,
  active: "home",
  body: `<section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow"><span>أحدث جهاز في الكتالوج</span> <span class="eb-sep">·</span> <span class="eb-model">${esc(fullName(featured))}</span></p>
        <h1>كل مواصفة مكتوبة، والسعر ظاهر قبل ما تكلّم حد.</h1>
        <p class="hero-sub">كل جهاز في الكتالوج مواصفاته كاملة وسعره جنب اسمه، والتوفر والشحن بيتفقوا عليه على واتساب.</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="${url(featured)}">شوف الجهاز ${I.arrow}</a>
          <a class="btn btn-ghost" href="products/index.html">كل الأجهزة</a>
        </div>
        <p class="hero-price"><b>${money(featured.price)}</b> ج.م · سعر الجهاز · الدفع عند الاستلام</p>
      </div>
      <div class="hero-media">${mediaTile(featured, { eager: true, big: true, note: false })}</div>
    </div>
  </section>

  ${trustStrip()}

  <section class="sec">
    <div class="wrap">
      ${secHead("أجهزة مختارة", `${arNum(listed.length)} جهاز في الكتالوج · آخر تحديث ${esc(arDate(data.updated))}`, { href: "products/index.html", label: "كل الأجهزة" })}
      <div class="grid">${showcase.map((m) => card(m)).join("")}</div>
      <p class="grid-note">${NOTE_ILLUS}</p>
    </div>
  </section>

  <section class="cats" aria-label="تصفح حسب النوع">
    <div class="wrap">
      <div class="cats-grid">
        <div class="cats-forms">
          <a class="cat cat-form" href="products/index.html?form=laptop">
            <span class="cat-ic">${I.laptop}</span>
            <span class="cat-txt"><b>لابتوبات</b><i>${arCount(laptops.length)}</i></span>
          </a>
          <a class="cat cat-form" href="products/index.html?form=desktop">
            <span class="cat-ic">${I.desktop}</span>
            <span class="cat-txt"><b>كمبيوتر مكتبي</b><i>${arCount(desktops.length)}</i></span>
          </a>
        </div>
        <div class="cats-bands">
          ${bandsOn.map((b) => `<a class="cat cat-band" href="products/index.html?band=${b.id}"><b>${b.label}</b><i>${arCount(bandCount(b))}</i></a>`).join("")}
        </div>
      </div>
    </div>
  </section>

  ${reasons()}

  <section class="sec sec-about">
    <div class="wrap about-in">
      <div class="about-copy">
        <p class="eyebrow">عن الشركة</p>
        <h2>أجهزة مستوردة مستعملة،<br>بمواصفات مكتوبة صح.</h2>
        <p>إحنا بنبيع ووركستيشن ولابتوبات مستوردة مستعملة. كل جهاز بنكتب مواصفاته كاملة في صفحته — المعالج، الرامات، التخزين، كارت الشاشة، والشاشة — والسعر ظاهر من غير ما تسأل.</p>
        <p><strong>مفيش ضمان مكتوب على الأجهزة.</strong> اللي بنعمله إنك بتشوف الجهاز بمواصفاته قبل الشراء، بتدفع عند الاستلام، ولو فيه أي استفسار بعد كده بتكلّمنا.</p>
        <a class="link-more" href="about/index.html">اعرف أكتر عننا ${I.arrow}</a>
      </div>
      <ul class="about-facts">
        <li><b>${arNum(listed.length)}</b><span>جهاز في الكتالوج</span></li>
        <li><b>${arNum(new Set(listed.map((m) => m.brand)).size)}</b><span>ماركات: ${[...new Set(listed.map((m) => m.brand))].join(" · ")}</span></li>
        <li><b>${money(Math.min(...listed.map((m) => m.price)))}</b><span>أقل سعر في الكتالوج، بالجنيه</span></li>
      </ul>
    </div>
  </section>

  ${ctaBand("عايز جهاز معين؟", "قول لنا الموديل اللي عاجبك على واتساب، وبنأكدلك إنه لسه متاح وسعره قبل أي حاجة.")}`,
});

/* ============================================================
   PRODUCTS
   ============================================================ */
const productsPage = () => layout({
  title: `كل الأجهزة | ${SITE.nameAr}`,
  desc: `كتالوج الأجهزة المستوردة: ${arNum(listed.length)} جهاز بمواصفات كاملة وسعر ظاهر. لابتوبات وووركستيشن.`,
  canonical: `${ORIGIN}/products/`,
  rel: "../",
  base: "../",
  active: "products",
  searchAction: "",
  body: `${pageHero("المنتجات", "كل الأجهزة", `${arNum(listed.length)} جهاز معروض · ${arNum(laptops.length)} لابتوب و${arNum(desktops.length)} كمبيوتر مكتبي · آخر تحديث ${esc(arDate(data.updated))} · الأسعار بالجنيه المصري، والشحن بيتحدد على واتساب`, "")}
  ${spotlight(featured, "../")}
  <section class="catalogue" id="catalogue">
    <div class="wrap cat-layout">
      <div class="rail">
        <div class="rail-group chipset" data-filter="form">
          <span class="rail-lbl">النوع</span>
          <button class="chip" data-val="" aria-pressed="true">الكل</button>
          ${gridLaptops ? `<button class="chip" data-val="laptop" aria-pressed="false">لابتوبات<i>${arNum(gridLaptops)}</i></button>` : ""}
          ${gridDesktops ? `<button class="chip" data-val="desktop" aria-pressed="false">كمبيوتر مكتبي<i>${arNum(gridDesktops)}</i></button>` : ""}
        </div>
        <div class="rail-group chipset" data-filter="brand">
          <span class="rail-lbl">الماركة</span>
          <button class="chip" data-val="" aria-pressed="true">الكل</button>
          ${gridBrands.map((b) => `<button class="chip" data-val="${esc(b)}" aria-pressed="false">${esc(b)}<i>${arNum(gridBrandCount(b))}</i></button>`).join("")}
        </div>
        <div class="rail-group chipset" data-filter="band">
          <span class="rail-lbl">السعر</span>
          <button class="chip" data-val="" aria-pressed="true">كل الأسعار</button>
          ${gridBands.map((b) => `<button class="chip" data-val="${b.id}" aria-pressed="false">${b.label}<i>${arNum(gridBandCount(b))}</i></button>`).join("")}
        </div>
      </div>
      <div class="cat-main">
        <div class="grid">${gridMachines.map((m) => card(m, "../")).join("")}</div>
        <p class="empty" id="empty" hidden>مفيش جهاز مطابق للفلتر ده. جرّب كلمة تانية أو شيل الفلاتر.</p>
        <p class="grid-note">${NOTE_ILLUS}</p>
      </div>
    </div>
  </section>
  ${ctaBand("مش لاقي الموديل اللي بتدور عليه؟", "ابعتلنا اسم الموديل على واتساب وبنقولك لو متوفر أو لو جاي في الشحنة الجاية.")}`,
});

/* ============================================================
   ABOUT
   ============================================================ */
const aboutPage = () => layout({
  title: `عن الشركة | ${SITE.nameAr}`,
  desc: `من نحن وما نبيعه: ووركستيشن ولابتوبات مستوردة مستعملة من ${brands.join(" و")}، بمواصفات مكتوبة وسعر ظاهر ودفع عند الاستلام.`,
  canonical: `${ORIGIN}/about/`,
  rel: "../",
  base: "../",
  active: "about",
  body: `${pageHero("عن الشركة", "من نحن", "نبيع أجهزة مستوردة مستعملة، وكل ما يخص الجهاز مكتوب قبل الشراء.", "")}
  <section class="sec">
    <div class="wrap about-page">
      <div class="about-copy">
        <h2>نبيع أجهزة ووركستيشن ولابتوبات مستوردة</h2>
        <p>${esc(SITE.nameAr)} بيبيع ووركستيشن ولابتوبات وأجهزة مكتبية مستوردة مستعملة، ماركات ${brands.join(" و ")}. الأجهزة بتوصل من برّه، وبنعرضها بمواصفاتها زي ما هي — من غير ما نزوّد كلمة عشان تبيع.</p>
        <p>كل جهاز ليه صفحة فيها المعالج والرامات والتخزين وكارت الشاشة والشاشة، والسعر مكتوب. لو موديل الجهاز أو كارت الشاشة مش متأكدين منه، بنكتب ده صريح في الصفحة وبنأكده قبل الشحن.</p>
        <p>البيع بالدفع عند الاستلام وشحن لكل المحافظات. مفيش دفع أونلاين على الموقع، وبنأكد الطلب والسعر والشحن على واتساب قبل ما يتشحن.</p>
        <p><strong>مفيش ضمان مكتوب على الأجهزة المستعملة</strong>، وبنقولها من الأول بدل ما نوعد بحاجة مش مضمونة.</p>
      </div>
      <aside class="about-side">
        <div class="info-card">
          <b>الماركات اللي بنشتغل بيها</b>
          <ul class="brand-row">${brands.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        </div>
        <div class="info-card">
          <b>بيانات الشركة</b>
          <dl class="info-dl">
            <div><dt>الاسم</dt><dd>${esc(SITE.nameAr)} · ${esc(SITE.nameLatin)}</dd></div>
            ${coRow("سنة التأسيس", CO.founded)}
            ${coRow("العنوان", CO.address)}
            <div><dt>الموبايل</dt><dd dir="ltr">${SITE.phoneDisplay}</dd></div>
          </dl>
        </div>
      </aside>
    </div>
  </section>

  <section class="sec sec-tint">
    <div class="wrap">
      <div class="sec-head">
        <h2>كيف نصف كل جهاز</h2>
        <p>تلات قواعد بنمشي عليها في كل صفحة جهاز على الموقع.</p>
      </div>
      <div class="reasons-grid">
        <div class="reason"><span>01</span><b>المواصفات من المصدر</b><p>المعالج والرامات والتخزين وكارت الشاشة بنكتبهم زي ما وردوا من وصف الجهاز، من غير تخمين.</p></div>
        <div class="reason"><span>02</span><b>المش مؤكد بنقوله</b><p>لو الموديل أو كارت الشاشة مش مؤكد، بنكتب «بيتأكد عند الطلب» بدل ما نخترع رقم.</p></div>
        <div class="reason"><span>03</span><b>الصورة مش الجهاز</b><p>لو الصورة للطراز مش للجهاز نفسه، بنكتب ده تحت الصورة في كل صفحة.</p></div>
      </div>
    </div>
  </section>

  ${ctaBand("عايز تعرف أكتر عن جهاز معين؟", "كلّمنا على واتساب وقولنا الموديل، وبنرد عليك بتفاصيله الكاملة.")}`,
});

/* ============================================================
   SERVICES
   ============================================================ */
const servicesPage = () => layout({
  title: `الخدمات | ${SITE.nameAr}`,
  desc: "التوصيل لكل المحافظات، الدفع عند الاستلام، تأكيد الجهاز قبل الشحن، والدعم على واتساب. ما نقدمه بالتفصيل وما لا نقدمه.",
  canonical: `${ORIGIN}/services/`,
  rel: "../",
  base: "../",
  active: "services",
  body: `${pageHero("الخدمات", "ما نقدمه", "كل خدمة مكتوبة هنا هي حاجة بنعملها فعلاً، ومفيش وعود زيادة.", "")}
  <section class="sec">
    <div class="wrap">
      <div class="svc-grid">
        <article class="svc"><span class="svc-ic">${I.truck}</span><h3>توصيل لكل المحافظات</h3><p>بنشحن لكل محافظات مصر. تكلفة الشحن بتتحدد حسب المحافظة وبنأكدها معاك على واتساب قبل الشحن.</p></article>
        <article class="svc"><span class="svc-ic">${I.cash}</span><h3>الدفع عند الاستلام</h3><p>بتستلم الجهاز وتشوفه، وبعدها بتدفع. مفيش دفع أونلاين على الموقع ومفيش تحويل قبل الاستلام.</p></article>
        <article class="svc"><span class="svc-ic">${I.check}</span><h3>تأكيد الجهاز قبل الشحن</h3><p>بنأكد الموديل والمواصفات والسعر معاك على واتساب، وبنبعتلك صور الجهاز الفعلي قبل ما يتشحن.</p></article>
        <article class="svc"><span class="svc-ic">${I.wa}</span><h3>دعم على واتساب</h3><p>أي سؤال عن جهاز — المواصفات، الحالة، الشحن — بتكلمنا عليه على واتساب على ${SITE.phoneDisplay}.</p></article>
        <article class="svc svc-warn"><span class="svc-ic">${I.doc}</span><h3>مفيش ضمان مكتوب</h3><p>الأجهزة مستعملة ومستوردة، ومفيش عليها ضمان مكتوب. بنقولها صريحة قبل الشراء عشان مفيش مفاجآت بعدين.</p></article>
      </div>
    </div>
  </section>

  <section class="sec sec-tint">
    <div class="wrap">
      <div class="sec-head">
        <h2>كيف تطلب</h2>
        <p>أربع خطوات من غير تعقيد.</p>
      </div>
      <ol class="steps">
        <li><span>1</span><b>اختار الجهاز</b><p>اتفرج على الأجهزة والمواصفات والسعر، وافتح صفحة الجهاز اللي عاجبك.</p></li>
        <li><span>2</span><b>ضيفه للسلة</b><p>ضيف الجهاز للسلة، وعدّل الكمية لو محتاج أكتر من واحد.</p></li>
        <li><span>3</span><b>اكتب بياناتك</b><p>الاسم والموبايل والمحافظة والعنوان في صفحة إتمام الطلب.</p></li>
        <li><span>4</span><b>الطلب يوصلك على واتساب</b><p>بنستلم طلبك على واتساب، بنأكد السعر والشحن، وبنشح والدفع عند الاستلام.</p></li>
      </ol>
    </div>
  </section>

  ${ctaBand("عندك سؤال عن الشحن أو الدفع؟", "كلّمنا على واتساب وبنوضحلك كل حاجة قبل ما تطلب.")}`,
});

/* ============================================================
   CONTACT
   ============================================================ */
const contactPage = () => layout({
  title: `تواصل معنا | ${SITE.nameAr}`,
  desc: `كلّمنا على ${SITE.phoneDisplay} أو على واتساب. بنرد على استفسارات الأجهزة والأسعار والشحن.`,
  canonical: `${ORIGIN}/contact/`,
  rel: "../",
  base: "../",
  active: "contact",
  body: `${pageHero("تواصل", "تواصل معنا", "قول لنا عايز إيه، وبنرد عليك بأسرع طريقة.", "")}
  <section class="sec">
    <div class="wrap contact-page">
      <div class="contact-cards">
        <a class="ccard ccard-main" href="${waGeneral}">
          <span class="ccard-ic">${I.wa}</span>
          <b>واتساب</b>
          <span>أسرع طريقة للرد — ابعتلنا الموديل أو سؤالك</span>
          <em dir="ltr">${SITE.phoneDisplay}</em>
        </a>
        <a class="ccard" href="tel:${SITE.tel}">
          <span class="ccard-ic">${I.phone}</span>
          <b>اتصال</b>
          <span>لو تحب تكلمنا مباشرة</span>
          <em dir="ltr">${SITE.phoneDisplay}</em>
        </a>
        ${CO.facebook ? `<a class="ccard" href="${esc(CO.facebook)}" target="_blank" rel="noopener noreferrer"><span class="ccard-ic">${I.fb}</span><b>فيسبوك</b><span>تابعنا على فيسبوك</span><em>افتح فيسبوك</em></a>` : ""}
        ${CO.youtube ? `<a class="ccard" href="${esc(CO.youtube)}"><span class="ccard-ic">${I.yt}</span><b>يوتيوب</b><span>فيديوهات الأجهزة</span><em>افتح القناة</em></a>` : ""}
      </div>

      <aside class="contact-side">
        <div class="info-card">
          <b>بيانات التواصل</b>
          <dl class="info-dl">
            <div><dt>${I.phone} الموبايل</dt><dd dir="ltr"><a href="tel:${SITE.tel}">${SITE.phoneDisplay}</a></dd></div>
            <div><dt>${I.wa} واتساب</dt><dd>نفس رقم الموبايل</dd></div>
            ${coRow(`${I.clock} الرد`, "بنرد على واتساب في أي وقت")}
            <div><dt>${I.truck} الشحن</dt><dd>توصيل لكل محافظات مصر، والطلب والشحن بيتفقوا على واتساب</dd></div>
          </dl>
        </div>
      </aside>
    </div>
  </section>

  ${ctaBand("جاهز تطلب؟", "اختار جهازك من الكتالوج، أو ابعتلنا الموديل اللي بتدور عليه على واتساب.")}`,
});

/* ============================================================
   PRODUCT PAGE
   ============================================================ */
const detailPage = (m) => {
  const others = listed
    .filter((x) => x.id !== m.id && x.form === m.form)
    .sort((a, b) => Math.abs(a.price - m.price) - Math.abs(b.price - m.price))
    .slice(0, 3);

  const notes = [...(m.notes || [])];
  if (m.images && m.images.length && m.image_kind === "illustrative")
    notes.unshift("الصورة توضيحية للطراز، مش صورة الجهاز نفسه — بنبعتلك صور الجهاز الفعلي على واتساب قبل الشحن.");
  if (!notes.length) notes.push("السعر بالجنيه المصري، والشحن بيتحدد حسب المحافظة قبل الشحن.");

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(m) + (m.variant ? ` — ${m.variant}` : ""),
    brand: { "@type": "Brand", name: m.brand },
    description: m.specs.map((s) => `${s.label}: ${s.value}`).join(" · "),
    itemCondition: "https://schema.org/UsedCondition",
    offers: { "@type": "Offer", price: m.price, priceCurrency: "EGP", availability: "https://schema.org/InStock" },
  };

  const body = `<div class="wrap">
    <nav class="crumbs" aria-label="مسار">
      <a href="../../index.html">الرئيسية</a><span>/</span>
      <a href="../../products/index.html">المنتجات</a><span>/</span>
      <a href="../../products/index.html?form=${m.form}">${m.form === "laptop" ? "لابتوبات" : "كمبيوتر مكتبي"}</a><span>/</span>
      <span class="crumb-here">${esc(m.title)}</span>
    </nav>

    <div class="pdp">
      <div class="pdp-media">
        ${mediaTile(m, { rel: "../../", alt: fullName(m), big: true, eager: true })}
      </div>

      <aside class="pdp-panel">
        <p class="pdp-brand">${esc(m.brand)}</p>
        <h1>${esc(m.title)}</h1>
        ${m.variant ? `<p class="pdp-var">${bidi(m.variant)}</p>` : ""}
        ${
          sameTitle(m).length
            ? `<p class="pdp-unit">من ${arNum(sameTitle(m).length + 1)} وحدات بنفس الموديل في الكتالوج، كل وحدة بمواصفاتها المكتوبة. عايز تقارن؟ ابعتلنا على واتساب وبنبعتلك المواصفات الكاملة للوحدة اللي تختارها.</p>`
            : ""
        }
        <p class="pdp-cond">${esc(condLine(m))}</p>
        <p class="pdp-avail ${availClass(m)}">${availLabel(m)}</p>
        <div class="pdp-price">
          <span class="pdp-price-v">${money(m.price)}<i>ج.م</i></span>
          <span class="pdp-price-n">سعر الجهاز · الشحن يتحدد على واتساب</span>
        </div>
        <div class="pdp-cta">
          <button class="btn btn-primary btn-block" type="button" data-add="${esc(m.id)}">${I.cart} <span>أضف للسلة</span></button>
          <a class="btn btn-ghost btn-block" href="${waHref(m)}">${I.wa} اسأل عنه على واتساب</a>
          <a class="pdp-tel" href="tel:${SITE.tel}">${I.phone} أو اتصل بينا <span dir="ltr">${SITE.phoneDisplay}</span></a>
        </div>
        <ul class="pdp-trust">
          <li>${I.check}<span>بنأكد توفر الجهاز وسعره على واتساب قبل أي حاجة.</span></li>
          <li>${I.truck}<span>شحن لكل المحافظات، والدفع عند الاستلام.</span></li>
          <li>${I.doc}<span>مفيش ضمان مكتوب على الأجهزة المستوردة المستعملة.</span></li>
        </ul>
      </aside>
    </div>

    <section class="pdp-specs">
      <h2>المواصفات</h2>
      <table class="spec-table">
        <tbody>
          ${m.specs.map((s) => `<tr><th scope="row">${esc(s.label)}</th><td>${bidi(s.value)}</td></tr>`).join("")}
          <tr><th scope="row">النوع</th><td>${m.form === "laptop" ? "لابتوب" : "كمبيوتر مكتبي"}</td></tr>
          <tr><th scope="row">الحالة</th><td>${esc(m.condition || "مستعمل مستورد · تُوصَف حالته على واتساب قبل الشحن")}</td></tr>
        </tbody>
      </table>
      <div class="notes">
        <b>ملاحظات</b>
        <ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
      </div>
    </section>

    ${
      others.length
        ? `<section class="related">
      <div class="sec-head"><h2>أجهزة قريبة في السعر</h2></div>
      <div class="grid">${others.map((x) => card(x, "../../")).join("")}</div>
    </section>`
        : ""
    }
  </div>
  <div class="buybar">
    <span class="p">${money(m.price)}<i>ج.م</i></span>
    <button class="btn btn-primary" type="button" data-add="${esc(m.id)}">${I.cart} <span>أضف للسلة</span></button>
  </div>`;

  return layout({
    title: `${fullName(m)}${m.variant ? " — " + m.variant : ""} — ${money(m.price)} ج.م | ${SITE.nameAr}`,
    desc: `${fullName(m)}${m.variant ? " — " + m.variant : ""}. ${m.specs.map((s) => `${s.label}: ${s.value}`).join("، ")}. السعر ${money(m.price)} جنيه، الدفع عند الاستلام.`,
    rel: "../../",
    base: "../../",
    active: "products",
    canonical: `${ORIGIN}/${url(m)}`,
    ogType: "product",
    bodyClass: "has-buybar",
    body,
    scripts: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  });
};

/* ============================================================
   CART
   ============================================================ */
const cartPage = () => layout({
  title: `سلة المشتريات | ${SITE.nameAr}`,
  desc: "راجع الأجهزة اللي في السلة، عدّل الكميات، وكمّل الطلب بالدفع عند الاستلام.",
  rel: "../",
  base: "../",
  canonical: `${ORIGIN}/cart/`,
  noindex: true,
  bodyClass: "page-cart",
  active: "",
  body: `<div class="wrap">
    <nav class="crumbs" aria-label="مسار">
      <a href="../index.html">الرئيسية</a><span>/</span><span class="crumb-here">السلة</span>
    </nav>
    <div class="page-head">
      <h1>سلة المشتريات</h1>
      <p class="page-sub" id="cart-sub">بتتحمّل…</p>
    </div>
    <div class="cart-layout">
      <div class="cart-main" id="cart-root" aria-live="polite"></div>
      <aside class="cart-side" id="cart-side" hidden></aside>
    </div>
  </div>`,
});

/* ============================================================
   CHECKOUT
   ============================================================ */
const GOVS = [
  "القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "البحيرة", "المنوفية",
  "الغربية", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "شمال سيناء", "جنوب سيناء",
  "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر",
  "الوادي الجديد", "مطروح",
];

const checkoutPage = () => layout({
  title: `إتمام الطلب | ${SITE.nameAr}`,
  desc: "اكتب بياناتك وهنبعتلك الطلب على واتساب، والدفع عند الاستلام.",
  rel: "../",
  base: "../",
  canonical: `${ORIGIN}/checkout/`,
  noindex: true,
  bodyClass: "page-checkout",
  active: "",
  body: `<div class="wrap">
    <nav class="crumbs" aria-label="مسار">
      <a href="../index.html">الرئيسية</a><span>/</span>
      <a href="../cart/">السلة</a><span>/</span><span class="crumb-here">إتمام الطلب</span>
    </nav>
    <div class="page-head">
      <h1>إتمام الطلب</h1>
      <p class="page-sub">اكتب بياناتك، وهنبعتلك الطلب كامل على واتساب ونأكده معاك قبل الشحن.</p>
    </div>

    <div class="co-layout" id="co-layout">
      <form class="co-form" id="co-form" novalidate>
        <div class="field">
          <label for="f-name">الاسم</label>
          <input id="f-name" name="name" type="text" autocomplete="name" placeholder="اسمك بالكامل" required>
          <p class="err" id="e-name" hidden></p>
        </div>
        <div class="field">
          <label for="f-phone">الموبايل</label>
          <input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" required>
          <p class="hint">رقم مصري، ١١ رقم، وبنكلمك عليه لتأكيد الطلب.</p>
          <p class="err" id="e-phone" hidden></p>
        </div>
        <div class="field">
          <label for="f-gov">المحافظة</label>
          <select id="f-gov" name="gov" required>
            <option value="">اختر المحافظة</option>
            ${GOVS.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join("\n            ")}
          </select>
          <p class="err" id="e-gov" hidden></p>
        </div>
        <div class="field">
          <label for="f-addr">العنوان بالتفصيل</label>
          <textarea id="f-addr" name="addr" rows="3" placeholder="الشارع، رقم العمارة، الدور، وأي علامة مميزة" required></textarea>
          <p class="err" id="e-addr" hidden></p>
        </div>
        <div class="field">
          <label for="f-notes">ملاحظات <span class="opt">اختياري</span></label>
          <textarea id="f-notes" name="notes" rows="2" placeholder="أي حاجة تحب تقولها عن الطلب"></textarea>
        </div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">${I.wa} أرسل الطلب على واتساب</button>
        <p class="co-pay">الدفع عند الاستلام. مفيش دفع أونلاين على الموقع، وبنأكد الطلب والسعر والشحن على واتساب قبل الشحن.</p>
      </form>

      <aside class="co-side">
        <div class="co-sum" id="co-summary"></div>
        <div class="co-result" id="co-result" hidden>
          <h2>الطلب جاهز</h2>
          <p>فتحنا لك واتساب بالطلب كامل. لو مفتحش، دوس الزرار تحت، أو انسخ الطلب وابعته بنفسك.</p>
          <a class="btn btn-primary btn-block" id="co-wa" href="${waGeneral}" target="_blank" rel="noopener">${I.wa} افتح واتساب بالطلب</a>
          <div class="order-box">
            <pre id="co-text" dir="rtl"></pre>
            <button class="btn btn-ghost btn-block" id="co-copy" type="button">${I.copy} انسخ الطلب</button>
          </div>
        </div>
        <div class="co-empty" id="co-empty" hidden>
          <p>السلة فاضية، مفيش حاجة تتبعت.</p>
          <a class="btn btn-ghost btn-block" href="../products/index.html">ارجع للكتالوج</a>
        </div>
      </aside>
    </div>
  </div>`,
});

/* ============================================================
   WRITE
   ============================================================ */
for (const d of ["laptop", "desktop"]) {
  const p = join(ROOT, d);
  if (existsSync(p)) rmSync(p, { recursive: true });
}
for (const d of ["products", "about", "services", "contact", "cart", "checkout"]) {
  mkdirSync(join(ROOT, d), { recursive: true });
}

writeFileSync(join(ROOT, "index.html"), homePage());
writeFileSync(join(ROOT, "products/index.html"), productsPage());
writeFileSync(join(ROOT, "about/index.html"), aboutPage());
writeFileSync(join(ROOT, "services/index.html"), servicesPage());
writeFileSync(join(ROOT, "contact/index.html"), contactPage());
writeFileSync(join(ROOT, "cart/index.html"), cartPage());
writeFileSync(join(ROOT, "checkout/index.html"), checkoutPage());

for (const m of machines) {
  mkdirSync(join(ROOT, m.form, m.id), { recursive: true });
  writeFileSync(join(ROOT, m.form, m.id, "index.html"), detailPage(m));
}

/* the catalogue as data for the cart, the badge and the order text */
const catalogue = {
  site: { nameAr: SITE.nameAr, wa: SITE.wa, phone: SITE.phoneDisplay, tel: SITE.tel },
  maxQty: 2,
  machines: machines.map((m) => ({
    id: m.id,
    form: m.form,
    brand: m.brand,
    title: m.variant ? `${m.title} — ${m.variant}` : m.title,
    short: shortLabel(m),
    price: m.price,
    url: url(m),
    thumb: m.images && m.images.length ? m.images[0] : null,
    kind: m.images && m.images.length ? (m.image_kind === "actual" ? "actual" : "illustrative") : null,
  })),
};
writeFileSync(join(ROOT, "assets", "data.js"), `/* generated by build.mjs — do not edit */\nwindow.LI = ${JSON.stringify(catalogue)};\n`);

console.log(`built: home + products + about + services + contact + cart + checkout + ${machines.length} product pages`);
console.log(NEEDED.length ? `missing company facts: ${NEEDED.map(([k]) => k).join(", ")}` : "company facts: none missing");
