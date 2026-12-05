(function () {
  var DATA = window.BC_DATA;
  var esc = (window.BC_UTIL && window.BC_UTIL.escapeHtml) || function (s) { return String(s || ""); };
  if (!DATA) return;

  var STORAGE_KEY = "bandikuicabs_bookings_v4";
  var state = {
    rideMode: "instant",
    tripType: "sameday",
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
  var elTrainWrap = document.getElementById("bk-train-wrap");
  var elTrain = document.getElementById("bk-train");
  var elDest = document.getElementById("bk-dest");
  var elDestList = document.getElementById("bk-dest-options");
  var elDateRow = document.getElementById("bk-schedule-fields");
  var elDate = document.getElementById("bk-date");
  var elTimeHour = document.getElementById("bk-hour");
  var elTimeMin = document.getElementById("bk-min");
  var elTimeAmpm = document.getElementById("bk-ampm");
  var elWaitWrap = document.getElementById("bk-wait-wrap");
  var elWait = document.getElementById("bk-wait");
  var elReturnWrap = document.getElementById("bk-return-wrap");
  var elReturnDate = document.getElementById("bk-return-date");
  var elPax = document.getElementById("bk-pax");
  var elBags = document.getElementById("bk-bags");
  var elNotes = document.getElementById("bk-notes");
  var elFleetGrid = document.getElementById("bk-fleet-grid");
  var elPaxHint = document.getElementById("bk-pax-hint");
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
  if (elDate) { elDate.min = today; elDate.value = today; }
  if (elReturnDate) { elReturnDate.min = today; elReturnDate.value = today; }

  // Pickup quick presets
  document.querySelectorAll("[data-pickup-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      elPickup.value = btn.getAttribute("data-pickup-preset");
      toggleTrainField();
    });
  });

  function toggleTrainField() {
    var p = (elPickup.value || "").toLowerCase();
    var isStation = p.includes("station") || p.includes("junction") || p.includes("platform");
    if (elTrainWrap) elTrainWrap.style.display = isStation ? "block" : "none";
  }
  elPickup.addEventListener("input", toggleTrainField);
  toggleTrainField();

  function recommendedCabForPax(paxCount) {
    if (paxCount >= 8) return "tempo";
    if (paxCount >= 5) return "suv";
    return null;
  }

  function renderFleetChoices() {
    var paxCount = parseInt(elPax.value || "2", 10) || 2;
    var recId = recommendedCabForPax(paxCount);

    if (recId === "tempo" && state.cabId !== "tempo") state.cabId = "tempo";
    else if (recId === "suv" && (state.cabId === "hatchback" || state.cabId === "sedan")) state.cabId = "suv";

    if (elPaxHint) {
      if (paxCount >= 8) elPaxHint.textContent = "8+ passengers: Tempo Traveller automatically recommended for comfortable seating.";
      else if (paxCount >= 5) elPaxHint.textContent = "5–7 passengers: 7-Seater SUV (Ertiga / Innova) recommended.";
      else elPaxHint.textContent = "";
    }

    elFleetGrid.innerHTML = DATA.fleet.map(function (f) {
      var rate = state.ac ? f.acRate : f.nonAcRate;
      var sel = state.cabId === f.id ? "selected" : "";
      var tooSmall = paxCount > f.maxPax;
      var badge = f.id === recId ? '<span class="bc-rec-pill">Best Fit</span>' : "";
      return (
        '<button type="button" class="bc-choice-card ' + sel + '" data-cab="' + esc(f.id) + '" style="' + (tooSmall ? "opacity:0.55;" : "") + '">' +
          '<strong>' + esc(f.shortName) + badge + '</strong>' +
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

  elPax.addEventListener("change", function () {
    renderFleetChoices();
    updateFareSummary();
  });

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

    var tripLabel = state.tripType === "oneway" ? "One-Way Drop" : (state.tripType === "multiday" ? "Multi-Day Outstation" : "Same-Day Return");

    if (km > 0) {
      var mult = state.tripType === "oneway" ? 1 : 2;
      var total = Math.max(cab.minFare, km * mult * rate);
      elEstFare.textContent = "Rs." + total.toLocaleString("en-IN");
      elEstNote.textContent = (km * mult) + " km (" + tripLabel + ") @ Rs." + rate + "/km • Zero advance needed";
      return total;
    }

    elEstFare.textContent = "Rs." + rate + "/km";
    elEstNote.textContent = "Custom destination (" + tripLabel + ") • Exact quote on WhatsApp";
    return 0;
  }

  function syncTripControls() {
    elWaitWrap.style.display = state.tripType === "sameday" ? "block" : "none";
    elReturnWrap.style.display = state.tripType === "multiday" ? "block" : "none";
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
      syncTripControls();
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
    var lines = [
      "*BANDIKUICABS BOOKING (" + b.id + ")*",
      "",
      "Name: " + b.name,
      "WhatsApp / Phone: " + b.phone,
      "Pickup: " + b.pickup
    ];
    if (b.train) lines.push("Train No.: " + b.train);
    lines.push("Destination: " + b.destination);
    lines.push("Pickup Time: " + b.schedule);
    lines.push("Trip Type: " + b.tripLabel);
    if (b.waiting) lines.push("Waiting Duration: " + b.waiting);
    if (b.returnDate) lines.push("Return Date: " + b.returnDate);
    lines.push("Vehicle: " + b.cabName + " (" + (b.ac ? "AC" : "Non-AC") + ")");
    lines.push("Passengers: " + b.passengers + " | Luggage: " + b.bags);
    lines.push("Estimated Fare: " + b.fareText);
    if (b.notes) lines.push("Special Notes: " + b.notes);
    lines.push("", "Please confirm cab availability & driver details on WhatsApp.");
    return lines.join("\n");
  }

  elForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = elName.value.trim().slice(0, 60);
    var phone = elPhone.value.replace(/\D/g, "").slice(-10);
    var pickup = elPickup.value.trim().slice(0, 120);
    var dest = elDest.value.trim().slice(0, 120);

    if (!name || !/^[6-9]\d{9}$/.test(phone) || !pickup || !dest) {
      alert("Please enter your name, a valid 10-digit WhatsApp/mobile number, pickup point, and destination.");
      return;
    }

    var cab = DATA.fleet.find(function (f) { return f.id === state.cabId; }) || DATA.fleet[1];
    var est = updateFareSummary();
    var id = "BC-" + Math.floor(1000 + Math.random() * 9000);
    var timeLabel = (elTimeHour.value || "08") + ":" + (elTimeMin.value || "00") + " " + (elTimeAmpm.value || "AM");
    var scheduleStr = state.rideMode === "scheduled"
      ? ((elDate.value || today) + " at " + timeLabel)
      : "Urgent Pickup (10–15 mins)";

    var tripLabel = state.tripType === "oneway"
      ? "One-Way Drop"
      : (state.tripType === "multiday" ? "Multi-Day Outstation" : "Same-Day Return");

    var booking = {
      id: id,
      name: name,
      phone: phone,
      pickup: pickup,
      train: (elTrain && elTrainWrap.style.display !== "none") ? elTrain.value.trim().slice(0, 50) : "",
      destination: dest,
      rideMode: state.rideMode,
      schedule: scheduleStr,
      tripType: state.tripType,
      tripLabel: tripLabel,
      waiting: state.tripType === "sameday" ? elWait.value : "",
      returnDate: state.tripType === "multiday" ? elReturnDate.value : "",
      cabId: cab.id,
      cabName: cab.shortName,
      ac: state.ac,
      passengers: elPax.value,
      bags: elBags ? elBags.value : "Normal",
      notes: (elNotes.value || "").trim().slice(0, 140),
      fareText: est ? ("Rs." + est.toLocaleString("en-IN")) : elEstFare.textContent + " (Quote)",
      status: "Sent to WhatsApp",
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
        '<div class="bc-callout">No saved slips found on this device' +
        (filterPhone ? " for " + esc(filterPhone) : "") +
        '. Book above or message directly on <a href="https://wa.me/' + DATA.whatsapp + '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">WhatsApp (+91 75976 92374)</a>.</div>';
      return;
    }

    elTrackResults.innerHTML = matches.map(function (b) {
      var waUrl = "https://wa.me/" + DATA.whatsapp + "?text=" + encodeURIComponent("Namaste BandikuiCabs, checking update for booking " + b.id + " (" + b.pickup + " -> " + b.destination + ").");
      return (
        '<div class="bc-booking-slip">' +
          '<div class="bc-slip-head">' +
            '<strong>' + esc(b.pickup) + ' &rarr; ' + esc(b.destination) + '</strong>' +
            '<span class="bc-slip-id">' + esc(b.id) + '</span>' +
          '</div>' +
          '<div style="font-size:13.5px;color:#334155;margin-bottom:12px;">' +
            '<div><strong>Vehicle:</strong> ' + esc(b.cabName) + ' (' + (b.ac ? 'AC' : 'Non-AC') + ') &bull; <strong>Trip:</strong> ' + esc(b.tripLabel || "Round") + '</div>' +
            '<div><strong>Schedule:</strong> ' + esc(b.schedule) + ' &bull; <strong>Est. Fare:</strong> ' + esc(b.fareText) + '</div>' +
            '<div><strong>Saved:</strong> ' + esc(b.createdAt) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
            '<a class="bc-btn bc-btn-wa" href="' + waUrl + '" target="_blank" rel="noopener noreferrer" style="padding:9px 16px;font-size:13px;">WhatsApp Status / Edit</a>' +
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
  if (params.get("pickup")) { elPickup.value = params.get("pickup").trim().slice(0, 120); toggleTrainField(); }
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
  syncTripControls();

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
