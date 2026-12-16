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
  tagline: "أجهزة مستوردة بحالة ممتازة",
  phoneDisplay: "0100 088 9309",
  tel: "+201000889309",
  wa: "201000889309",
  description:
    "ووركستيشن ولابتوبات مستوردة بمواصفات مكتوبة صح وسعر نهائي. الدفع عند الاستلام وشحن لكل المحافظات.",
};

/* ---------------- data ---------------- */
const data = JSON.parse(readFileSync(join(ROOT, "data/machines.json"), "utf8"));
const machines = data.machines.slice();

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const money = (n) => Number(n).toLocaleString("en-US");
const AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
const arNum = (n) => String(n).split("").map((c) => (/[0-9]/.test(c) ? AR_DIGITS[+c] : c)).join("");
const arMoney = (n) => arNum(Number(n).toLocaleString("en-US"));
const AR_MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const arDate = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return `${arNum(d)} ${AR_MONTHS[m - 1]} ${arNum(y)}`;
};
const url = (m) => `${m.form}/${m.id}/`;
const fullName = (m) => (m.title.includes(m.brand) ? m.title : `${m.brand} ${m.title}`);
const waHref = (m) =>
  `https://wa.me/${SITE.wa}?text=${encodeURIComponent(
    `أهلاً، عايز أعرف تفاصيل ${fullName(m)} — السعر ${arMoney(m.price)} جنيه. لسه متاح؟`
  )}`;
const waGeneral = `https://wa.me/${SITE.wa}?text=${encodeURIComponent(
  "أهلاً، عايز أعرف الأجهزة المتاحة دلوقتي."
)}`;

/* ---------------- icons ---------------- */
const I = {
  wa: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.5L3.5 20.5l1.4-4.5A8.4 8.4 0 1 1 20.5 11.6Z"/><path d="M8.9 8.6c.3-.6.6-.6.9-.6h.6c.2 0 .5.1.7.6l.7 1.7c.1.3 0 .5-.1.7l-.5.6c-.1.2-.2.3 0 .6.4.7 1.3 1.7 2.3 2.1.3.1.5.1.6 0l.6-.6c.2-.2.4-.2.6-.1l1.6.8c.3.1.5.3.5.6 0 .9-.5 1.7-1.3 1.9-.7.2-1.6.2-2.9-.3-1.7-.7-3.4-2.3-4.3-4-.4-.8-.6-1.6-.5-2.3 0-.6.3-1.1.5-1.4Z" fill="currentColor" stroke="none"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5h2.2l1.5 3.7-1.7 1.3a11 11 0 0 0 5.4 5.4l1.3-1.7 3.7 1.5v2.2c0 1.2-1 2.2-2.2 2.2A14.5 14.5 0 0 1 4.4 5.7c0-1.2 1-2.2 2.2-2.2Z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 6 6 6-6 6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.5 4.5 4.5L19.5 6.5"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5h10v9h-10z"/><path d="M12.5 9.5h4l3 3v3h-7z"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="16.5" cy="18" r="1.8"/></svg>`,
  cash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 20.5 7v10L12 21.2 3.5 17V7Z"/><path d="M3.5 7 12 11.4 20.5 7M12 11.4v9.8"/></svg>`,
};

/* ---------------- typographic spec plate (no photo) ---------------- */
const plate = (m) => {
  const hasDash = m.title.includes("\u2014");
  const screen = (m.specs.find((x) => x.label === "الشاشة") || {}).value;
  const kicker = hasDash
    ? m.title.split("\u2014")[0].trim()
    : screen || (m.form === "laptop" ? "لابتوب" : "كمبيوتر مكتبي");
  const uncertainModel = (m.uncertain || []).includes("model");
  const headline = uncertainModel ? m.specs[0].value.split("\u2014")[0].trim() : m.title;
  const rest = m.specs.filter((s) => s.value.split("\u2014")[0].trim() !== headline).slice(0, 3);
  return `<div class="plate">
      <span class="plate-brand">${esc(m.brand)}</span>
      <div class="plate-mid">
        <span class="plate-kick">${esc(kicker)}</span>
        <b class="plate-name">${esc(headline)}</b>
      </div>
      <ul class="plate-specs">${rest
        .map((s) => `<li><i>${esc(s.label)}</i><span>${esc(s.value)}</span></li>`)
        .join("")}</ul>
    </div>`;
};

