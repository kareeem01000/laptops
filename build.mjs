/* ============================================================
   Build: data/machines.json  ->  static site
   Usage:  node build.mjs
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));

/* ---------------- site identity (change here only) ---------------- */
const SITE = {
  nameAr: "لابتوب إمبورت",
  nameLatin: "LAPTOP IMPORT",
  phoneDisplay: "0100 088 9309",
  tel: "+201000889309",
  wa: "201000889309",
  description:
    "ووركستيشن ولابتوبات مستوردة، مواصفات كل جهاز مكتوبة بالكامل وسعره ظاهر. الدفع عند الاستلام وشحن لكل المحافظات.",
};

/* ---------------- data ---------------- */
const data = JSON.parse(readFileSync(join(ROOT, "data/machines.json"), "utf8"));
const machines = data.machines.slice();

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
const waHref = (m) =>
  `https://wa.me/${SITE.wa}?text=${encodeURIComponent(
    `أهلاً، عايز أعرف تفاصيل ${fullName(m)}${m.variant ? " — " + m.variant : ""} — السعر ${money(m.price)} جنيه. لسه متاح؟`
  )}`;
const waGeneral = `https://wa.me/${SITE.wa}?text=${encodeURIComponent(
  "أهلاً، عايز أعرف الأجهزة المتاحة دلوقتي."
)}`;

/* ---------------- icons (1.5px stroke, no fill) ---------------- */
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
};

/* ---------------- media: real photo, a frame of the unit, or a plate ---------------- */
const NOTE_ILLUS = "الصور للطراز، والجهاز نفسه بيتأكد قبل الشحن.";
const NOTE_ACTUAL = "صورة الجهاز نفسه، والجهاز بيتأكد قبل الشحن.";
const NOTE_PLATE = "الصورة قريباً · والجهاز نفسه بيتأكد قبل الشحن";

const PLATE_ART = `<svg class="plate-art" viewBox="0 0 88 60" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="18" y="7.5" width="52" height="34" rx="2.6"/><path d="M18 41.5 11 51h66l-7-9.5"/></svg>`;
const PLATE_ART_DESKTOP = `<svg class="plate-art" viewBox="0 0 88 60" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="12" y="6" width="64" height="38" rx="2.6"/><path d="M44 44v9"/><path d="M32 53h24"/></svg>`;

const plate = (m) => `<div class="plate">
      ${m.form === "desktop" ? PLATE_ART_DESKTOP : PLATE_ART}
      <span class="plate-brand">${esc(m.brand)}</span>
    </div>`;

const mediaTile = (m, opts = {}) => {
  const rel = opts.rel || "";
  const big = opts.big ? " tile-big" : "";
  if (m.images && m.images.length) {
    const kind = m.image_kind === "actual" ? "actual" : "illustrative";
    return `<div class="tile tile-photo${big} is-${kind}">
        <img src="${rel}${esc(m.images[0])}" alt="${esc(opts.alt || fullName(m))}" loading="eager">
      </div>
      <p class="media-note">${kind === "actual" ? NOTE_ACTUAL : NOTE_ILLUS}</p>`;
  }
  return `<div class="tile tile-plate${big}">${plate(m)}</div>
      <p class="media-note">${NOTE_PLATE}</p>`;
};

const condLine = (m) => {
  const bits = [];
  if (m.uncertain && m.uncertain.includes("model")) bits.push("الموديل بيتأكد عند الطلب");
  if (m.condition) bits.push(m.condition);
  return bits.join(" · ") || "الحالة تُوصَف عند الطلب";
};

/* ---------------- chips for a card ---------------- */
const cardChips = (m) => {
  const pick = (label) => ((m.specs.find((s) => s.label === label) || {}).value || "");
  const cpu = pick("المعالج").split("—")[0].trim().replace(/^Core\s+/i, "").replace(/\s+HQ$/i, "").trim();
  const ram = pick("الرامات").replace(/\s*DDR\d.*$/i, "").trim();
  const disk = pick("التخزين").replace(/\s*(NVMe\s*)?(M\.2\s*)?SSD$/i, "").trim();
  const gpu = pick("كرت الشاشة").split("—")[0].trim().replace(/^NVIDIA\s+/i, "");
  const out = [cpu, ram, disk].filter(Boolean);
  if (out.length < 3 && gpu) out.push(gpu);
  return out.slice(0, 3);
};

