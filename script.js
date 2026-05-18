const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
const track = document.querySelector("#track");
const audioButton = document.querySelector(".audio-toggle");
const audioLabel = audioButton?.querySelector(".audio-label");

audioButton?.addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const isActive = button.getAttribute("aria-pressed") === "true";
  const nextState = !isActive;

  if (!track) return;

  try {
    if (nextState) {
      track.volume = 0.86;
      await track.play();
    } else {
      track.pause();
    }

    setAudioState(nextState);
  } catch {
    setAudioState(false);
  }
});

track?.addEventListener("ended", () => {
  setAudioState(false);
  track.currentTime = 0;
});

const setAudioState = (isPlaying) => {
  audioButton?.setAttribute("aria-pressed", String(isPlaying));
  if (audioLabel) audioLabel.textContent = isPlaying ? "On" : "Audio";
};

if (!reduceMotion && !isCoarsePointer) {
  const hero = document.querySelector(".hero");
  let rafId = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  const renderParallax = () => {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    root.style.setProperty("--mx", currentX.toFixed(3));
    root.style.setProperty("--my", currentY.toFixed(3));
    rafId = Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002
      ? requestAnimationFrame(renderParallax)
      : 0;
  };

  const queueParallax = (x, y) => {
    targetX = x;
    targetY = y;
    if (!rafId) rafId = requestAnimationFrame(renderParallax);
  };

  hero?.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    queueParallax(
      (event.clientX - rect.left) / rect.width - 0.5,
      (event.clientY - rect.top) / rect.height - 0.5
    );
  }, { passive: true });

  window.addEventListener("deviceorientation", (event) => {
    if (event.gamma == null || event.beta == null) return;
    queueParallax(
      Math.max(-0.5, Math.min(0.5, event.gamma / 60)),
      Math.max(-0.5, Math.min(0.5, (event.beta - 35) / 80))
    );
  }, { passive: true });
}

if (!reduceMotion && isCoarsePointer) {
  let scrollRaf = 0;

  window.addEventListener("scroll", () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      const shift = Math.max(-0.18, Math.min(0.18, window.scrollY / window.innerHeight * 0.18));
      root.style.setProperty("--mx", "0");
      root.style.setProperty("--my", shift.toFixed(3));
      scrollRaf = 0;
    });
  }, { passive: true });
}

const revealItems = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.18 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