const MEDIA_NOTE = "الصور للطراز، والجهاز نفسه بيتأكد قبل الشحن.";

const mediaInner = (m, opts = {}) => {
  if (m.images && m.images.length) {
    const alt = opts.alt || `${fullName(m)}`;
    return `<img src="${opts.rel || ""}${esc(m.images[0])}" alt="${esc(alt)}" loading="lazy" decoding="async"><span class="media-note">${MEDIA_NOTE}</span>`;
  }
  return plate(m);
};

const badges = (m) => {
  const out = [];
  // the "illustrative" disclosure lives in the caption strip under every image,
  // so the media keeps only the form badge and never collides with it
  if (m.images && m.images.length && m.image_kind === "actual")
    out.push(`<span class="badge tl">صورة الجهاز</span>`);
  return out.join("");
};

const condLine = (m) => {
  const bits = [];
  if (m.uncertain && m.uncertain.includes("model")) bits.push("الموديل بيتأكد عند الطلب");
  if (m.condition) bits.push(m.condition);
  return bits.join(" · ") || "الحالة تُوصَف عند الطلب";
};

/* ---------------- card ---------------- */
const card = (m, rel = "") => {
  const specs = m.specs.slice(0, 4);
  return `<article class="card rv" data-brand="${esc(m.brand)}" data-price="${m.price}" data-form="${m.form}"
  data-q="${esc([m.brand, m.title, m.condition || "", m.form === "laptop" ? "لابتوب laptop" : "كمبيوتر مكتبي desktop", ...m.specs.map((s) => s.value)].join(" ").toLowerCase())}">
  <a class="card-media" href="${rel}${url(m)}" aria-label="${esc(fullName(m))}">
    ${mediaInner(m, { rel })}
    ${badges(m)}
    <span class="badge tr">${m.form === "laptop" ? "لابتوب" : "كمبيوتر مكتبي"}</span>
  </a>
  <div class="card-body">
    <div class="card-brand">${esc(m.brand)}</div>
    <h3 class="card-title"><a href="${rel}${url(m)}">${esc(m.title)}</a></h3>
    <div class="card-cond">${esc(condLine(m))}</div>
    <ul class="specs-mini">
      ${specs.map((s) => `<li><span class="k">${esc(s.label)}</span><span class="v">${esc(s.value)}</span></li>`).join("")}
    </ul>
    <div class="card-foot">
      <div class="price"><b>${arMoney(m.price)}</b><span>ج.م</span></div>
      <a class="card-link" href="${rel}${url(m)}">التفاصيل ${I.arrow}</a>
    </div>
  </div>
</article>`;
};

/* ---------------- shell ---------------- */
const head = ({ title, desc, rel = "", canonical = "", extra = "" }) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#07070A">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.nameAr)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${rel}assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${rel}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${rel}assets/img/apple-touch-icon.png">
<link rel="stylesheet" href="${rel}assets/styles.css">
${canonical}
${extra}`;

const header = (rel = "") => `<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="${rel}index.html" aria-label="${esc(SITE.nameAr)}">
      <span class="brand-mark" aria-hidden="true"></span>
      <span class="brand-txt"><b>${esc(SITE.nameAr)}</b><i>${esc(SITE.nameLatin)}</i></span>
    </a>
    <nav class="nav">
      <a href="${rel}index.html#catalogue">الأجهزة</a>
      <a href="${rel}index.html#about">عننا</a>
      <a href="${rel}index.html#contact">تواصل</a>
    </nav>
    <a class="btn btn-ghost hdr-call" href="tel:${SITE.tel}">
      <span class="lbl">اتصل</span><b dir="ltr">${SITE.phoneDisplay}</b>
    </a>
  </div>
</header>`;

const footer = (rel = "") => `<footer class="ftr">
  <div class="wrap">
    <div class="ftr-in">
      <div>
        <a class="brand" href="${rel}index.html">
          <span class="brand-mark" aria-hidden="true"></span>
          <span class="brand-txt"><b>${esc(SITE.nameAr)}</b><i>${esc(SITE.nameLatin)}</i></span>
        </a>
        <p class="tagline">${esc(SITE.tagline)}. بنكتب مواصفات الجهاز زي ما هي، والسعر النهائي، ومفيش كلام زيادة.</p>
      </div>
      <div>
        <h4>تواصل</h4>
        <ul>
          <li><a href="tel:${SITE.tel}" dir="ltr">${SITE.phoneDisplay}</a></li>
          <li><a href="${waGeneral}">واتساب</a></li>
        </ul>
      </div>
      <div>
        <h4>قبل ما تشتري</h4>
        <ul>
          <li>الدفع عند الاستلام</li>
          <li>شحن لكل المحافظات</li>
          <li>مفيش ضمان مكتوب على الأجهزة</li>
        </ul>
      </div>
    </div>
    <div class="ftr-bottom">
      <span>© ${new Date().getFullYear()} ${esc(SITE.nameAr)}</span>
      <span>الأسعار بالجنيه المصري</span>
    </div>
  </div>