/* ---------------- card ---------------- */
const card = (m, rel = "") => `<article class="card" data-brand="${esc(m.brand)}" data-price="${m.price}" data-form="${m.form}"
  data-q="${esc([m.brand, m.title, m.condition || "", m.form === "laptop" ? "لابتوب laptop" : "كمبيوتر مكتبي desktop", ...m.specs.map((s) => s.value)].join(" ").toLowerCase())}">
  <a class="card-link" href="${rel}${url(m)}" tabindex="-1" aria-hidden="true">
    <div class="card-media">${mediaTile(m, { rel })}</div>
  </a>
  <div class="card-body">
    <a class="card-head" href="${rel}${url(m)}">
      <span class="card-brand">${esc(m.brand)}</span>
      <h3 class="card-title">${esc(m.title)}</h3>
      <span class="card-var">${esc(m.variant || "")}</span>
    </a>
    <ul class="card-chips">${cardChips(m).map((c) => `<li>${esc(short(c, 16))}</li>`).join("")}</ul>
    <div class="card-foot">
      <span class="card-price">${money(m.price)}<i>ج.م</i></span>
      <a class="card-go" href="${rel}${url(m)}">التفاصيل</a>
    </div>
    <button class="card-add" type="button" data-add="${esc(m.id)}">${I.cart}<span>أضف للسلة</span></button>
  </div>
</article>`;

/* ---------------- shared chrome ---------------- */
const NAV = [
  { href: "index.html#catalogue", label: "لابتوبات", form: "laptop" },
  { href: "index.html#catalogue", label: "كمبيوتر مكتبي", form: "desktop" },
  { href: "index.html#about", label: "عننا" },
  { href: "index.html#contact", label: "تواصل" },
];

const header = (rel = "", active = "") => `<div class="util">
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
    <form class="hsearch" role="search" action="${rel}index.html" method="get">
      <label class="sr" for="q">ابحث في الأجهزة</label>
      <input id="q" type="search" name="q" placeholder="ابحث بالماركة أو الموديل أو المعالج" autocomplete="off">
      <button type="submit" aria-label="بحث">${I.search}</button>
    </form>
    <a class="btn btn-wa btn-sm hdr-wa" href="${waGeneral}">${I.wa}<span>واتساب</span></a>
    <a class="hdr-cart" href="${rel}cart/" data-cart-link aria-label="سلة المشتريات">${I.cart}<span class="cart-badge" data-cart-count hidden>0</span></a>
    <a class="hdr-tel" href="tel:${SITE.tel}" aria-label="اتصال ${SITE.phoneDisplay}">${I.phone}</a>
  </div>
</header>
<nav class="hdr-nav" aria-label="أقسام">
  <div class="wrap hdr-nav-in">
    ${NAV.map((n) => `<a href="${rel}${n.href}"${n.label === active ? ' class="on"' : ""}>${n.label}</a>`).join("")}
  </div>
</nav>`;

const trustStrip = () => `<section class="strip" aria-label="مزايا">
  <div class="wrap strip-in">
    <div class="strip-item"><span class="strip-ic">${I.cash}</span><div><b>الدفع عند الاستلام</b><span>بتستلم وتدفع، مفيش تحويل قبل ما تشوف الجهاز.</span></div></div>
    <div class="strip-item"><span class="strip-ic">${I.truck}</span><div><b>شحن لكل المحافظات</b><span>الشحن بيتحدد حسب المحافظة وبنأكده على واتساب.</span></div></div>
    <div class="strip-item"><span class="strip-ic">${I.doc}</span><div><b>مواصفات مكتوبة بالكامل</b><span>كل تفصيلة في صفحة الجهاز، من غير مبالغة.</span></div></div>
    <div class="strip-item"><span class="strip-ic">${I.box}</span><div><b>الكميات محدودة</b><span>من كل موديل قطعة أو اتنين، والسعر بيتأكد قبل الشحن.</span></div></div>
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
      <div class="reason"><span>02</span><b>سعر نهائي وظاهر</b><p>السعر اللي في الصفحة هو اللي بتدفعه، والدفع عند الاستلام. مفيش مفاجآت وقت التسليم.</p></div>
      <div class="reason"><span>03</span><b>بتشوف الجهاز قبل ما تدفع</b><p>بتستلم، تشوف الجهاز بمواصفاته، وبعدها بتدفع. وأي استفسار بعد كده بتكلّمنا عليه.</p></div>
      <div class="reason"><span>04</span><b>مفيش وعود مش مضمونة</b><p>مفيش ضمان مكتوب على الأجهزة المستعملة، وبنقولها من الأول قبل ما تشتري.</p></div>
    </div>
  </div>
</section>`;

