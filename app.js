"use strict";

const campaigns = [
  {
    name: "Overdrive", image: "hero", caption: "Eyewear launch concept",
    alt: "Creator in orange racing glasses against a deep blue sky",
    lines: ["Overdrive", "Built for the fast lane."]
  },
  {
    name: "Squeeze!", image: "squeeze", caption: "Citrus soda launch concept",
    alt: "An orange soda can splashing beside a cut orange",
    lines: ["Right out of the fridge.", "Meet your afternoon squeeze."]
  },
  {
    name: "Frequency", image: "frequency", caption: "Creator spotlight concept",
    alt: "DJ wearing headphones in a room lit in magenta and blue",
    lines: ["Frequency", "Find your after-hours sound."]
  },
  {
    name: "Stride", image: "stride", caption: "Sportswear launch concept",
    alt: "Runner in white trainers rounding an outdoor track",
    lines: ["Stride", "One more lap."]
  }
];

function imagePath(campaign) {
  return `assets/${campaign.image}.webp`;
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const menu = document.querySelector(".menu-button");
const navigation = document.querySelector("#nav-links");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  navigation.classList.toggle("is-open", open);
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia("(max-width: 750px)").addEventListener("change", () => setMenu(false));

const heroImage = document.querySelector("#hero-image");
const heroBack = document.querySelector("#hero-back");
let heroAnimation;

document.querySelector(".choices").addEventListener("click", event => {
  const button = event.target.closest("[data-campaign]");
  if (!button || button.getAttribute("aria-pressed") === "true") return;
  const index = Number(button.dataset.campaign);
  const campaign = campaigns[index];
  event.currentTarget.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
  button.setAttribute("aria-pressed", "true");
  heroImage.src = imagePath(campaign);
  heroImage.alt = campaign.alt;
  heroBack.src = imagePath(campaigns[(index + 1) % 3]);
  document.querySelector("#hero-title-card").textContent = campaign.name;
  document.querySelector("#hero-caption").textContent = campaign.caption;

  if (!reducedMotion.matches) {
    heroAnimation?.cancel();
    heroAnimation = heroImage.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 220 });
  }
});

const treatments = [
  ["Meet your afternoon squeeze.", "Open on the splash, then introduce the drink as an afternoon pick-me-up."],
  ["Hear that fizz?", "Crop in on the open tab and let the bubbles sell the first sip."],
  ["Big citrus. Cold can.", "Give the can the full frame and lead with flavor in the on-screen line."]
];
document.querySelector(".feature-options").addEventListener("click", event => {
  const button = event.target.closest("[data-treatment]");
  if (!button || button.getAttribute("aria-pressed") === "true") return;
  const index = Number(button.dataset.treatment);
  event.currentTarget.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
  button.setAttribute("aria-pressed", "true");
  document.querySelector(".feature-art").dataset.treatment = String(index);
  document.querySelector("#treatment-copy").textContent = treatments[index][0];
  document.querySelector("#treatment-note").textContent = treatments[index][1];
});

const track = document.querySelector("#gallery-track");
const cards = [...track.querySelectorAll(".gallery-card")];
const galleryPrev = document.querySelector("#gallery-prev");
const galleryNext = document.querySelector("#gallery-next");

function updateGalleryControls() {
  galleryPrev.disabled = track.scrollLeft <= 2;
  galleryNext.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
}

function moveGallery(direction) {
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  track.scrollBy({ left: step * direction, behavior: reducedMotion.matches ? "auto" : "smooth" });
}
galleryPrev.addEventListener("click", () => moveGallery(-1));
galleryNext.addEventListener("click", () => moveGallery(1));
track.addEventListener("scroll", updateGalleryControls, { passive: true });
new ResizeObserver(updateGalleryControls).observe(track);
updateGalleryControls();

const motionDialog = document.querySelector("#motion-dialog");
const motionImage = document.querySelector("#motion-image");
const motionCaption = document.querySelector("#motion-caption");
const motionPlay = document.querySelector("#motion-play");
const motionProgress = document.querySelector("#motion-progress");
const duration = Number(motionProgress.max);
let activeMotion = campaigns[0];
let elapsed = 0;
let animationFrame = null;
let previousTime = null;

function renderMotion() {
  const progress = elapsed / duration;
  motionProgress.value = String(elapsed);
  if (!reducedMotion.matches) {
    motionImage.style.transform = `scale(${1 + progress * .15}) translateX(${-progress * 2}%)`;
  } else {
    motionImage.style.transform = "";
  }
  motionCaption.textContent = activeMotion.lines[Number(progress >= .58)];
}

function pauseMotion() {
  if (animationFrame !== null) cancelAnimationFrame(animationFrame);
  animationFrame = null;
  previousTime = null;
  motionPlay.textContent = elapsed >= duration ? "Replay" : "Play";
}

function advanceMotion(time) {
  if (previousTime !== null) elapsed = Math.min(duration, elapsed + time - previousTime);
  previousTime = time;
  renderMotion();
  if (elapsed < duration) animationFrame = requestAnimationFrame(advanceMotion);
  else pauseMotion();
}

function playMotion() {
  if (elapsed >= duration) elapsed = 0;
  motionPlay.textContent = "Pause";
  animationFrame = requestAnimationFrame(advanceMotion);
}

track.addEventListener("click", event => {
  const card = event.target.closest("[data-motion]");
  if (!card) return;
  activeMotion = campaigns[Number(card.dataset.motion)];
  document.querySelector("#motion-title").textContent = activeMotion.name;
  motionImage.src = imagePath(activeMotion);
  motionImage.alt = activeMotion.alt;
  elapsed = 0;
  renderMotion();
  motionDialog.showModal();
  if (!reducedMotion.matches) playMotion();
});

motionPlay.addEventListener("click", () => {
  if (animationFrame === null) playMotion();
  else pauseMotion();
});
motionProgress.addEventListener("input", () => {
  elapsed = Number(motionProgress.value);
  renderMotion();
  if (animationFrame === null || elapsed >= duration) pauseMotion();
});
motionDialog.addEventListener("close", pauseMotion);
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) pauseMotion();
  renderMotion();
});

const briefDialog = document.querySelector("#brief-dialog");
const briefForm = document.querySelector("#brief-form");
const briefStatus = document.querySelector("#brief-status");

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
document.querySelector("#open-brief").addEventListener("click", () => {
  briefStatus.textContent = "";
  briefDialog.showModal();
});

briefForm.addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(briefForm);
  const fields = [["Name", "name"], ["Brand", "brand"], ["Service", "service"], ["Project", "idea"]];
  const lines = fields.map(([label, key]) => `${label}: ${form.get(key).trim()}`);
  const file = new Blob([["Offcut Studio project brief", "", ...lines, ""].join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");
  download.href = url;
  download.download = "offcut-project-brief.txt";
  download.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  briefStatus.textContent = "Your brief is ready in your downloads.";
});

