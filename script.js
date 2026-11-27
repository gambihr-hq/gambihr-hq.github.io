/* =========================================================
   GambiHR website — settings you'll want to change
   ========================================================= */
const CONFIG = {
  // Your Calendly event link (Calendly → Scheduling → your event → Copy link).
  calendlyUrl: "https://calendly.com/amira-ali-nasri/30min",

  // Shown as the "Contact" link in the footer.
  contactEmail: "hello@gambihr.com",
};

/* ---------- Nav ---------- */
const nav = document.querySelector(".nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 10));
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  })
);

/* ---------- Footer ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("footerEmail").href = `mailto:${CONFIG.contactEmail}`;

/* ---------- Pricing toggle ---------- */
document.querySelectorAll(".billing-toggle button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".billing-toggle button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const mode = btn.dataset.billing;
    document.querySelectorAll(".amount[data-monthly]").forEach((el) => {
      el.textContent = el.dataset[mode];
    });
  });
});

/* ---------- Price calculator ---------- */
// Prices come from the pricing cards above, so you only ever change them in one place (index.html).
const planPrices = {};
document.querySelectorAll(".price-card").forEach((card) => {
  const amount = card.querySelector(".amount[data-monthly]");
  if (amount) {
    planPrices[card.querySelector("h3").textContent.trim()] = {
      monthly: parseFloat(amount.dataset.monthly),
      annual: parseFloat(amount.dataset.annual),
    };
  }
});

const calc = { employees: 50, plan: "Growth", billing: "monthly" };
const calcRange = document.getElementById("calcRange");
const calcInput = document.getElementById("calcEmployees");
const money = (n) =>
  "$" + n.toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

function renderCalc() {
  const p = planPrices[calc.plan];
  const perMonth = calc.employees * p[calc.billing];
  const fullPrice = calc.employees * p.monthly * 12;
  document.getElementById("calcMonthly").textContent = money(perMonth);
  document.getElementById("calcYearly").textContent =
    `${money(perMonth * 12)} per year · ${money(p[calc.billing])} per employee`;
  document.getElementById("calcSave").textContent =
    calc.billing === "annual" ? `You save ${money(fullPrice - perMonth * 12)} a year` : "";
  document.getElementById("calcEnterprise").hidden = calc.employees < 500;
}

function setEmployees(n, fromInput) {
  n = Math.round(Number(n));
  if (!Number.isFinite(n)) return;
  calc.employees = Math.max(10, n);
  calcRange.value = Math.min(calc.employees, 500);
  if (!fromInput) calcInput.value = calc.employees;
  renderCalc();
}
calcRange.addEventListener("input", () => setEmployees(calcRange.value));
calcInput.addEventListener("input", () => { if (calcInput.value !== "") setEmployees(calcInput.value, true); });
calcInput.addEventListener("blur", () => { calcInput.value = calc.employees; });

document.querySelectorAll("[data-calc-plan], [data-calc-billing]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const key = btn.dataset.calcPlan ? "plan" : "billing";
    calc[key] = btn.dataset.calcPlan || btn.dataset.calcBilling;
    btn.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    renderCalc();
  })
);
renderCalc();

/* ---------- Mobile booking bar: hide it when the demo section or footer is on screen ---------- */
const mobileCta = document.getElementById("mobileCta");
const ctaHiders = new Set();
const ctaObserver = new IntersectionObserver((entries) => {
  entries.forEach((en) => (en.isIntersecting ? ctaHiders.add(en.target) : ctaHiders.delete(en.target)));
  mobileCta.classList.toggle("hide", ctaHiders.size > 0 || window.scrollY < 300);
});
[document.getElementById("demo"), document.querySelector(".footer")].forEach((el) => ctaObserver.observe(el));
window.addEventListener("scroll", () =>
  mobileCta.classList.toggle("hide", ctaHiders.size > 0 || window.scrollY < 300)
);
mobileCta.classList.add("hide");

/* ---------- Calendly booking ---------- */
const embedEl = document.getElementById("calendlyEmbed");
const fallbackEl = document.getElementById("bookingFallback");
const linkEl = document.getElementById("calendlyLink");
const isPlaceholder = CONFIG.calendlyUrl.includes("YOUR-CALENDLY-NAME");

// Plan buttons tag the booking (shows in Calendly as utm_content) so you know which plan they clicked.
let chosenPlan = "";
function bookingUrl() {
  const url = new URL(CONFIG.calendlyUrl);
  url.searchParams.set("hide_gdpr_banner", "1");
  url.searchParams.set("primary_color", "5b3df5");
  url.searchParams.set("utm_source", "website");
  if (chosenPlan) url.searchParams.set("utm_content", chosenPlan);
  return url.toString();
}

function renderBooking() {
  linkEl.href = bookingUrl();
  if (isPlaceholder || !window.Calendly) {
    embedEl.innerHTML = "";
    fallbackEl.hidden = false;
    return;
  }
  fallbackEl.hidden = true;
  embedEl.innerHTML = "";
  window.Calendly.initInlineWidget({ url: bookingUrl(), parentElement: embedEl });
}

document.querySelectorAll("[data-plan]").forEach((btn) =>
  btn.addEventListener("click", () => {
    chosenPlan = btn.dataset.plan;
    renderBooking();
  })
);

// The Calendly script loads async; render once it's ready (or show the fallback button if it can't load).
window.addEventListener("load", renderBooking);
renderBooking();

/* ---------- Scroll reveal ---------- */
const revealTargets = document.querySelectorAll(".feature, .steps li, .price-card, .faq details, .section-head, .founder, .values div, .sec-item, .calc, .compare-wrap");
revealTargets.forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
  { threshold: 0.12 }
);
revealTargets.forEach((el) => io.observe(el));
