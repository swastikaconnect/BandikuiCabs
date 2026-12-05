(function () {
  var DATA = window.BC_DATA || {};
  var WA_NUMBER = DATA.whatsapp || "917597692374";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  window.BC_UTIL = { escapeHtml: escapeHtml };

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  } else {
    document.addEventListener("DOMContentLoaded", function () {
      if (typeof lucide !== "undefined") lucide.createIcons();
    });
  }

  var yearEl = document.getElementById("bc-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  window.addEventListener("scroll", function () {
    var nav = document.querySelector(".bc-nav");
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 16);
  });

  // Mobile navigation drawer
  var menuBtn = document.querySelector(".bc-menu-btn");
  var drawer = document.getElementById("bc-mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      drawer.classList.toggle("open");
    });
    document.addEventListener("click", function (e) {
      if (!drawer.contains(e.target) && !menuBtn.contains(e.target)) {
        drawer.classList.remove("open");
      }
    });
  }

  // FAQ accordion
  document.querySelectorAll(".bc-faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".bc-faq-item");
      if (item) item.classList.toggle("active");
    });
  });

  // Scroll Reveal Observer
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".bc-reveal");
  if (!reducedMotion && "IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in-view"); });
  }

  // 3D Tilt Physics on desktop pointer devices
  var hasFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (!reducedMotion && hasFinePointer) {
    document.querySelectorAll(".bc-tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        var rx = (-y * 7).toFixed(2);
        var ry = (x * 7).toFixed(2);
        card.style.transform = "perspective(1000px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  // Homepage Quick Fare Calculator inside Hero
  var qcForm = document.getElementById("bc-hero-quick-form");
  if (qcForm && DATA.fleet && DATA.destinations) {
    var routeSel = document.getElementById("qc-dest");
    var cabSel = document.getElementById("qc-cab");
    var acSel = document.getElementById("qc-ac");
    var tripSel = document.getElementById("qc-trip");
    var pickupInput = document.getElementById("qc-pickup");
    var fareOut = document.getElementById("qc-fare-val");
    var metaOut = document.getElementById("qc-fare-meta");
    var waBtn = document.getElementById("qc-wa-btn");

    DATA.destinations.forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = d.name + " (" + d.km + " km)";
      routeSel.appendChild(opt);
    });
    var customOpt = document.createElement("option");
    customOpt.value = "custom";
    customOpt.textContent = "Other Custom Location (Get Quote)";
    routeSel.appendChild(customOpt);

    function updateQuickFare() {
      var destObj = DATA.destinations.find(function (d) { return d.id === routeSel.value; });
      var cabObj = DATA.fleet.find(function (f) { return f.id === cabSel.value; }) || DATA.fleet[0];
      var isAc = acSel.value === "ac";
      var isRound = tripSel.value === "round";
      var rate = isAc ? cabObj.acRate : cabObj.nonAcRate;

      if (!destObj) {
        fareOut.textContent = "Rs." + rate + "/km";
        metaOut.textContent = cabObj.shortName + " (" + (isAc ? "AC" : "Non-AC") + ") • Custom quote on WhatsApp";
        return;
      }

      var mult = isRound ? 2 : 1;
      var est = Math.max(cabObj.minFare, destObj.km * mult * rate);
      fareOut.textContent = "Rs." + est.toLocaleString("en-IN");
      metaOut.textContent = (destObj.km * mult) + " km " + (isRound ? "round-trip" : "one-way") + " • " + cabObj.shortName + " (" + (isAc ? "AC" : "Non-AC") + ")";
    }

    [routeSel, cabSel, acSel, tripSel].forEach(function (el) {
      el.addEventListener("change", updateQuickFare);
    });
    updateQuickFare();

    if (waBtn) {
      waBtn.addEventListener("click", function () {
        var destObj = DATA.destinations.find(function (d) { return d.id === routeSel.value; });
        var cabObj = DATA.fleet.find(function (f) { return f.id === cabSel.value; }) || DATA.fleet[0];
        var pickup = (pickupInput.value || "Bandikui Railway Station").trim().slice(0, 120);
        var drop = destObj ? destObj.name : "Custom Location";
        var msg =
          "Hello BandikuiCabs! I want to check availability / book a cab:\n\n" +
          "Pickup: " + pickup + "\n" +
          "Drop: " + drop + "\n" +
          "Trip: " + (tripSel.value === "round" ? "Round Trip" : "One Way") + "\n" +
          "Vehicle: " + cabObj.name + " (" + (acSel.value === "ac" ? "AC" : "Non-AC") + ")\n" +
          "Estimated Fare Shown: " + fareOut.textContent;
        window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
      });
    }

    qcForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var base = qcForm.getAttribute("data-book-url") || "p/book-cab.html";
      var params = new URLSearchParams({
        dest: routeSel.value,
        cab: cabSel.value,
        ac: acSel.value,
        trip: tripSel.value,
        pickup: (pickupInput.value || "Bandikui").trim().slice(0, 120)
      });
      window.location.href = base + "?" + params.toString();
    });
  }

  // Floating Bilingual WhatsApp Widget
  if (!document.getElementById("bc-wa-widget")) {
    var waSvg = '<svg viewBox="0 0 32 32"><path fill="#fff" d="M16.001 3C9.373 3 4 8.373 4 15c0 2.386.702 4.61 1.912 6.474L4 29l7.727-1.876A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3Zm6.995 16.478c-.29.816-1.44 1.5-2.354 1.696-.626.132-1.443.238-4.195-.9-3.523-1.457-5.79-5.036-5.966-5.269-.171-.234-1.44-1.914-1.44-3.653 0-1.738.913-2.593 1.238-2.95.29-.318.63-.397.842-.397.211 0 .422.002.607.011.195.01.457-.074.715.545.29.699.983 2.412 1.069 2.587.086.176.144.381.029.615-.115.234-.172.38-.343.585-.171.205-.36.457-.514.615-.171.176-.35.367-.15.72.2.352.887 1.464 1.905 2.372 1.309 1.167 2.412 1.529 2.766 1.7.354.176.56.147.769-.088.211-.234.9-1.05 1.14-1.41.24-.36.48-.3.81-.18.33.117 2.096.988 2.457 1.167.36.176.6.264.688.41.086.147.086.85-.204 1.667Z"/></svg>';
    var widget = document.createElement("div");
    widget.id = "bc-wa-widget";
    widget.innerHTML =
      '<div id="bc-teaser">' +
        '<button id="bc-teaser-close" aria-label="Close hint">&#10005;</button>' +
        '<div id="bc-teaser-avatar">BC</div>' +
        '<div><p>Instant Cab Help &amp; Fare Check</p><div class="bc-teaser-sub">Chat on +91 75976 92374</div></div>' +
      '</div>' +
      '<div id="bc-wa-card" role="dialog" aria-label="BandikuiCabs WhatsApp Assistant">' +
        '<div id="bc-wa-card-head">' +
          '<button id="bc-wa-close" aria-label="Close">&#10005;</button>' +
          '<div id="bc-head-avatar">BC</div>' +
          '<div><div style="font-weight:800;font-size:15px;">BandikuiCabs</div><div style="font-size:11px;color:#86efac;">24/7 Dispatch &bull; +91 75976 92374</div></div>' +
        '</div>' +
        '<div id="bc-lang-select">' +
          '<p style="text-align:center;font-size:13px;font-weight:700;color:#0f172a;">Select Language / \u092d\u093e\u0937\u093e \u091a\u0941\u0928\u0947\u0902</p>' +
          '<button type="button" class="bc-lang-btn" data-lang="en">English</button>' +
          '<button type="button" class="bc-lang-btn" data-lang="hi">\u0939\u093f\u0928\u094d\u0926\u0940</button>' +
        '</div>' +
        '<div id="bc-body">' +
          '<div id="bc-tabs">' +
            '<button type="button" class="bc-active" data-pane="fare" id="bc-t-fare">Check Fare</button>' +
            '<button type="button" data-pane="book" id="bc-t-book">Quick Book</button>' +
          '</div>' +
          '<div id="bc-panes">' +
            '<div id="bc-p-fare">' +
              '<div class="bc-form-group"><label>From</label><input class="bc-input" id="bc-w-from" value="Bandikui" maxlength="80" /></div>' +
              '<div class="bc-form-group"><label>Destination</label><input class="bc-input" id="bc-w-to" placeholder="e.g. Mehndipur Balaji / Jaipur" maxlength="80" /></div>' +
              '<button type="button" class="bc-wa-submit" id="bc-w-fare-go">' + waSvg + '<span id="bc-b-fare">Get Fare on WhatsApp</span></button>' +
            '</div>' +
            '<div id="bc-p-book" style="display:none;">' +
              '<div class="bc-form-group"><label>Your Name</label><input class="bc-input" id="bc-w-name" placeholder="Full Name" maxlength="60" /></div>' +
              '<div class="bc-form-group"><label>Pickup</label><input class="bc-input" id="bc-w-pick" value="Bandikui Railway Station" maxlength="100" /></div>' +
              '<div class="bc-form-group"><label>Drop</label><input class="bc-input" id="bc-w-drop" placeholder="Destination" maxlength="100" /></div>' +
              '<button type="button" class="bc-wa-submit" id="bc-w-book-go">' + waSvg + '<span id="bc-b-book">Send Request on WhatsApp</span></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="bc-wa-fab" role="button" tabindex="0" aria-label="Open WhatsApp Booking">' + waSvg + '</div>';

    document.body.appendChild(widget);

    var teaser = document.getElementById("bc-teaser");
    var fab = document.getElementById("bc-wa-fab");
    var closeBtn = document.getElementById("bc-wa-close");
    var teaserClose = document.getElementById("bc-teaser-close");

    setTimeout(function () { teaser.classList.add("bc-show"); }, 3000);
    setTimeout(function () { teaser.classList.remove("bc-show"); }, 11000);

    teaserClose.addEventListener("click", function (e) { e.stopPropagation(); teaser.classList.remove("bc-show"); });
    teaser.addEventListener("click", function () { widget.classList.add("bc-open"); });
    fab.addEventListener("click", function () { widget.classList.toggle("bc-open"); });
    closeBtn.addEventListener("click", function () { widget.classList.remove("bc-open"); });

    var lang = "en";
    widget.querySelectorAll(".bc-lang-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        lang = b.getAttribute("data-lang");
        if (lang === "hi") {
          document.getElementById("bc-t-fare").textContent = "\u0915\u093f\u0930\u093e\u092f\u093e \u091c\u093e\u0928\u0947\u0902";
          document.getElementById("bc-t-book").textContent = "\u0915\u0948\u092c \u092c\u0941\u0915 \u0915\u0930\u0947\u0902";
          document.getElementById("bc-b-fare").textContent = "WhatsApp \u092a\u0930 \u0915\u093f\u0930\u093e\u092f\u093e \u092a\u0942\u091b\u0947\u0902";
          document.getElementById("bc-b-book").textContent = "WhatsApp \u092a\u0930 \u092c\u0941\u0915\u093f\u0902\u0917 \u092d\u0947\u091c\u0947\u0902";
        }
        widget.classList.add("bc-lang-picked");
      });
    });

    var tabs = widget.querySelectorAll("#bc-tabs button");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.remove("bc-active"); });
        t.classList.add("bc-active");
        var p = t.getAttribute("data-pane");
        document.getElementById("bc-p-fare").style.display = p === "fare" ? "block" : "none";
        document.getElementById("bc-p-book").style.display = p === "book" ? "block" : "none";
      });
    });

    document.getElementById("bc-w-fare-go").addEventListener("click", function () {
      var from = (document.getElementById("bc-w-from").value || "Bandikui").trim();
      var to = document.getElementById("bc-w-to").value.trim();
      if (!to) { alert(lang === "hi" ? "\u0915\u0943\u092a\u092f\u093e \u0917\u0902\u0924\u0935\u094d\u092f \u0938\u094d\u0925\u093e\u0928 \u0932\u093f\u0916\u0947\u0902\u0964" : "Please enter a destination."); return; }
      var msg = lang === "hi"
        ? "\u0928\u092e\u0938\u094d\u0924\u0947 BandikuiCabs! " + from + " \u0938\u0947 " + to + " \u0915\u093e \u0915\u093f\u0930\u093e\u092f\u093e \u0915\u093f\u0924\u0928\u093e \u0939\u094b\u0917\u093e?"
        : "Hello BandikuiCabs! What is the cab fare from " + from + " to " + to + "?";
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    });

    document.getElementById("bc-w-book-go").addEventListener("click", function () {
      var name = document.getElementById("bc-w-name").value.trim();
      var pick = document.getElementById("bc-w-pick").value.trim();
      var drop = document.getElementById("bc-w-drop").value.trim();
      if (!name || !pick || !drop) { alert(lang === "hi" ? "\u0915\u0943\u092a\u092f\u093e \u0938\u092d\u0940 \u091c\u093e\u0928\u0915\u093e\u0930\u0940 \u092d\u0930\u0947\u0902\u0964" : "Please enter name, pickup and drop."); return; }
      var msg = "Hello BandikuiCabs! Cab Booking Request:\nName: " + name + "\nPickup: " + pick + "\nDrop: " + drop;
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    });
  }
})();
