const filterButtons = [...document.querySelectorAll("[data-filter]")];
const entries = [...document.querySelectorAll("[data-kind]")];
const filterStatus = document.querySelector("#filter-status");

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    for (const option of filterButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    for (const entry of entries) {
      entry.hidden = filter !== "all" && entry.dataset.kind !== filter;
    }
    const visibleCount = entries.filter(entry => !entry.hidden).length;
    filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? "experiment" : "experiments"} shown`;
  });
}

const optic = document.querySelector(".optic");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
optic.addEventListener("pointermove", event => {
  if (reducedMotion.matches || event.pointerType === "touch") return;
  const bounds = optic.getBoundingClientRect();
  optic.style.setProperty("--x", `${event.clientX - bounds.left}px`);
  optic.style.setProperty("--y", `${event.clientY - bounds.top}px`);
});
optic.addEventListener("pointerleave", () => {
  optic.style.removeProperty("--x");
  optic.style.removeProperty("--y");
});

const seeds = [...document.querySelectorAll(".seed")];
const status = document.querySelector("#game-status");
const reset = document.querySelector("#game-reset");
const dwellTimers = new Map();

function cancelDwell(seed) {
  clearTimeout(dwellTimers.get(seed));
  dwellTimers.delete(seed);
}

function updateStatus() {
  const count = seeds.filter(seed => seed.getAttribute("aria-pressed") === "true").length;
  status.textContent = count === seeds.length ? "3 of 3 blooms. Garden complete!" : `${count} of ${seeds.length} blooms`;
}

function bloom(seed) {
  cancelDwell(seed);
  if (seed.getAttribute("aria-pressed") === "true") return;
  seed.setAttribute("aria-pressed", "true");
  updateStatus();
}

for (const seed of seeds) {
  seed.addEventListener("pointerenter", event => {
    if (event.pointerType === "touch" || seed.getAttribute("aria-pressed") === "true") return;
    dwellTimers.set(seed, setTimeout(() => bloom(seed), 500));
  });
  seed.addEventListener("pointerleave", () => cancelDwell(seed));
  seed.addEventListener("pointercancel", () => cancelDwell(seed));
  seed.addEventListener("click", () => bloom(seed));
}

reset.addEventListener("click", () => {
  for (const seed of seeds) {
    cancelDwell(seed);
    seed.setAttribute("aria-pressed", "false");
  }
  updateStatus();
});
