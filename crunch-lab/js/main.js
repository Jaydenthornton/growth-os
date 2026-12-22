/* =========================================================
   CRUNCH LAB — main.js
   Small, separate pieces of behaviour. Each one is labelled.
   ========================================================= */

/* ---------- Opening hours (edit here if they change) ----------
   Days: 1 = Monday ... 7 = Sunday. Times are 24-hour.            */
const HOURS = {
  1: { open: 15, close: 23 },
  2: { open: 15, close: 23 },
  3: { open: 15, close: 23 },
  4: { open: 15, close: 23 },
  5: { open: 15, close: 23 },
  6: { open: 12, close: 23 },
  7: { open: 12, close: 23 },
};
const TIME_ZONE = "Australia/Sydney"; // the truck's time, not the visitor's

/* ---------- 1. Nav shadow + smaller logo after scrolling ---------- */
const nav = document.querySelector(".nav");
window.addEventListener("scroll", () => {
  nav.classList.toggle("is-scrolled", window.scrollY > 40);
});

/* ---------- 2. Mobile hamburger menu ---------- */
const toggle = document.querySelector(".nav__toggle");
const mobileMenu = document.querySelector(".nav__mobile");

toggle.addEventListener("click", () => {
  const isOpen = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!isOpen));
  mobileMenu.hidden = isOpen;
});
// Close the menu after tapping a link
mobileMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  })
);

/* ---------- 3. Scroll reveal animations ----------
   IntersectionObserver tells us when an element enters the screen. */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target); // only animate once
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll(".reveal").forEach((el) => {
  // Cards in the same row appear one after another (a "stagger")
  const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.style.transitionDelay = `${siblings.indexOf(el) * 0.12}s`;
  revealObserver.observe(el);
});

/* ---------- 4. Time helpers ---------- */
// Returns the current day (1-7), hour and minute in Sydney
function getTruckTime() {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type) => parts.find((p) => p.type === type).value;
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return {
    day: dayNames.indexOf(get("weekday")) + 1,
    hour: Number(get("hour")),
    minute: Number(get("minute")),
  };
}

// Turns 15 into "3pm", 12 into "12pm"
function formatHour(h) {
  const suffix = h >= 12 ? "pm" : "am";
  return `${h % 12 || 12}${suffix}`;
}

/* ---------- 5. Live "Open now / Closed" badge + clock ---------- */
const statusEl = document.getElementById("liveStatus");
const statusText = statusEl.querySelector(".live-box__status-text");
const clockEl = document.getElementById("localTime");

function updateLiveStatus() {
  const { day, hour, minute } = getTruckTime();
  const today = HOURS[day];
  const now = hour + minute / 60;
  const isOpen = now >= today.open && now < today.close;

  statusEl.classList.toggle("is-open", isOpen);
  statusEl.classList.toggle("is-closed", !isOpen);

  if (isOpen) {
    statusText.textContent = `Open now · until ${formatHour(today.close)}`;
  } else if (now < today.open) {
    statusText.textContent = `Closed · opens ${formatHour(today.open)} today`;
  } else {
    const tomorrow = HOURS[(day % 7) + 1];
    statusText.textContent = `Closed · opens ${formatHour(tomorrow.open)} tomorrow`;
  }

  clockEl.textContent = new Date().toLocaleTimeString("en-AU", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  });

  // Highlight today's row in the hours list
  document.querySelectorAll(".hours li").forEach((row) => {
    const days = row.dataset.days.split(",").map(Number);
    row.classList.toggle("is-today", days.includes(day));
  });
}

updateLiveStatus();
setInterval(updateLiveStatus, 30 * 1000); // refresh every 30 seconds

/* ---------- 6. Typing animation for the address ---------- */
const addressEl = document.getElementById("address");
const liveBox = document.querySelector(".live-box");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function typeAddress() {
  if (reduceMotion) return; // keep the full text for people who prefer less motion
  const text = addressEl.dataset.text;
  let i = 0;
  addressEl.textContent = "";
  addressEl.classList.add("is-typing");

  const timer = setInterval(() => {
    addressEl.textContent = text.slice(0, ++i);
    if (i >= text.length) {
      clearInterval(timer);
      setTimeout(() => addressEl.classList.remove("is-typing"), 1200);
    }
  }, 55);
}

