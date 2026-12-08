const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      primaryNav.classList.remove("is-open");
    }
  });
}

const playfield = document.querySelector("#playfield");
const sliceLayer = document.querySelector("#slice-layer");
const scoreLabel = document.querySelector("#score");
const instruction = document.querySelector("#demo-instruction");
const demoCover = document.querySelector("#demo-cover");
const startButton = document.querySelector("#start-demo");
const coverKicker = document.querySelector("#demo-cover-kicker");
const coverTitle = document.querySelector("#demo-cover-title");
const coverMessage = document.querySelector("#demo-cover-message");
const downloadLink = document.querySelector("#demo-download");
const timeLabel = document.querySelector("#demo-time");

if (playfield && sliceLayer && scoreLabel && demoCover && startButton && coverKicker && coverTitle && coverMessage && downloadLink && timeLabel) {
  const fruits = Array.from(playfield.querySelectorAll("[data-fruit]"));
  const roundLength = 20;
  let score = 0;
  let secondsRemaining = roundLength;
  let timerId;
  let drawing = false;
  let started = false;
  let finished = false;
  let lastPoint = null;
  let fadeTimer;
  let trail = null;

  const getPoint = (event) => {
    const bounds = playfield.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      width: bounds.width,
      height: bounds.height,
    };
  };

  const makeTrail = () => {
    trail = document.createElementNS("http://www.w3.org/2000/svg", "path");
    trail.setAttribute("class", "slice-line");
    sliceLayer.append(trail);
  };

  const updateTrail = (point) => {
    if (!trail || !lastPoint) return;
    const path = trail.getAttribute("d") || `M ${lastPoint.x} ${lastPoint.y}`;
    trail.setAttribute("d", `${path} L ${point.x} ${point.y}`);
  };

  const sliceAt = (point) => {
    for (const fruit of fruits) {
      if (fruit.classList.contains("sliced")) continue;
      const bounds = fruit.getBoundingClientRect();
      const fieldBounds = playfield.getBoundingClientRect();
      const centerX = bounds.left - fieldBounds.left + bounds.width / 2;
      const centerY = bounds.top - fieldBounds.top + bounds.height / 2;
      const radius = Math.max(bounds.width, bounds.height) * 0.47;
      if (Math.hypot(point.x - centerX, point.y - centerY) < radius) {
        fruit.classList.add("sliced");
        score += 10;
        scoreLabel.textContent = String(score).padStart(3, "0");
        if (instruction) instruction.textContent = "NICE SLICE!";
        if (fruits.every((item) => item.classList.contains("sliced"))) {
          endDemo("You sliced every fruit in the preview. Download the full game to continue the adventure.");
        }
      }
    }
  };

  const endDemo = (message) => {
    if (finished) return;
    finished = true;
    started = false;
    drawing = false;
    lastPoint = null;
    window.clearInterval(timerId);
    demoCover.hidden = false;
    demoCover.classList.add("demo-cover--result");
    coverKicker.textContent = "PREVIEW COMPLETE";
    coverTitle.textContent = "Hungry for more?";
    coverMessage.textContent = message;
    startButton.hidden = true;
    downloadLink.hidden = false;
  };

  startButton.addEventListener("click", () => {
    if (started || finished) return;
    started = true;
    demoCover.hidden = true;
    if (instruction) instruction.textContent = "SLICE AS MUCH AS YOU CAN";
    timerId = window.setInterval(() => {
      secondsRemaining -= 1;
      timeLabel.textContent = String(secondsRemaining);
      if (secondsRemaining <= 0) {
        endDemo("Your 20-second round is up. Download the full game to play all five chapters.");
      }
    }, 1000);
  });

  playfield.addEventListener("pointerdown", (event) => {
    if (!started || finished) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    drawing = true;
    playfield.setPointerCapture(event.pointerId);
    lastPoint = getPoint(event);
    makeTrail();
    sliceAt(lastPoint);
  });

  playfield.addEventListener("pointermove", (event) => {
    if (!drawing || !started || finished) return;
    const point = getPoint(event);
    updateTrail(point);
    sliceAt(point);
    lastPoint = point;
  });

  const endSwipe = () => {
    drawing = false;
    lastPoint = null;
    if (fadeTimer) window.clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(() => {
      if (trail) trail.remove();
      trail = null;
    }, 350);
  };

  playfield.addEventListener("pointerup", endSwipe);
  playfield.addEventListener("pointercancel", endSwipe);
}