const aboutBlock = () => `<section class="about" id="about">
  <div class="wrap about-in">
    <div class="about-copy">
      <p class="eyebrow">عننا</p>
      <h2>أجهزة مستوردة مستعملة،<br>بمواصفات مكتوبة صح.</h2>
      <p>إحنا بنبيع ووركستيشن ولابتوبات مستوردة مستعملة. كل جهاز بنكتب مواصفاته كاملة في صفحته — المعالج، الرامات، التخزين، كارت الشاشة، والشاشة — والسعر ظاهر من غير ما تسأل.</p>
      <p>المواصفات مكتوبة من وصف الجهاز اللي وصانا، ومن غير مبالغة. لو موديل الجهاز أو كارت الشاشة مش متأكدين منه، بنكتب ده في صفحة الجهاز وبنتأكد منه قبل الشحن.</p>
      <p><strong>مفيش ضمان مكتوب على الأجهزة.</strong> اللي بنعمله إنك بتشوف الجهاز بمواصفاته قبل الشراء، بتدفع عند الاستلام، ولو فيه أي استفسار بعد كده بتكلّمنا.</p>
    </div>
    <ul class="about-facts">
      <li><b>${arNum(machines.length)}</b><span>جهاز متاح دلوقتي</span></li>
      <li><b>${arNum(new Set(machines.map((m) => m.brand)).size)}</b><span>ماركات: ${[...new Set(machines.map((m) => m.brand))].join(" · ")}</span></li>
      <li><b>${money(Math.min(...machines.map((m) => m.price)))}</b><span>أقل سعر في الكتالوج، بالجنيه</span></li>
    </ul>
  </div>
</section>`;

const contactBlock = () => `<section class="contact" id="contact">
  <div class="wrap contact-in">
    <div>
      <h2>عايز جهاز معين؟</h2>
      <p>قول لنا الموديل اللي عاجبك على واتساب، وبنأكدلك إنه لسه متاح وسعره قبل أي حاجة.</p>
    </div>
    <div class="contact-acts">
      <a class="btn btn-wa" href="${waGeneral}">${I.wa} كلّمنا على واتساب</a>
      <a class="btn btn-ghost" href="tel:${SITE.tel}">${I.phone} <span dir="ltr">${SITE.phoneDisplay}</span></a>
    </div>
  </div>
</section>`;

const footer = (rel = "") => `<footer class="ftr">
  <div class="wrap ftr-in">
    <div class="ftr-brand">
      <span class="brand-txt"><b>${SITE.nameAr}</b><i>${SITE.nameLatin}</i></span>
      <p>${SITE.description}</p>
    </div>
    <nav class="ftr-col" aria-label="روابط">
      <b>الموقع</b>
      <a href="${rel}index.html">الرئيسية</a>
      <a href="${rel}index.html#catalogue">كل الأجهزة</a>
      <a href="${rel}index.html#about">عننا</a>
      <a href="${rel}index.html#contact">تواصل</a>
    </nav>
    <div class="ftr-col">
      <b>تواصل</b>
      <a href="tel:${SITE.tel}" dir="ltr">${SITE.phoneDisplay}</a>
      <a href="${waGeneral}">واتساب</a>
      <span>القاهرة، مصر</span>
    </div>
  </div>
  <div class="wrap ftr-bot">
    <span>© ${arNum(2026)} ${SITE.nameAr}</span>
    <span>الأسعار بالجنيه المصري · الدفع عند الاستلام</span>
  </div>
</footer>`;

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
<meta property="og:image" content="https://kareeem01000.github.io/laptops/assets/img/og.png">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary_large_image">
${noindex ? '<meta name="robots" content="noindex,follow">' : ""}
<link rel="icon" href="${rel}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${rel}assets/img/apple-touch-icon.png">
<link rel="preload" href="${rel}assets/fonts/sans-arabic-00b30da7.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}assets/fonts.css">
<link rel="stylesheet" href="${rel}assets/styles.css">
</head>
<body class="${bodyClass}" data-base="${base}">
<a class="skip" href="#main">تخطي إلى المحتوى</a>`;

/* ---------------- home ---------------- */
const byNewest = (a, b) => (b.added || "").localeCompare(a.added || "") || b.price - a.price;
const laptops = machines.filter((m) => m.form === "laptop").sort(byNewest);
const desktops = machines.filter((m) => m.form === "desktop").sort(byNewest);
const featured = machines.slice().sort((a, b) => b.price - a.price)[0];

const brands = [...new Set(machines.map((m) => m.brand))].sort();
const brandCount = (b) => machines.filter((m) => m.brand === b).length;

const bands = [
  { id: "b1", label: "أقل من 10,000", test: (p) => p < 10000 },
  { id: "b2", label: "10 – 20 ألف", test: (p) => p >= 10000 && p < 20000 },
  { id: "b3", label: "20 – 30 ألف", test: (p) => p >= 20000 && p < 30000 },
  { id: "b4", label: "30 ألف وأكثر", test: (p) => p >= 30000 },
];

const group = (title, note, list) => `<section class="group" data-group="${list[0]?.form || ""}">
  <div class="group-head">
    <h2>${title}</h2>
    <span class="count" data-count data-n="${list.length}">${arNum(list.length)}</span><span class="count-u">أجهزة</span>
    <span class="note">${note}</span>
  </div>
  <div class="grid">${list.map((m) => card(m)).join("")}</div>
