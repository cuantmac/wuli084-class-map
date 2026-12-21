/* 山海有约 · 矿大物理08-4班同学地图 — interactions */
(function () {
  "use strict";

  const data = window.CLASS_MAP_DATA;
  if (!data || !Array.isArray(data.members) || !Array.isArray(data.cities)) return;

  const W = 390;
  const STAGE_H = 480; // taller atlas keeps the northeast and eastern callouts legible
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad2 = n => String(n).padStart(2, "0");
  const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const cityById = new Map(data.cities.map(city => [city.id, city]));
  const people = data.members
    .filter(person => person.published && cityById.has(person.city))
    .slice()
    .sort((a, b) => a.no - b.no);
  const personById = new Map(people.map(person => [person.id, person]));
  if (!people.length) return;

  const publishedCities = data.cities.filter(city => people.some(person => person.city === city.id));
  const totalMembers = Number(data.meta && data.meta.totalMembers) || people.length;
  const pendingCount = Math.max(0, totalMembers - people.length);

  /* ---------- Counts ---------- */
  $("#statTotal").textContent = String(totalMembers);
  $("#statLit").textContent = String(people.length);
  $("#statCities").textContent = String(publishedCities.length);
  $("#litCount").textContent = String(people.length);
  $("#totalCount").textContent = String(totalMembers);
  $("#pendingCount").textContent = String(pendingCount);
  if (!pendingCount) $("#comingSoon").hidden = true;
  $(".profile-progress span:last-child").textContent = pad2(people.length);
  const cnDigits = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const cnCount = n => n < 10 ? cnDigits[n] : n === 10 ? "十" : n < 20 ? "十" + cnDigits[n - 10] : n < 100 ? cnDigits[Math.floor(n / 10)] + "十" + (n % 10 ? cnDigits[n % 10] : "") : String(n);
  $("#mapCityTag").textContent = "· " + cnCount(publishedCities.length) + "城记";
  $("#mapArt").setAttribute("aria-label", "中国地图：" + publishedCities.map(city => city.name).join("、") + "共" + cnCount(publishedCities.length) + "座城市，标注着" + cnCount(people.length) + "位同学的头像");

  /* ---------- Mercator projection, mirrored from tools/build_map.py ---------- */
  const LON_MIN = 73.5, LON_MAX = 135.1;
  const LAT_MIN = 18.05, LAT_MAX = 53.56;
  const MAP_TOP = 20;
  const rad = d => d * Math.PI / 180;
  const mercY = lat => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
  const Y_MIN = mercY(LAT_MIN), Y_MAX = mercY(LAT_MAX);
  const MAP_HEIGHT = W * (Y_MAX - Y_MIN) / rad(LON_MAX - LON_MIN);
  function project(lon, lat) {
    const boundedLat = Math.max(LAT_MIN, Math.min(LAT_MAX, lat));
    return {
      x: (lon - LON_MIN) / (LON_MAX - LON_MIN) * W,
      y: MAP_TOP + (Y_MAX - mercY(boundedLat)) / (Y_MAX - Y_MIN) * MAP_HEIGHT
    };
  }

  const SVG_NS = "http://www.w3.org/2000/svg";
  const svgNode = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    return el;
  };

  /* ---------- A quiet, deterministic star field over the sea ---------- */
  function mulberry32(seed) {
    return function () {
      let t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const random = mulberry32(80415);
  const starLayer = $("#starLayer");
  for (let i = 0; i < 48; i += 1) {
    // Keep the caption, map-tip and compass corners clear of sparkles.
    let sx = 0, sy = 0;
    do {
      sx = random() * W;
      sy = random() * STAGE_H;
    } while (sy < 52 || (sx < 96 && sy > 322));
    const star = svgNode("circle", {
      cx: sx.toFixed(1),
      cy: sy.toFixed(1),
      r: (0.36 + random() * 0.8).toFixed(2),
      "class": "star"
    });
    star.style.setProperty("--dur", (2.4 + random() * 3.6).toFixed(2) + "s");
    star.style.setProperty("--delay", (-random() * 4).toFixed(2) + "s");
    starLayer.appendChild(star);
  }

  /* ---------- City anchor dots and dotted "post routes" ---------- */
  const routeLayer = $("#routeLayer");
  const dotLayer = $("#dotLayer");
  publishedCities.forEach((city, order) => {
    const geo = project(city.lon, city.lat);
    const anchor = Array.isArray(city.anchor) && city.anchor.length === 2 ? city.anchor : [geo.x, geo.y];
    const dx = anchor[0] - geo.x, dy = anchor[1] - geo.y;
    const distance = Math.hypot(dx, dy);

    // A small solid pin marks the actual city. For crowded coastal cities the
    // portrait badge is fanned outward and linked back with a dotted route.
    const geoGroup = svgNode("g", { "class": "geo-group", "data-city": city.id });
    geoGroup.appendChild(svgNode("circle", { cx: geo.x.toFixed(2), cy: geo.y.toFixed(2), r: 5.8, "class": "geo-halo" }));
    geoGroup.appendChild(svgNode("circle", { cx: geo.x.toFixed(2), cy: geo.y.toFixed(2), r: 2.35, "class": "geo-core" }));
    dotLayer.appendChild(geoGroup);

    if (distance > 4.5) {
      const bow = Math.min(9, distance * 0.16);
      // Dense clusters can supply an explicit quadratic control point so the
      // dotted guide bends cleanly around neighbouring portraits and labels.
      const via = Array.isArray(city.routeVia) && city.routeVia.length === 2 ? city.routeVia : null;
      const mx = via ? via[0] : (geo.x + anchor[0]) / 2 + (-dy / distance) * bow + (order % 2 ? -1 : 1) * bow * 0.32;
      const my = via ? via[1] : (geo.y + anchor[1]) / 2 + (dx / distance) * bow * (order % 2 ? 1 : -1);
      const route = svgNode("path", {
        d: `M${geo.x.toFixed(2)} ${geo.y.toFixed(2)} Q${mx.toFixed(2)} ${my.toFixed(2)} ${anchor[0]} ${anchor[1]}`,
        "class": "route",
        "data-city": city.id
      });
      routeLayer.appendChild(route);
    }
  });

  /* ---------- Portrait markers ---------- */
  const mapMarkers = $("#mapMarkers");
  // Large postcard portraits are never requested at first paint. They are
  // prefetched on interaction intent and upgraded smoothly after opening.
  const largePortraits = new Map();
  function loadLargePortrait(person) {
    if (!person || !person.large) return null;
    if (largePortraits.has(person.id)) return largePortraits.get(person.id);
    const loader = new Image();
    loader.decoding = "async";
    const ready = new Promise(resolve => {
      loader.onload = () => resolve(loader);
      loader.onerror = () => resolve(null);
    });
    loader.src = person.large;
    const task = { loader, ready };
    largePortraits.set(person.id, task);
    return task;
  }

  publishedCities.forEach((city, order) => {
    const membersHere = people.filter(person => person.city === city.id);
    const cluster = document.createElement("div");
    cluster.className = "city-marker label-" + (city.label === "top" ? "top" : "bottom");
    cluster.dataset.city = city.id;
    cluster.dataset.count = String(membersHere.length);
    cluster.style.left = (city.anchor[0] / W * 100).toFixed(4) + "%";
    cluster.style.top = (city.anchor[1] / STAGE_H * 100).toFixed(4) + "%";
    cluster.style.setProperty("--order", String(order));

    const pins = document.createElement("div");
    pins.className = "pins";
    membersHere.forEach(person => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pin-member" + (membersHere.length > 1 ? " pin-member--duo" : "");
      button.dataset.person = person.id;
      button.setAttribute("aria-label", `查看${person.name}的城市明信片：${city.region}`);
      button.setAttribute("aria-haspopup", "dialog");
      const img = document.createElement("img");
      img.src = person.avatar;
      img.alt = "";
      img.width = 192;
      img.height = 192;
      img.draggable = false;
      button.appendChild(img);
      button.addEventListener("pointerenter", () => loadLargePortrait(person));
      button.addEventListener("pointerdown", () => loadLargePortrait(person), { passive: true });
      button.addEventListener("focus", () => loadLargePortrait(person));
      button.addEventListener("click", () => openProfile(person.id, button));
      pins.appendChild(button);
    });

    const label = document.createElement("span");
    label.className = "city-name";
    label.textContent = city.name;
    cluster.append(pins, label);
    mapMarkers.appendChild(cluster);
  });

  /* ---------- Roster cards ---------- */
  const pinIcon = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M12 21s6.7-5.6 6.7-11.4a6.7 6.7 0 1 0-13.4 0C5.3 15.4 12 21 12 21Z" fill="currentColor"/><circle cx="12" cy="9.5" r="2.3" fill="#fff9ee"/></svg>';
  const goIcon = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const matesGrid = $("#matesGrid");
  people.forEach((person, index) => {
    const city = cityById.get(person.city);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "mate-card";
    card.dataset.person = person.id;
    card.style.setProperty("--card-order", String(index));
    card.setAttribute("aria-label", `打开${person.name}的城市明信片：${city.region}`);
    card.setAttribute("aria-haspopup", "dialog");
    card.innerHTML =
      '<span class="mate-head">' +
        '<span class="mate-pic"><img src="' + escapeHTML(person.avatar) + '" alt="" width="192" height="192" draggable="false"></span>' +
        '<span class="mate-meta"><span class="mate-no">' + pad2(person.no) + '</span><span class="mate-go" aria-hidden="true">' + goIcon + '</span></span>' +
      '</span>' +
      '<span class="mate-name">' + escapeHTML(person.name) + '</span>' +
      '<span class="mate-city">' + pinIcon + '<span>' + escapeHTML(city.region) + '</span></span>';
    card.addEventListener("pointerenter", () => loadLargePortrait(person));
    card.addEventListener("pointerdown", () => loadLargePortrait(person), { passive: true });
    card.addEventListener("focus", () => loadLargePortrait(person));
    card.addEventListener("click", () => openProfile(person.id, card));
    matesGrid.appendChild(card);
  });

  /* ---------- Postcard bottom sheet ---------- */
  const layer = $("#profileLayer");
  const sheet = $("#profileSheet");
  const sheetClose = $("#sheetClose");
  const prevButton = $("#prevPerson");
  const nextButton = $("#nextPerson");
  const profileImg = $("#profileImg");
  let activeId = null;
  let lastTrigger = null;
  let portraitTicket = 0;

  function setHighlight(personId) {
    $$(".pin-member.is-active, .mate-card.is-active").forEach(el => el.classList.remove("is-active"));
    $$("#dotLayer .is-active, #routeLayer .is-active").forEach(el => el.classList.remove("is-active"));
    if (!personId) return;
    const person = personById.get(personId);
    if (!person) return;
    $$('.pin-member[data-person="' + personId + '"]').forEach(el => el.classList.add("is-active"));
    $$('.mate-card[data-person="' + personId + '"]').forEach(el => el.classList.add("is-active"));
    $$('#dotLayer .geo-group[data-city="' + person.city + '"], #routeLayer .route[data-city="' + person.city + '"]').forEach(el => el.classList.add("is-active"));
  }

  function fillPostcard(personId) {
    const person = personById.get(personId);
    if (!person) return;
    const city = cityById.get(person.city);
    const index = people.findIndex(item => item.id === personId);
    activeId = personId;
    // Show the already-cached 192px portrait immediately, then upgrade to the
    // 384px file as soon as it arrives. Switching classmates mid-load never
    // lets an old request overwrite the current portrait.
    const ticket = ++portraitTicket;
    profileImg.src = person.avatar;
    const largeTask = loadLargePortrait(person);
    if (largeTask) {
      largeTask.ready.then(loader => {
        if (!loader || ticket !== portraitTicket) return;
        profileImg.src = person.large;
      });
    }
    profileImg.alt = person.name + "的头像";
    $("#profileName").textContent = person.name;
    $("#profileRegion").textContent = city.region;
    $("#profileVerse").textContent = city.verse;
    $("#profileNo").textContent = pad2(person.no);
    $("#profileCity").textContent = city.name;
    $("#progressCurrent").textContent = pad2(index + 1);
    setHighlight(personId);
  }

  function openProfile(personId, trigger) {
    if (!personById.has(personId)) return;
    lastTrigger = trigger || document.activeElement;
    fillPostcard(personId);
    layer.classList.add("is-open");
    layer.setAttribute("aria-hidden", "false");
    document.body.classList.add("sheet-open");
    sheet.scrollTop = 0;
    window.setTimeout(() => {
      if (layer.classList.contains("is-open")) sheetClose.focus({ preventScroll: true });
    }, 80);
  }

  function closeProfile() {
    if (!layer.classList.contains("is-open")) return;
    layer.classList.remove("is-open");
    layer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("sheet-open");
    setHighlight(null);
    activeId = null;
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  function stepProfile(direction) {
    if (!activeId) return;
    const index = people.findIndex(person => person.id === activeId);
    if (index < 0) return;
    const next = people[(index + direction + people.length) % people.length];
    fillPostcard(next.id);
    sheet.scrollTop = 0;
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      profileImg.animate(
        [{ opacity: 0.38, transform: "scale(.92) rotate(-2deg)" }, { opacity: 1, transform: "scale(1) rotate(0deg)" }],
        { duration: 300, easing: "cubic-bezier(.2,.75,.25,1)" }
      );
      const name = $("#profileName");
      name.animate(
        [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 280, easing: "cubic-bezier(.2,.75,.25,1)" }
      );
    }
  }

  prevButton.addEventListener("click", () => stepProfile(-1));
  nextButton.addEventListener("click", () => stepProfile(1));
  sheetClose.addEventListener("click", closeProfile);
  $("#sheetBackdrop").addEventListener("click", closeProfile);

  document.addEventListener("keydown", event => {
    if (!layer.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeProfile();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepProfile(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepProfile(1);
      return;
    }
    if (event.key === "Tab") {
      const focusables = [sheetClose, prevButton, nextButton];
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Horizontal swipes on the postcard flip to the neighbouring classmate.
  let touchStartX = 0, touchStartY = 0, trackingTouch = false;
  sheet.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) return;
    const target = event.target;
    if (target && target.closest && target.closest("button")) return;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
    trackingTouch = true;
  }, { passive: true });
  sheet.addEventListener("touchend", event => {
    if (!trackingTouch || !event.changedTouches.length) return;
    trackingTouch = false;
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      stepProfile(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  sheet.addEventListener("touchcancel", () => { trackingTouch = false; }, { passive: true });

  /* ---------- Small convenience navigation ---------- */
  $("#jumpRoster").addEventListener("click", () => {
    const roster = $("#roster");
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    roster.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  // Cache-busting self check for future releases. A tiny uncached manifest is
  // compared with the build stamp in this HTML; if a newer deployment exists,
  // open it under a fresh query URL so the browser cannot reuse old JS/CSS/data.
  const buildMeta = document.querySelector('meta[name="build-version"]');
  if (buildMeta && /^https?:$/.test(location.protocol)) {
    const currentBuild = buildMeta.getAttribute("content") || "";
    fetch("version.json?t=" + Date.now(), { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(info => {
        const latest = info && info.version;
        if (!latest || latest === currentBuild) return;
        const guard = "class-map-auto-update:" + latest;
        try {
          if (sessionStorage.getItem(guard)) return;
          sessionStorage.setItem(guard, "1");
        } catch (_) {}
        const next = new URL(location.href);
        next.searchParams.set("v", latest);
        location.replace(next.toString());
      })
      .catch(() => {});
  }

  // Back/forward cache could restore a previously rendered document without a
  // network request. Reload it so even history navigation gets fresh resources.
  window.addEventListener("pageshow", event => {
    if (event.persisted) window.location.reload();
  });

  // On narrow screens the serif headline can be slightly wider in a fallback
  // font; keep the decorative sun behind the headline from creating overflow.
  document.documentElement.classList.add("ready");
})();