</footer>`;

const doc = ({ title, desc, rel = "", canonical = "", extra = "", body, cls = "" }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
${head({ title, desc, rel, canonical, extra })}
</head>
<body${cls ? ` class="${cls}"` : ""}>
<div class="grain" aria-hidden="true"></div>
${header(rel)}
${body}
${footer(rel)}
<script src="${rel}assets/app.js" defer></script>
</body>
</html>
`;

/* ---------------- home ---------------- */
const byNewest = (a, b) => (b.added || "").localeCompare(a.added || "") || b.price - a.price;
const laptops = machines.filter((m) => m.form === "laptop").sort(byNewest);
const desktops = machines.filter((m) => m.form === "desktop").sort(byNewest);
const featured = machines.slice().sort((a, b) => b.price - a.price)[0];

const brands = [...new Set(machines.map((m) => m.brand))].sort();
const brandCount = (b) => machines.filter((m) => m.brand === b).length;

const bands = [
  { id: "b1", label: "أقل من ١٠ ألف", test: (p) => p < 10000 },
  { id: "b2", label: "١٠ – ٢٠ ألف", test: (p) => p >= 10000 && p < 20000 },
  { id: "b3", label: "٢٠ – ٣٠ ألف", test: (p) => p >= 20000 && p < 30000 },
  { id: "b4", label: "أكثر من ٣٠ ألف", test: (p) => p >= 30000 },
];

const group = (title, note, list) => `<section class="group" data-group="${list[0]?.form || ""}">
  <div class="group-head">
    <h2>${title}</h2>
    <span class="count" data-count data-n="${list.length}">${arNum(list.length)}</span><span class="count-u">أجهزة</span>
    <span class="note">${note}</span>
  </div>
  <div class="grid">${list.map((m) => card(m)).join("")}</div>
</section>`;

