(function () {
  "use strict";

  var DEFAULT_PIN = "2374";
  var PIN_KEY = "bc_admin_pin_v1";
  var AUTH_KEY = "bc_admin_auth_v1";

  var state = {
    tab: "bookings",
    bookings: [],
    vehicles: [],
    places: [],
    packages: [],
    search: "",
    statusFilter: "all"
  };

  function sb() {
    return window.BC_SB || null;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg, isErr) {
    var el = document.getElementById("adm-toast");
    if (!el) return;
    el.textContent = msg;
    el.style.background = isErr ? "#fef2f2" : "#f0fdf4";
    el.style.color = isErr ? "#b91c1c" : "#15803d";
    el.style.borderColor = isErr ? "#fecaca" : "#bbf7d0";
    el.style.display = "block";
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.style.display = "none";
    }, 3200);
  }

  function getPin() {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN;
  }

  function checkAuth() {
    var gate = document.getElementById("adm-gate");
    var app = document.getElementById("adm-app");
    var authed = sessionStorage.getItem(AUTH_KEY) === "1";
    if (gate) gate.style.display = authed ? "none" : "flex";
    if (app) app.style.display = authed ? "block" : "none";
    if (authed) loadAll();
  }

  async function loadAll() {
    var client = sb();
    if (!client) {
      toast("Supabase client load nahi hua. Internet check karein.", true);
      return;
    }
    var btn = document.getElementById("adm-refresh");
    if (btn) btn.textContent = "Loading...";
    try {
      var [bRes, vRes, pRes, kRes] = await Promise.all([
        client.from("bookings").select("*").order("created_at", { ascending: false }).limit(200),
        client.from("vehicles").select("*").order("id", { ascending: true }),
        client.from("places").select("*").order("name", { ascending: true }),
        client.from("packages").select("*").order("id", { ascending: true })
      ]);
      state.bookings = (bRes && bRes.data) || [];
      state.vehicles = (vRes && vRes.data) || [];
      state.places = (pRes && pRes.data) || [];
      state.packages = (kRes && kRes.data) || [];
      renderStats();
      renderTab();
      toast("Live data synced");
    } catch (err) {
      toast("Sync error: " + (err && err.message ? err.message : "unknown"), true);
    } finally {
      if (btn) btn.textContent = "Refresh Data";
    }
  }

  function renderStats() {
    var total = state.bookings.length;
    var pending = 0, confirmed = 0, completed = 0, rev = 0;
    state.bookings.forEach(function (b) {
      var st = String(b.status || "pending").toLowerCase();
      if (st === "pending") pending++;
      else if (st === "confirmed") confirmed++;
      else if (st === "completed") completed++;
      var f = Number(b.final_fare || b.fare || b.estimated_fare || 0);
      if (st !== "cancelled" && !isNaN(f)) rev += f;
    });
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set("stat-total", total);
    set("stat-pending", pending);
    set("stat-confirmed", confirmed);
    set("stat-completed", completed);
    set("stat-rev", "₹" + rev.toLocaleString("en-IN"));
    set("stat-drivers", state.vehicles.filter(function (v) { return v.available !== false; }).length + "/" + state.vehicles.length);
  }

  function renderTab() {
    ["bookings", "vehicles", "places", "packages"].forEach(function (t) {
      var pane = document.getElementById("pane-" + t);
      var tabBtn = document.querySelector('[data-adm-tab="' + t + '"]');
      if (pane) pane.style.display = state.tab === t ? "block" : "none";
      if (tabBtn) tabBtn.classList.toggle("active", state.tab === t);
    });
    if (state.tab === "bookings") renderBookings();
    else if (state.tab === "vehicles") renderVehicles();
    else if (state.tab === "places") renderPlaces();
    else if (state.tab === "packages") renderPackages();
  }

  function renderBookings() {
    var list = document.getElementById("adm-bookings-list");
    if (!list) return;
    var q = state.search.trim().toLowerCase();
    var filtered = state.bookings.filter(function (b) {
      var st = String(b.status || "pending").toLowerCase();
      if (state.statusFilter !== "all" && st !== state.statusFilter) return false;
      if (!q) return true;
      var hay = [b.id, b.customer_name, b.customer_phone, b.pickup, b.destination, b.driver_name, b.vehicle_name].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      list.innerHTML = '<div class="adm-empty">Koi booking nahi mili.</div>';
      return;
    }

    list.innerHTML = filtered.map(function (b) {
      var st = String(b.status || "pending").toLowerCase();
      var badgeCls = st === "completed" ? "adm-b-ok" : st === "confirmed" ? "adm-b-info" : st === "cancelled" ? "adm-b-err" : "adm-b-warn";
      var phone = String(b.customer_phone || "").replace(/\D/g, "");
      var fare = b.final_fare || b.fare || b.estimated_fare || "";
      var dt = b.created_at ? new Date(b.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
      return (
        '<div class="adm-card" data-bid="' + esc(b.id) + '">' +
          '<div class="adm-card-top">' +
            '<div>' +
              '<strong>' + esc(b.customer_name || "Guest") + '</strong> ' +
              '<span class="adm-muted">#' + esc(b.id) + ' &bull; ' + esc(dt) + '</span>' +
            '</div>' +
            '<span class="adm-badge ' + badgeCls + '">' + esc(st.toUpperCase()) + '</span>' +
          '</div>' +
          '<div class="adm-route">' +
            '<span><b>Pickup:</b> ' + esc(b.pickup || "-") + '</span>' +
            '<span><b>Drop:</b> ' + esc(b.destination || "-") + '</span>' +
          '</div>' +
          '<div class="adm-meta">' +
            '<span><b>Phone:</b> ' + esc(b.customer_phone || "-") + '</span>' +
            '<span><b>Cab:</b> ' + esc(b.vehicle_name || b.vehicle_id || "-") + (b.driver_name ? " (" + esc(b.driver_name) + ")" : "") + '</span>' +
            '<span><b>Trip:</b> ' + esc(b.trip_type || "-") + ' &bull; ' + esc(b.ac_pref || "AC") + '</span>' +
          '</div>' +
          '<div class="adm-actions">' +
            '<select class="adm-sel" data-b-status="' + esc(b.id) + '">' +
              '<option value="pending"' + (st === "pending" ? " selected" : "") + '>Pending</option>' +
              '<option value="confirmed"' + (st === "confirmed" ? " selected" : "") + '>Confirmed</option>' +
              '<option value="completed"' + (st === "completed" ? " selected" : "") + '>Completed</option>' +
              '<option value="cancelled"' + (st === "cancelled" ? " selected" : "") + '>Cancelled</option>' +
            '</select>' +
            '<div class="adm-fare-edit">' +
              '<input type="number" class="adm-inp-sm" data-b-fare-inp="' + esc(b.id) + '" value="' + esc(fare) + '" placeholder="Fare ₹" />' +
              '<button type="button" class="adm-btn-sm" data-b-fare-save="' + esc(b.id) + '">Save ₹</button>' +
            '</div>' +
            (phone ? '<a class="adm-btn-sm adm-btn-call" href="tel:+91' + esc(phone.slice(-10)) + '">Call</a>' : '') +
            (phone ? '<a class="adm-btn-sm adm-btn-wa" href="https://wa.me/91' + esc(phone.slice(-10)) + '" target="_blank" rel="noopener">WhatsApp</a>' : '') +
            '<button type="button" class="adm-btn-sm adm-btn-del" data-b-del="' + esc(b.id) + '">Delete</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderVehicles() {
    var list = document.getElementById("adm-vehicles-list");
    if (!list) return;
    if (!state.vehicles.length) {
      list.innerHTML = '<div class="adm-empty">Koi vehicle/driver nahi mila.</div>';
      return;
    }
    list.innerHTML = state.vehicles.map(function (v) {
      var avail = v.available !== false;
      return (
        '<div class="adm-card">' +
          '<div class="adm-card-top">' +
            '<div><strong>' + esc(v.driver || "Driver") + '</strong> <span class="adm-muted">&bull; ' + esc(v.model || "") + ' (' + esc(v.type || "") + ')</span></div>' +
            '<button type="button" class="adm-btn-sm ' + (avail ? "adm-btn-wa" : "adm-btn-del") + '" data-v-toggle="' + esc(v.id) + '" data-v-avail="' + (avail ? "1" : "0") + '">' +
              (avail ? "Online (Active)" : "Offline") +
            '</button>' +
          '</div>' +
          '<div class="adm-meta">' +
            '<span><b>Seats:</b> ' + esc(v.seats || 4) + '</span>' +
            '<span><b>AC:</b> ' + (v.has_ac !== false ? "Yes" : "No") + '</span>' +
            '<span><b>Rating:</b> ' + esc(v.rating || "5.0") + ' ★ (' + esc(v.trips || 0) + ' trips)</span>' +
            '<span><b>Badge:</b> ' + esc(v.badge || "-") + '</span>' +
          '</div>' +
          '<div class="adm-actions">' +
            '<button type="button" class="adm-btn-sm adm-btn-del" data-v-del="' + esc(v.id) + '">Remove Driver</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderPlaces() {
    var list = document.getElementById("adm-places-list");
    if (!list) return;
    if (!state.places.length) {
      list.innerHTML = '<div class="adm-empty">Koi place nahi mila.</div>';
      return;
    }
    list.innerHTML = state.places.map(function (p) {
      return (
        '<div class="adm-card adm-card-row">' +
          '<div><strong>' + esc(p.name) + '</strong> <span class="adm-muted">&bull; ' + esc(p.km || p.distance_km || 0) + ' km</span></div>' +
          '<button type="button" class="adm-btn-sm adm-btn-del" data-p-del="' + esc(p.id || p.name) + '">Delete</button>' +
        '</div>'
      );
    }).join("");
  }

  function renderPackages() {
    var list = document.getElementById("adm-packages-list");
    if (!list) return;
    if (!state.packages.length) {
      list.innerHTML = '<div class="adm-empty">Koi package nahi mila.</div>';
      return;
    }
    list.innerHTML = state.packages.map(function (k) {
      return (
        '<div class="adm-card adm-card-row">' +
          '<div><strong>' + esc(k.name || k.title || ("Package #" + k.id)) + '</strong> <span class="adm-muted">&bull; ' + esc(k.km || 0) + ' km &bull; ₹' + esc(k.price || k.fare || 0) + '</span></div>' +
          '<button type="button" class="adm-btn-sm adm-btn-del" data-k-del="' + esc(k.id) + '">Delete</button>' +
        '</div>'
      );
    }).join("");
  }

  function exportCsv() {
    if (!state.bookings.length) return toast("Export karne ke liye bookings nahi hain", true);
    var cols = ["id", "created_at", "customer_name", "customer_phone", "pickup", "destination", "trip_type", "vehicle_name", "driver_name", "fare", "final_fare", "status"];
    var lines = [cols.join(",")];
    state.bookings.forEach(function (b) {
      lines.push(cols.map(function (c) {
        return '"' + String(b[c] == null ? "" : b[c]).replace(/"/g, '""') + '"';
      }).join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "bandikuicabs-bookings-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var gateForm = document.getElementById("adm-gate-form");
    if (gateForm) {
      gateForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = document.getElementById("adm-pin-inp");
        if (inp && inp.value.trim() === getPin()) {
          sessionStorage.setItem(AUTH_KEY, "1");
          inp.value = "";
          checkAuth();
        } else {
          toast("Galat PIN! Default PIN: 2374", true);
        }
      });
    }

    var lockBtn = document.getElementById("adm-lock");
    if (lockBtn) {
      lockBtn.addEventListener("click", function () {
        sessionStorage.removeItem(AUTH_KEY);
        checkAuth();
      });
    }

    var refBtn = document.getElementById("adm-refresh");
    if (refBtn) refBtn.addEventListener("click", loadAll);

    var csvBtn = document.getElementById("adm-csv");
    if (csvBtn) csvBtn.addEventListener("click", exportCsv);

    var pinBtn = document.getElementById("adm-change-pin");
    if (pinBtn) {
      pinBtn.addEventListener("click", function () {
        var np = prompt("Naya 4-digit Admin PIN enter karein:");
        if (np && np.trim().length >= 4) {
          localStorage.setItem(PIN_KEY, np.trim());
          toast("Admin PIN update ho gaya!");
        }
      });
    }

    document.querySelectorAll("[data-adm-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.tab = btn.getAttribute("data-adm-tab");
        renderTab();
      });
    });

    var searchInp = document.getElementById("adm-search");
    if (searchInp) {
      searchInp.addEventListener("input", function () {
        state.search = searchInp.value;
        renderBookings();
      });
    }

    var filterSel = document.getElementById("adm-filter-status");
    if (filterSel) {
      filterSel.addEventListener("change", function () {
        state.statusFilter = filterSel.value;
        renderBookings();
      });
    }

    document.addEventListener("change", async function (e) {
      var bid = e.target && e.target.getAttribute("data-b-status");
      if (!bid) return;
      var client = sb();
      if (!client) return;
      var res = await client.from("bookings").update({ status: e.target.value }).eq("id", bid);
      if (res.error) return toast("Status update failed: " + res.error.message, true);
      var item = state.bookings.find(function (x) { return String(x.id) === String(bid); });
      if (item) item.status = e.target.value;
      renderStats();
      renderBookings();
      toast("Booking #" + bid + " -> " + e.target.value);
    });

    document.addEventListener("click", async function (e) {
      var t = e.target;
      if (!t) return;
      var client = sb();
      if (!client) return;

      var fareBid = t.getAttribute("data-b-fare-save");
      if (fareBid) {
        var inp = document.querySelector('[data-b-fare-inp="' + fareBid + '"]');
        var val = Number(inp ? inp.value : 0);
        var res = await client.from("bookings").update({ final_fare: val }).eq("id", fareBid);
        if (res.error) return toast("Fare save failed: " + res.error.message, true);
        var item = state.bookings.find(function (x) { return String(x.id) === String(fareBid); });
        if (item) item.final_fare = val;
        renderStats();
        return toast("Final fare ₹" + val + " saved!");
      }

      var delBid = t.getAttribute("data-b-del");
      if (delBid && confirm("Booking #" + delBid + " delete karein?")) {
        var res = await client.from("bookings").delete().eq("id", delBid);
        if (res.error) return toast("Delete failed: " + res.error.message, true);
        state.bookings = state.bookings.filter(function (x) { return String(x.id) !== String(delBid); });
        renderStats();
        return renderBookings();
      }

      var vTog = t.getAttribute("data-v-toggle");
      if (vTog) {
        var nextAvail = t.getAttribute("data-v-avail") !== "1";
        var res = await client.from("vehicles").update({ available: nextAvail }).eq("id", vTog);
        if (res.error) return toast("Update failed: " + res.error.message, true);
        var v = state.vehicles.find(function (x) { return String(x.id) === String(vTog); });
        if (v) v.available = nextAvail;
        renderStats();
        renderVehicles();
        return toast("Driver status updated");
      }

      var vDel = t.getAttribute("data-v-del");
      if (vDel && confirm("Driver #" + vDel + " remove karein?")) {
        var res = await client.from("vehicles").delete().eq("id", vDel);
        if (res.error) return toast("Delete failed: " + res.error.message, true);
        state.vehicles = state.vehicles.filter(function (x) { return String(x.id) !== String(vDel); });
        renderStats();
        return renderVehicles();
      }

      var pDel = t.getAttribute("data-p-del");
      if (pDel && confirm("Place delete karein?")) {
        var res = await client.from("places").delete().eq("id", pDel);
        if (res.error) return toast("Delete failed: " + res.error.message, true);
        state.places = state.places.filter(function (x) { return String(x.id || x.name) !== String(pDel); });
        return renderPlaces();
      }

      var kDel = t.getAttribute("data-k-del");
      if (kDel && confirm("Package delete karein?")) {
        var res = await client.from("packages").delete().eq("id", kDel);
        if (res.error) return toast("Delete failed: " + res.error.message, true);
        state.packages = state.packages.filter(function (x) { return String(x.id) !== String(kDel); });
        return renderPackages();
      }
    });

    var addV = document.getElementById("adm-add-vehicle");
    if (addV) {
      addV.addEventListener("submit", async function (e) {
        e.preventDefault();
        var client = sb();
        if (!client) return;
        var payload = {
          driver: document.getElementById("v-driver").value.trim(),
          model: document.getElementById("v-model").value.trim(),
          type: document.getElementById("v-type").value,
          seats: Number(document.getElementById("v-seats").value || 4),
          has_ac: document.getElementById("v-ac").checked,
          available: true,
          rating: 5.0,
          trips: 0,
          badge: document.getElementById("v-badge").value.trim() || "Verified"
        };
        var res = await client.from("vehicles").insert([payload]).select();
        if (res.error) return toast("Add driver failed: " + res.error.message, true);
        if (res.data && res.data[0]) state.vehicles.push(res.data[0]);
        addV.reset();
        renderStats();
        renderVehicles();
        toast("Driver added!");
      });
    }

    var addP = document.getElementById("adm-add-place");
    if (addP) {
      addP.addEventListener("submit", async function (e) {
        e.preventDefault();
        var client = sb();
        if (!client) return;
        var payload = {
          name: document.getElementById("p-name").value.trim(),
          km: Number(document.getElementById("p-km").value || 0)
        };
        var res = await client.from("places").insert([payload]).select();
        if (res.error) return toast("Add place failed: " + res.error.message, true);
        if (res.data && res.data[0]) state.places.push(res.data[0]);
        addP.reset();
        renderPlaces();
        toast("Place added!");
      });
    }

    var addK = document.getElementById("adm-add-package");
    if (addK) {
      addK.addEventListener("submit", async function (e) {
        e.preventDefault();
        var client = sb();
        if (!client) return;
        var payload = {
          name: document.getElementById("k-name").value.trim(),
          km: Number(document.getElementById("k-km").value || 80),
          price: Number(document.getElementById("k-price").value || 1700)
        };
        var res = await client.from("packages").insert([payload]).select();
        if (res.error) return toast("Add package failed: " + res.error.message, true);
        if (res.data && res.data[0]) state.packages.push(res.data[0]);
        addK.reset();
        renderPackages();
        toast("Package added!");
      });
    }

    checkAuth();
  });
})();
