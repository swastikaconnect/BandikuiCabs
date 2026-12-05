(function () {
  var WHATSAPP_NUMBER = "917597692374";

  // Initialize Lucide Icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  } else {
    document.addEventListener("DOMContentLoaded", function () {
      if (typeof lucide !== "undefined") lucide.createIcons();
    });
  }

  // Dynamic footer year
  var yearEl = document.getElementById("hc-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Scroll effect on Navbar
  window.addEventListener("scroll", function () {
    var nav = document.querySelector(".hc-nav");
    if (!nav) return;
    if (window.scrollY > 20) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  });

  // Mobile drawer toggle
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".hc-mobile-menu-btn");
    var nav = document.getElementById("hc-mobile-nav");
    var isLink = e.target.closest("a");
    if (btn && nav) {
      nav.classList.toggle("open");
    } else if (nav) {
      if (!e.target.closest(".hc-mobile-nav") || isLink) {
        nav.classList.remove("open");
      }
    }
  });

  // Animated background cars (homepage)
  var carsContainer = document.getElementById("hc-animated-cars");
  if (carsContainer) {
    var icons = ["car", "car-front", "car-taxi-front", "bus-front"];
    for (var i = 0; i < 6; i++) {
      var car = document.createElement("div");
      var isLeft = Math.random() > 0.5;
      var top = Math.random() * 90 + 5;
      var duration = Math.random() * 30 + 15;
      var delay = Math.random() * 10 - 5;
      var scale = Math.random() * 1.5 + 0.8;
      var opacity = Math.random() * 0.05 + 0.05;

      car.style.position = "absolute";
      car.style.top = top + "vh";
      car.style.opacity = opacity;
      car.style.color = "#ca8a04";
      car.style.transform = isLeft ? "scaleX(-1) scale(" + scale + ")" : "scale(" + scale + ")";
      car.style.animation = "hcDrive" + (isLeft ? "Left" : "Right") + " " + duration + "s linear infinite";
      car.style.animationDelay = delay + "s";
      car.innerHTML = '<i data-lucide="' + icons[Math.floor(Math.random() * icons.length)] + '" style="width:48px;height:48px;stroke-width:1.5px;"></i>';
      carsContainer.appendChild(car);
    }
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  // Inject floating WhatsApp Widget once per page
  if (!document.getElementById("bc-wa-widget")) {
    var waSvg = '<svg viewBox="0 0 32 32"><path fill="#fff" d="M16.001 3C9.373 3 4 8.373 4 15c0 2.386.702 4.61 1.912 6.474L4 29l7.727-1.876A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3Zm6.995 16.478c-.29.816-1.44 1.5-2.354 1.696-.626.132-1.443.238-4.195-.9-3.523-1.457-5.79-5.036-5.966-5.269-.171-.234-1.44-1.914-1.44-3.653 0-1.738.913-2.593 1.238-2.95.29-.318.63-.397.842-.397.211 0 .422.002.607.011.195.01.457-.074.715.545.29.699.983 2.412 1.069 2.587.086.176.144.381.029.615-.115.234-.172.38-.343.585-.171.205-.36.457-.514.615-.171.176-.35.367-.15.72.2.352.887 1.464 1.905 2.372 1.309 1.167 2.412 1.529 2.766 1.7.354.176.56.147.769-.088.211-.234.9-1.05 1.14-1.41.24-.36.48-.3.81-.18.33.117 2.096.988 2.457 1.167.36.176.6.264.688.41.086.147.086.85-.204 1.667Z"/></svg>';
    var mount = document.createElement("div");
    mount.id = "bc-wa-widget";
    mount.innerHTML =
      '<div id="bc-teaser">' +
        '<button id="bc-teaser-close" aria-label="Close hint">&#10005;</button>' +
        '<div id="bc-teaser-avatar">BC</div>' +
        '<div>' +
          '<p id="bc-teaser-text">Ask about fare, AC or timing &mdash; chat with us directly</p>' +
          '<div class="bc-teaser-sub" id="bc-teaser-sub">Tap to start chatting</div>' +
        '</div>' +
      '</div>' +
      '<div id="bc-wa-card" role="dialog" aria-label="Chat or book via WhatsApp">' +
        '<div id="bc-wa-card-head">' +
          '<button id="bc-wa-close" aria-label="Close">&#10005;</button>' +
          '<div id="bc-head-avatar">BC</div>' +
          '<div>' +
            '<h4>BandikuiCabs</h4>' +
            '<p class="bc-head-status" id="bc-head-status">Online on WhatsApp</p>' +
          '</div>' +
        '</div>' +
        '<div id="bc-lang-select">' +
          '<p class="bc-lang-title">Choose your language / \u0905\u092a\u0928\u0940 \u092d\u093e\u0937\u093e \u091a\u0941\u0928\u0947\u0902</p>' +
          '<p class="bc-lang-sub">Widget will show in the language you pick / \u0935\u093f\u091c\u0947\u091f \u0906\u092a\u0915\u0940 \u091a\u0941\u0928\u0940 \u092d\u093e\u0937\u093e \u092e\u0947\u0902 \u0926\u093f\u0916\u0947\u0917\u093e</p>' +
          '<button type="button" class="bc-lang-btn" data-lang="en"><span class="bc-flag">&#127468;&#127463;</span> English</button>' +
          '<button type="button" class="bc-lang-btn" data-lang="hi"><span class="bc-flag">&#127470;&#127475;</span> \u0939\u093f\u0928\u094d\u0926\u0940</button>' +
        '</div>' +
        '<div id="bc-body">' +
          '<div id="bc-lang-switch-row"><button type="button" id="bc-lang-switch-btn">Change language</button></div>' +
          '<div id="bc-tabs">' +
            '<button type="button" class="bc-active" data-pane="fare" data-i18n="tab_fare">&#128176; Check Fare</button>' +
            '<button type="button" data-pane="chat" data-i18n="tab_chat">&#128172; Chat</button>' +
            '<button type="button" data-pane="book" data-i18n="tab_book">&#128221; Quick Book</button>' +
          '</div>' +
          '<div id="bc-panes">' +
            '<div class="bc-pane" id="bc-pane-fare">' +
              '<p class="bc-hint" data-i18n="fare_hint">Select your route and get the exact fare directly from our driver on WhatsApp.</p>' +
              '<div class="bc-fare-badge"><span class="bc-fare-icon">&#128205;</span><p data-i18n="fare_popular_note">Bandikui &rarr; Mehndipur is our most asked route &mdash; select it below for a quick fare check.</p></div>' +
              '<div class="bc-chip-list" id="bc-fare-chips">' +
                '<button type="button" class="bc-chip" data-route="Bandikui \u2192 Mehndipur">Bandikui &rarr; Mehndipur</button>' +
                '<button type="button" class="bc-chip" data-route="Bandikui \u2192 Jaipur">Bandikui &rarr; Jaipur</button>' +
                '<button type="button" class="bc-chip" data-route="Bandikui \u2192 Dausa">Bandikui &rarr; Dausa</button>' +
                '<button type="button" class="bc-chip" data-route="Bandikui \u2192 Sikandra">Bandikui &rarr; Sikandra</button>' +
              '</div>' +
              '<div class="bc-divider" data-i18n="fare_or_custom">or enter your own route</div>' +
              '<div class="bc-route-select">' +
                '<div class="bc-field"><label for="bc-fare-from" data-i18n="fare_from">From</label><input id="bc-fare-from" type="text" value="Bandikui" /></div>' +
                '<div class="bc-field"><label for="bc-fare-to" data-i18n="fare_to">To</label><input id="bc-fare-to" type="text" placeholder="e.g. Mehndipur" data-i18n-ph="fare_to_ph" /></div>' +
              '</div>' +
              '<button class="bc-wa-btn" id="bc-fare-submit" type="button">' + waSvg + '<span data-i18n="fare_btn">Get Fare on WhatsApp</span></button>' +
              '<p class="bc-note" data-i18n="fare_note">Fare is confirmed by our driver on WhatsApp &mdash; this does not book a cab.</p>' +
            '</div>' +
            '<div class="bc-pane" id="bc-pane-chat" style="display:none;">' +
              '<p class="bc-hint" data-i18n="chat_hint">Pick a quick question, or type your own message below &mdash; it will open directly in WhatsApp.</p>' +
              '<div class="bc-chip-list" id="bc-chips">' +
                '<button type="button" class="bc-chip" data-i18n="chip_ac" data-q-en="Is AC available in the cab?" data-q-hi="\u0917\u093e\u0921\u093c\u0940 \u092e\u0947\u0902 AC \u0939\u0948 \u0915\u094d\u092f\u093e?">AC available?</button>' +
                '<button type="button" class="bc-chip" data-i18n="chip_wait" data-q-en="How long will it take to get a cab right now?" data-q-hi="\u0905\u092d\u0940 \u0915\u0948\u092c \u092e\u093f\u0932\u0928\u0947 \u092e\u0947\u0902 \u0915\u093f\u0924\u0928\u0940 \u0926\u0947\u0930 \u0932\u0917\u0947\u0917\u0940?">Wait time now?</button>' +
                '<button type="button" class="bc-chip" data-i18n="chip_outstation" data-q-en="Is a cab available for an outstation trip?" data-q-hi="\u0906\u0909\u091f\u0938\u094d\u091f\u0947\u0936\u0928 \u091f\u094d\u0930\u093f\u092a \u0915\u0947 \u0932\u093f\u090f \u0917\u093e\u0921\u093c\u0940 \u0909\u092a\u0932\u092c\u094d\u0927 \u0939\u0948 \u0915\u094d\u092f\u093e?">Outstation trips?</button>' +
                '<button type="button" class="bc-chip" data-i18n="chip_luggage" data-q-en="How much luggage space is there?" data-q-hi="\u0917\u093e\u0921\u093c\u0940 \u092e\u0947\u0902 \u0938\u093e\u092e\u093e\u0928 \u0930\u0916\u0928\u0947 \u0915\u0940 \u091c\u0917\u0939 \u0915\u093f\u0924\u0928\u0940 \u0939\u0948?">Luggage space?</button>' +
              '</div>' +
              '<div class="bc-divider" data-i18n="chat_or_type">or type your own message</div>' +
              '<div class="bc-field"><label for="bc-custom-msg" data-i18n="chat_custom_label">Your message</label><textarea id="bc-custom-msg" data-i18n-ph="chat_custom_ph" placeholder="Type your question here..."></textarea></div>' +
              '<button class="bc-wa-btn" id="bc-chat-now" type="button">' + waSvg + '<span data-i18n="chat_btn">Send on WhatsApp</span></button>' +
              '<p class="bc-note" data-i18n="chat_note">Talk directly with our team &mdash; no form required.</p>' +
            '</div>' +
            '<div class="bc-pane" id="bc-pane-book" style="display:none;">' +
              '<div class="bc-book-disclaimer"><span class="bc-disc-icon">&#8505;&#65039;</span><p data-i18n="book_disclaimer">This sends a booking request only. Your driver will confirm fare and availability on WhatsApp before the trip is finalised.</p></div>' +
              '<div class="bc-type-toggle" id="bc-type-toggle" style="display:flex;gap:6px;margin-bottom:13px;">' +
                '<button type="button" class="bc-active" data-pane-type="Instant (10 Min)" data-i18n="type_instant" style="flex:1;padding:9px 4px;border-radius:8px;border:1px solid #0F2540;background:#0F2540;color:#D4A947;font-size:11.5px;font-weight:600;cursor:pointer;">Instant</button>' +
                '<button type="button" data-pane-type="Scheduled" data-i18n="type_scheduled" style="flex:1;padding:9px 4px;border-radius:8px;border:1px solid #dcdcd4;background:#fff;color:#5b5f6a;font-size:11.5px;font-weight:600;cursor:pointer;">Scheduled</button>' +
              '</div>' +
              '<form id="bc-wa-form">' +
                '<div class="bc-field"><label for="bc-name" data-i18n="book_name">Your Name</label><input id="bc-name" type="text" data-i18n-ph="book_name_ph" placeholder="e.g. Rahul Meena" required /></div>' +
                '<div class="bc-field"><label for="bc-pickup" data-i18n="book_pickup">Pickup Location</label><input id="bc-pickup" type="text" data-i18n-ph="book_pickup_ph" placeholder="e.g. Bandikui Railway Station" required /></div>' +
                '<div class="bc-field"><label for="bc-drop" data-i18n="book_drop">Drop Location</label><input id="bc-drop" type="text" data-i18n-ph="book_drop_ph" placeholder="e.g. Jaipur Airport" required /></div>' +
                '<div class="bc-row" id="bc-schedule-row" style="display:none;">' +
                  '<div class="bc-field"><label for="bc-date" data-i18n="book_date">Date</label><input id="bc-date" type="date" /></div>' +
                  '<div class="bc-field"><label for="bc-time" data-i18n="book_time">Time</label><input id="bc-time" type="time" /></div>' +
                '</div>' +
                '<div class="bc-field"><label for="bc-cabtype" data-i18n="book_cabtype">Cab Type</label>' +
                  '<select id="bc-cabtype">' +
                    '<option data-i18n="cab_mini">Mini / Hatchback</option>' +
                    '<option data-i18n="cab_sedan">Premium Sedan</option>' +
                    '<option data-i18n="cab_suv">SUV (Innova/Ertiga)</option>' +
                  '</select>' +
                '</div>' +
                '<button type="submit" class="bc-wa-btn" id="bc-submit">' + waSvg + '<span data-i18n="book_btn">Send Booking Request</span></button>' +
                '<p class="bc-note" data-i18n="book_note">Your request will open in WhatsApp for the driver to confirm.</p>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="bc-wa-fab" aria-label="Chat or book via WhatsApp" role="button" tabindex="0"><span class="bc-pulse"></span>' + waSvg + '</div>';
    document.body.appendChild(mount);
  }

  var I18N = {
    en: {
      tab_fare: "\ud83d\udcb0 Check Fare",
      tab_chat: "\ud83d\udcac Chat",
      tab_book: "\ud83d\udcdd Quick Book",
      fare_hint: "Select your route and get the exact fare directly from our driver on WhatsApp.",
      fare_popular_note: "Bandikui \u2192 Mehndipur is our most asked route \u2014 select it below for a quick fare check.",
      fare_or_custom: "or enter your own route",
      fare_from: "From",
      fare_to: "To",
      fare_to_ph: "e.g. Mehndipur",
      fare_btn: "Get Fare on WhatsApp",
      fare_note: "Fare is confirmed by our driver on WhatsApp \u2014 this does not book a cab.",
      chat_hint: "Pick a quick question, or type your own message below \u2014 it will open directly in WhatsApp.",
      chip_ac: "AC available?",
      chip_wait: "Wait time now?",
      chip_outstation: "Outstation trips?",
      chip_luggage: "Luggage space?",
      chat_or_type: "or type your own message",
      chat_custom_label: "Your message",
      chat_custom_ph: "Type your question here...",
      chat_btn: "Send on WhatsApp",
      chat_note: "Talk directly with our team \u2014 no form required.",
      book_disclaimer: "This sends a booking request only. Your driver will confirm fare and availability on WhatsApp before the trip is finalised.",
      type_instant: "Instant",
      type_scheduled: "Scheduled",
      book_name: "Your Name",
      book_name_ph: "e.g. Rahul Meena",
      book_pickup: "Pickup Location",
      book_pickup_ph: "e.g. Bandikui Railway Station",
      book_drop: "Drop Location",
      book_drop_ph: "e.g. Jaipur Airport",
      book_date: "Date",
      book_time: "Time",
      book_cabtype: "Cab Type",
      cab_mini: "Mini / Hatchback",
      cab_sedan: "Premium Sedan",
      cab_suv: "SUV (Innova/Ertiga)",
      book_btn: "Send Booking Request",
      book_note: "Your request will open in WhatsApp for the driver to confirm.",
      head_status: "Online on WhatsApp",
      lang_switch: "Change language",
      teaser_text: "Ask about fare, AC or timing \u2014 chat with us directly",
      teaser_sub: "Tap to start chatting",
      alert_required: "Name, Pickup and Drop location are required.",
      alert_route: "Please enter a destination.",
      greet: "Hello BandikuiCabs!",
      fare_msg: function (route) { return "Hello BandikuiCabs! What is the fare for " + route + "?"; },
      book_lines: function (d) {
        var lines = ["Hello BandikuiCabs! I would like to book a cab.", "",
          "Name: " + d.name, "Booking Type: " + d.type, "Pickup: " + d.pickup,
          "Drop: " + d.drop, "Cab Type: " + d.cab];
        if (d.type === "Scheduled") {
          lines.push("Date: " + (d.date || "\u2014"));
          lines.push("Time: " + (d.time || "\u2014"));
        }
        return lines.join("\n");
      }
    },
    hi: {
      tab_fare: "\ud83d\udcb0 \u0915\u093f\u0930\u093e\u092f\u093e \u091c\u093e\u0928\u0947\u0902",
      tab_chat: "\ud83d\udcac \u092c\u093e\u0924\u091a\u0940\u0924",
      tab_book: "\ud83d\udcdd \u0924\u094d\u0935\u0930\u093f\u0924 \u092c\u0941\u0915\u093f\u0902\u0917",
      fare_hint: "\u0905\u092a\u0928\u093e \u0930\u0942\u091f \u091a\u0941\u0928\u0947\u0902 \u0914\u0930 \u0938\u0940\u0927\u0947 \u0939\u092e\u093e\u0930\u0947 \u0921\u094d\u0930\u093e\u0907\u0935\u0930 \u0938\u0947 WhatsApp \u092a\u0930 \u0938\u0939\u0940 \u0915\u093f\u0930\u093e\u092f\u093e \u091c\u093e\u0928\u0947\u0902\u0964",
      fare_popular_note: "\u092c\u093e\u0902\u0926\u0940\u0915\u0941\u0908 \u2192 \u092e\u0947\u0939\u0902\u0926\u0940\u092a\u0941\u0930 \u0938\u092c\u0938\u0947 \u091c\u093c\u094d\u092f\u093e\u0926\u093e \u092a\u0942\u091b\u093e \u091c\u093e\u0928\u0947 \u0935\u093e\u0932\u093e \u0930\u0942\u091f \u0939\u0948 \u2014 \u091c\u0932\u094d\u0926\u0940 \u0915\u093f\u0930\u093e\u092f\u093e \u091c\u093e\u0928\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0928\u0940\u091a\u0947 \u0938\u0947 \u091a\u0941\u0928\u0947\u0902\u0964",
      fare_or_custom: "\u092f\u093e \u0905\u092a\u0928\u093e \u0930\u0942\u091f \u0916\u0941\u0926 \u0932\u093f\u0916\u0947\u0902",
      fare_from: "\u0915\u0939\u093e\u0901 \u0938\u0947",
      fare_to: "\u0915\u0939\u093e\u0901 \u0924\u0915",
      fare_to_ph: "\u091c\u0948\u0938\u0947: \u092e\u0947\u0939\u0902\u0926\u0940\u092a\u0941\u0930",
      fare_btn: "WhatsApp \u092a\u0930 \u0915\u093f\u0930\u093e\u092f\u093e \u092a\u0942\u091b\u0947\u0902",
      fare_note: "\u0915\u093f\u0930\u093e\u092f\u093e \u0939\u092e\u093e\u0930\u0947 \u0921\u094d\u0930\u093e\u0907\u0935\u0930 \u0926\u094d\u0935\u093e\u0930\u093e WhatsApp \u092a\u0930 \u092c\u0924\u093e\u092f\u093e \u091c\u093e\u090f\u0917\u093e \u2014 \u0907\u0938\u0938\u0947 \u0917\u093e\u0921\u093c\u0940 \u092c\u0941\u0915 \u0928\u0939\u0940\u0902 \u0939\u094b\u0924\u0940\u0964",
      chat_hint: "\u0928\u0940\u091a\u0947 \u0938\u0947 \u0915\u094b\u0908 \u0938\u0935\u093e\u0932 \u091a\u0941\u0928\u0947\u0902, \u092f\u093e \u0905\u092a\u0928\u093e \u0916\u0941\u0926 \u0915\u093e \u092e\u0948\u0938\u0947\u091c \u091f\u093e\u0907\u092a \u0915\u0930\u0947\u0902 \u2014 \u092f\u0939 \u0938\u0940\u0927\u0947 WhatsApp \u092e\u0947\u0902 \u0916\u0941\u0932\u0947\u0917\u093e\u0964",
      chip_ac: "AC \u0939\u0948 \u0915\u094d\u092f\u093e?",
      chip_wait: "\u0905\u092d\u0940 \u0915\u093f\u0924\u0928\u0940 \u0926\u0947\u0930 \u0932\u0917\u0947\u0917\u0940?",
      chip_outstation: "\u0906\u0909\u091f\u0938\u094d\u091f\u0947\u0936\u0928 \u091f\u094d\u0930\u093f\u092a?",
      chip_luggage: "\u0938\u093e\u092e\u093e\u0928 \u0915\u0940 \u091c\u0917\u0939?",
      chat_or_type: "\u092f\u093e \u0905\u092a\u0928\u093e \u092e\u0948\u0938\u0947\u091c \u0932\u093f\u0916\u0947\u0902",
      chat_custom_label: "\u0906\u092a\u0915\u093e \u092e\u0948\u0938\u0947\u091c",
      chat_custom_ph: "\u0905\u092a\u0928\u093e \u0938\u0935\u093e\u0932 \u092f\u0939\u093e\u0901 \u0932\u093f\u0916\u0947\u0902...",
      chat_btn: "WhatsApp \u092a\u0930 \u092d\u0947\u091c\u0947\u0902",
      chat_note: "\u0938\u0940\u0927\u0947 \u0939\u092e\u093e\u0930\u0940 \u091f\u0940\u092e \u0938\u0947 \u092c\u093e\u0924 \u0915\u0930\u0947\u0902 \u2014 \u0915\u094b\u0908 \u092b\u093c\u0949\u0930\u094d\u092e \u0928\u0939\u0940\u0902\u0964",
      book_disclaimer: "\u092f\u0939 \u0915\u0947\u0935\u0932 \u092c\u0941\u0915\u093f\u0902\u0917 \u0930\u093f\u0915\u094d\u0935\u0947\u0938\u094d\u091f \u092d\u0947\u091c\u0924\u093e \u0939\u0948\u0964 \u091f\u094d\u0930\u093f\u092a \u092b\u093e\u0907\u0928\u0932 \u0939\u094b\u0928\u0947 \u0938\u0947 \u092a\u0939\u0932\u0947 \u0921\u094d\u0930\u093e\u0907\u0935\u0930 WhatsApp \u092a\u0930 \u0915\u093f\u0930\u093e\u092f\u093e \u0914\u0930 \u0909\u092a\u0932\u092c\u094d\u0927\u0924\u093e \u0915\u0928\u094d\u092b\u0930\u094d\u092e \u0915\u0930\u0947\u0917\u093e\u0964",
      type_instant: "\u0924\u0941\u0930\u0902\u0924",
      type_scheduled: "\u0928\u093f\u0930\u094d\u0927\u093e\u0930\u093f\u0924",
      book_name: "\u0906\u092a\u0915\u093e \u0928\u093e\u092e",
      book_name_ph: "\u091c\u0948\u0938\u0947: \u0930\u093e\u0939\u0941\u0932 \u092e\u0940\u0923\u093e",
      book_pickup: "\u092a\u093f\u0915\u0905\u092a \u0938\u094d\u0925\u093e\u0928",
      book_pickup_ph: "\u091c\u0948\u0938\u0947: \u092c\u093e\u0902\u0926\u0940\u0915\u0941\u0908 \u0930\u0947\u0932\u0935\u0947 \u0938\u094d\u091f\u0947\u0936\u0928",
      book_drop: "\u0921\u094d\u0930\u0949\u092a \u0938\u094d\u0925\u093e\u0928",
      book_drop_ph: "\u091c\u0948\u0938\u0947: \u091c\u092f\u092a\u0941\u0930 \u090f\u092f\u0930\u092a\u094b\u0930\u094d\u091f",
      book_date: "\u0924\u093e\u0930\u0940\u0916",
      book_time: "\u0938\u092e\u092f",
      book_cabtype: "\u0917\u093e\u0921\u093c\u0940 \u0915\u093e \u092a\u094d\u0930\u0915\u093e\u0930",
      cab_mini: "\u092e\u093f\u0928\u0940 / \u0939\u0948\u091a\u092c\u0948\u0915",
      cab_sedan: "\u092a\u094d\u0930\u0940\u092e\u093f\u092f\u092e \u0938\u0947\u0921\u093e\u0928",
      cab_suv: "SUV (\u0907\u0928\u094b\u0935\u093e/\u090f\u0930\u094d\u091f\u093f\u0917\u093e)",
      book_btn: "\u092c\u0941\u0915\u093f\u0902\u0917 \u0930\u093f\u0915\u094d\u0935\u0947\u0938\u094d\u091f \u092d\u0947\u091c\u0947\u0902",
      book_note: "\u0906\u092a\u0915\u0940 \u0930\u093f\u0915\u094d\u0935\u0947\u0938\u094d\u091f WhatsApp \u092e\u0947\u0902 \u0916\u0941\u0932\u0947\u0917\u0940, \u091c\u0939\u093e\u0901 \u0921\u094d\u0930\u093e\u0907\u0935\u0930 \u0909\u0938\u0947 \u0915\u0928\u094d\u092b\u0930\u094d\u092e \u0915\u0930\u0947\u0917\u093e\u0964",
      head_status: "WhatsApp \u092a\u0930 \u0909\u092a\u0932\u092c\u094d\u0927",
      lang_switch: "\u092d\u093e\u0937\u093e \u092c\u0926\u0932\u0947\u0902",
      teaser_text: "\u0915\u093f\u0930\u093e\u092f\u093e, AC \u092f\u093e \u0938\u092e\u092f \u2014 \u0938\u0940\u0927\u0947 \u0939\u092e\u0938\u0947 \u092a\u0942\u091b\u0947\u0902",
      teaser_sub: "\u091a\u0948\u091f \u0936\u0941\u0930\u0942 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u091f\u0948\u092a \u0915\u0930\u0947\u0902",
      alert_required: "\u0928\u093e\u092e, \u092a\u093f\u0915\u0905\u092a \u0914\u0930 \u0921\u094d\u0930\u0949\u092a \u0938\u094d\u0925\u093e\u0928 \u0906\u0935\u0936\u094d\u092f\u0915 \u0939\u0948\u0902\u0964",
      alert_route: "\u0915\u0943\u092a\u092f\u093e \u0917\u0902\u0924\u0935\u094d\u092f \u0938\u094d\u0925\u093e\u0928 \u0932\u093f\u0916\u0947\u0902\u0964",
      greet: "\u0928\u092e\u0938\u094d\u0924\u0947 BandikuiCabs!",
      fare_msg: function (route) { return "\u0928\u092e\u0938\u094d\u0924\u0947 BandikuiCabs! " + route + " \u0915\u093e \u0915\u093f\u0930\u093e\u092f\u093e \u0915\u093f\u0924\u0928\u093e \u0939\u094b\u0917\u093e?"; },
      book_lines: function (d) {
        var lines = ["\u0928\u092e\u0938\u094d\u0924\u0947 BandikuiCabs! \u092e\u0941\u091d\u0947 \u090f\u0915 \u0915\u0948\u092c \u092c\u0941\u0915 \u0915\u0930\u0928\u0940 \u0939\u0948\u0964", "",
          "\u0928\u093e\u092e: " + d.name, "\u092c\u0941\u0915\u093f\u0902\u0917 \u091f\u093e\u0907\u092a: " + d.type, "\u092a\u093f\u0915\u0905\u092a: " + d.pickup,
          "\u0921\u094d\u0930\u0949\u092a: " + d.drop, "\u0917\u093e\u0921\u093c\u0940 \u0915\u093e \u092a\u094d\u0930\u0915\u093e\u0930: " + d.cab];
        if (d.type === "Scheduled") {
          lines.push("\u0924\u093e\u0930\u0940\u0916: " + (d.date || "\u2014"));
          lines.push("\u0938\u092e\u092f: " + (d.time || "\u2014"));
        }
        return lines.join("\n");
      }
    }
  };

  var currentLang = "en";
  var widget = document.getElementById("bc-wa-widget");
  var fab = document.getElementById("bc-wa-fab");
  var closeBtn = document.getElementById("bc-wa-close");
  var teaser = document.getElementById("bc-teaser");
  var teaserClose = document.getElementById("bc-teaser-close");

  function applyLanguage(lang) {
    currentLang = lang;
    var dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-ph");
      if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
    });
    document.getElementById("bc-head-status").textContent = dict.head_status;
    document.getElementById("bc-lang-switch-btn").textContent = dict.lang_switch;
    document.getElementById("bc-teaser-text").textContent = dict.teaser_text;
    document.getElementById("bc-teaser-sub").textContent = dict.teaser_sub;
    document.documentElement.setAttribute("lang", lang);
  }

  document.querySelectorAll(".bc-lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-lang"));
      widget.classList.add("bc-lang-picked");
    });
  });

  document.getElementById("bc-lang-switch-btn").addEventListener("click", function () {
    widget.classList.remove("bc-lang-picked");
  });

  applyLanguage("en");
  setTimeout(function () { teaser.classList.add("bc-show"); }, 2500);
  var teaserAutoHide = setTimeout(function () { teaser.classList.remove("bc-show"); }, 10000);

  teaserClose.addEventListener("click", function (e) {
    e.stopPropagation();
    teaser.classList.remove("bc-show");
    clearTimeout(teaserAutoHide);
  });

  function openCard() { widget.classList.add("bc-open"); }
  function closeCard() { widget.classList.remove("bc-open"); }

  teaser.addEventListener("click", openCard);
  fab.addEventListener("click", function () {
    widget.classList.contains("bc-open") ? closeCard() : openCard();
  });
  fab.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fab.click(); }
  });
  closeBtn.addEventListener("click", closeCard);

  var tabBtns = document.querySelectorAll("#bc-tabs button");
  var panes = {
    fare: document.getElementById("bc-pane-fare"),
    chat: document.getElementById("bc-pane-chat"),
    book: document.getElementById("bc-pane-book")
  };

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabBtns.forEach(function (b) { b.classList.remove("bc-active"); });
      btn.classList.add("bc-active");
      var pane = btn.getAttribute("data-pane");
      Object.keys(panes).forEach(function (k) { panes[k].style.display = k === pane ? "block" : "none"; });
    });
  });

  function openWhatsApp(text) {
    var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  var fareFrom = document.getElementById("bc-fare-from");
  var fareTo = document.getElementById("bc-fare-to");
  var bookPickup = document.getElementById("bc-pickup");
  var bookDrop = document.getElementById("bc-drop");

  if (fareFrom && bookPickup) fareFrom.addEventListener("input", function () { bookPickup.value = this.value; });
  if (fareTo && bookDrop) fareTo.addEventListener("input", function () { bookDrop.value = this.value; });

  document.querySelectorAll("#bc-fare-chips .bc-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var parts = chip.getAttribute("data-route").split(" \u2192 ");
      if (parts.length === 2) {
        fareFrom.value = parts[0];
        fareTo.value = parts[1];
        if (bookPickup) bookPickup.value = parts[0];
        if (bookDrop) bookDrop.value = parts[1];
      }
    });
  });

  document.getElementById("bc-fare-submit").addEventListener("click", function () {
    var to = fareTo.value.trim();
    if (!to) { alert(I18N[currentLang].alert_route); fareTo.focus(); return; }
    var route = (fareFrom.value.trim() || "Bandikui") + " \u2192 " + to;
    openWhatsApp(I18N[currentLang].fare_msg(route));
  });

  document.querySelectorAll("#bc-chips .bc-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var key = currentLang === "hi" ? "data-q-hi" : "data-q-en";
      var msgBox = document.getElementById("bc-custom-msg");
      msgBox.value = chip.getAttribute(key);
      msgBox.focus();
    });
  });

  document.getElementById("bc-chat-now").addEventListener("click", function () {
    var typed = document.getElementById("bc-custom-msg").value.trim();
    var text = typed
      ? I18N[currentLang].greet + " " + typed
      : (currentLang === "hi"
          ? "\u0928\u092e\u0938\u094d\u0924\u0947 BandikuiCabs! \u092e\u0941\u091d\u0947 \u0915\u093f\u0930\u093e\u092f\u093e, AC \u0914\u0930 \u0938\u092e\u092f \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u091c\u093e\u0928\u0915\u093e\u0930\u0940 \u091a\u093e\u0939\u093f\u090f\u0964"
          : "Hello BandikuiCabs! I'd like some information about fare, AC and timing.");
    openWhatsApp(text);
  });

  var toggleBtns = document.querySelectorAll("#bc-type-toggle button");
  var scheduleRow = document.getElementById("bc-schedule-row");
  var bookingType = "Instant (10 Min)";

  toggleBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      toggleBtns.forEach(function (b) {
        b.classList.remove("bc-active");
        b.style.background = "#fff";
        b.style.color = "#5b5f6a";
        b.style.borderColor = "#dcdcd4";
      });
      btn.classList.add("bc-active");
      btn.style.background = "#0F2540";
      btn.style.color = "#D4A947";
      btn.style.borderColor = "#0F2540";
      bookingType = btn.getAttribute("data-pane-type") || "Instant (10 Min)";
      scheduleRow.style.display = bookingType === "Scheduled" ? "flex" : "none";
    });
  });

  document.getElementById("bc-wa-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("bc-name").value.trim();
    var pickup = document.getElementById("bc-pickup").value.trim();
    var drop = document.getElementById("bc-drop").value.trim();
    var cabSelect = document.getElementById("bc-cabtype");
    var cab = cabSelect.options[cabSelect.selectedIndex].text;
    var date = document.getElementById("bc-date").value;
    var time = document.getElementById("bc-time").value;

    if (!name || !pickup || !drop) {
      alert(I18N[currentLang].alert_required);
      return;
    }

    openWhatsApp(I18N[currentLang].book_lines({
      name: name, type: bookingType, pickup: pickup, drop: drop, cab: cab, date: date, time: time
    }));
  });
})();
