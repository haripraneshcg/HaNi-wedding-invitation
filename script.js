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
  const hero = document.querySelector(".hero");
  let musicStarted = false;
  let currentLanguage = "en";
  let bellContext = null;
  let muhurthamBellPlayed = false;

  // Lightweight entry preloader; never delays the invitation for long.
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

  let heroWalkFrame = 0;
  const heroCouplePose = byId("heroCouplePose");
  const heroMotionToggle = byId("heroMotionToggle");
  const coupleFrameSources = Array.from({ length: 9 }, (_, index) =>
    "assets/animations/hero-couple/frame-" + String(index + 1).padStart(2, "0") + ".webp"
  );
  let activeCoupleFrame = -1;
  let heroMotionPaused = false;

  // Preload the nine transparent CGI poses so scroll scrubbing stays smooth.
  const coupleFrameCache = coupleFrameSources.map(src => {
    const image = new Image();
    image.src = src;
    return image;
  });

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function setCoupleFrame(index) {
    if (!heroCouplePose || index === activeCoupleFrame) return;
    activeCoupleFrame = index;
    const nextSrc = coupleFrameSources[index];
    if (heroCouplePose.getAttribute("src") !== nextSrc) {
      heroCouplePose.setAttribute("src", nextSrc);
    }
    heroCouplePose.dataset.frame = String(index + 1);
  }

  function updateHeroWalk() {
    heroWalkFrame = 0;
    if (!hero) return;

    const stage = hero.querySelector(".hero__stage");
    const stageHeight = stage ? stage.clientHeight : window.innerHeight;
    const scrollRange = Math.max(1, hero.offsetHeight - stageHeight);
    const heroDocumentTop = hero.getBoundingClientRect().top + window.scrollY;
    const progress = clamp01((window.scrollY - heroDocumentTop) / scrollRange);
    const sceneHeight = stage ? stage.clientHeight : window.innerHeight;

    // The couple walks through nine generated poses during the first 78%,
    // then holds the together pose for the final part of the pinned scene.
    const walkProgress = clamp01(progress / 0.78);
    const frameIndex = reduceMotion ? 8 : Math.min(8, Math.round(walkProgress * 8));
    if (!heroMotionPaused) setCoupleFrame(frameIndex);

    const sunriseProgress = clamp01(progress / 0.78);
    const sunRise = sceneHeight * 0.12 * sunriseProgress;
    const sunOpacity = 0.18 + sunriseProgress * 0.82;
    const raysOpacity = Math.pow(sunriseProgress, 1.15) * 0.9;
    const copyOpacity = Math.max(0, 1 - progress / 0.52);
    const bgShift = sceneHeight * 0.025 * progress;

    hero.style.setProperty("--sun-rise", sunRise.toFixed(1) + "px");
    hero.style.setProperty("--sun-opacity", sunOpacity.toFixed(3));
    hero.style.setProperty("--rays-opacity", raysOpacity.toFixed(3));
    hero.style.setProperty("--hero-copy-opacity", copyOpacity.toFixed(3));
    hero.style.setProperty("--hero-bg-shift", bgShift.toFixed(1) + "px");
    hero.style.setProperty("--couple-lift", (Math.sin(progress * Math.PI * 14) * 2.2 * (progress < 0.78 ? 1 : 0)).toFixed(2) + "px");
    hero.style.setProperty("--bird-opacity", (0.45 + sunriseProgress * 0.45).toFixed(3));
    hero.classList.toggle("is-walking", progress > 0.005 && progress < 0.78 && !heroMotionPaused);
    hero.classList.toggle("is-met", progress >= 0.78);
    hero.classList.toggle("is-paused-together", progress >= 1);

    if (heroMotionToggle) {
      heroMotionToggle.setAttribute("aria-pressed", heroMotionPaused ? "false" : "true");
      heroMotionToggle.setAttribute("aria-label", heroMotionPaused ? "Play hero animation" : "Pause hero animation");
      const label = heroMotionToggle.querySelector(".hero-motion-toggle__label");
      const icon = heroMotionToggle.querySelector(".hero-motion-toggle__icon");
      if (label) {
        label.textContent = heroMotionPaused
          ? (currentLanguage === "ta" ? "காட்சியை இயக்கு" : "Play scene")
          : (currentLanguage === "ta" ? "காட்சியை நிறுத்து" : "Pause scene");
      }
      if (icon) icon.textContent = heroMotionPaused ? "▶" : "Ⅱ";
    }
  }

  function scheduleHeroWalk() {
    if (!hero || heroWalkFrame) return;
    heroWalkFrame = window.requestAnimationFrame(updateHeroWalk);
  }

  function beginHeroScene() {
    if (!hero) return;
    window.setTimeout(() => {
      hero.classList.add("is-entered");
      scheduleHeroWalk();
    }, reduceMotion ? 0 : 180);
  }

  if (hero) {
    window.addEventListener("scroll", scheduleHeroWalk, { passive: true });
    window.addEventListener("resize", scheduleHeroWalk);
    if (welcome && welcome.classList.contains("is-hidden")) {
      document.body.classList.remove("no-scroll");
      document.documentElement.style.overflowY = "auto";
      document.body.style.overflowY = "visible";
    }
    if (heroMotionToggle) {
      heroMotionToggle.addEventListener("click", () => {
        heroMotionPaused = !heroMotionPaused;
        hero.classList.toggle("motion-paused", heroMotionPaused);
        if (!heroMotionPaused) scheduleHeroWalk();
        else hero.classList.remove("is-walking");
        scheduleHeroWalk();
      });
    }
  }

  function closeWelcome() {
    if (welcome) welcome.classList.add("is-hidden");
    document.body.classList.remove("no-scroll", "is-loading");
    document.documentElement.style.overflowY = "auto";
    document.body.style.overflowY = "visible";
    beginHeroScene();
  }

  // Language is switchable at any time; each translated element keeps its EN/TA copy in markup.
  function applyLanguage(lang) {
    currentLanguage = lang === "ta" ? "ta" : "en";
    document.documentElement.lang = currentLanguage;
    document.querySelectorAll("[data-en][data-ta]").forEach(node => {
      node.textContent = currentLanguage === "ta" ? node.dataset.ta : node.dataset.en;
    });
    const languageToggle = byId("languageToggle");
    if (languageToggle) {
      languageToggle.textContent = currentLanguage === "en" ? "தமிழ்" : "English";
      languageToggle.setAttribute("aria-label", currentLanguage === "en" ? "Switch to Tamil" : "Switch to English");
    }
    document.querySelectorAll(".side-progress a[data-label-en]").forEach(link => {
      const label = currentLanguage === "ta" ? link.dataset.labelTa : link.dataset.labelEn;
      link.dataset.tooltip = label;
      link.setAttribute("aria-label", label);
      const labelNode = link.querySelector("b");
      if (labelNode) labelNode.textContent = label;
    });
    updateCountdownCaptions();
  }
  const languageToggle = byId("languageToggle");
  if (languageToggle) languageToggle.addEventListener("click", () => {
    applyLanguage(currentLanguage === "en" ? "ta" : "en");
  });

  async function startMusic() {
    if (!audio) return;
    try {
      audio.volume = Number(volume ? volume.value : 0.45);
      await audio.play();
      musicStarted = true;
      if (player) player.classList.add("is-playing");
      if (playerButton) {
        playerButton.textContent = "Ⅱ";
        playerButton.setAttribute("aria-label", currentLanguage === "ta" ? "இசையை நிறுத்து" : "Pause music");
      }
      if (playerStatus) playerStatus.textContent = currentLanguage === "ta" ? "இசை ஒலிக்கிறது" : "Now playing";
      if (headerMusicLabel) headerMusicLabel.textContent = currentLanguage === "ta" ? "இசை இயங்குகிறது" : "Music on";
      if (headerMusic) headerMusic.setAttribute("aria-label", currentLanguage === "ta" ? "இசையை நிறுத்து" : "Pause music");
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass && !bellContext) bellContext = new AudioContextClass();
        if (bellContext && bellContext.state === "suspended") await bellContext.resume();
      } catch (_) { /* Browser audio effects are optional. */ }
    } catch (error) {
      if (playerStatus) playerStatus.textContent = currentLanguage === "ta" ? "மீண்டும் முயற்சிக்க தட்டவும்" : "Tap to retry music";
      if (headerMusicLabel) headerMusicLabel.textContent = currentLanguage === "ta" ? "இசையை இயக்கவும்" : "Play music";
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
      playerButton.setAttribute("aria-label", currentLanguage === "ta" ? "இசையை இயக்கு" : "Play music");
    }
    if (playerStatus) playerStatus.textContent = currentLanguage === "ta" ? "இசை நிறுத்தப்பட்டது" : "Paused";
    if (headerMusicLabel) headerMusicLabel.textContent = currentLanguage === "ta" ? "இசையை இயக்கவும்" : "Play music";
    if (headerMusic) headerMusic.setAttribute("aria-label", currentLanguage === "ta" ? "இசையை இயக்கு" : "Play music");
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
    muteButton.setAttribute("aria-label", audio.muted
      ? (currentLanguage === "ta" ? "இசையை மீண்டும் இயக்கு" : "Unmute music")
      : (currentLanguage === "ta" ? "இசையை அமைதியாக்கு" : "Mute music"));
    if (playerStatus) playerStatus.textContent = audio.muted
      ? (currentLanguage === "ta" ? "ஒலி முடக்கப்பட்டது" : "Muted")
      : (audio.paused ? (currentLanguage === "ta" ? "இசை நிறுத்தப்பட்டது" : "Music is off") : (currentLanguage === "ta" ? "இசை ஒலிக்கிறது" : "Now playing"));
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
      if (playerStatus) playerStatus.textContent = currentLanguage === "ta" ? "இசை கிடைக்கவில்லை" : "Audio unavailable";
    });
    audio.addEventListener("ended", pauseMusic);
  }

  // A very soft bell-like chime (four partials) at the Muhurtham reveal.
  // It is only audible after the visitor has chosen music and has not muted it.
  function playMuhurthamBell() {
    if (muhurthamBellPlayed || !musicStarted || !audio || audio.muted || !bellContext) return;
    muhurthamBellPlayed = true;
    try {
      const now = bellContext.currentTime;
      [659.25, 880, 1318.5].forEach((frequency, index) => {
        const oscillator = bellContext.createOscillator();
        const gain = bellContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now + index * 0.025);
        gain.gain.exponentialRampToValueAtTime(index === 0 ? 0.018 : 0.008, now + 0.04 + index * 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35 + index * 0.08);
        oscillator.connect(gain);
        gain.connect(bellContext.destination);
        oscillator.start(now + index * 0.025);
        oscillator.stop(now + 1.5 + index * 0.08);
      });
    } catch (_) { /* Decorative chime remains optional on unsupported browsers. */ }
  }

  // Mobile navigation expands only when requested.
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

  // Editorial reveals and seven milestones.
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
  const chapterToNav = {
    home: "home", story: "story", everyday: "story", gateway: "seven-years",
    "seven-years": "seven-years", muhurtham: "muhurtham", blessings: "muhurtham", invitation: "invitation"
  };
  if ("IntersectionObserver" in window) {
    const chapterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const navTarget = chapterToNav[entry.target.id] || entry.target.id;
        chapterLinks.forEach(link => link.classList.toggle("active", link.dataset.sectionLink === navTarget));
        entry.target.classList.add("chapter-seen");
        if (entry.target.id === "muhurtham") playMuhurthamBell();
      });
    }, { threshold: 0.42 });
    chapters.forEach(chapter => chapterObserver.observe(chapter));
  }

  // The temple gateway doors open as the visitor reaches that chapter.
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
  } else if (gateway) gateway.classList.add("visible");

  // Draw the kolam as the Muhurtham scene arrives.
  const muhurtham = byId("muhurtham");
  if (muhurtham && "IntersectionObserver" in window) {
    const muhurthamObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          muhurtham.classList.add("is-visible");
          muhurthamObserver.unobserve(muhurtham);
        }
      });
    }, { threshold: 0.2 });
    muhurthamObserver.observe(muhurtham);
  } else if (muhurtham) muhurtham.classList.add("is-visible");

  // Smooth anchor navigation; keyboard navigation and reduced-motion preferences are respected.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (topNav && topNav.classList.contains("is-open")) {
        topNav.classList.remove("is-open");
        if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
      }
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
      if (pageProgress) pageProgress.style.width = (Math.min(1, scrollTop / maxScroll) * 100) + "%";
      if (header) header.classList.toggle("scrolled", scrollTop > 35);
      if (heroImage && !reduceMotion && scrollTop < window.innerHeight) {
        heroImage.style.transform = "translate3d(0," + (scrollTop * 0.12) + "px,0) scale(1.04)";
      }
      scrollFrame = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // The reception countdown remains separate from the Muhurtham timer.
  const receptionTarget = new Date("2027-02-27T00:00:00+05:30").getTime();
  const receptionEls = {
    days: byId("countdownDays"), hours: byId("countdownHours"),
    minutes: byId("countdownMinutes"), seconds: byId("countdownSeconds")
  };
  const receptionCaption = byId("countdownCaption");
  const receptionCard = document.querySelector(".reception-countdown");

  // The Muhurtham countdown targets the confirmed start time: 06:00 IST, 26 February 2027.
  const muhurthamTarget = new Date("2027-02-26T06:00:00+05:30").getTime();
  const muhurthamEls = {
    days: byId("muhurthamDays"), hours: byId("muhurthamHours"),
    minutes: byId("muhurthamMinutes"), seconds: byId("muhurthamSeconds")
  };
  const muhurthamCaption = byId("muhurthamCaption");
  const muhurthamCard = document.querySelector(".muhurtham-countdown");

  function writeCountdown(elements, target, card, caption, kind) {
    if (!elements.days || !elements.hours || !elements.minutes || !elements.seconds) return;
    const remaining = target - Date.now();
    if (remaining <= 0) {
      elements.days.textContent = "000";
      elements.hours.textContent = "00";
      elements.minutes.textContent = "00";
      elements.seconds.textContent = "00";
      if (caption) caption.textContent = currentLanguage === "ta"
        ? (kind === "muhurtham" ? "முகூர்த்த நேரம் வந்துவிட்டது" : "கொண்டாட்ட நாள் வந்துவிட்டது")
        : (kind === "muhurtham" ? "The Muhurtham begins now" : "The celebration day is here");
      if (card) card.classList.add("is-today");
      return;
    }
    elements.days.textContent = String(Math.floor(remaining / 86400000)).padStart(3, "0");
    elements.hours.textContent = String(Math.floor((remaining % 86400000) / 3600000)).padStart(2, "0");
    elements.minutes.textContent = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, "0");
    elements.seconds.textContent = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
  }
  function updateCountdownCaptions() {
    if (muhurthamCaption && muhurthamTarget > Date.now()) {
      muhurthamCaption.textContent = currentLanguage === "ta"
        ? "26 பிப்ரவரி 2027 · காலை 6:00 மணி வரை"
        : "Counting down to 6:00 AM · 26 February 2027";
    }
    if (receptionCaption && receptionTarget > Date.now()) {
      receptionCaption.textContent = currentLanguage === "ta"
        ? "27 பிப்ரவரி 2027 · இந்திய நேரம்"
        : "Counting down to 27 February 2027 · India time";
    }
  }
  function updateCountdowns() {
    writeCountdown(receptionEls, receptionTarget, receptionCard, receptionCaption, "reception");
    writeCountdown(muhurthamEls, muhurthamTarget, muhurthamCard, muhurthamCaption, "muhurtham");
  }
  applyLanguage("en");
  updateCountdowns();
  window.setInterval(updateCountdowns, 1000);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && topNav && topNav.classList.contains("is-open")) {
      topNav.classList.remove("is-open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    }
  });
})();