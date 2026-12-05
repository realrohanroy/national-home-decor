// National Home Decor: gallery, viewer, menu, quote form, and GSAP motion
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const WA = "https://wa.me/919794548190?text=";

/* ---------- Gallery data: [file id, width, height] of the small version ---------- */
const CATS = {
  w: { name: "Windows, doors and glass", items: [["15",297,640],["11",481,640],["21",481,640],["25",640,480],["27",481,640],["29",640,480],["30",640,480],["31",480,640],["33",360,640],["03",640,288],["26",286,640]] },
  c: { name: "Cabinets and partitions", items: [["08",480,640],["04",480,640],["05",288,640],["01",640,288],["07",288,640],["10",640,287],["13",482,640],["14",640,287],["18",287,640],["19",288,640],["20",287,640],["24",640,286],["36",480,640],["37",262,640],["40",480,640],["41",480,640],["09",640,287],["12",640,288]] },
  i: { name: "Ceilings and walls", items: [["53",480,640],["16",490,640],["17",361,640],["46",480,640],["61",640,640],["47",493,640],["43",480,640],["23",480,640],["42",482,640],["44",563,640],["45",640,480],["48",480,640],["50",512,640],["52",482,640],["54",288,640],["55",480,640],["56",480,640],["57",480,640],["58",600,640],["62",627,640],["63",456,640],["64",469,640],["65",483,640],["67",640,505],["68",640,480],["70",359,640],["71",640,640],["73",640,480],["76",640,300],["77",360,640],["78",500,500],["79",480,640],["81",640,480]] },
};
function allItems() {
  const lists = Object.entries(CATS).map(([k, c]) => c.items.map(it => [k, ...it]));
  const out = [];
  for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => l[i] && out.push(l[i]));
  return out;
}

const grid = document.getElementById("grid");
const moreBtn = document.getElementById("more");
const PAGE = 8;
let current = [], shown = 0;

function render(filter) {
  current = filter === "all" ? allItems() : CATS[filter].items.map(it => [filter, ...it]);
  grid.innerHTML = "";
  shown = 0;
  addMore();
}
function addMore() {
  const frag = document.createDocumentFragment();
  current.slice(shown, shown + PAGE).forEach(([cat, id, w, h], j) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.idx = shown + j;
    b.setAttribute("aria-label", `Open photo ${shown + j + 1}: ${CATS[cat].name}`);
    b.innerHTML = `<img src="img/p${id}-s.webp" width="${w}" height="${h}" loading="lazy" alt="${CATS[cat].name} by National Home Decor">`;
    frag.appendChild(b);
  });
  grid.appendChild(frag);
  shown = Math.min(shown + PAGE, current.length);
  moreBtn.parentElement.hidden = shown >= current.length;
  if (window.ScrollTrigger) ScrollTrigger.refresh();
}
moreBtn.addEventListener("click", addMore);
document.querySelectorAll(".filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(b => b.setAttribute("aria-pressed", b === btn));
    render(btn.dataset.f);
  });
});
render("all");

/* ---------- Viewer: photos and videos ---------- */
const lb = document.getElementById("lb"), stage = document.getElementById("lbstage"), cap = document.getElementById("lbcap");
let at = 0;
function showPhoto(i) {
  at = (i + current.length) % current.length;
  const [cat, id] = current[at];
  stage.innerHTML = `<img src="img/p${id}.webp" alt="${CATS[cat].name} by National Home Decor">`;
  cap.textContent = `${at + 1} of ${current.length}`;
}
function openViewer() { if (!lb.open) lb.showModal(); }
grid.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  lb.classList.remove("is-video");
  showPhoto(+b.dataset.idx);
  openViewer();
});
document.querySelectorAll("[data-video]").forEach(b => b.addEventListener("click", () => {
  lb.classList.add("is-video");
  stage.innerHTML = `<video src="${b.dataset.video}" controls autoplay playsinline></video>`;
  cap.textContent = "";
  openViewer();
}));
lb.addEventListener("close", () => { stage.innerHTML = ""; });
lb.addEventListener("click", e => {
  const act = e.target.dataset.act;
  if (act === "close" || e.target === lb) lb.close();
  if (act === "prev") showPhoto(at - 1);
  if (act === "next") showPhoto(at + 1);
});
lb.addEventListener("keydown", e => {
  if (lb.classList.contains("is-video")) return;
  if (e.key === "ArrowLeft") showPhoto(at - 1);
  if (e.key === "ArrowRight") showPhoto(at + 1);
});
let tx = null;
lb.addEventListener("touchstart", e => (tx = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", e => {
  if (tx === null || lb.classList.contains("is-video")) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 50) showPhoto(at + (dx < 0 ? 1 : -1));
  tx = null;
});

/* ---------- Menu and services panel ---------- */
const nav = document.querySelector(".nav"), tog = document.querySelector(".nav__toggle");
const megaBtn = document.querySelector(".mega__btn"), mega = document.getElementById("mega");
const setMega = open => { mega.classList.toggle("is-open", open); megaBtn.setAttribute("aria-expanded", open); };
const setMenu = open => {
  nav.classList.toggle("is-open", open);
  tog.setAttribute("aria-expanded", open);
  tog.querySelector("span").textContent = open ? "Close" : "Menu";
  document.body.style.overflow = open ? "hidden" : "";
};
tog.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
megaBtn.addEventListener("click", () => setMega(!mega.classList.contains("is-open")));
document.addEventListener("click", e => { if (!e.target.closest(".mega")) setMega(false); });
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (mega.classList.contains("is-open")) { setMega(false); megaBtn.focus(); }
  if (nav.classList.contains("is-open")) { setMenu(false); tog.focus(); }
});
nav.querySelectorAll(".nav__menu a").forEach(a => a.addEventListener("click", () => { setMega(false); setMenu(false); }));

