/* Laptop Import — catalogue filter + search (home page only) */
(function () {
  "use strict";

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

  var AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  var arNum = function (n) {
    return String(n).split("").map(function (c) {
      return /[0-9]/.test(c) ? AR[+c] : c;
    }).join("");
  };

  var state = { brand: "", band: "", text: "" };

  function matches(card) {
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
  }

  chipsets.forEach(function (set) {
    var key = set.getAttribute("data-filter");
    set.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      Array.prototype.forEach.call(set.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      state[key] = chip.getAttribute("data-val") || "";
      apply();
    });
  });

  if (q) {
    q.addEventListener("input", function () {
      state.text = q.value.trim().toLowerCase();
      apply();
    });
    // on the home page the search filters in place instead of reloading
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

  // ?q= from a search started on a product page
  if (catalogue) {
    var param = new URLSearchParams(location.search).get("q");
    if (param && q) {
      q.value = param;
      state.text = param.trim().toLowerCase();
    }
    apply();
  }

  // a touch of state on the sticky header once the page moves
  var hdr = document.getElementById("hdr");
  if (hdr) {
    var onScroll = function () {
      hdr.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
