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