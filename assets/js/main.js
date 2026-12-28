const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Soft fallback if a remote photo cannot load
const fallback = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 50"><rect width="40" height="50" fill="#e9f0ea"/><circle cx="27" cy="16" r="6" fill="#ecdfd0"/><path d="M0 40Q12 28 24 38T40 34V50H0Z" fill="#4f7161"/></svg>');
$$("img[data-photo]").forEach((i) => {
  const fail = () => { i.src = fallback; i.classList.add("no-photo"); };
  i.addEventListener("error", fail, { once: true });
  if (i.complete && !i.naturalWidth) fail();
});

window.lucide?.createIcons();

// Breathing guide
const breathBtn = $("#breath-btn");
if (breathBtn) {
  const circle = $("#breath"), word = $("#breath-word");
  let timer, on = false;
  const phases = [["in", "Breathe in", 4000], ["hold", "Hold", 4000], ["out", "Breathe out", 6000]];
  const run = (n) => {
    const [p, t, ms] = phases[n % 3];
    circle.dataset.phase = p;
    word.textContent = t;
    $$("[data-pill]").forEach((x) => x.toggleAttribute("data-active", x.dataset.pill === p));
    timer = setTimeout(() => run(n + 1), ms);
  };
  breathBtn.addEventListener("click", () => {
    on = !on;
    breathBtn.textContent = on ? "Stop" : "Start breathing";
    if (on) run(0);
    else { clearTimeout(timer); circle.dataset.phase = ""; word.textContent = "Ready"; $$("[data-pill]").forEach((x) => x.removeAttribute("data-active")); }
  });
}

// Grounding checklist
const ground = $("#ground");
if (ground) {
  const boxes = $$("input", ground), out = $("#ground-count");
  ground.addEventListener("change", () => {
    const n = boxes.filter((b) => b.checked).length;
    out.textContent = n === boxes.length ? "All five done. Notice how your body feels now." : `${n} of ${boxes.length} done`;
  });
}

// Filters (therapists, resources)
$$("[data-filter-group]").forEach((group) => {
  const items = $$(group.dataset.filterGroup);
  $$("button", group).forEach((b) => b.addEventListener("click", () => {
    $$("button", group).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    items.forEach((el) => el.classList.toggle("hidden", b.dataset.value !== "all" && !el.dataset.tags.split(" ").includes(b.dataset.value)));
    window.AOS?.refresh();
  }));
});

// Validation
const validate = (scope) => {
  let first;
  $$("input[required], select[required], textarea[required]", scope).forEach((f) => {
    const bad = f.type === "radio" ? !$(`input[name="${f.name}"]:checked`, scope) : !f.checkValidity() || (f.type !== "checkbox" && !f.value.trim());
    f.setAttribute("aria-invalid", String(bad));
    const msg = $(`[data-error="${f.name}"]`, scope);
    if (msg) msg.classList.toggle("hidden", !bad);
    if (bad && !first) first = f;
  });
  first?.focus();
  return !first;
};

// Contact form (not connected to a server)
$$("form[data-simple]").forEach((form) => form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate(form)) return;
  $("[data-done]", form).classList.remove("hidden");
}));

// Booking steps. Nothing is stored in the browser: answers here can be sensitive.
const booking = $("#booking");
if (booking) {
  const steps = $$("[data-step]", booking), bar = $$("[data-bar]");
  let at = 0;
  const show = (n) => {
    at = n;
    steps.forEach((s, i) => s.classList.toggle("hidden", i !== n));
    bar.forEach((b, i) => { b.classList.toggle("bg-sage", i <= n); b.classList.toggle("bg-mint", i > n); });
    $("h2", steps[n])?.focus();
  };
  const wanted = new URLSearchParams(location.search).get("with");
  if (wanted) { const r = $(`input[name="therapist"][value="${CSS.escape(wanted)}"]`, booking); if (r) r.checked = true; }
  $$("[data-next]", booking).forEach((b) => b.addEventListener("click", () => validate(steps[at]) && show(at + 1)));
  $$("[data-back]", booking).forEach((b) => b.addEventListener("click", () => show(at - 1)));
  booking.addEventListener("submit", (e) => {
    e.preventDefault();
    if (at < steps.length - 2) { if (validate(steps[at])) show(at + 1); return; }
    if (validate(steps[at])) show(steps.length - 1);
  });
}

if (window.Swiper && $(".team-swiper")) {
  new Swiper(".team-swiper", {
    slidesPerView: 1.15, spaceBetween: 20, loop: true, speed: 600,
    autoplay: matchMedia("(prefers-reduced-motion: reduce)").matches ? false : { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true },
    navigation: { prevEl: ".team-prev", nextEl: ".team-next" },
    breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } },
  });
}

// Preselect booking answers passed from the home page
if (booking) {
  const q = new URLSearchParams(location.search);
  ["service", "mode"].forEach((n) => { const r = q.get(n) && $(`input[name="${n}"][value="${CSS.escape(q.get(n))}"]`, booking); if (r) r.checked = true; });
  if (q.get("date")) $('input[name="date"]', booking).value = q.get("date");
}

// AOS last, so layout is final before it measures
if (window.AOS && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  AOS.init({ duration: 600, once: true, offset: 40 });
  new ResizeObserver(() => AOS.refresh()).observe(document.body);
} else $$("[data-aos]").forEach((e) => e.removeAttribute("data-aos"));

// Video popup: load on open, unload on close so the sound stops
const videoModal = document.querySelector("#video-modal");
if (videoModal) {
  const frame = videoModal.querySelector("iframe");
  document.querySelectorAll("[data-video]").forEach((b) => b.addEventListener("click", () => { frame.src = `${b.dataset.video}?autoplay=1&rel=0`; videoModal.showModal(); }));
  videoModal.addEventListener("click", (e) => { if (e.target === videoModal || e.target.closest("[data-close]")) videoModal.close(); });
  videoModal.addEventListener("close", () => frame.removeAttribute("src"));
}
