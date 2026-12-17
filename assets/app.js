/* LabZone — storefront: filters, cart, checkout */
(function () {
  "use strict";

  var LI = window.LI || { site: {}, machines: [], maxQty: 2 };
  var MAX = LI.maxQty || 2;
  var byId = {};
  (LI.machines || []).forEach(function (m) { byId[m.id] = m; });

  var AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function arNum(n) {
    return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join("");
  }
  function money(n) { return Number(n).toLocaleString("en-US"); }
  function egp(n) { return money(n) + " ج.م"; }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function base() { return document.body.getAttribute("data-base") || ""; }
  function fullName(m) { return m.title.indexOf(m.brand) === 0 ? m.title : m.brand + " " + m.title; }

  var SVG_CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5h2.2l2.3 10.2h10.1l2-7.1H6.1"/><circle cx="9.4" cy="19" r="1.5"/><circle cx="17.6" cy="19" r="1.5"/></svg>';
  var SVG_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.8h15"/><path d="M9.4 6.8V4.6h5.2v2.2"/><path d="M6.6 6.8 7.5 20h9l.9-13.2"/><path d="M10.4 10.4v6M13.6 10.4v6"/></svg>';
  var SVG_LAPTOP = '<svg viewBox="0 0 88 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="18" y="7.5" width="52" height="34" rx="2.6"/><path d="M18 41.5 11 51h66l-7-9.5"/></svg>';
  var SVG_DESKTOP = '<svg viewBox="0 0 88 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="12" y="6" width="64" height="38" rx="2.6"/><path d="M44 44v9"/><path d="M32 53h24"/></svg>';

  /* ============================================================
     cart store
     ============================================================ */
  var KEY = "li_cart_v1";

  function readCart() {
    var out = [];
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      raw.forEach(function (l) {
        if (!l || !byId[l.id]) return;
        var q = parseInt(l.qty, 10);
        if (!q || q < 1) return;
        out.push({ id: l.id, qty: Math.min(MAX, q) });
      });
    } catch (e) { return []; }
    return out;
  }

  function writeCart(lines) {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) {}
    renderBadge(lines);
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  function cartCount(lines) {
    return lines.reduce(function (s, l) { return s + l.qty; }, 0);
  }
  function cartTotal(lines) {
    return lines.reduce(function (s, l) { return s + byId[l.id].price * l.qty; }, 0);
  }

  function addToCart(id) {
    var lines = readCart();
    var found = null;
    lines.forEach(function (l) { if (l.id === id) found = l; });
    if (found) found.qty = Math.min(MAX, found.qty + 1);
    else lines.push({ id: id, qty: 1 });
    writeCart(lines);
    return found ? found.qty : 1;
  }

  function setQty(id, qty) {
    var lines = readCart();
    lines.forEach(function (l) {
      if (l.id === id) l.qty = Math.max(1, Math.min(MAX, qty));
    });
    writeCart(lines);
  }

  function removeLine(id) {
    writeCart(readCart().filter(function (l) { return l.id !== id; }));
  }

  function renderBadge(lines) {
    lines = lines || readCart();
    var n = cartCount(lines);
    Array.prototype.forEach.call(document.querySelectorAll("[data-cart-count]"), function (el) {
      el.textContent = arNum(n);
      if (n > 0) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    });
  }

  function cartHref() {
    var a = document.querySelector("[data-cart-link]");
    return a ? a.getAttribute("href") : "cart/";
  }

  /* ============================================================
     toast
     ============================================================ */
  var toastTimer = null;
  function toast(text, ok) {
    var t = document.getElementById("li-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "li-toast";
      t.className = "toast";
      t.setAttribute("role", "status");
      t.innerHTML = '<span class="toast-txt"></span><a class="toast-link"></a>';
      document.body.appendChild(t);
    }
    t.querySelector(".toast-txt").textContent = text;
    var link = t.querySelector(".toast-link");
    if (ok === false) {
      link.hidden = true;
    } else {
      link.hidden = false;
      link.setAttribute("href", cartHref());
      link.textContent = "شوف السلة";
    }
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 4200);
  }

  /* ============================================================
     add to cart (any page)
     ============================================================ */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-add]") : null;
    if (!btn) return;
    var id = btn.getAttribute("data-add");
    var m = byId[id];
    if (!m) return;

    var line = null;
    readCart().forEach(function (l) { if (l.id === id) line = l; });
    var atMax = line && line.qty >= MAX;

    addToCart(id);

    if (atMax) {
      toast("الكمية القصوى " + arNum(MAX) + " من الموديل ده في الطلب الواحد.", false);
    } else {
      toast("اتضاف للسلة: " + fullName(m));
    }

    var label = btn.querySelector("span");
    if (label && !btn.dataset.busy) {
      var old = label.textContent;
      btn.dataset.busy = "1";
      btn.classList.add("is-added");
      label.textContent = "في السلة";
      setTimeout(function () {
        label.textContent = old;
        btn.classList.remove("is-added");
        delete btn.dataset.busy;
      }, 1700);
    }
  });

  /* ============================================================
     catalogue filters + search (home page)
     ============================================================ */
  var q = document.getElementById("q");
  var catalogue = document.getElementById("catalogue");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var groups = Array.prototype.slice.call(document.querySelectorAll(".group"));
  var chipsets = Array.prototype.slice.call(document.querySelectorAll(".chipset"));
  var empty = document.getElementById("empty");

  var bands = {
    b1: function (p) { return p < 10000; },
    b2: function (p) { return p >= 10000 && p < 20000; },
    b3: function (p) { return p >= 20000 && p < 30000; },
    b4: function (p) { return p >= 30000; }
  };

  var state = { brand: "", band: "", text: "", form: "" };

  function matches(card) {
    if (state.form && card.getAttribute("data-form") !== state.form) return false;
    if (state.brand && card.getAttribute("data-brand") !== state.brand) return false;
    if (state.band && !bands[state.band](Number(card.getAttribute("data-price")))) return false;
    if (state.text && card.getAttribute("data-q").indexOf(state.text) === -1) return false;
    return true;
  }

  function apply() {
    if (!catalogue) return;
    var total = 0;

    cards.forEach(function (card) {
      var on = matches(card);
      card.hidden = !on;
      if (on) total++;
    });

    groups.forEach(function (group) {
      var shown = group.querySelectorAll(".card:not([hidden])").length;
      var counter = group.querySelector("[data-count]");
      if (counter) counter.textContent = arNum(shown);
      group.hidden = shown === 0;
    });

    if (empty) empty.hidden = total !== 0;

    /* the spotlight is a "newest" showcase, not a filtered result: hide it while a filter is on */
    var spot = document.getElementById("spot");
    if (spot) {
      var filtering = !!(state.form || state.brand || state.band || state.text);
      spot.hidden = filtering;
    }
  }

  function setFilter(key, val) {
    state[key] = val || "";
    var set = document.querySelector('.chipset[data-filter="' + key + '"]');
    if (set) {
      Array.prototype.forEach.call(set.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", (c.getAttribute("data-val") || "") === state[key] ? "true" : "false");
      });
    }
    apply();
  }

  chipsets.forEach(function (set) {
    var key = set.getAttribute("data-filter");
    set.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      setFilter(key, chip.getAttribute("data-val"));
    });
  });

  if (q) {
    q.addEventListener("input", function () {
      state.text = q.value.trim().toLowerCase();
      apply();
    });
    var form = q.form;
    if (form && catalogue) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        state.text = q.value.trim().toLowerCase();
        apply();
        var first = document.querySelector(".card:not([hidden])");
        if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  if (catalogue) {
    var params = new URLSearchParams(location.search);
    var qp = params.get("q");
    if (qp && q) { q.value = qp; state.text = qp.trim().toLowerCase(); }
    ["form", "brand", "band"].forEach(function (k) {
      var v = params.get(k);
      if (v) state[k] = v;
      var set = document.querySelector('.chipset[data-filter="' + k + '"]');
      if (!set) return;
      Array.prototype.forEach.call(set.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", (c.getAttribute("data-val") || "") === state[k] ? "true" : "false");
      });
    });
    apply();
  }

  /* category band tiles: filter the catalogue from the top of the page */
  document.addEventListener("click", function (e) {
    var tile = e.target.closest ? e.target.closest("[data-cat-form],[data-cat-band]") : null;
    if (!tile) return;
    var f = tile.getAttribute("data-cat-form");
    var b = tile.getAttribute("data-cat-band");
    if (f) { setFilter("form", f); setFilter("brand", ""); setFilter("band", ""); }
    if (b) { setFilter("form", ""); setFilter("band", b); }
    if (catalogue) catalogue.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* sticky header state */
  var hdr = document.getElementById("hdr");
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     cart page
     ============================================================ */
  function thumbHtml(m, b) {
    if (m.thumb) {
      return '<img src="' + b + esc(m.thumb) + '" alt="' + esc(m.title) + '" loading="lazy">';
    }
    return '<span class="th-plate">' + (m.form === 'desktop' ? SVG_DESKTOP : SVG_LAPTOP) + '<i>' + esc(m.brand) + '</i></span>';
  }

  function renderCart() {
    var root = document.getElementById("cart-root");
    if (!root) return;
    var lines = readCart();
    var sub = document.getElementById("cart-sub");
    var side = document.getElementById("cart-side");
    var b = base();

    var layout = document.querySelector(".cart-layout");
    if (layout) layout.classList.toggle("is-empty", !lines.length);

    if (!lines.length) {
      root.innerHTML =
        '<div class="cart-empty">' +
          '<span class="ce-ic">' + SVG_CART + '</span>' +
          '<h2>السلة فاضية</h2>' +
          '<p>لسه مضفتش أي جهاز. شوف الكتالوج وابدأ من هناك.</p>' +
          '<a class="btn btn-primary" href="' + b + 'index.html#catalogue">شوف الكتالوج</a>' +
        '</div>';
      if (sub) sub.hidden = true;
      if (side) { side.hidden = true; side.innerHTML = ""; }
      return;
    }

    if (sub) sub.hidden = false;
    if (sub) {
      var n = cartCount(lines);
      sub.textContent = n === 1 ? "قطعة واحدة في السلة" : n === 2 ? "قطعتين في السلة" : arNum(n) + " قطع في السلة";
    }

    root.innerHTML = lines.map(function (l) {
      var m = byId[l.id];
      return '<article class="cline" data-line="' + esc(m.id) + '">' +
        '<a class="cline-media" href="' + b + esc(m.url) + '" tabindex="-1" aria-hidden="true">' + thumbHtml(m, b) + '</a>' +
        '<div class="cline-main">' +
          '<span class="cline-brand">' + esc(m.brand) + '</span>' +
          '<a class="cline-title" href="' + b + esc(m.url) + '">' + esc(m.short || m.title) + '</a>' +
          (l.qty > 1 ? '<span class="cline-unit">' + egp(m.price) + ' للجهاز</span>' : "") +
          '<div class="cline-acts">' +
            '<div class="qty" role="group" aria-label="كمية ' + esc(m.title) + '">' +
              '<button type="button" data-step="-1" aria-label="قلل الكمية"' + (l.qty <= 1 ? " disabled" : "") + '>−</button>' +
              '<span class="qty-v" aria-live="polite">' + arNum(l.qty) + '</span>' +
              '<button type="button" data-step="1" aria-label="زود الكمية"' + (l.qty >= MAX ? " disabled" : "") + '>+</button>' +
            '</div>' +
            '<button type="button" class="cline-rm" data-rm>' + SVG_TRASH + '<span>شيل</span></button>' +
          '</div>' +
        '</div>' +
        '<b class="cline-total">' + egp(m.price * l.qty) + '</b>' +
      '</article>';
    }).join("");

    if (side) {
      side.hidden = false;
      side.innerHTML =
        '<div class="sum">' +
          '<h2>ملخص الطلب</h2>' +
          '<div class="sum-row"><span>عدد القطع</span><b>' + arNum(cartCount(lines)) + '</b></div>' +
          '<div class="sum-row"><span>سعر الأجهزة</span><b>' + egp(cartTotal(lines)) + '</b></div>' +
          '<div class="sum-row sum-soft"><span>الشحن</span><b>بيتحدد حسب المحافظة</b></div>' +
          '<div class="sum-total"><span>إجمالي الأجهزة</span><b>' + egp(cartTotal(lines)) + '</b></div>' +
          '<a class="btn btn-primary btn-block" href="' + b + 'checkout/">إتمام الطلب</a>' +
          '<p class="sum-foot">الشحن مش داخل في المبلغ ده، وبيتحدد حسب المحافظة ويتأكد معاك على واتساب قبل الشحن.</p>' +
        '</div>';
    }
  }

  var cartRoot = document.getElementById("cart-root");
  if (cartRoot) {
    cartRoot.addEventListener("click", function (e) {
      var line = e.target.closest(".cline");
      if (!line) return;
      var id = line.getAttribute("data-line");
      var stepBtn = e.target.closest("[data-step]");
      var rmBtn = e.target.closest("[data-rm]");
      var cur = null;
      readCart().forEach(function (l) { if (l.id === id) cur = l; });
      if (!cur) return;

      if (stepBtn) {
        setQty(id, cur.qty + Number(stepBtn.getAttribute("data-step")));
        renderCart();
        if (cur.qty + Number(stepBtn.getAttribute("data-step")) >= MAX) {
          toast("وصلت للحد الأقصى " + arNum(MAX) + " من الموديل ده.", false);
        }
      }
      if (rmBtn) {
        var m = byId[id];
        removeLine(id);
        renderCart();
        toast("اتشال من السلة: " + fullName(m), false);
      }
    });
  }

  /* ============================================================
     checkout page
     ============================================================ */
  function initCheckout() {
    var form = document.getElementById("co-form");
    if (!form) return;
    var summary = document.getElementById("co-summary");
    var result = document.getElementById("co-result");
    var emptyBox = document.getElementById("co-empty");
    var pre = document.getElementById("co-text");
    var waBtn = document.getElementById("co-wa");
    var copyBtn = document.getElementById("co-copy");
    var b = base();

    function renderSummary() {
      var lines = readCart();
      if (!lines.length) {
        if (summary) summary.innerHTML = "";
        if (result) result.hidden = true;
        if (emptyBox) emptyBox.hidden = false;
        form.hidden = true;
        return false;
      }
      form.hidden = false;
      if (emptyBox) emptyBox.hidden = true;
      if (summary) {
        summary.innerHTML =
          '<h2>الطلب</h2>' +
          '<ul class="sum-lines">' +
            lines.map(function (l) {
              var m = byId[l.id];
              return '<li><span class="sl-t">' + esc(m.brand + ' ' + (m.short || m.title)) + '<i>' + arNum(l.qty) + ' × ' + egp(m.price) + '</i></span>' +
                '<b>' + egp(m.price * l.qty) + '</b></li>';
            }).join("") +
          '</ul>' +
          '<div class="sum-row sum-soft"><span>الشحن</span><b>بيتحدد حسب المحافظة</b></div>' +
          '<div class="sum-total"><span>إجمالي الأجهزة</span><b>' + egp(cartTotal(lines)) + '</b></div>' +
          '<a class="sum-edit" href="' + b + 'cart/">تعديل السلة</a>';
      }
      return true;
    }

    function normPhone(v) {
      var s = String(v || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
      s = s.replace(/[^\d+]/g, "");
      if (/^\+20/.test(s)) s = "0" + s.slice(3);
      else if (/^0020/.test(s)) s = "0" + s.slice(4);
      else if (/^20\d{10}$/.test(s)) s = "0" + s.slice(2);
      return s;
    }

    function clearErr(name) {
      var el = document.getElementById("f-" + name);
      var er = document.getElementById("e-" + name);
      if (el) { el.removeAttribute("aria-invalid"); el.closest(".field").classList.remove("has-err"); }
      if (er) { er.hidden = true; er.textContent = ""; }
    }
    function setErr(name, msg) {
      var el = document.getElementById("f-" + name);
      var er = document.getElementById("e-" + name);
      if (el) { el.setAttribute("aria-invalid", "true"); el.closest(".field").classList.add("has-err"); }
      if (er) { er.hidden = false; er.textContent = msg; }
    }

    ["name", "phone", "gov", "addr"].forEach(function (n) {
      var el = document.getElementById("f-" + n);
      if (el) el.addEventListener("input", function () { clearErr(n); });
      if (el && el.tagName === "SELECT") el.addEventListener("change", function () { clearErr(n); });
    });

    function orderText(data) {
      var lines = readCart();
      var out = [];
      out.push("طلب جديد — " + (LI.site.nameAr || "لاب زوون"));
      out.push("");
      lines.forEach(function (l, i) {
        var m = byId[l.id];
        out.push((i + 1) + ") " + fullName(m));
        out.push("الكمية: " + l.qty + " — سعر الجهاز: " + money(m.price) + " ج.م — إجمالي البند: " + money(m.price * l.qty) + " ج.م");
        out.push("");
      });
      out.push("إجمالي الأجهزة: " + money(cartTotal(lines)) + " ج.م (بدون الشحن)");
      out.push("الشحن: بيتحدد حسب المحافظة وبيتأكد معاك على واتساب");
      out.push("الدفع: عند الاستلام");
      out.push("");
      out.push("الاسم: " + data.name);
      out.push("الموبايل: " + data.phone);
      out.push("المحافظة: " + data.gov);
      out.push("العنوان: " + data.addr);
      if (data.notes) out.push("ملاحظات: " + data.notes);
      return out.join("\n");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      ["name", "phone", "gov", "addr"].forEach(clearErr);

      var name = document.getElementById("f-name").value.trim();
      var phoneRaw = document.getElementById("f-phone").value;
      var phone = normPhone(phoneRaw);
      var gov = document.getElementById("f-gov").value;
      var addr = document.getElementById("f-addr").value.trim();
      var notes = document.getElementById("f-notes").value.trim();

      var ok = true;
      var firstBad = null;

      if (name.length < 3) { setErr("name", "اكتب اسمك بالكامل، ٣ حروف على الأقل."); ok = false; firstBad = firstBad || "f-name"; }
      if (!phone) { setErr("phone", "اكتب رقم الموبايل."); ok = false; firstBad = firstBad || "f-phone"; }
      else if (!/^01[0125]\d{8}$/.test(phone)) {
        setErr("phone", "الرقم لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.");
        ok = false; firstBad = firstBad || "f-phone";
      }
      if (!gov) { setErr("gov", "اختر المحافظة."); ok = false; firstBad = firstBad || "f-gov"; }
      if (addr.length < 10) { setErr("addr", "اكتب العنوان بالتفصيل، ١٠ حروف على الأقل."); ok = false; firstBad = firstBad || "f-addr"; }

      if (!ok) {
        if (firstBad) document.getElementById(firstBad).focus();
        return;
      }

      var text = orderText({ name: name, phone: phone, gov: gov, addr: addr, notes: notes });
      pre.textContent = text;
      var href = "https://wa.me/" + (LI.site.wa || "") + "?text=" + encodeURIComponent(text);
      waBtn.setAttribute("href", href);
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "start" });
      window.open(href, "_blank", "noopener");
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = pre.textContent;
        var done = function () {
          var old = copyBtn.textContent;
          copyBtn.textContent = "اتنسخ";
          setTimeout(function () { copyBtn.textContent = old; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        } else {
          fallbackCopy(text);
          done();
        }
      });
    }

    function fallbackCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }

    renderSummary();
    document.addEventListener("cart:change", renderSummary);
  }

  /* ============================================================
     boot
     ============================================================ */
  renderBadge();
  renderCart();
  document.addEventListener("cart:change", function () { renderBadge(); });
  initCheckout();
  initBuybar();

  /* the fixed buy bar only appears once the page's own add-to-cart is off screen */
  function initBuybar() {
    var bar = document.querySelector(".buybar");
    var cta = document.querySelector(".pdp-cta");
    if (!bar || !cta || !("IntersectionObserver" in window)) return;
    bar.classList.add("is-off");
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("is-off", entries[0].isIntersecting);
    }, { threshold: 0 }).observe(cta);
  }
})();
