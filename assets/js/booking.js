(function () {
  var DATA = window.BC_DATA;
  var sb = window.BC_SB;
  var esc = (window.BC_UTIL && window.BC_UTIL.escapeHtml) || function (s) { return String(s || ""); };
  if (!DATA) return;

  var STORAGE_KEY = "bandikuicabs_bookings_v5";
  var state = {
    rideMode: "instant",
    tripType: "sameday",
    cabId: "sedan",
    selectedVehicleId: null,
    ac: true,
    destKm: 0,
    pkgKm: 0,
    places: DATA.destinations.slice(),
    vehicles: []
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
  var elDriverGrid = document.getElementById("bk-driver-grid");
  var elPaxHint = document.getElementById("bk-pax-hint");
  var elEstFare = document.getElementById("bk-est-fare");
  var elEstNote = document.getElementById("bk-est-note");
  var elSumRoute = document.getElementById("bk-sum-route");
  var elSumVehicle = document.getElementById("bk-sum-vehicle");
  var elSumTiming = document.getElementById("bk-sum-timing");
  var elForm = document.getElementById("bk-booking-form");
  var elSubmitBtn = document.getElementById("bk-submit-btn");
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

  function populateDestinationsDatalist() {
    elDestList.innerHTML = "";
    state.places.forEach(function (d) {
      var opt = document.createElement("option");
      opt.value = d.name;
      elDestList.appendChild(opt);
    });
  }
  populateDestinationsDatalist();

  var today = new Date().toISOString().split("T")[0];
  if (elDate) { elDate.min = today; elDate.value = today; }
  if (elReturnDate) { elReturnDate.min = today; elReturnDate.value = today; }

  document.querySelectorAll("[data-pickup-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      elPickup.value = btn.getAttribute("data-pickup-preset");
      toggleTrainField();
      updateFareSummary();
    });
  });

  function toggleTrainField() {
    var p = (elPickup.value || "").toLowerCase();
    var isStation = p.includes("station") || p.includes("junction") || p.includes("platform");
    if (elTrainWrap) elTrainWrap.style.display = isStation ? "block" : "none";
  }
  elPickup.addEventListener("input", function () { toggleTrainField(); updateFareSummary(); });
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
      if (paxCount >= 8) elPaxHint.textContent = "8+ passengers: Tempo Traveller automatically recommended.";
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
        state.selectedVehicleId = null;
        renderFleetChoices();
        renderDriverChoices();
        updateFareSummary();
      });
    });
  }

  function renderDriverChoices() {
    if (!elDriverGrid) return;
    if (!state.vehicles.length) {
      elDriverGrid.innerHTML = '<div style="font-size:13px;color:#64748b;">Auto-assigning nearest verified BandikuiCabs driver on WhatsApp (+91 75976 92374).</div>';
      return;
    }

    var sorted = state.vehicles.slice().sort(function (a, b) {
      if (a.available !== b.available) return a.available ? -1 : 1;
      return (b.rating || 0) - (a.rating || 0);
    });

    var anySel = state.selectedVehicleId === null ? "selected" : "";
    var html =
      '<button type="button" class="bc-choice-card ' + anySel + '" data-driver-id="auto">' +
        '<strong>Auto-Assign Best Driver <span class="bc-rec-pill">Fastest</span></strong>' +
        '<span>Direct WhatsApp Dispatch (+91 75976 92374)</span>' +
      '</button>';

    html += sorted.map(function (v) {
      var sel = state.selectedVehicleId === v.id ? "selected" : "";
      var useAc = state.ac && v.has_ac && v.ac_km > 0;
      var rate = useAc ? v.ac_km : v.base_km;
      var statusBadge = v.available
        ? '<span style="color:#16a34a;font-weight:800;">&bull; Online</span>'
        : '<span style="color:#d97706;font-weight:700;">&bull; Schedule / Request</span>';
      return (
        '<button type="button" class="bc-choice-card ' + sel + '" data-driver-id="' + v.id + '">' +
          '<strong>' + esc(v.driver) + ' (' + esc(v.model) + ')</strong>' +
          '<span>' + esc(v.seats) + ' seats &bull; Rs.' + rate + '/km &bull; &#9733; ' + esc(v.rating || 4.8) + ' ' + statusBadge + '</span>' +
        '</button>'
      );
    }).join("");

    elDriverGrid.innerHTML = html;
    elDriverGrid.querySelectorAll("[data-driver-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var raw = btn.getAttribute("data-driver-id");
        state.selectedVehicleId = raw === "auto" ? null : Number(raw);
        renderDriverChoices();
        updateFareSummary();
      });
    });
  }

  elPax.addEventListener("change", function () {
    renderFleetChoices();
    updateFareSummary();
  });

  function resolveDestinationKm(val) {
    if (state.pkgKm > 0) return state.pkgKm;
    var q = (val || "").trim().toLowerCase();
    var found = state.places.find(function (d) {
      return String(d.id).toLowerCase() === q ||
        d.name.toLowerCase() === q ||
        (d.name.toLowerCase().includes(q) && q.length >= 4);
    });
    return found ? (found.km || 0) : 0;
  }

  function activeRateAndCab() {
    if (state.selectedVehicleId !== null) {
      var v = state.vehicles.find(function (x) { return x.id === state.selectedVehicleId; });
      if (v) {
        var useAc = state.ac && v.has_ac && v.ac_km > 0;
        return { name: v.model, rate: useAc ? v.ac_km : v.base_km, minFare: 300, driver: v };
      }
    }
    var cab = DATA.fleet.find(function (f) { return f.id === state.cabId; }) || DATA.fleet[1];
    return { name: cab.shortName, rate: state.ac ? cab.acRate : cab.nonAcRate, minFare: cab.minFare, driver: null };
  }

  function updateFareSummary() {
    var info = activeRateAndCab();
    var km = resolveDestinationKm(elDest.value);
    state.destKm = km;

    var tripLabel = state.tripType === "oneway" ? "One-Way Drop" : (state.tripType === "multiday" ? "Multi-Day Outstation" : "Same-Day Return");
    if (elSumRoute) elSumRoute.textContent = (elPickup.value || "Bandikui") + " → " + (elDest.value || "Choose Destination");
    if (elSumVehicle) elSumVehicle.textContent = info.name + " (" + (state.ac ? "AC" : "Non-AC") + ")" + (info.driver ? " • " + info.driver.driver : "");
    if (elSumTiming) elSumTiming.textContent = (state.rideMode === "instant" ? "Urgent (10–15 min)" : "Scheduled") + " • " + tripLabel;

    if (km > 0) {
      var mult = state.pkgKm > 0 ? 1 : (state.tripType === "oneway" ? 1 : 2);
      var total = Math.max(info.minFare, km * mult * info.rate);
      elEstFare.textContent = "Rs." + total.toLocaleString("en-IN");
      elEstNote.textContent = (km * mult) + " km (" + tripLabel + ") @ Rs." + info.rate + "/km • Zero advance needed";
      return total;
    }

    elEstFare.textContent = "Rs." + info.rate + "/km";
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
      updateFareSummary();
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
      document.querySelectorAll("[data-ac-pref]").forEach(function (b) { b.classList.toggle("selected", (b.getAttribute("data-ac-pref") === "ac") === state.ac); });
      renderFleetChoices();
      renderDriverChoices();
      updateFareSummary();
    });
  });

  elDest.addEventListener("input", function () { state.pkgKm = 0; updateFareSummary(); });

  function loadLocalBookings() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }

  function saveLocalBookings(list) {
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
    if (b.driverName && b.driverName !== "Auto-Assign") lines.push("Preferred Driver: " + b.driverName);
    lines.push("Passengers: " + b.passengers + " | Luggage: " + b.bags);
    lines.push("Estimated Fare: " + b.fareText);
    if (b.notes) lines.push("Special Notes: " + b.notes);
    lines.push("", "Please confirm cab availability & driver details on WhatsApp.");
    return lines.join("\n");
  }

  elForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    var name = elName.value.trim().slice(0, 60);
    var phone = elPhone.value.replace(/\D/g, "").slice(-10);
    var pickup = elPickup.value.trim().slice(0, 120);
    var dest = elDest.value.trim().slice(0, 120);

    if (!name || !/^[6-9]\d{9}$/.test(phone) || !pickup || !dest) {
      alert("Please enter your name, a valid 10-digit WhatsApp/mobile number, pickup point, and destination.");
      return;
    }

    var origBtn = elSubmitBtn.innerHTML;
    elSubmitBtn.disabled = true;
    elSubmitBtn.textContent = "Saving Booking...";

    var info = activeRateAndCab();
    var est = updateFareSummary();
    var timeLabel = (elTimeHour.value || "08") + ":" + (elTimeMin.value || "00") + " " + (elTimeAmpm.value || "AM");
    var scheduleStr = state.rideMode === "scheduled"
      ? ((elDate.value || today) + " at " + timeLabel)
      : "Instant Pickup Requested";

    var tripLabel = state.tripType === "oneway"
      ? "One-Way Drop"
      : (state.tripType === "multiday" ? "Multi-Day Outstation" : "Same-Day Return");

    var pickedDriver = info.driver || (state.vehicles[0] || null);
    var refId = "BC-" + Math.floor(1000 + Math.random() * 9000);

    if (sb) {
      try {
        var countCheck = await sb.from("bookings").select("id", { count: "exact", head: true })
          .eq("customer_phone", phone)
          .neq("status", "cancelled");

        if (!countCheck.error && typeof countCheck.count === "number" && countCheck.count >= 5) {
          elSubmitBtn.disabled = false;
          elSubmitBtn.innerHTML = origBtn;
          alert("You already have 5 active bookings on this number. Please check 'Track My Booking' tab.");
          return;
        }

        var payload = {
          customer_name: name,
          customer_phone: phone,
          pickup: pickup,
          destination: dest,
          vehicle_id: pickedDriver ? pickedDriver.id : 1,
          driver_name: pickedDriver ? pickedDriver.driver : "BandikuiCabs Dispatch",
          driver_phone: DATA.phoneRaw,
          vehicle_model: info.name,
          passengers: Math.max(1, parseInt(elPax.value || "2", 10) || 2),
          trip_type: state.rideMode === "instant" ? "instant" : "schedule",
          ac_preference: state.ac,
          travel_datetime: scheduleStr + " (" + tripLabel + ")",
          estimated_fare: est || 0,
          status: "pending"
        };

        var ins = await sb.from("bookings").insert([payload]).select();
        if (!ins.error && ins.data && ins.data[0] && ins.data[0].id) {
          refId = "#" + ins.data[0].id;
        }
      } catch (err) {
        console.warn("Supabase save fallback to local:", err);
      }
    }

    var booking = {
      id: refId,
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
      cabName: info.name,
      driverName: info.driver ? info.driver.driver : "Auto-Assign",
      ac: state.ac,
      passengers: elPax.value,
      bags: elBags ? elBags.value : "Normal",
      notes: (elNotes.value || "").trim().slice(0, 140),
      fareText: est ? ("Rs." + est.toLocaleString("en-IN")) : elEstFare.textContent + " (Quote)",
      status: "pending",
      createdAt: new Date().toLocaleString("en-IN")
    };

    var list = loadLocalBookings();
    list.unshift(booking);
    saveLocalBookings(list.slice(0, 20));
    try { localStorage.setItem("bc_last_phone", phone); } catch (e2) {}
    if (elTrackPhone) elTrackPhone.value = phone;

    elSubmitBtn.disabled = false;
    elSubmitBtn.innerHTML = origBtn;

    var waUrl = "https://wa.me/" + DATA.whatsapp + "?text=" + encodeURIComponent(formatWhatsAppSlip(booking));
    document.getElementById("bk-ref-code").textContent = refId;
    document.getElementById("bk-wa-send-btn").href = waUrl;
    elConfirmModal.style.display = "block";
    elConfirmModal.scrollIntoView({ behavior: "smooth", block: "nearest" });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  window.bcSaveFinalFare = async function (bookingId) {
    if (!sb) return;
    var input = document.getElementById("bk-fare-input-" + bookingId);
    var val = input ? parseInt(input.value.trim(), 10) : 0;
    if (!val || val <= 0) {
      alert("Please enter a valid fare amount.");
      return;
    }
    var res = await sb.from("bookings").update({ final_fare: val }).eq("id", bookingId);
    if (res.error) {
      alert("Could not save fare online: " + res.error.message);
      return;
    }
    renderTrackedBookings();
  };

  async function renderTrackedBookings() {
    var filterPhone = (elTrackPhone.value || "").replace(/\D/g, "").slice(-10);
    elTrackResults.innerHTML = '<div style="padding:20px;text-align:center;color:#64748b;">Loading bookings...</div>';

    if (sb && filterPhone.length === 10) {
      try {
        var res = await sb.from("bookings").select("*").eq("customer_phone", filterPhone).order("created_at", { ascending: false });
        if (!res.error && res.data && res.data.length) {
          elTrackResults.innerHTML = res.data.map(function (x) {
            var statusColor = x.status === "confirmed" ? "#16a34a" : (x.status === "cancelled" ? "#e11d48" : "#2563eb");
            var waMsg = "Namaste BandikuiCabs, checking status for Booking #" + x.id + " (" + x.pickup + " to " + x.destination + ").";
            var waUrl = "https://wa.me/" + DATA.whatsapp + "?text=" + encodeURIComponent(waMsg);
            var fareLockHtml = x.final_fare
              ? '<div style="margin-top:8px;font-size:13px;color:#16a34a;font-weight:700;">Agreed Final Fare Locked: Rs.' + Number(x.final_fare).toLocaleString("en-IN") + '</div>'
              : (x.status !== "cancelled"
                  ? '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">' +
                      '<input type="number" id="bk-fare-input-' + x.id + '" class="bc-input" placeholder="Lock agreed fare (Rs.)" style="max-width:190px;padding:8px 10px;" />' +
                      '<button type="button" class="bc-btn bc-btn-cobalt" onclick="bcSaveFinalFare(' + x.id + ')" style="padding:8px 14px;font-size:13px;">Save Agreed Fare</button>' +
                    '</div>'
                  : "");

            return (
              '<div class="bc-booking-slip">' +
                '<div class="bc-slip-head">' +
                  '<strong>' + esc(x.pickup) + ' &rarr; ' + esc(x.destination) + '</strong>' +
                  '<span class="bc-slip-id">#' + esc(x.id) + ' &bull; <span style="color:' + statusColor + ';text-transform:uppercase;">' + esc(x.status) + '</span></span>' +
                '</div>' +
                '<div style="font-size:13.5px;color:#334155;margin-bottom:10px;">' +
                  '<div><strong>Driver / Vehicle:</strong> ' + esc(x.driver_name) + ' &bull; ' + esc(x.vehicle_model) + ' (' + (x.ac_preference ? 'AC' : 'Non-AC') + ')</div>' +
                  '<div><strong>Schedule:</strong> ' + esc(x.travel_datetime) + ' &bull; <strong>Est. Fare:</strong> ' + (x.estimated_fare ? 'Rs.' + Number(x.estimated_fare).toLocaleString("en-IN") : 'Quote') + '</div>' +
                '</div>' +
                '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
                  '<a class="bc-btn bc-btn-wa" href="' + waUrl + '" target="_blank" rel="noopener noreferrer" style="padding:8px 15px;font-size:13px;">WhatsApp Update</a>' +
                '</div>' +
                fareLockHtml +
              '</div>'
            );
          }).join("");
          return;
        }
      } catch (e) {
        console.warn("Supabase track fallback:", e);
      }
    }

    var list = loadLocalBookings();
    var matches = filterPhone ? list.filter(function (b) { return b.phone === filterPhone; }) : list;
    if (!matches.length) {
      elTrackResults.innerHTML =
        '<div class="bc-callout">No bookings found' +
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
          '<div style="font-size:13.5px;color:#334155;margin-bottom:10px;">' +
            '<div><strong>Vehicle:</strong> ' + esc(b.cabName) + ' (' + (b.ac ? 'AC' : 'Non-AC') + ') &bull; <strong>Est. Fare:</strong> ' + esc(b.fareText) + '</div>' +
            '<div><strong>Schedule:</strong> ' + esc(b.schedule) + '</div>' +
          '</div>' +
          '<a class="bc-btn bc-btn-wa" href="' + waUrl + '" target="_blank" rel="noopener noreferrer" style="padding:8px 15px;font-size:13px;">WhatsApp Status</a>' +
        '</div>'
      );
    }).join("");
  }

  if (elTrackBtn) elTrackBtn.addEventListener("click", renderTrackedBookings);

  async function initSupabaseData() {
    if (sb) {
      try {
        var res = await Promise.all([
          sb.from("vehicles").select("id,driver,model,year,type,has_ac,seats,base_km,ac_km,available,rating,trips,badge"),
          sb.from("places").select("*").order("name")
        ]);
        if (res[0] && !res[0].error && res[0].data && res[0].data.length) {
          state.vehicles = res[0].data;
          renderDriverChoices();
        }
        if (res[1] && !res[1].error && res[1].data && res[1].data.length) {
          var seen = {};
          var merged = [];
          res[1].data.forEach(function (p) { seen[p.name.toLowerCase()] = true; merged.push(p); });
          DATA.destinations.forEach(function (d) { if (!seen[d.name.toLowerCase()]) merged.push(d); });
          state.places = merged;
          populateDestinationsDatalist();
        }
      } catch (e) {
        console.warn("Using offline catalog fallback:", e);
      }
    }

    var params = new URLSearchParams(window.location.search);
    var pDest = params.get("dest") || params.get("to");
    var pPkgKm = parseInt(params.get("pkgKm") || "0", 10) || 0;
    if (pPkgKm > 0) state.pkgKm = pPkgKm;
    if (pDest) {
      var cleaned = pDest.replace(/^Bandikui to\s+/i, "").trim().slice(0, 120);
      var match = state.places.find(function (d) {
        return String(d.id).toLowerCase() === cleaned.toLowerCase() || d.name.toLowerCase().includes(cleaned.toLowerCase());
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
    renderDriverChoices();
    updateFareSummary();

    if (window.location.hash === "#track") {
      switchTab("track");
    }
  }

  initSupabaseData();
})();
