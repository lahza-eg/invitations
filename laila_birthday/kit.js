const D = {
  name: "Laila",
  iso: "2027-02-05T15:00:00+02:00",
  day: "Friday", num: "5", month: "February", year: "2027", time: "3:00 PM",
  place: "A private villa", area: "Sheikh Zayed",
  phone: "", phoneText: "",
};
const LINKS = {
  map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Sheikh Zayed, Giza"),
  cal: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Laila's Brrrthday Bash") +
    "&dates=20270205T130000Z/20270205T130000Z&location=" + encodeURIComponent(D.place + ", " + D.area) +
    "&details=" + encodeURIComponent("Dress code: chicest winter attire"),
  yes: "https://wa.me/" + D.phone + "?text=" + encodeURIComponent("I'm coming to your Brrrthday! ❄️"),
  no: "https://wa.me/" + D.phone + "?text=" + encodeURIComponent("So sorry, I can't make it to your Brrrthday. Have the best day! 🤍"),
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("dragstart", (e) => e.preventDefault());

/* links: <a data-link="map"> */
for (const a of $$("[data-link]")) { a.href = LINKS[a.dataset.link]; a.target = "_blank"; a.rel = "noreferrer"; }

/* countdown: <div data-count></div> */
for (const box of $$("[data-count]")) {
  const units = [["days", 864e5], ["hours", 36e5], ["minutes", 6e4], ["seconds", 1e3]];
  box.innerHTML = units.map(([u]) => `<div><b>0</b><span>${u}</span></div>`).join("");
  const nums = $$("b", box);
  const tick = () => {
    let left = Math.max(0, new Date(D.iso) - Date.now());
    units.forEach(([, ms], i) => { nums[i].textContent = String(Math.floor(left / ms)).padStart(2, "0"); left %= ms; });
  };
  tick(); setInterval(tick, 1000);
}

/* things that rise as they arrive: class="rise" */
const riser = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); riser.unobserve(e.target); } }), { threshold: 0.15 });
$$(".rise").forEach((e) => riser.observe(e));

/* the page stays still until the cover is opened */
function openPage() {
  if (document.body.classList.contains("open")) return;
  document.body.classList.add("open");
  document.dispatchEvent(new Event("opened"));
}
addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !document.body.classList.contains("open") && (e.target === document.body)) { e.preventDefault(); window.forceOpen ? forceOpen() : openPage(); } });

/* falling snow on a canvas. o: {n, color, min, max, speed} ; returns {gust(x)} */
function snow(cv, o = {}) {
  const { n = 70, color = "255,255,255", min = 0.8, max = 3.2, speed = 1 } = o;
  const g = cv.getContext("2d"); let w, h, wind = 0, on = true;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const fit = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(cv);
  const f = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: min + Math.random() ** 2 * (max - min), p: Math.random() * 6.3 }));
  const io = new IntersectionObserver((e) => { const was = on; on = e[0].isIntersecting; if (on && !was) requestAnimationFrame(draw); }); io.observe(cv);
  function draw(t) {
    if (!on || !w) { if (on) requestAnimationFrame(draw); return; }
    g.clearRect(0, 0, w, h); wind *= 0.97;
    for (const s of f) {
      if (!calm) { s.y += (0.25 + s.r * 0.22) * speed / h; s.x += (Math.sin(t / 1400 + s.p) * 0.25 + wind * s.r) / w; }
      if (s.y > 1.02) { s.y = -0.02; s.x = Math.random(); } if (s.x > 1.02) s.x = -0.02; if (s.x < -0.02) s.x = 1.02;
      g.globalAlpha = 0.35 + 0.6 * (s.r / max); g.fillStyle = `rgb(${color})`;
      g.beginPath(); g.arc(s.x * w, s.y * h, s.r, 0, 6.3); g.fill();
    }
    if (!calm) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return { gust: (v) => { wind = v; } };
}

/* Six-armed snowflake as SVG line art; every seed gives a different, always symmetrical one. */
function flake(seed = 1, sw = 2) {
  const r = (k) => { const x = Math.sin(seed * 91.7 + k * 47.3) * 43758.5; return x - Math.floor(x); };
  const a = 14 + r(1) * 8, b = 26 + r(2) * 8, l1 = 8 + r(3) * 7, l2 = 6 + r(4) * 7, hex = 7 + r(5) * 6, tip = r(6) > 0.5;
  const arm = `M0 0V-46M0 ${-a}l${-l1} ${-l1 * 0.62}M0 ${-a}l${l1} ${-l1 * 0.62}M0 ${-b}l${-l2} ${-l2 * 0.62}M0 ${-b}l${l2} ${-l2 * 0.62}` + (tip ? "M0 -46l-3 -4l3 -4l3 4z" : "M-3 -49a3 3 0 1 0 6 0a3 3 0 1 0 -6 0");
  const ring = Array.from({ length: 6 }, (_, i) => { const t = i * Math.PI / 3; return `${i ? "L" : "M"}${(Math.sin(t) * hex).toFixed(1)} ${(-Math.cos(t) * hex).toFixed(1)}`; }).join("") + "Z";
  return `<svg class="flake" viewBox="-56 -56 112 112" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${[0, 60, 120, 180, 240, 300].map((d) => `<path pathLength="1" d="${arm}" transform="rotate(${d})"/>`).join("")}<path pathLength="1" d="${ring}"/></svg>`;
}
for (const s of $$("[data-flake]")) s.innerHTML = flake(+s.dataset.flake || 1, +s.dataset.sw || 2);

/* A little warm-up game: catch ten snowflakes. <div data-game="catch"> */
for (const box of $$("[data-game]")) {
  box.classList.add("game");
  box.innerHTML = `<div class="game__sky" aria-label="Tap the snowflakes"></div><p class="game__say" aria-live="polite">Tap to play</p>`;
  const sky = $(".game__sky", box), say = $(".game__say", box);
  const idle = () => { sky.innerHTML = [[14, 12, 62], [62, 8, 84], [40, 34, 54], [8, 48, 78], [74, 46, 58]].map(([l, t, w], i) => `<span class="game__idle" style="left:${l}%;top:${t}%;width:${w}px">${flake(i * 7 + 3, 2.4)}</span>`).join(""); };
  idle();
  let got = 0, live = false, t0 = 0, timer;
  const spawn = () => {
    if (!live) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "game__flake"; b.innerHTML = flake(Math.random() * 99, 4); b.setAttribute("aria-label", "Snowflake");
    b.style.left = 6 + Math.random() * 76 + "%"; b.style.animationDuration = (calm ? 6 : 2.6 + Math.random() * 1.4) + "s";
    b.onpointerdown = (e) => {
      e.stopPropagation(); if (b.dataset.hit) return; b.dataset.hit = 1; got++;
      say.textContent = got < 10 ? `${got} of 10` : "";
      setTimeout(() => b.remove(), 260);
      if (got >= 10) { live = false; clearInterval(timer); const s = ((Date.now() - t0) / 1000).toFixed(1); idle(); say.textContent = `10 in ${s} seconds. You're ready for the party. Tap to beat it.`; }
    };
    b.onanimationend = (e) => { if (e.animationName === "fall") b.remove(); };
    sky.append(b);
  };
  box.onclick = () => { if (live || (got >= 10 && Date.now() - t0 < 900)) return; got = 0; live = true; sky.innerHTML = ""; t0 = Date.now(); say.textContent = "0 of 10"; spawn(); timer = setInterval(spawn, 480); };
}
