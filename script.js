(() => {
  const $ = (id) => document.getElementById(id);
  const welcome = $("welcome");
  const audio = $("backgroundMusic");
  const player = $("musicPlayer");
  const musicToggle = $("musicToggle");
  const musicStatus = $("musicStatus");
  const muteToggle = $("muteToggle");
  const volume = $("volume");

  function closeWelcome() {
    welcome.hidden = true;
    document.body.classList.remove("no-scroll");
  }
  async function startMusic() {
    try {
      audio.volume = Number(volume.value);
      await audio.play();
      player.classList.add("playing");
      musicToggle.textContent = "Ⅱ";
      musicToggle.setAttribute("aria-label", "Pause music");
      musicStatus.textContent = "Now playing";
    } catch (error) {
      musicStatus.textContent = "Could not play — tap retry";
      musicToggle.textContent = "▶";
      console.warn("Audio playback failed:", error);
    }
  }
  $("enterMusic").addEventListener("click", async () => { closeWelcome(); await startMusic(); });
  $("enterSilent").addEventListener("click", closeWelcome);
  musicToggle.addEventListener("click", async () => {
    if (audio.paused) await startMusic();
    else {
      audio.pause(); player.classList.remove("playing"); musicToggle.textContent = "▶";
      musicToggle.setAttribute("aria-label", "Play music"); musicStatus.textContent = "Paused";
    }
  });
  muteToggle.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteToggle.textContent = audio.muted ? "♪̸" : "♪";
    muteToggle.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
    musicStatus.textContent = audio.muted ? "Muted" : (audio.paused ? "Music is off" : "Now playing");
  });
  volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
    if (audio.volume > 0 && audio.muted) { audio.muted = false; muteToggle.textContent = "♪"; }
  });
  audio.addEventListener("error", () => { musicStatus.textContent = "Audio unavailable — check the MP3 file"; });
  audio.addEventListener("ended", () => { player.classList.remove("playing"); musicToggle.textContent = "▶"; });

  // Countdown targets midnight IST because no reception time was supplied.
  const target = new Date("2027-02-27T00:00:00+05:30").getTime();
  function updateCountdown() {
    const remaining = Math.max(0, target - Date.now());
    $("days").textContent = String(Math.floor(remaining / 86400000));
    $("hours").textContent = String(Math.floor((remaining % 86400000) / 3600000)).padStart(2, "0");
    $("minutes").textContent = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, "0");
    $("seconds").textContent = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
  }
  updateCountdown(); window.setInterval(updateCountdown, 1000);

  const navToggle = $("navToggle"), navLinks = $("navLinks");
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false");
  }));
  const header = document.querySelector(".site-header"), backTop = $("backTop");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 40); backTop.classList.toggle("visible", window.scrollY > 600); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("in-view"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
  } else document.querySelectorAll(".reveal").forEach(el => el.classList.add("in-view"));

  const lightbox = $("lightbox"), lightboxImage = $("lightboxImage");
  document.querySelectorAll(".gallery-item").forEach(item => item.addEventListener("click", () => {
    const img = item.querySelector("img"); lightboxImage.src = item.dataset.full; lightboxImage.alt = img.alt;
    lightbox.hidden = false; document.body.classList.add("no-scroll"); $("lightboxClose").focus();
  }));
  function closeLightbox() { lightbox.hidden = true; lightboxImage.removeAttribute("src"); document.body.classList.remove("no-scroll"); }
  $("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });
})();

// Scroll-controlled temple reveal and seven symbolic steps.
(() => {
  const track = document.getElementById("templeJourney");
  const stage = document.getElementById("journeyStage");
  if (!track || !stage) return;
  const scenes = Array.from(stage.querySelectorAll("[data-journey-scene]"));
  const steps = Array.from(stage.querySelectorAll(".journey-step"));
  const progressFill = document.getElementById("journeyProgressFill");
  const progressLabel = document.getElementById("journeyProgressLabel");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let rafPending = false;
  function renderJourney() {
    rafPending = false;
    const bounds = track.getBoundingClientRect();
    const distance = Math.max(1, track.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -bounds.top / distance));
    const phase = Math.min(3, Math.floor(progress * 4));
    const phaseProgress = Math.min(1, Math.max(0, (progress - phase / 4) * 4));
    stage.style.setProperty("--journey-progress", progress.toFixed(4));
    stage.style.setProperty("--gopuram-scale", reducedMotion ? "1.035" : (1.035 + progress * 0.22).toFixed(3));
    stage.style.setProperty("--gopuram-y", reducedMotion ? "0%" : String(-progress * 8) + "%");
    const doorOpen = reducedMotion ? 0 : Math.min(1, progress / 0.13);
    stage.style.setProperty("--door-left", String(-doorOpen * 112) + "%");
    stage.style.setProperty("--door-right", String(doorOpen * 112) + "%");
    scenes.forEach((scene, index) => {
      const active = index === phase;
      scene.classList.toggle("is-active", active);
      scene.setAttribute("aria-hidden", String(!active));
      scene.inert = !active;
    });
    if (phase === 1) {
      steps.forEach((step, index) => step.classList.toggle("seen", phaseProgress >= (index + 0.12) / steps.length));
    } else if (phase > 1) {
      steps.forEach(step => step.classList.add("seen"));
    }
    if (progressFill) progressFill.style.height = String(Math.round(progress * 100)) + "%";
    if (progressLabel) progressLabel.textContent = String(phase + 1).padStart(2, "0") + " / 04";
  }
  function scheduleRender() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(renderJourney);
  }
  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", scheduleRender);
  renderJourney();
})();