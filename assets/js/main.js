/* =========================================================
   Meghalaya Countdown — main.js
   No frameworks, no build step: GitHub Pages serves it as-is.
   ========================================================= */

/* ---------- 1. CONFIG: edit these to reuse the site ---------- */
const CONFIG = {
  // Arrival time WITH its timezone offset, so it's correct for anyone, anywhere.
  arrival: "2027-01-24T05:10:00+05:30",
  // When the countdown "started". The dawn bar goes from here (night) to arrival (dawn).
  countingSince: "2026-12-02T21:43:00+05:30",
  timeZone: "Asia/Kolkata",
  storageKey: "meghalaya-pack-v1",
};

// Photos come from Wikimedia Commons. Special:FilePath turns a file name into a
// resized image URL, so we only need the exact file name.
const commons = (file, width = 1200) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
const commonsPage = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;

const PLACES = [
  { file: "Living_Root_Bridge,_Mawlynnong.jpg", name: "Living root bridge", where: "Riwai, near Mawlynnong", tag: "Khasi Hills", c: 7, r: 4, wide: true,
    blurb: "Rubber-fig roots trained across a stream over decades. It's a short walk from the road, and the famous Double Decker at Nongriat is the big trek." },
  { file: "Shot_of_Nohkalikai_Falls_in_dry_season.jpg", name: "Nohkalikai Falls", where: "Sohra (Cherrapunji)", tag: "Waterfall", c: 5, r: 4,
    blurb: "India's tallest plunge waterfall, around 340 m. This photo is from the dry season, so it's roughly what we'll see in January." },
  { file: "Laitlum_Canyon.jpg", name: "Laitlum Canyons", where: "~25 km from Shillong", tag: "Viewpoint", c: 7, r: 3, wide: true,
    blurb: "'Laitlum' is often translated as 'end of the hills'. Go early for clouds rolling through the valley below." },
  { file: "Dawki_River,_Meghalaya.jpg", name: "Umngot River, Dawki", where: "Jaintia Hills · Bangladesh border", tag: "River", c: 5, r: 3,
    blurb: "The water is so clear in winter that the boats look like they're floating in the air." },
  { file: "Traditional_house_at_Mawlynnong,_Meghalaya,_India.jpg", name: "Mawlynnong", where: "'God's own garden'", tag: "Village", c: 4, r: 3,
    blurb: "Famous as one of Asia's cleanest villages, kept that way by the whole community." },
  { file: "Seven_Sisters_Waterfalls_or_Nohsngithiang_Falls.jpg", name: "Seven Sisters Falls", where: "Mawsmai, Sohra", tag: "Waterfall", c: 4, r: 3,
    blurb: "Seven streams over one limestone cliff. Mostly a monsoon show, but the sunset view is still worth it." },
  { file: "Mawsmai_Cave_Meghalaya.JPG", name: "Mawsmai Cave", where: "Sohra", tag: "Cave", c: 4, r: 3,
    blurb: "A short, squeezy limestone cave with stalactites. Meghalaya has some of India's longest cave systems." },
  { file: "Umiam_Lake.jpg", name: "Umiam Lake", where: "On the way to Shillong", tag: "Lake", c: 6, r: 3, wide: true,
    blurb: "A huge reservoir surrounded by pine hills. The first big view on the road up from Guwahati." },
  { file: "Elephant_Falls_Meghalaya.jpg", name: "Elephant Falls", where: "Shillong", tag: "Waterfall", c: 6, r: 3,
    blurb: "Three tiers of falls right next to the city. An easy first-morning outing." },
  { file: "SHAD_SUK_MYNSIEM.jpg", name: "Shad Suk Mynsiem", where: "Weiking Ground, Shillong", tag: "Festival", c: 5, r: 3,
    blurb: "The Khasi 'dance of joyful hearts', held every spring with drums and pipes." },
  { file: "Fishermen_at_Dawki_River.jpg", name: "Boatmen of Dawki", where: "Umngot River", tag: "People", c: 7, r: 3, wide: true,
    blurb: "Local boatmen take visitors out on the river, sometimes singing while they row." },
];