</section>`;

const bandCount = (b) => machines.filter((m) => b.test(m.price)).length;

/* category band: built from the real catalogue, type + colour only, no fake photos */
const categoryBand = () => `<section class="cats" aria-label="تصفح بسرعة">
  <div class="wrap">
    <div class="cats-grid">
      <div class="cats-forms">
        <a class="cat cat-form" href="#catalogue" data-cat-form="laptop">
          <span class="cat-ic">${I.laptop}</span>
          <span class="cat-txt"><b>لابتوبات</b><i>${arNum(laptops.length)} أجهزة</i></span>
        </a>
        <a class="cat cat-form" href="#catalogue" data-cat-form="desktop">
          <span class="cat-ic">${I.desktop}</span>
          <span class="cat-txt"><b>كمبيوتر مكتبي</b><i>${arNum(desktops.length)} أجهزة</i></span>
        </a>
      </div>
      <div class="cats-bands">
        ${bands
          .map(
            (b) => `<a class="cat cat-band" href="#catalogue" data-cat-band="${b.id}"><b>${b.label}</b><i>${arNum(
              bandCount(b)
            )} أجهزة</i></a>`
          )
          .join("")}
      </div>
    </div>
  </div>
</section>`;

const homeBody = `${header()}
<main id="main">
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow"><span>أقوى جهاز في الكتالوج</span> <span class="eb-sep">·</span> <span class="eb-model">${esc(fullName(featured))}</span></p>
        <h1>ووركستيشن مستورد،<br>بمواصفات مكتوبة وسعر ظاهر.</h1>
        <p class="hero-sub">شوف المواصفات كاملة والسعر في صفحة الجهاز، وكلّمنا على واتساب لو عايز تعرف أكتر.</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="${url(featured)}">شوف الجهاز ${I.arrow}</a>
        </div>
        <p class="hero-price"><b>${money(featured.price)}</b> ج.م · الدفع عند الاستلام</p>
      </div>
      <div class="hero-media">${mediaTile(featured, { eager: true, big: true })}</div>
    </div>
  </section>

  ${categoryBand()}

  ${trustStrip()}

  <section class="catalogue" id="catalogue">
    <div class="wrap">
      <div class="sec-head sec-head-row">
        <div>
          <h2>الأجهزة المتاحة</h2>
          <p>${arNum(machines.length)} جهاز · آخر تحديث ${esc(arDate(data.updated))}</p>
        </div>
      </div>

      <div class="filters">
        <div class="chipset" data-filter="brand">
          <span class="chipset-lbl">الماركة</span>
          <button class="chip" data-val="" aria-pressed="true">الكل</button>
          ${brands
            .map(
              (b) =>
                `<button class="chip" data-val="${esc(b)}" aria-pressed="false">${esc(b)}<i>${arNum(brandCount(b))}</i></button>`
            )
            .join("")}
        </div>
        <div class="chipset" data-filter="band">
          <span class="chipset-lbl">السعر</span>
          <button class="chip" data-val="" aria-pressed="true">كل الأسعار</button>
          ${bands.map((b) => `<button class="chip" data-val="${b.id}" aria-pressed="false">${b.label}</button>`).join("")}
        </div>
      </div>

      ${group("لابتوبات", "ووركستيشن ولابتوبات 17 بوصة", laptops)}
      ${group("كمبيوتر مكتبي", "أجهزة مكتبية وووركستيشن", desktops)}

      <p class="empty" id="empty" hidden>مفيش جهاز مطابق للفلتر ده. جرّب كلمة تانية أو شيل الفلاتر.</p>
    </div>
  </section>

  ${reasons()}
  ${aboutBlock()}
  ${contactBlock()}