const homeBody = `<main>
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow-ar">أجهزة مستوردة · القاهرة</p>
        <h1>ووركستيشن ولابتوبات مستوردة،<br><span class="hl">بمواصفات مكتوبة صح.</span></h1>
        <p class="lead">كل جهاز هنا مكتوب بمواصفاته الحقيقية وسعره النهائي. بتشوف اللي هتشتريه، بتدفع عند الاستلام، والجهاز بيتأكد قبل ما يتشحن.</p>
        <ul class="chips">
          <li>الدفع عند الاستلام</li>
          <li>شحن لكل المحافظات</li>
        </ul>
        <div class="hero-cta">
          <a class="btn btn-gold" href="#catalogue">شوف الأجهزة المتاحة</a>
          <a class="btn btn-line" href="${waGeneral}">${I.wa} كلّمنا واتساب</a>
        </div>
      </div>
      <aside class="hero-card">
        <span class="tag">أعلى جهاز في الكتالوج</span>
        ${card(featured)}
      </aside>
    </div>
  </section>

  <section class="catalogue" id="catalogue">
    <div class="wrap">
      <div class="sec-head">
        <div>
          <p class="eyebrow-ar">الكتالوج</p>
          <h2>الأجهزة المتاحة دلوقتي</h2>
          <p class="sub">${arNum(machines.length)} جهاز · آخر تحديث ${esc(arDate(data.updated))}</p>
        </div>
        <span class="rule"></span>
      </div>

      <div class="filters">
        <div class="search">
          ${I.search}
          <input id="q" type="search" placeholder="ابحث بالماركة أو الموديل أو المعالج" aria-label="بحث" autocomplete="off">
        </div>
        <div class="chipset" data-filter="brand">
          <button class="chip" data-val="" aria-pressed="true">الكل</button>
          ${brands
            .map(
              (b) =>
                `<button class="chip" data-val="${esc(b)}" aria-pressed="false">${esc(b)} <span class="n">${arNum(brandCount(b))}</span></button>`
            )
            .join("")}
        </div>
        <div class="chipset" data-filter="band">
          <button class="chip" data-val="" aria-pressed="true">كل الأسعار</button>
          ${bands.map((b) => `<button class="chip" data-val="${b.id}" aria-pressed="false">${b.label}</button>`).join("")}
        </div>
      </div>

      ${group("لابتوبات", "ووركستيشن ولابتوبات 17 بوصة", laptops)}
      ${group("كمبيوتر مكتبي", "أجهزة مكتبية وووركستيشن — مش لابتوبات", desktops)}

      <p class="empty" id="empty">مفيش جهاز مطابق للفلتر ده. جرّب كلمة تانية أو شيل الفلاتر.</p>
    </div>
  </section>

  <section class="about" id="about">
    <div class="wrap about-in">
      <div>
        <p class="eyebrow-ar">عننا</p>
        <h2>بنبيع أجهزة مستوردة مستعملة،<br>وبنقول بالظبط إيه اللي بتشتريه.</h2>
        <p>كل جهاز في الصفحة دي مستورد ومستعمل، ومواصفاته مكتوبة من الوصف اللي وصانا بيه المورد. لو حاجة مش متأكدين منها — زي موديل كارت الشاشة أو جيل المعالج — بنكتبها في خانة الملاحظات في صفحة الجهاز، مش بنلفّ وندوّر.</p>
        <p><strong>مفيش ضمان مكتوب على الأجهزة.</strong> اللي بنعمله إنك بتشوف الجهاز بمواصفاته قبل الشراء، بتدفع عند الاستلام، ولو فيه أي استفسار بعد كده بتكلّمنا.</p>
      </div>
      <ul class="facts">
        <li><span class="ic">${I.cash}</span><div><b>الدفع عند الاستلام</b><span>بتستلم وتدفع، مفيش تحويل قبل ما تشوف الجهاز.</span></div></li>
        <li><span class="ic">${I.truck}</span><div><b>شحن لكل المحافظات</b><span>الشحن بيتحدد حسب المحافظة، وبنأكده معاك على واتساب.</span></div></li>
        <li><span class="ic">${I.box}</span><div><b>الكميات محدودة</b><span>كل موديل بييجي منه قطعة أو اتنين، فالسعر والجهاز بيتأكدوا قبل الشحن.</span></div></li>
        <li><span class="ic">${I.check}</span><div><b>مواصفات مكتوبة بصراحة</b><span>لو حاجة مش مؤكدة بنقول عليها، ومبنكتبش مواصفة من عندنا.</span></div></li>
      </ul>
    </div>
  </section>

  <section class="contact" id="contact">
    <div class="wrap">
      <div class="contact-in">
        <div>
          <p class="eyebrow-ar">تواصل</p>
          <h2>عايز جهاز معين أو سؤال عن واحد من اللي فوق؟</h2>
          <p>كلّمنا على واتساب أو اتصل. قول لنا الموديل اللي عاجبك، وبنأكدلك إنه لسه متاح وسعره قبل أي حاجة.</p>
          <a class="num" href="tel:${SITE.tel}" dir="ltr">${SITE.phoneDisplay}</a>
        </div>
        <div class="acts">
          <a class="btn btn-gold" href="${waGeneral}">${I.wa} واتساب</a>
          <a class="btn btn-line" href="tel:${SITE.tel}">${I.phone} اتصال</a>
        </div>
      </div>
    </div>
  </section>
</main>`;