// Start typing once the map box scrolls into view (after the map opens)
const boxObserver = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) {
      setTimeout(typeAddress, 700);
      boxObserver.disconnect();
    }
  },
  { threshold: 0.3 }
);
boxObserver.observe(liveBox);

/* ---------- 7. Copy address button ---------- */
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-shown");
  setTimeout(() => toast.classList.remove("is-shown"), 2000);
}

document.getElementById("copyAddress").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(addressEl.dataset.text);
    showToast("Address copied! 📍");
  } catch {
    // Some browsers block clipboard access (e.g. when opened as a file)
    showToast("Couldn't copy. Press and hold the address instead.");
  }
});

/* ---------- 8. Hero video ----------
   Only show the video once it has really loaded. If images/hero.mp4
   doesn't exist yet, the glowing background shows instead of a black box. */
const heroVideo = document.querySelector(".hero__video");
heroVideo.addEventListener("loadeddata", () => heroVideo.classList.add("is-loaded"));

/* ---------- 9. Scrolling strip ----------
   Copies the words until a strip is at least 2 screens wide, then doubles it.
   The animation slides it exactly half way, so the loop never shows a gap. */
function fillStrip(track) {
  const group = track.querySelector(".ticker__group");
  track.querySelectorAll(".ticker__group:not(:first-child)").forEach((g) => g.remove());

  while (track.scrollWidth < window.innerWidth * 1.2) {
    track.appendChild(group.cloneNode(true));
  }
  // Duplicate everything once so both halves are identical
  [...track.children].forEach((g) => track.appendChild(g.cloneNode(true)));
}

const tracks = document.querySelectorAll(".ticker__track");
tracks.forEach(fillStrip);
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => tracks.forEach(fillStrip), 200);
});

/* ---------- 10. Menu tabs ---------- */
const tabButtons = document.querySelectorAll(".menu-tabs__btn");
const slider = document.querySelector(".menu-tabs__slider");

// Moves the dark pill so it sits exactly behind the given button
function moveSlider(button) {
  slider.style.width = `${button.offsetWidth}px`;
  slider.style.transform = `translateX(${button.offsetLeft}px)`;
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // Switch which button looks active
    tabButtons.forEach((b) => {
      b.classList.toggle("is-active", b === button);
      b.setAttribute("aria-selected", String(b === button));
    });
    // Show the matching panel, hide the others
    document.querySelectorAll(".menu-panel").forEach((panel) => {
      const show = panel.id === button.dataset.panel;
      panel.hidden = !show;
      panel.classList.toggle("is-active", show);
    });
    moveSlider(button);
  });
});

// Place the slider under the first tab once fonts have loaded (they change the width)
const activeTab = () => document.querySelector(".menu-tabs__btn.is-active");
document.fonts.ready.then(() => moveSlider(activeTab()));
window.addEventListener("resize", () => moveSlider(activeTab()));

/* ---------- 11. Extra sauce picker ---------- */
const sauces = document.querySelectorAll(".sauce");
const extrasTotal = document.getElementById("extrasTotal");

// Restarts a CSS animation by taking the class off and putting it back
function replay(el, className) {
  el.classList.toggle(className, false);
  void el.offsetWidth; // makes the browser notice the class was gone
  el.classList.toggle(className, true);
}

sauces.forEach((sauce) => {
  sauce.addEventListener("click", () => {
    const isOn = sauce.getAttribute("aria-pressed") === "true";
    sauce.setAttribute("aria-pressed", String(!isOn));
    replay(sauce, "is-popping");

    // Add up the prices of every selected sauce
    let total = 0;
    sauces.forEach((s) => {
      if (s.getAttribute("aria-pressed") === "true") total += Number(s.dataset.price);
    });
    extrasTotal.textContent = `$${total}`;
    replay(extrasTotal, "is-bumped");
  });
});

/* ---------- 12. Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