</main>
${footer()}
<script src="assets/data.js"></script>
<script src="assets/data.js"></script>
<script src="assets/app.js" defer></script>
</body>
</html>`;

/* ---------------- detail ---------------- */
const detailPage = (m) => {
  const others = machines
    .filter((x) => x.id !== m.id && x.form === m.form)
    .sort((a, b) => Math.abs(a.price - m.price) - Math.abs(b.price - m.price))
    .slice(0, 3);

  const notes = [...(m.notes || [])];
  if (m.images && m.images.length && m.image_kind === "illustrative")
    notes.unshift("الصورة توضيحية للطراز، مش صورة الجهاز نفسه — بنبعتلك صور الجهاز الفعلي على واتساب قبل الشحن.");
  if (!notes.length) notes.push("السعر نهائي بالجنيه المصري، والدفع عند الاستلام.");

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(m) + (m.variant ? ` — ${m.variant}` : ""),
    brand: { "@type": "Brand", name: m.brand },
    description: m.specs.map((s) => `${s.label}: ${s.value}`).join(" · "),
    itemCondition: "https://schema.org/UsedCondition",
    offers: { "@type": "Offer", price: m.price, priceCurrency: "EGP", availability: "https://schema.org/InStock" },
  };

  return `${head({
    title: `${fullName(m)}${m.variant ? " — " + m.variant : ""} — ${money(m.price)} ج.م | ${SITE.nameAr}`,
    desc: `${fullName(m)}${m.variant ? " — " + m.variant : ""}. ${m.specs.map((s) => `${s.label}: ${s.value}`).join("، ")}. السعر ${money(m.price)} جنيه، الدفع عند الاستلام.`,
    rel: "../../",
    canonical: `https://kareeem01000.github.io/laptops/${url(m)}`,
    ogType: "product",
    bodyClass: "has-buybar",
  })}
${header("../../", m.form === "laptop" ? "لابتوبات" : "كمبيوتر مكتبي")}
<main id="main">
  <div class="wrap">
    <nav class="crumbs" aria-label="مسار">
      <a href="../../index.html">الرئيسية</a><span>/</span>
      <a href="../../index.html#catalogue">${m.form === "laptop" ? "لابتوبات" : "كمبيوتر مكتبي"}</a><span>/</span>
      <span class="crumb-here">${esc(m.title)}</span>
    </nav>

    <div class="pdp">
      <div class="pdp-media">
        ${mediaTile(m, { rel: "../../", alt: fullName(m), big: true, eager: true })}
      </div>

      <aside class="pdp-panel">
        <p class="pdp-brand">${esc(m.brand)}</p>
        <h1>${esc(m.title)}</h1>
        ${m.variant ? `<p class="pdp-var">${esc(m.variant)}</p>` : ""}
        <p class="pdp-cond">${esc(condLine(m))}</p>
        <div class="pdp-price">
          <span class="pdp-price-v">${money(m.price)}<i>ج.م</i></span>
          <span class="pdp-price-n">السعر نهائي · الدفع عند الاستلام</span>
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
          ${m.specs.map((s) => `<tr><th scope="row">${esc(s.label)}</th><td>${esc(s.value)}</td></tr>`).join("")}
          <tr><th scope="row">النوع</th><td>${m.form === "laptop" ? "لابتوب" : "كمبيوتر مكتبي"}</td></tr>
          <tr><th scope="row">الحالة</th><td>${esc(m.condition || "تُوصَف عند الطلب")}</td></tr>
        </tbody>
      </table>
      <div class="notes">
        <b>ملاحظات</b>
        <ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
      </div>
    </section>

    ${reasons()}

    ${
      others.length
        ? `<section class="related">
      <div class="wrap">
        <div class="sec-head"><h2>أجهزة قريبة في السعر</h2></div>
        <div class="grid">${others.map((x) => card(x, "../../")).join("")}</div>
      </div>
    </section>`
        : ""
    }
  </div>