const DEFAULT_PACK = [
  ["Warm jacket + thermals", "mornings can drop to ~3 °C"],
  ["Light rain shell", "this is the wettest region on Earth, even in January"],
  ["Trek shoes with real grip", "the root-bridge steps get slippery"],
  ["Cash in small notes", "entry fees, boats, roadside jadoh"],
  ["Power bank", "long drives, patchy charging"],
  ["Motion-sickness tablets", "the hill roads wind a lot"],
  ["Reusable water bottle", "Mawlynnong is plastic-free"],
  ["Torch / headlamp", "for Mawsmai and early starts"],
  ["Govt photo ID", "hotels and checkpoints"],
  ["Sunscreen + lip balm", "winter sun at altitude"],
  ["Woollen cap & gloves", "for the 5:10 AM arrival"],
  ["Small daypack", "for treks and the Dawki boat"],
];

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = (n) => String(n).padStart(2, "0");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ARRIVAL = new Date(CONFIG.arrival);
const START = new Date(CONFIG.countingSince);
const DAY = 864e5;

// localStorage can throw (private mode, blocked storage), so always wrap it.
const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- 2. Arrival line (formatted in IST, whatever the viewer's zone) ---------- */
(function arrivalLine() {
  const f = new Intl.DateTimeFormat("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZone: CONFIG.timeZone,
  });
  $("#arrivalLine time").textContent = f.format(ARRIVAL).replace(" at ", " · ").replace(/\b(am|pm)\b/i, (m) => m.toUpperCase()) + " IST";
})();