/* ---------------- detail ---------------- */
const detailPage = (m) => {
  const others = machines
    .filter((x) => x.id !== m.id && x.form === m.form)
    .sort((a, b) => Math.abs(a.price - m.price) - Math.abs(b.price - m.price))
    .slice(0, 3);

  const notes = [...(m.notes || [])];
  if (m.images && m.images.length && m.image_kind === "illustrative")
    notes.unshift("الصورة توضيحية للموديل، مش صورة الجهاز نفسه — بنبعتلك صور الجهاز الفعلي على واتساب قبل الشحن.");
  if (!notes.length) notes.push("السعر نهائي بالجنيه المصري، والدفع عند الاستلام.");

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(m),
    brand: { "@type": "Brand", name: m.brand },
    description: m.specs.map((s) => `${s.label}: ${s.value}`).join(" · "),
    itemCondition: "https://schema.org/UsedCondition",
    offers: { "@type": "Offer", price: m.price, priceCurrency: "EGP", availability: "https://schema.org/InStock" },
  };

  const body = `<main class="detail">
  <div class="wrap">
    <nav class="crumbs" aria-label="مسار">
      <a href="../../index.html">الرئيسية</a><span class="sep">/</span>
      <a href="../../index.html#catalogue">${m.form === "laptop" ? "لابتوبات" : "كمبيوتر مكتبي"}</a><span class="sep">/</span>
      <span>${esc(fullName(m))}</span>
    </nav>

    <div class="detail-grid">
      <div class="d-media">
        ${mediaInner(m, { rel: "../../", alt: fullName(m) })}
        ${badges(m)}
      </div>

      <div class="d-info">
        <p class="eyebrow">${esc(m.brand)}</p>
        <h1>${esc(fullName(m))}</h1>
        ${m.condition ? `<div class="d-cond">${esc(m.condition)}</div>` : `<div class="d-cond" style="--ok:#8A8780">الحالة تُوصَف عند الطلب</div>`}

        <div class="price-plate">
          <div class="p"><b>${arMoney(m.price)}</b><span class="cur">جنيه</span></div>
          <div class="note">السعر نهائي<br>الدفع عند الاستلام</div>
        </div>

        <div class="d-cta">
          <a class="btn btn-gold" href="${waHref(m)}">${I.wa} اسأل عنه على واتساب</a>
          <a class="btn btn-line" href="tel:${SITE.tel}">${I.phone} اتصل</a>
        </div>

        <ul class="d-trust">
          <li>${I.check}<span>بنأكد توفر الجهاز وسعره معاك على واتساب قبل أي حاجة.</span></li>
          <li>${I.truck}<span>شحن لكل المحافظات، والدفع عند الاستلام.</span></li>
          <li>${I.box}<span>مفيش ضمان مكتوب على الأجهزة المستوردة المستعملة.</span></li>
        </ul>

        <table class="spec-table">
          <caption>المواصفات</caption>
          <tbody>
            ${m.specs.map((s) => `<tr><th>${esc(s.label)}</th><td>${esc(s.value)}</td></tr>`).join("")}
            <tr><th>الحالة</th><td>${esc(m.condition || "تُوصَف عند الطلب")}</td></tr>
          </tbody>
        </table>

        <div class="notes">
          <h3>قبل ما تشتري</h3>
          <ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
        </div>
      </div>
    </div>

    ${
      others.length
        ? `<section class="related">
      <div class="sec-head">
        <div><p class="eyebrow-ar">أجهزة قريبة من السعر</p><h2>شوف كمان</h2></div>
        <span class="rule"></span>
      </div>
      <div class="grid">${others.map((o) => card(o, "../../")).join("")}</div>
    </section>`
        : ""
    }
  </div>
</main>

<div class="buybar">
  <div class="p"><b>${arMoney(m.price)}</b><span>ج.م</span></div>
  <a class="btn btn-gold" href="${waHref(m)}">${I.wa} اسأل عنه</a>
</div>`;

  return doc({
    title: `${fullName(m)} — ${arMoney(m.price)} جنيه | ${SITE.nameAr}`,
    desc: `${fullName(m)}: ${m.specs.map((s) => `${s.label} ${s.value}`).join("، ")}. السعر ${arMoney(m.price)} جنيه، الدفع عند الاستلام وشحن لكل المحافظات.`,
    rel: "../../",
    extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
    body,
  });
};

/* ---------------- write ---------------- */
// clean generated pages
for (const dir of ["laptop", "desktop"]) {
  if (existsSync(join(ROOT, dir))) rmSync(join(ROOT, dir), { recursive: true, force: true });
}

writeFileSync(
  join(ROOT, "index.html"),
  doc({
    title: `${SITE.nameAr} — ووركستيشن ولابتوبات مستوردة`,
    desc: SITE.description,
    body: homeBody,
  })
);

let n = 1;
for (const m of machines) {
  const dir = join(ROOT, m.form, m.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), detailPage(m));
  n++;
}

// sitemap-free robots: allow all
writeFileSync(join(ROOT, "robots.txt"), "User-agent: *\nAllow: /\n");

console.log(`built: index.html + ${n - 1} detail pages (${machines.length} machines)`);
