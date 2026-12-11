(() => {
  const preference = "gogos-ports-sound";
  const tracks = {
    patapon: "assets/audio/patapon.mp3",
    neighbours: "assets/audio/neighbours.mp3",
    spore: "assets/audio/spore.mp3",
    naruto: "assets/audio/naruto.mp3",
  };

  window.HandAudio = function (button) {
    let enabled = true;
    try { enabled = localStorage.getItem(preference) !== "off"; } catch { /* storage is optional */ }
    const Context = window.AudioContext || window.webkitAudioContext;
    const music = new Audio();
    music.loop = true;
    music.preload = "none";
    music.volume = 0.16;
    let context;
    let effects;
    let currentPort;
    let opening = false;
    let ready = false;
    let greeted = false;
    let musicBlocked = false;
    const label = button.querySelector(".sound-label");

    function tone(frequency, delay, duration, loudness, end = frequency, type = "sine") {
      const time = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, time);
      oscillator.frequency.exponentialRampToValueAtTime(end, time + duration);
      envelope.gain.setValueAtTime(0.0001, time);
      envelope.gain.exponentialRampToValueAtTime(loudness, time + 0.009);
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      oscillator.connect(envelope).connect(effects);
      oscillator.start(time);
      oscillator.stop(time + duration);
    }

    function updateButton() {
      const audible = enabled && !musicBlocked && (context?.state === "running" || !music.paused);
      button.setAttribute("aria-pressed", String(Boolean(audible)));
      button.title = audible ? "Mute site sound" : "Enable site sound";
      // The browser blocked the music until the visitor clicks: say so on the button.
      const waiting = enabled && musicBlocked;
      button.classList.toggle("is-waiting", waiting);
      if (label) label.textContent = waiting ? "Click for sound" : "Sound";
    }

    function playMusic() {
      const next = tracks[currentPort] || null;
      if (music.getAttribute("src") !== next) {
        music.pause();
        musicBlocked = false;
        if (next) {
          music.src = next;
        } else {
          music.removeAttribute("src");
          music.load();
        }
      }
      if (!enabled || !ready || document.hidden) {
        music.pause();
      } else if (next && music.paused) {
        music.play().then(() => {
          if (!enabled || document.hidden) return;
          musicBlocked = false;
          updateButton();
        }).catch((error) => {
          if (error.name === "NotAllowedError" && music.getAttribute("src") === next) {
            musicBlocked = true;
            updateButton();
          }
        });
      }
      updateButton();
    }

    function syncEffects() {
      const running = enabled && !document.hidden && context?.state === "running";
      if (effects) effects.gain.value = running ? 1 : 0;
      if (running && opening && !greeted) {
        greeted = true;
        tone(215, 0, 0.08, 0.11, 115, "triangle");
        tone(415, 0.032, 0.28, 0.14);
        tone(622, 0.10, 0.33, 0.11);
        tone(932, 0.17, 0.36, 0.075);
      }
      updateButton();
    }

    function unlock() {
      if (!enabled) return;
      playMusic();
      if (!Context) return;
      if (!context) {
        context = new Context();
        effects = context.createGain();
        effects.connect(context.destination);
        context.addEventListener("statechange", syncEffects);
      }
      if (context.state === "running") syncEffects();
      else context.resume().then(syncEffects).catch(() => {});
    }

    button.hidden = false;
    updateButton();
    button.addEventListener("click", () => {
      enabled = button.getAttribute("aria-pressed") !== "true";
      try { localStorage.setItem(preference, enabled ? "on" : "off"); } catch { /* storage is optional */ }
      if (enabled) unlock();
      else {
        playMusic();
        syncEffects();
      }
    });
    function activate(event) {
      if (!button.contains(event.target)) unlock();
    }
    // Browsers allow sound only after a click, tap or key press. Moving the mouse or scrolling cannot unlock it,
    // but it retries in case this visit is already allowed (for example after an earlier click on the site).
    let lastRetry = 0;
    function retry() {
      if (!enabled || !ready || !music.paused || Date.now() - lastRetry < 1000) return;
      lastRetry = Date.now();
      unlock();
    }
    for (const type of ["pointerdown", "click", "keydown", "touchend"])
      document.addEventListener(type, activate, { capture: true, passive: true });
    for (const type of ["pointermove", "wheel", "scroll"])
      window.addEventListener(type, retry, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => {
      playMusic();
      syncEffects();
    });
    return {
      open() { opening = true; unlock(); },
      start() { ready = true; playMusic(); },
      select(port) { currentPort = port.id; playMusic(); },
      insert() {
        if (!enabled || context?.state !== "running") return;
        tone(580, 0, 0.07, 0.16, 160, "triangle");
        tone(290, 0.044, 0.12, 0.09, 210);
      },
    };
  };
})();
