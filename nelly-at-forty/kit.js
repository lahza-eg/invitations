/* Shared pieces for the LAHZA occasions set. Each page sets window.W with its own invented facts first.
   W = { a, b, iso, hours, place, title, yes, no, lang } ; every couple, venue and number here is fictional. */
const FAKE_PHONE = "200000000000"; /* +20 000 000 0000: cannot belong to anyone */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const film = /[?&]film/.test(location.search);
if (film) document.documentElement.classList.add("film");
const AR = document.documentElement.lang === "ar";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

{ /* links */
  const z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  const from = new Date(W.iso), to = new Date(+from + (W.hours || 6) * 36e5);
  const wa = (t) => `https://wa.me/${FAKE_PHONE}?text=${encodeURIComponent(t)}`;
  const L = {
    map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(W.place),
    cal: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(W.title)}&dates=${z(from)}/${z(to)}&location=${encodeURIComponent(W.place)}`,
    yes: wa(W.yes), no: wa(W.no),
  };
  for (const a of $$("[data-link]")) { a.href = L[a.dataset.link]; a.target = "_blank"; a.rel = "noreferrer"; }
}
/* countdown */
for (const box of $$("[data-count]")) {
  const units = (AR ? ["يوم", "ساعة", "دقيقة", "ثانية"] : ["days", "hours", "minutes", "seconds"]).map((u, i) => [u, [864e5, 36e5, 6e4, 1e3][i]]);
  box.innerHTML = units.map(([u]) => `<div><b>0</b><span>${u}</span></div>`).join("");
  const nums = $$("b", box), say = new Intl.NumberFormat(AR ? "ar-EG" : "en", { minimumIntegerDigits: 2, useGrouping: false });
  const tick = () => { let left = Math.max(0, new Date(W.iso) - Date.now()); units.forEach(([, ms], i) => { nums[i].textContent = say.format(Math.floor(left / ms)); left %= ms; }); };
  tick(); setInterval(tick, 1000);
}
/* class="rise": arrives as it is scrolled to */
const riser = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); riser.unobserve(e.target); } }), { threshold: 0.12 });
$$(".rise").forEach((e) => riser.observe(e));

document.addEventListener("dragstart", (e) => e.preventDefault());
document.addEventListener("contextmenu", (e) => { if (!document.body.classList.contains("open")) e.preventDefault(); });
const isOpen = () => document.body.classList.contains("open");
function openPage() { if (isOpen()) return; document.body.classList.add("open"); navigator.vibrate?.(40); document.dispatchEvent(new Event("opened")); }
/* keyboard: Enter or Space on the cover does what a tap on the fallback button does */
addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !isOpen() && e.target === document.body) { e.preventDefault(); $("#auto")?.click(); } });

/* one pointer, whole gesture. fn(kind, {x, y, dx, dy, w, h}) in the element's own pixels */
function gesture(el, fn) {
  let id = null, sx, sy, px, py;
  const at = (e) => { const r = el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; const o = { x, y, dx: x - px, dy: y - py, tx: x - sx, ty: y - sy, w: r.width, h: r.height, e }; px = x; py = y; return o; };
  el.addEventListener("pointerdown", (e) => { if (id !== null || e.target.closest("a,#auto")) return; id = e.pointerId; const r = el.getBoundingClientRect(); sx = px = e.clientX - r.left; sy = py = e.clientY - r.top; if (fn("down", at(e)) === false) { id = null; return; } try { el.setPointerCapture(id); } catch {} });
  el.addEventListener("pointermove", (e) => { if (e.pointerId === id) fn("move", at(e)); });
  const up = (e) => { if (e.pointerId === id) { id = null; fn("up", at(e)); } };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
}
/* a frame loop with real seconds, asleep when the element is off screen. fn(dt, t) ; return false to stop */
function loop(el, fn) {
  let last = 0, on = true, dead = false;
  const step = (t) => { if (!on || dead) return; const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; if (fn(dt, t / 1000) === false) { dead = true; return; } requestAnimationFrame(step); };
  new IntersectionObserver((e) => { const was = on; on = e[e.length - 1].isIntersecting; if (on && !was && !dead) { last = 0; requestAnimationFrame(step); } }).observe(el);
  requestAnimationFrame(step);
  return { wake() { if (dead) { dead = false; last = 0; requestAnimationFrame(step); } } };
}
/* animate a number: tween(seconds, fn(k)) ; resolves at the end */
function tween(sec, fn, e = ease) { return new Promise((done) => { if (calm) { fn(1); return done(); } let t0; const f = (t) => { t0 ??= t; const k = clamp((t - t0) / 1000 / sec); fn(e(k)); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); }
/* canvas sized to its box: returns {g, w, h, fit} */
function stage(cv, max = 2) { const o = { g: cv.getContext("2d") }; o.fit = () => { const k = Math.min(devicePixelRatio || 1, film ? 3 : max); o.w = cv.clientWidth; o.h = cv.clientHeight; o.k = k; cv.width = Math.round(o.w * k); cv.height = Math.round(o.h * k); o.g.setTransform(k, 0, 0, k, 0, 0); o.onfit?.(); }; o.fit(); new ResizeObserver(() => { if (cv.clientWidth !== o.w || cv.clientHeight !== o.h) o.fit(); }).observe(cv); return o; }

/* a painting that always covers its cover, 941x1672, standing on the bottom edge. Children are placed in picture pixels with --x --y */
const inScene = (el, x, y) => { const r = el.getBoundingClientRect(); return [r.left + x / 941 * r.width, r.top + y / 1672 * r.height]; };
/* where a finger should go; read by film.cjs and test.cjs. Pages fill it in with screen points */
window.AIM = {};
const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* public sample: replies are not sent anywhere, so say so instead of opening WhatsApp */
{ let box, t; for (const a of $$("[data-link=yes],[data-link=no]")) { a.removeAttribute("target"); a.href = "#"; a.addEventListener("click", (e) => { e.preventDefault();
  if (!box) { box = document.createElement("div"); box.setAttribute("role", "status"); box.style.cssText = "position:fixed;z-index:99;left:50%;bottom:26px;transform:translateX(-50%);width:min(340px,calc(100vw - 32px));padding:15px 20px;border-radius:18px;background:#1d1a18;color:#fff;font-size:16px;line-height:1.45;text-align:center;box-shadow:0 10px 34px rgb(0 0 0/.35);transition:opacity .3s"; document.body.append(box); }
  box.textContent = AR ? "دي نسخة للعرض 🤍 في دعوتكم، الرد بيوصل لكم إنتوا." : "This one is a sample 🤍 On yours, the reply goes to you."; box.style.opacity = 1; clearTimeout(t); t = setTimeout(() => box.style.opacity = 0, 4200); }); } }
