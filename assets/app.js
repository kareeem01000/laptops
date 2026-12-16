/* ============================================================
   Filters, search, reveal. No dependencies.
   ============================================================ */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var qInput = document.getElementById("q");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card[data-price]"));
  var groups = Array.prototype.slice.call(document.querySelectorAll(".group"));
  var emptyEl = document.getElementById("empty");

  var bands = {
    b1: function (p) { return p < 10000; },
    b2: function (p) { return p >= 10000 && p < 20000; },
    b3: function (p) { return p >= 20000 && p < 30000; },
    b4: function (p) { return p >= 30000; }
  };

  var state = { q: "", brand: "", band: "" };

  /* ---- read initial state from the URL so a filtered view is shareable ---- */
  try {
    var p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    state.brand = p.get("brand") || "";
    state.band = p.get("band") || "";
  } catch (e) {}

  if (qInput) qInput.value = state.q;

  /* ---- chips ---- */
  function syncChips() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-filter]"), function (set) {
      var kind = set.getAttribute("data-filter");
      Array.prototype.forEach.call(set.querySelectorAll(".chip"), function (c) {
        var v = c.getAttribute("data-val") || "";
        c.setAttribute("aria-pressed", String(v === state[kind]));
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-filter] .chip"), function (c) {
    c.addEventListener("click", function () {
      var kind = c.parentElement.getAttribute("data-filter");
      state[kind] = c.getAttribute("data-val") || "";
      apply();
    });
  });

  if (qInput) {
    var t;
    qInput.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        state.q = qInput.value.trim().toLowerCase();
        apply();
      }, 110);
    });
  }

  /* ---- filter ---- */
  function matches(card) {
    if (state.brand && card.getAttribute("data-brand") !== state.brand) return false;
    if (state.band) {
      var price = parseInt(card.getAttribute("data-price"), 10) || 0;
      if (!bands[state.band](price)) return false;
    }
    if (state.q) {
      var hay = card.getAttribute("data-q") || "";
      var words = state.q.split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) {
        if (hay.indexOf(words[i]) === -1) return false;
      }
    }
    return true;
  }

  function apply() {
    var visible = 0;
    cards.forEach(function (c) {
      var ok = matches(c);
      c.style.display = ok ? "" : "none";
      if (ok) visible++;
    });

    groups.forEach(function (g) {
      var shown = g.querySelectorAll(".card[data-price]:not([style*='display: none'])").length;
      g.style.display = shown ? "" : "none";
      var counter = g.querySelector("[data-count]");
      if (counter) {
        var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
        counter.textContent = String(shown).split("").map(function (c) {
          return /[0-9]/.test(c) ? AR[+c] : c;
        }).join("");
      }
    });

    if (emptyEl) emptyEl.classList.toggle("show", visible === 0);
    syncChips();

    try {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.brand) p.set("brand", state.brand);
      if (state.band) p.set("band", state.band);
      var qs = p.toString();
      history.replaceState(null, "", qs ? "?" + qs : location.pathname);
    } catch (e) {}
  }

  /* ---- reveal on scroll ---- */
  var rv = Array.prototype.slice.call(document.querySelectorAll(".rv"));
  if ("IntersectionObserver" in window && rv.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }
  // safety: never leave content hidden if the observer misbehaves
  setTimeout(function () {
    rv.forEach(function (el) { el.classList.add("in"); });
  }, 1400);

  if (cards.length) apply();
})();