/* ---------- 3. Stars ---------- */
(function makeStars() {
  const box = $("#stars");
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 140; i++) {
    const s = document.createElement("i");
    const size = Math.random() < 0.12 ? 3 : Math.random() < 0.5 ? 2 : 1;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;--t:${2 + Math.random() * 4}s;--dl:${-Math.random() * 5}s`;
    frag.appendChild(s);
  }
  box.appendChild(frag);
})();

/* ---------- 4. Sky: the closer we get, the closer it is to dawn ---------- */
// Colour keyframes [progress, top, mid, low]
const SKY = [
  [0.0, [7, 11, 26], [18, 26, 53], [42, 44, 85]],
  [0.5, [20, 28, 72], [52, 58, 110], [110, 90, 140]],
  [0.85, [40, 62, 120], [138, 107, 154], [231, 154, 122]],
  [1.0, [111, 166, 214], [243, 198, 160], [255, 217, 168]],
];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function paintSky(p) {
  let i = 0;
  while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
  const [p0, ...A] = SKY[i];
  const [p1, ...B] = SKY[i + 1];
  const t = clamp((p - p0) / (p1 - p0));
  const root = document.documentElement.style;
  ["--sky-top", "--sky-mid", "--sky-low"].forEach((v, k) => root.setProperty(v, `rgb(${mix(A[k], B[k], t)})`));
  root.setProperty("--star-o", (1 - p * 0.9).toFixed(3));
  // Sun rises from below the hills (95vh) to above them (42vh)
  root.setProperty("--sun-y", `${95 - p * 53}vh`);
}

/* ---------- 5. Countdown ---------- */
const els = { d: $("#d"), h: $("#h"), m: $("#m"), s: $("#s") };
let lastMinute = -1;
let celebrated = false;

function setNum(el, val) {
  if (el.textContent === val) return;
  el.textContent = val;
  if (reduceMotion) return;
  el.classList.remove("tick");
  void el.offsetWidth; // restart the CSS animation
  el.classList.add("tick");
}

function countSaturdays(from, to) {
  let n = 0;
  const d = new Date(from);
  while (d < to) {
    // Day of week in IST: shift by +5:30 then read the UTC weekday
    if (new Date(d.getTime() + 330 * 6e4).getUTCDay() === 6) n++;
    d.setTime(d.getTime() + DAY);
  }
  return n;
}

function update() {
  const now = new Date();
  const diff = ARRIVAL - now;
  const p = clamp((now - START) / (ARRIVAL - START));

  paintSky(p);
  $("#dawnFill").style.width = `${p * 100}%`;
  $("#dawnSun").style.left = `${p * 100}%`;
  $("#dawnPct").textContent = `${(p * 100).toFixed(1)}%`;

  if (diff <= 0) {
    $("#countdown").hidden = true;
    $("#arrived").hidden = false;
    $("#arrivalLine").hidden = true;
    if (!celebrated) { celebrated = true; confetti(260); }
    ["#stSleeps", "#stWeekends", "#stChai", "#stBeats"].forEach((id) => ($(id).textContent = "0"));
    return;
  }

  const sec = Math.floor(diff / 1000);
  setNum(els.d, String(Math.floor(sec / 86400)));
  setNum(els.h, pad(Math.floor((sec % 86400) / 3600)));
  setNum(els.m, pad(Math.floor((sec % 3600) / 60)));
  setNum(els.s, pad(sec % 60));

  // Fun stats
  const days = diff / DAY;
  $("#stSleeps").textContent = Math.ceil(days);
  $("#stChai").textContent = Math.floor(days * 3).toLocaleString("en-IN");
  $("#stBeats").textContent = Math.floor((diff / 6e4) * 72).toLocaleString("en-IN"); // lakh/crore grouping
  const minute = Math.floor(sec / 60);
  if (minute !== lastMinute) {
    lastMinute = minute;
    $("#stWeekends").textContent = countSaturdays(now, ARRIVAL);
    // Screen readers get one calm update per minute instead of every second
    $("#srCountdown").textContent = `${els.d.textContent} days, ${+els.h.textContent} hours and ${+els.m.textContent} minutes to go.`;
  }
}
update();
// Align ticks to the real second boundary so the display doesn't drift
setTimeout(() => { update(); setInterval(update, 1000); }, 1000 - (Date.now() % 1000));

/* ---------- 6. Parallax hills ---------- */
(function parallax() {
  if (reduceMotion) return;
  const layers = $$(".layer");
  let mx = 0, raf = 0;
  const apply = () => {
    raf = 0;
    const y = scrollY;
    layers.forEach((l) => {
      const d = +l.dataset.depth;
      l.style.transform = `translate3d(${mx * d * -40}px, ${y * d * 0.9}px, 0)`;
    });
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; queue(); }, { passive: true });
})();

/* ---------- 7. Sohra mode (rain) ---------- */
const rain = (() => {
  const c = $("#rain"), ctx = c.getContext("2d"), hero = $(".hero"), btn = $("#rainToggle");
  let drops = [], on = false, raf = 0;
  const size = () => { c.width = hero.clientWidth; c.height = hero.clientHeight; };
  const seed = () => {
    drops = Array.from({ length: Math.round(c.width / 4) }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      l: 10 + Math.random() * 18, v: 9 + Math.random() * 9, o: 0.15 + Math.random() * 0.35,
    }));
  };
  const frame = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.lineWidth = 1.1;
    for (const d of drops) {
      ctx.strokeStyle = `rgba(200,220,255,${d.o})`;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.25, d.y + d.l); ctx.stroke();
      d.y += d.v; d.x -= d.v * 0.25;
      if (d.y > c.height) { d.y = -20; d.x = Math.random() * (c.width + 100); }
    }
    raf = requestAnimationFrame(frame);
  };
  const toggle = () => {
    on = !on;
    hero.classList.toggle("raining", on);
    btn.setAttribute("aria-pressed", on);
    if (on) { size(); seed(); frame(); toast("Welcome to Sohra, where it rains about 11 metres a year 🌧"); }
    else { cancelAnimationFrame(raf); setTimeout(() => ctx.clearRect(0, 0, c.width, c.height), 600); }
  };
  btn.addEventListener("click", toggle);
  addEventListener("resize", () => { if (on) { size(); seed(); } });
  return { toggle };
})();

/* ---------- 8. Gallery + lightbox ---------- */
function attachFallback(img, holder) {
  img.addEventListener("error", () => holder.classList.add("noimg"), { once: true });
}

(function gallery() {
  const g = $("#gallery");
  PLACES.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "tile reveal" + (p.wide ? " wide" : "");
    b.style.setProperty("--c", p.c);
    b.style.setProperty("--r", p.r);
    b.setAttribute("aria-label", `Open photo: ${p.name}`);
    b.innerHTML = `
      <img loading="lazy" decoding="async" src="${commons(p.file, 900)}" alt="${p.name}, ${p.where}" />
      <span class="tag">${p.tag}</span>
      <span class="cap"><b>${p.name}</b><span>${p.where}</span><span class="blurb">${p.blurb}</span></span>`;
    attachFallback($("img", b), b);
    b.addEventListener("click", () => openLB(i));
    g.appendChild(b);
  });

  // Any other <img data-commons="..."> on the page
  $$("img[data-commons]").forEach((img) => {
    attachFallback(img, img.parentElement);
    img.src = commons(img.dataset.commons, 1000);
  });

  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let idx = 0, lastFocus = null;
  function show(i) {
    idx = (i + PLACES.length) % PLACES.length;
    const p = PLACES[idx];
    lbImg.src = commons(p.file, 1800);
    lbImg.alt = `${p.name}, ${p.where}`;
    lbCap.innerHTML = `<b>${p.name}</b>${p.blurb}<br/><a href="${commonsPage(p.file)}" target="_blank" rel="noopener">Photo, author &amp; license on Wikimedia Commons ↗</a>`;
  }
  function openLB(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbClose").focus(); }
  function closeLB() { lb.hidden = true; document.body.style.overflow = ""; lastFocus?.focus(); }
  $("#lbClose").onclick = closeLB;
  $("#lbPrev").onclick = () => show(idx - 1);
  $("#lbNext").onclick = () => show(idx + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLB(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
  // Swipe on phones
  let sx = 0;
  lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
})();

/* ---------- 9. Flip cards ---------- */
$$("#cards .card").forEach((c) => c.addEventListener("click", () => c.classList.toggle("flipped")));

/* ---------- 10. Packing checklist (saved in localStorage) ---------- */
(function packing() {
  const list = $("#checklist");
  let state = store.get(CONFIG.storageKey, null) || {
    items: DEFAULT_PACK.map(([t, n]) => ({ t, n, done: false })),
  };
  const save = () => store.set(CONFIG.storageKey, state);
  function render() {
    list.innerHTML = "";
    state.items.forEach((it, i) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = it.done;
      cb.addEventListener("change", () => { it.done = cb.checked; save(); progress(); });
      const span = document.createElement("span");
      span.textContent = it.t; // textContent, not innerHTML: user-typed text can't inject HTML
      if (it.n) { const s = document.createElement("small"); s.textContent = it.n; span.appendChild(s); }
      label.append(cb, span);
      li.appendChild(label);
      list.appendChild(li);
    });
    progress();
  }
  function progress() {
    const done = state.items.filter((i) => i.done).length;
    $("#packCount").textContent = `${done}/${state.items.length} packed`;
    $("#packFill").style.width = `${(done / state.items.length) * 100 || 0}%`;
    if (done === state.items.length && done > 0 && !progress.cheered) { progress.cheered = true; confetti(120); toast("Bags packed. Now we wait. ☁️"); }
    if (done < state.items.length) progress.cheered = false;
  }
  function add() {
    const v = $("#packInput").value.trim();
    if (!v) return;
    state.items.push({ t: v, n: "", done: false });
    $("#packInput").value = "";
    save(); render();
  }
  $("#packAdd").onclick = add;
  $("#packInput").addEventListener("keydown", (e) => e.key === "Enter" && add());
  $("#packReset").onclick = () => { state.items.forEach((i) => (i.done = false)); save(); render(); };
  render();
})();

/* ---------- 11. Add to calendar (.ics generated in the browser) ---------- */
$("#icsBtn").addEventListener("click", () => {
  const ics = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(ARRIVAL.getTime() + 60 * 6e4);
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//meghalaya-countdown//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:meghalaya-arrival-" + ics(ARRIVAL) + "@countdown",
    "DTSTAMP:" + ics(new Date()),
    "DTSTART:" + ics(ARRIVAL),
    "DTEND:" + ics(end),
    "SUMMARY:Arrive in Meghalaya ☁️",
    "DESCRIPTION:Into the abode of the clouds. Khublei!\\n" + location.href,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Meghalaya tomorrow!", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n"); // the iCalendar spec requires CRLF line endings
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "meghalaya-arrival.ics" });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Calendar file downloaded 📅");
});

/* ---------- 12. Share ---------- */
$("#shareBtn").addEventListener("click", async () => {
  const data = { title: "Countdown to Meghalaya", text: `${$("#d").textContent} days to the clouds ☁️`, url: location.href };
  try {
    if (navigator.share) return await navigator.share(data);
    await navigator.clipboard.writeText(location.href);
    toast("Link copied 🔗");
  } catch (e) {
    if (e.name !== "AbortError") toast("Couldn't share. Copy the URL from the address bar.");
  }
});

/* ---------- 13. Scroll reveal ---------- */
(function reveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) return items.forEach((i) => i.classList.add("in"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
})();

/* ---------- 14. Easter eggs: type "khublei", press R for rain ---------- */
(function eggs() {
  let buf = "";
  addEventListener("keydown", (e) => {
    if (/input|textarea/i.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    buf = (buf + e.key.toLowerCase()).slice(-10);
    if (buf.endsWith("khublei")) { confetti(200); toast("Khublei to you too! 🙏"); buf = ""; return; }
    if (e.key.toLowerCase() === "r") rain.toggle();
  });
})();

/* ---------- 15. Confetti in textile colours ---------- */
function confetti(n = 150) {
  if (reduceMotion) return;
  const c = $("#confetti"), ctx = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const colors = ["#f2a65a", "#d9573f", "#d9b45a", "#6f9b7d", "#ffffff"];
  const ps = Array.from({ length: n }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.45,
    vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 4,
    w: 6 + Math.random() * 6, h: 8 + Math.random() * 10,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  (function frame(t) {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of ps) {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r)));
      ctx.restore();
    }
    if (t - t0 < 4200) requestAnimationFrame(frame); else ctx.clearRect(0, 0, c.width, c.height);
  })(t0);
}
