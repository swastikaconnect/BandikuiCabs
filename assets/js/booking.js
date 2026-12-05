(function () {
  var DATA = window.BC_DATA;
  var esc = (window.BC_UTIL && window.BC_UTIL.escapeHtml) || function (s) { return String(s || ""); };
  if (!DATA) return;

  var STORAGE_KEY = "bandikuicabs_bookings_v3";
  var state = {
    rideMode: "instant",
    tripType: "round",
    cabId: "sedan",
    ac: true,
    destKm: 0
  };

  var elTabNew = document.getElementById("tab-btn-new");
  var elTabTrack = document.getElementById("tab-btn-track");
  var elPanelNew = document.getElementById("panel-new");
  var elPanelTrack = document.getElementById("panel-track");

  var elName = document.getElementById("bk-name");
  var elPhone = document.getElementById("bk-phone");
  var elPickup = document.getElementById("bk-pickup");
  var elDest = document.getElementById("bk-dest");
  var elDestList = document.getElementById("bk-dest-options");
  var elDateRow = document.getElementById("bk-schedule-fields");
  var elDate = document.getElementById("bk-date");
  var elTime = document.getElementById("bk-time");
  var elPax = document.getElementById("bk-pax");
  var elNotes = document.getElementById("bk-notes");
  var elFleetGrid = document.getElementById("bk-fleet-grid");
  var elEstFare = document.getElementById("bk-est-fare");
  var elEstNote = document.getElementById("bk-est-note");
  var elForm = document.getElementById("bk-booking-form");
  var elConfirmModal = document.getElementById("bk-confirmed-box");

  var elTrackPhone = document.getElementById("bk-track-phone");
  var elTrackBtn = document.getElementById("bk-track-btn");
  var elTrackResults = document.getElementById("bk-track-results");

  function switchTab(tab) {
    var isTrack = tab === "track";
    elTabNew.classList.toggle("active", !isTrack);
    elTabTrack.classList.toggle("active", isTrack);
    elPanelNew.style.display = isTrack ? "none" : "block";
    elPanelTrack.style.display = isTrack ? "block" : "none";
    if (isTrack) renderTrackedBookings();
  }

  elTabNew.addEventListener("click", function () { switchTab("new"); });
  elTabTrack.addEventListener("click", function () { switchTab("track"); });

  DATA.destinations.forEach(function (d) {
    var opt = document.createElement("option");
    opt.value = d.name;
    elDestList.appendChild(opt);
  });

  var today = new Date().toISOString().split("T")[0];
  if (elDate) {
    elDate.min = today;
    elDate.value = today;
  }

  function renderFleetChoices() {
    elFleetGrid.innerHTML = DATA.fleet.map(function (f) {
      var rate = state.ac ? f.acRate : f.nonAcRate;
      var sel = state.cabId === f.id ? "selected" : "";
      return (
        '<button type="button" class="bc-choice-card ' + sel + '" data-cab="' + esc(f.id) + '">' +
          '<strong>' + esc(f.shortName) + '</strong>' +
          '<span>' + esc(f.seats) + ' &bull; Rs.' + rate + '/km</span>' +
        '</button>'
      );
    }).join("");

    elFleetGrid.querySelectorAll("[data-cab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.cabId = btn.getAttribute("data-cab");
        renderFleetChoices();
        updateFareSummary();
      });
    });
  }

  function resolveDestinationKm(val) {
    var q = (val || "").trim().toLowerCase();
    var found = DATA.destinations.find(function (d) {
      return d.id === q || d.name.toLowerCase() === q || (d.name.toLowerCase().includes(q) && q.length >= 4);
    });
    return found ? found.km : 0;
  }

  function updateFareSummary() {
    var cab = DATA.fleet.find(function (f) { return f.id === state.cabId; }) || DATA.fleet[1];
    var rate = state.ac ? cab.acRate : cab.nonAcRate;
    var km = resolveDestinationKm(elDest.value);
    state.destKm = km;

    if (km > 0) {
      var mult = state.tripType === "round" ? 2 : 1;
      var total = Math.max(cab.minFare, km * mult * rate);
      elEstFare.textContent = "Rs." + total.toLocaleString("en-IN");
      elEstNote.textContent = (km * mult) + " km (" + (state.tripType === "round" ? "Round Trip" : "One Way") + ") @ Rs." + rate + "/km • Negotiable with driver";
      return total;
    }

    elEstFare.textContent = "Rs." + rate + "/km";
    elEstNote.textContent = "Custom destination • Exact fare confirmed directly on WhatsApp";
    return 0;
  }

  document.querySelectorAll("[data-ride-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.rideMode = btn.getAttribute("data-ride-mode");
      document.querySelectorAll("[data-ride-mode]").forEach(function (b) { b.classList.toggle("selected", b === btn); });
      elDateRow.style.display = state.rideMode === "scheduled" ? "grid" : "none";
    });
  });

  document.querySelectorAll("[data-trip-type]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.tripType = btn.getAttribute("data-trip-type");
      document.querySelectorAll("[data-trip-type]").forEach(function (b) { b.classList.toggle("selected", b === btn); });
      updateFareSummary();
    });
  });

  document.querySelectorAll("[data-ac-pref]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.ac = btn.getAttribute("data-ac-pref") === "ac";
      document.querySelectorAll("[data-ac-pref]").forEach(function (b) { b.classList.toggle("selected", b === btn); });
      renderFleetChoices();
      updateFareSummary();
    });
  });

  elDest.addEventListener("input", updateFareSummary);

  function loadBookings() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function saveBookings(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function formatWhatsAppSlip(b) {
    return (
      "*BANDIKUICABS BOOKING REQUEST (" + b.id + ")*\n\n" +
      "Passenger: " + b.name + "\n" +
      "Phone: " + b.phone + "\n" +
      "Pickup: " + b.pickup + "\n" +
      "Drop: " + b.destination + "\n" +
      "Ride Type: " + (b.rideMode === "instant" ? "Instant (10-Min Pickup)" : "Scheduled: " + b.schedule) + "\n" +
      "Trip: " + (b.tripType === "round" ? "Round Trip" : "One Way") + "\n" +
      "Vehicle: " + b.cabName + " (" + (b.ac ? "AC" : "Non-AC") + ")\n" +
      "Passengers: " + b.passengers + "\n" +
      "Estimated Fare: " + b.fareText +
      (b.notes ? "\nNotes: " + b.notes : "") +
      "\n\nPlease confirm cab & driver availability."
    );
  }

  elForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = elName.value.trim().slice(0, 60);
    var phone = elPhone.value.replace(/\D/g, "").slice(-10);
    var pickup = elPickup.value.trim().slice(0, 120);
    var dest = elDest.value.trim().slice(0, 120);

    if (!name || !/^[6-9]\d{9}$/.test(phone) || !pickup || !dest) {
      alert("Please enter your name, a valid 10-digit Indian mobile number, pickup, and destination.");
      return;
    }

    var cab = DATA.fleet.find(function (f) { return f.id === state.cabId; }) || DATA.fleet[1];
    var est = updateFareSummary();
    var id = "BC-" + Math.floor(1000 + Math.random() * 9000);
    var scheduleStr = state.rideMode === "scheduled"
      ? ((elDate.value || today) + " at " + (elTime.value || "09:00"))
      : "Instant (Within 10 mins)";

    var paxVal = Math.max(1, Math.min(17, parseInt(elPax.value || "2", 10) || 2));

    var booking = {
      id: id,
      name: name,
      phone: phone,
      pickup: pickup,
      destination: dest,
      rideMode: state.rideMode,
      schedule: scheduleStr,
      tripType: state.tripType,
      cabId: cab.id,
      cabName: cab.shortName,
      ac: state.ac,
      passengers: String(paxVal),
      notes: (elNotes.value || "").trim().slice(0, 140),
      fareText: est ? ("Rs." + est.toLocaleString("en-IN")) : elEstFare.textContent + " (Quote)",
      status: "Requested via WhatsApp",
      createdAt: new Date().toLocaleString("en-IN")
    };

    var list = loadBookings();
    list.unshift(booking);
    saveBookings(list.slice(0, 20));
    try { localStorage.setItem("bc_last_phone", phone); } catch (e2) {}
    if (elTrackPhone) elTrackPhone.value = phone;

    var waUrl = "https://wa.me/" + DATA.whatsapp + "?text=" + encodeURIComponent(formatWhatsAppSlip(booking));
    document.getElementById("bk-ref-code").textContent = id;
    document.getElementById("bk-wa-send-btn").href = waUrl;
    elConfirmModal.style.display = "block";
    elConfirmModal.scrollIntoView({ behavior: "smooth", block: "nearest" });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  function renderTrackedBookings() {
    var filterPhone = (elTrackPhone.value || "").replace(/\D/g, "").slice(-10);
    var list = loadBookings();
    var matches = filterPhone ? list.filter(function (b) { return b.phone === filterPhone; }) : list;

    if (!matches.length) {
      elTrackResults.innerHTML =
        '<div class="bc-callout">No bookings saved on this device' +
        (filterPhone ? " for " + esc(filterPhone) : "") +
        '. Submit a booking or message us directly on <a href="https://wa.me/' + DATA.whatsapp + '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">WhatsApp (+91 75976 92374)</a>.</div>';
      return;
    }

    elTrackResults.innerHTML = matches.map(function (b) {
      var waUrl = "https://wa.me/" + DATA.whatsapp + "?text=" + encodeURIComponent("Hi BandikuiCabs, checking status for my booking " + b.id + " (" + b.pickup + " -> " + b.destination + ").");
      return (
        '<div class="bc-booking-slip">' +
          '<div class="bc-slip-head">' +
            '<strong>' + esc(b.pickup) + ' &rarr; ' + esc(b.destination) + '</strong>' +
            '<span class="bc-slip-id">' + esc(b.id) + '</span>' +
          '</div>' +
          '<div style="font-size:13.5px;color:#475569;margin-bottom:12px;">' +
            '<div><strong>Vehicle:</strong> ' + esc(b.cabName) + ' (' + (b.ac ? 'AC' : 'Non-AC') + ') &bull; <strong>Est. Fare:</strong> ' + esc(b.fareText) + '</div>' +
            '<div><strong>Schedule:</strong> ' + esc(b.schedule) + ' &bull; <strong>Status:</strong> ' + esc(b.status) + '</div>' +
            '<div><strong>Booked:</strong> ' + esc(b.createdAt) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
            '<a class="bc-btn bc-btn-dark" href="tel:+91' + DATA.phoneRaw + '" style="padding:9px 16px;font-size:13px;">Call Dispatch</a>' +
            '<a class="bc-btn bc-btn-wa" href="' + waUrl + '" target="_blank" rel="noopener noreferrer" style="padding:9px 16px;font-size:13px;">WhatsApp Update</a>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  if (elTrackBtn) elTrackBtn.addEventListener("click", renderTrackedBookings);

  var params = new URLSearchParams(window.location.search);
  var pDest = params.get("dest") || params.get("to");
  if (pDest) {
    var cleaned = pDest.replace(/^Bandikui to\s+/i, "").trim().slice(0, 120);
    var match = DATA.destinations.find(function (d) {
      return d.id === cleaned.toLowerCase() || d.name.toLowerCase().includes(cleaned.toLowerCase());
    });
    elDest.value = match ? match.name : cleaned;
  }
  if (params.get("pickup")) elPickup.value = params.get("pickup").trim().slice(0, 120);
  if (params.get("cab") && DATA.fleet.some(function (f) { return f.id === params.get("cab"); })) {
    state.cabId = params.get("cab");
  }
  if (params.get("ac") === "nonac") state.ac = false;
  if (params.get("trip") === "oneway") state.tripType = "oneway";
  if (params.get("bookingType") === "scheduled") state.rideMode = "scheduled";

  document.querySelectorAll("[data-ride-mode]").forEach(function (b) {
    b.classList.toggle("selected", b.getAttribute("data-ride-mode") === state.rideMode);
  });
  elDateRow.style.display = state.rideMode === "scheduled" ? "grid" : "none";
  document.querySelectorAll("[data-trip-type]").forEach(function (b) {
    b.classList.toggle("selected", b.getAttribute("data-trip-type") === state.tripType);
  });
  document.querySelectorAll("[data-ac-pref]").forEach(function (b) {
    b.classList.toggle("selected", (b.getAttribute("data-ac-pref") === "ac") === state.ac);
  });

  try {
    var lastPhone = localStorage.getItem("bc_last_phone");
    if (lastPhone && elTrackPhone) elTrackPhone.value = lastPhone;
  } catch (e3) {}

  renderFleetChoices();
  updateFareSummary();

  if (window.location.hash === "#track") {
    switchTab("track");
  }
})();