</main>
<div class="buybar">
  <span class="p">${money(m.price)}<i>ج.م</i></span>
  <button class="btn btn-primary" type="button" data-add="${esc(m.id)}">${I.cart} <span>أضف للسلة</span></button>
</div>
${footer("../../")}
<script src="../../assets/data.js"></script>
<script src="../../assets/app.js" defer></script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</body>
</html>`;
};

/* ---------------- cart ---------------- */
const cartPage = () => `${head({
  title: `سلة المشتريات | ${SITE.nameAr}`,
  desc: "راجع الأجهزة اللي في السلة، عدّل الكميات، وكمّل الطلب بالدفع عند الاستلام.",
  rel: "../",
  base: "../",
  canonical: "https://kareeem01000.github.io/laptops/cart/",
  noindex: true,
  bodyClass: "page-cart",
})}
${header("../")}
<main id="main">
  <div class="wrap">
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
  </div>
</main>
${footer("../")}
<script src="../assets/data.js"></script>
<script src="../assets/app.js" defer></script>
</body>
</html>`;

/* ---------------- checkout ---------------- */
const GOVS = [
  "القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "البحيرة", "المنوفية",
  "الغربية", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "شمال سيناء", "جنوب سيناء",
  "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر",
  "الوادي الجديد", "مطروح",
];

const checkoutPage = () => `${head({
  title: `إتمام الطلب | ${SITE.nameAr}`,
  desc: "اكتب بياناتك وهنبعتلك الطلب على واتساب، والدفع عند الاستلام.",
  rel: "../",
  base: "../",
  canonical: "https://kareeem01000.github.io/laptops/checkout/",
  noindex: true,
  bodyClass: "page-checkout",
})}
${header("../")}
<main id="main">
  <div class="wrap">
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
          <a class="btn btn-ghost btn-block" href="../index.html#catalogue">شوف الأجهزة المتاحة</a>
        </div>
      </aside>
    </div>
  </div>
</main>
${footer("../")}
<script src="../assets/data.js"></script>
<script src="../assets/app.js" defer></script>
</body>
</html>`;

/* ---------------- write ---------------- */
for (const d of ["laptop", "desktop"]) {
  const p = join(ROOT, d);
  if (existsSync(p)) rmSync(p, { recursive: true });
}
writeFileSync(join(ROOT, "index.html"), homeBody.replace(/^/, head({
  title: `${SITE.nameAr} — ووركستيشن ولابتوبات مستوردة بمواصفات مكتوبة`,
  desc: SITE.description,
  canonical: "https://kareeem01000.github.io/laptops/",
})));

for (const m of machines) {
  mkdirSync(join(ROOT, m.form, m.id), { recursive: true });
  writeFileSync(join(ROOT, m.form, m.id, "index.html"), detailPage(m));
}

mkdirSync(join(ROOT, "cart"), { recursive: true });
writeFileSync(join(ROOT, "cart", "index.html"), cartPage());

mkdirSync(join(ROOT, "checkout"), { recursive: true });
writeFileSync(join(ROOT, "checkout", "index.html"), checkoutPage());

/* the catalogue as data for the cart, the badge and the order text */
const catalogue = {
  site: { nameAr: SITE.nameAr, wa: SITE.wa, phone: SITE.phoneDisplay, tel: SITE.tel },
  maxQty: 2,
  machines: machines.map((m) => ({
    id: m.id,
    form: m.form,
    brand: m.brand,
    title: m.variant ? `${m.title} — ${m.variant}` : m.title,
    price: m.price,
    url: url(m),
    thumb: m.images && m.images.length ? m.images[0] : null,
    kind: m.images && m.images.length ? (m.image_kind === "actual" ? "actual" : "illustrative") : null,
  })),
};
writeFileSync(join(ROOT, "assets", "data.js"), `/* generated by build.mjs — do not edit */\nwindow.LI = ${JSON.stringify(catalogue)};\n`);

console.log(`built: index.html + ${machines.length} detail pages + cart + checkout (${machines.length} machines)`);
