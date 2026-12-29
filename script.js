(() => {
  const byId = id => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const preloader = byId("preloader");
  const progressBar = byId("loadProgress");
  const progressPercent = byId("loadPercent");
  const welcome = byId("welcome");
  const audio = byId("backgroundMusic");
  const player = byId("musicPlayer");
  const playerButton = byId("musicToggle");
  const playerStatus = byId("musicStatus");
  const muteButton = byId("muteToggle");
  const volume = byId("volume");
  const headerMusic = byId("headerMusic");
  const headerMusicLabel = byId("headerMusicLabel");
  let musicStarted = false;

  // A quiet, brief entry sequence; it never blocks the invitation for long.
  let loadValue = 0;
  const loadTimer = window.setInterval(() => {
    loadValue = Math.min(92, loadValue + 8 + Math.random() * 12);
    if (progressBar) progressBar.style.width = loadValue + "%";
    if (progressPercent) progressPercent.textContent = String(Math.round(loadValue)).padStart(2, "0") + "%";
  }, 90);

  function finishLoading() {
    window.clearInterval(loadTimer);
    if (progressBar) progressBar.style.width = "100%";
    if (progressPercent) progressPercent.textContent = "100%";
    window.setTimeout(() => {
      if (preloader) preloader.classList.add("is-done");
      document.body.classList.remove("is-loading");
    }, reduceMotion ? 0 : 350);
  }
  if (document.readyState === "complete") finishLoading();
  else window.addEventListener("load", finishLoading, { once: true });

  function closeWelcome() {
    if (welcome) welcome.classList.add("is-hidden");
    document.body.classList.remove("no-scroll");
  }

  async function startMusic() {
    if (!audio) return;
    try {
      audio.volume = Number(volume ? volume.value : 0.45);
      await audio.play();
      musicStarted = true;
      if (player) player.classList.add("is-playing");
      if (playerButton) {
        playerButton.textContent = "Ⅱ";
        playerButton.setAttribute("aria-label", "Pause music");
      }
      if (playerStatus) playerStatus.textContent = "Now playing";
      if (headerMusicLabel) headerMusicLabel.textContent = "Music on";
      if (headerMusic) headerMusic.setAttribute("aria-label", "Pause music");
    } catch (error) {
      if (playerStatus) playerStatus.textContent = "Tap to retry music";
      if (headerMusicLabel) headerMusicLabel.textContent = "Play music";
      console.warn("Audio playback was blocked or unavailable.", error);
    }
  }

  function pauseMusic() {
    if (!audio) return;
    audio.pause();
    musicStarted = false;
    if (player) player.classList.remove("is-playing");
    if (playerButton) {
      playerButton.textContent = "▶";
      playerButton.setAttribute("aria-label", "Play music");
    }
    if (playerStatus) playerStatus.textContent = "Paused";
    if (headerMusicLabel) headerMusicLabel.textContent = "Play music";
    if (headerMusic) headerMusic.setAttribute("aria-label", "Play music");
  }

  const enterMusic = byId("enterMusic");
  const enterSilent = byId("enterSilent");
  if (enterMusic) enterMusic.addEventListener("click", async () => {
    closeWelcome();
    await startMusic();
  });
  if (enterSilent) enterSilent.addEventListener("click", closeWelcome);

  if (playerButton) playerButton.addEventListener("click", async () => {
    if (audio.paused) await startMusic();
    else pauseMusic();
  });
  if (headerMusic) headerMusic.addEventListener("click", async () => {
    if (!audio) return;
    if (audio.paused) await startMusic();
    else pauseMusic();
  });
  if (muteButton) muteButton.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteButton.textContent = audio.muted ? "♪̸" : "♪";
    muteButton.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
    if (playerStatus) playerStatus.textContent = audio.muted ? "Muted" : (audio.paused ? "Music is off" : "Now playing");
  });
  if (volume) volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
    if (audio.volume > 0 && audio.muted) {
      audio.muted = false;
      if (muteButton) muteButton.textContent = "♪";
    }
  });
  if (audio) {
    audio.addEventListener("error", () => {
      if (playerStatus) playerStatus.textContent = "Audio unavailable";
    });
    audio.addEventListener("ended", pauseMusic);
  }

  // Mobile navigation opens as a compact full-screen list.
  const menuToggle = byId("menuToggle");
  const topNav = document.querySelector(".top-nav");
  if (menuToggle && topNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = topNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
    topNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      topNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  // Editorial reveals and the fixed section tracker.
  const revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealNodes.forEach(node => revealObserver.observe(node));

    const stepObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          stepObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3, rootMargin: "0px 0px -4% 0px" });
    document.querySelectorAll(".year-step").forEach(node => stepObserver.observe(node));
  } else {
    revealNodes.forEach(node => node.classList.add("is-visible"));
    document.querySelectorAll(".year-step").forEach(node => node.classList.add("is-visible"));
  }

  const chapterLinks = Array.from(document.querySelectorAll("[data-section-link]"));
  const chapters = Array.from(document.querySelectorAll("[data-chapter]"));
  if ("IntersectionObserver" in window) {
    const chapterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          chapterLinks.forEach(link => link.classList.toggle("active", link.dataset.sectionLink === id));
          entry.target.classList.add("chapter-seen");
        }
      });
    }, { threshold: 0.45 });
    chapters.forEach(chapter => chapterObserver.observe(chapter));
  }

  // The gateway doors open as that chapter enters view.
  const gateway = byId("gateway");
  if (gateway && "IntersectionObserver" in window) {
    const gatewayObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          gateway.classList.add("visible");
          gatewayObserver.unobserve(gateway);
        }
      });
    }, { threshold: 0.28 });
    gatewayObserver.observe(gateway);
  } else if (gateway) {
    gateway.classList.add("visible");
  }

  // Smooth anchor navigation with reduced-motion support.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  const header = byId("siteHeader");
  const pageProgress = byId("pageProgress");
  const heroImage = document.querySelector(".hero__image");
  let scrollFrame = false;
  function onScroll() {
    if (scrollFrame) return;
    scrollFrame = true;
    window.requestAnimationFrame(() => {
      const scrollTop = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, scrollTop / maxScroll);
      if (pageProgress) pageProgress.style.width = (ratio * 100) + "%";
      if (header) header.classList.toggle("scrolled", scrollTop > 35);
      if (heroImage && !reduceMotion && scrollTop < window.innerHeight) {
        heroImage.style.transform = "translate3d(0," + (scrollTop * 0.12) + "px,0) scale(1.04)";
      }
      scrollFrame = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // If a visitor lands on a hash URL, close the welcome panel after the first entry choice.
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && topNav && topNav.classList.contains("is-open")) {
      topNav.classList.remove("is-open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  // HaNi reception countdown: midnight IST at the start of 27 February 2027.
  const countdownTarget = new Date("2027-02-27T00:00:00+05:30").getTime();
  const countdownDays = byId("countdownDays");
  const countdownHours = byId("countdownHours");
  const countdownMinutes = byId("countdownMinutes");
  const countdownSeconds = byId("countdownSeconds");
  const countdownCaption = byId("countdownCaption");
  const countdownCard = document.querySelector(".reception-countdown");

  function updateReceptionCountdown() {
    if (!countdownDays || !countdownHours || !countdownMinutes || !countdownSeconds) return;
    const remaining = countdownTarget - Date.now();
    if (remaining <= 0) {
      countdownDays.textContent = "000";
      countdownHours.textContent = "00";
      countdownMinutes.textContent = "00";
      countdownSeconds.textContent = "00";
      if (countdownCaption) {
        countdownCaption.textContent = "The day is here — we can't wait to celebrate with you.";
      }
      if (countdownCard) countdownCard.classList.add("is-today");
      return;
    }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    countdownDays.textContent = String(days).padStart(3, "0");
    countdownHours.textContent = String(hours).padStart(2, "0");
    countdownMinutes.textContent = String(minutes).padStart(2, "0");
    countdownSeconds.textContent = String(seconds).padStart(2, "0");
  }
  updateReceptionCountdown();
  window.setInterval(updateReceptionCountdown, 1000);

})();