/* ---------- Quote form -> WhatsApp ---------- */
const form = document.getElementById("quote");
function check(input, ok) {
  input.setAttribute("aria-invalid", !ok);
  document.getElementById(input.getAttribute("aria-describedby")).hidden = ok;
  return ok;
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const okName = check(form.elements.name, d.name.trim().length > 0);
  const okPhone = check(form.elements.phone, d.phone.replace(/\D/g, "").length >= 10);
  if (!okName || !okPhone) { form.querySelector('[aria-invalid="true"]').focus(); return; }
  const text = `Hello National Home Decor,\nName: ${d.name.trim()}\nPhone: ${d.phone.trim()}\nI'm a: ${d.who}\nWork needed: ${d.svc}` + (d.msg.trim() ? `\nDetails: ${d.msg.trim()}` : "");
  document.getElementById("qstatus").textContent = "WhatsApp is opening with your message. Press send there to reach us.";
  window.open(WA + encodeURIComponent(text), "_blank", "noopener");
});
["name", "phone"].forEach(n => form.elements[n].addEventListener("input", function () {
  if (this.getAttribute("aria-invalid") === "true") check(this, n === "name" ? this.value.trim().length > 0 : this.value.replace(/\D/g, "").length >= 10);
}));

/* ---------- WhatsApp button and chat ---------- */
const wa = document.getElementById("wa"), waFab = wa.querySelector(".wa__fab"), waPanel = document.getElementById("wa-panel");
let typingTimer;
function setChat(open, { focus = true, typing = false } = {}) {
  waPanel.hidden = !open;
  waFab.setAttribute("aria-expanded", open);
  wa.classList.remove("has-dot");
  clearTimeout(typingTimer);
  if (open && typing && !reduce) {
    wa.classList.add("is-typing");
    typingTimer = setTimeout(() => wa.classList.remove("is-typing"), 1100);
  } else wa.classList.remove("is-typing");
  if (open) { try { sessionStorage.setItem("waSeen", "1"); } catch (e) {} }
  if (open && focus) wa.querySelector(".wa__chips a").focus();
}
waFab.addEventListener("click", () => setChat(waPanel.hidden));
wa.querySelector(".wa__x").addEventListener("click", () => { setChat(false); waFab.focus(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !waPanel.hidden) { setChat(false); waFab.focus(); }
});
// The button pops in after the hero settles; the chat comes up once per visit
setTimeout(() => wa.classList.add("is-in"), reduce ? 0 : 1600);
let seen = false;
try { seen = sessionStorage.getItem("waSeen") === "1"; } catch (e) {}
if (!seen) {
  setTimeout(() => wa.classList.add("has-dot"), 2600);
  setTimeout(() => {
    if (waPanel.hidden && !lb.open && !nav.classList.contains("is-open")) setChat(true, { focus: false, typing: true });
  }, 6500);
}

document.getElementById("yr").textContent = new Date().getFullYear();

/* ---------- Statement words (used by the word-highlight moment) ---------- */
const stmt = document.querySelector("[data-words]");
(function wrapWords(node) {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
        else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) wrapWords(n);
  });
})(stmt);
const words = [...stmt.querySelectorAll(".w")];

/* ---------- Motion (GSAP) ---------- */
function showStatic() {
  document.querySelectorAll(".hero__box, .trust li, .hero__word").forEach(el => (el.style.visibility = "visible"));
  words.forEach(w => w.classList.add("on"));
}
function motion() {
  if (reduce || !window.gsap) return showStatic();
  gsap.registerPlugin(ScrollTrigger);

  // Hero: plays once on load
  document.fonts.ready.then(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.set(".hero__box", { autoAlpha: 1 }, 0)
      .from(".hero__img", { scale: 1.08, xPercent: 3, autoAlpha: 0, duration: 1.6, ease: "power2.out" }, 0)
      .fromTo(".hero__word", { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.4, ease: "power3.out" }, 0.3)
      .from(".hero__hi", { y: 12, autoAlpha: 0, duration: 0.5 }, 0.2)
      .from(".hero__big", { yPercent: 60, autoAlpha: 0, duration: 0.9, ease: "power4.out" }, 0.3)
      .from(".hero__it", { y: 24, autoAlpha: 0, duration: 0.8 }, 0.55)
      .from(".hero__lead", { y: 14, autoAlpha: 0, duration: 0.6 }, 0.8)
      .from(".hero__cta .btn", { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, 0.95)
      .fromTo(".trust li", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.08 }, 1.1);
  });

  // Moment 1, word-highlight: words turn to ink as the statement crosses the middle of the screen
  ScrollTrigger.create({
    trigger: stmt,
    start: "top 70%",
    end: "bottom 40%",
    scrub: true,
    onUpdate: self => {
      const n = Math.round(self.progress * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    },
  });

  // Moment 2, picture-develops: the contractor photo develops like a print, once
  gsap.fromTo("[data-develop] img",
    { filter: "grayscale(1) contrast(.55) brightness(1.35)", scale: 1.06 },
    { filter: "grayscale(0) contrast(1) brightness(1)", scale: 1, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: "[data-develop]", start: "top 70%", once: true } });
}
// GSAP loads deferred before this file; if the CDN fails, show everything as it is
motion();
