(function () {
  const ports = window.PORTS;
  const $ = (id) => document.getElementById(id);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const el = $("device");
  const device = Device(el, { eager: true, hinge: true });
  const audio = HandAudio($("sound"));
  Backdrop($("bd"), { mode: "ambient", device: el });
  const hand = $("hand");
  let index = -1;
  let busy = true;

  hand.innerHTML = ports.map((p, i) =>
    `<button class="hc" type="button" data-i="${i}" aria-label="Put ${p.title} in the console">${Cards.face(p, i)}</button>`).join("");
  const cards = [...hand.children];
  // Invite a tap until the visitor has picked a cartridge once.
  const store = (() => { try { return window.localStorage; } catch { return null; } })();
  if (!store?.getItem("gp-picked")) hand.classList.add("hint");
  const picked = () => { hand.classList.remove("hint"); try { store?.setItem("gp-picked", "1"); } catch {} };
  hand.addEventListener("click", (e) => {
    const b = e.target.closest(".hc");
    if (b) { picked(); insert(Number(b.dataset.i), e.detail > 0); }
  });
  document.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d && hand.contains(e.target)) {
      e.preventDefault();
      picked();
      insert((index + d + ports.length) % ports.length, false);
    }
  });

  // Fan the cards still in the hand along a shallow arc.
  function layout() {
    const held = cards.filter((_, i) => i !== index);
    const n = held.length;
    const cw = cards[0].offsetWidth;
    held.forEach((c, k) => {
      const t = k - (n - 1) / 2;
      c.style.setProperty("--x", `${t * cw * 0.8}px`);
      c.style.setProperty("--y", `${t * t * cw * 0.06}px`);
      c.style.setProperty("--r", `${t * 6}deg`);
      c.style.setProperty("--deal-delay", `${k * 42}ms`);
      c.style.zIndex = k + 1;
    });
  }
  addEventListener("resize", layout);

  function render(p) {
    const html = `
      <p class="from">${p.from} · ${p.year}${p.subtitle ? `. ${p.subtitle}` : ""}</p>
      <h1>${p.title}</h1>
      <p class="line">${p.details.intro}</p>
      <div class="meta"><span class="state">${p.status}</span><span>${p.progress}</span></div>`;
    const copy = $("copy");
    if (!copy.innerHTML || motion.matches) { copy.innerHTML = html; return; }
    copy.classList.add("out");
    setTimeout(() => { copy.innerHTML = html; copy.classList.remove("out"); }, 80);
  }

  // Project pages for the tools named in each port's list; matching names become links.
  const toolLinks = {
    devkitARM: "https://devkitpro.org/",
    libctru: "https://github.com/devkitPro/libctru",
    citro2d: "https://github.com/devkitPro/citro2d",
    citro3d: "https://github.com/devkitPro/citro3d",
    picasso: "https://github.com/devkitPro/picasso",
    tex3ds: "https://github.com/devkitPro/tex3ds",
    makerom: "https://github.com/3DSGuy/Project_CTR",
    bannertool: "https://github.com/carstene1ns/3ds-bannertool",
    "3dslink": "https://github.com/devkitPro/3dstools",
    Ghidra: "https://ghidra-sre.org/",
    Azahar: "https://azahar-emu.org/",
    PPSSPP: "https://www.ppsspp.org/",
    PCSX2: "https://pcsx2.net/",
    "Claude Code": "https://claude.com/claude-code",
  };
  const toolPattern = new RegExp(`(${Object.keys(toolLinks).join("|")})`, "g");
  const linkTools = (text) => text.replace(toolPattern, (name) => `<a href="${toolLinks[name]}">${name}</a>`);

  function showPort(port) {
    document.documentElement.style.setProperty("--accent", port.accent);
    document.title = `${port.title} · Gogo's Ports`;
    render(port);
    $("details-title").textContent = `${port.title} on 3DS`;
    const media = `assets/media/${port.id}/top`;
    const videoId = port.details.youtube;
    $("showcase").innerHTML = port.details.trailer ? `
      <video class="showcase-trailer" src="${port.details.trailer}" poster="${port.card}"
        preload="none" controls playsinline aria-label="${port.details.showcase} trailer"></video>
      <figcaption><span>${port.details.showcase}</span></figcaption>` : videoId ? `
      <iframe src="https://www.youtube-nocookie.com/embed/${videoId}"
        title="${port.details.showcase}" loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <figcaption><a href="https://www.youtube.com/watch?v=${videoId}">Watch on YouTube</a>
        <span class="capture-platform">New 3DS XL</span></figcaption>` : `
      ${port.details.still
        ? `<img src="${media}.jpg" alt="${port.details.still}" loading="lazy" width="800" height="480">`
        : `<video src="${media}.mp4" poster="${media}.jpg" preload="none" controls playsinline aria-label="${port.title} gameplay"></video>`}
      <figcaption><span>${port.details.showcase}</span><span class="capture-platform">Azahar</span></figcaption>`;
    $("milestones").innerHTML = port.details.milestones.map(([title, fact]) =>
      `<div><dt>${title}</dt><dd>${fact}</dd></div>`).join("");
    $("next").textContent = port.details.next;
    const design = port.details.design || [];
    $("design").innerHTML = design.map(([title, text]) => `<li><strong>${title}</strong>${text}</li>`).join("");
    $("design-block").hidden = !design.length;
    const tools = port.details.tools || [];
    $("tools").innerHTML = tools.map((tool) => `<li>${linkTools(tool)}</li>`).join("");
    $("tools-block").hidden = !tools.length;
    const credits = port.details.credits || [];
    $("credits").innerHTML = credits.map(([name, url, note]) =>
      `<li><a href="${url}">${name}</a> <span>${note}</span></li>`).join("");
    $("credits-block").hidden = !credits.length;
    const release = $("release-link");
    const releaseLabel = $("release-label");
    release.href = port.releaseUrl || port.projectUrl || document.querySelector(".github").href;
    if (port.releaseUrl) {
      releaseLabel.textContent = "Download on GitHub";
      $("release-status").textContent = "Public build available.";
    } else if (port.projectUrl) {
      releaseLabel.textContent = "Follow on GitHub";
      $("release-status").textContent = "No public build yet.";
    } else {
      releaseLabel.textContent = "Follow Gogo-Fogo on GitHub";
      $("release-status").textContent = "Public project page pending.";
    }
    const relatedSection = $("related-project");
    const related = port.details.related;
    if (relatedSection) {
      relatedSection.hidden = !related;
      if (related) {
        $("more-title").textContent = related.title;
        $("more-body").textContent = related.body;
        $("more-media").innerHTML = related.youtube ? `
          <iframe src="https://www.youtube-nocookie.com/embed/${related.youtube}"
            title="${related.videoTitle}" loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
          <figcaption>
            <a href="https://www.youtube.com/watch?v=${related.youtube}">Watch on YouTube</a>
            <a href="${related.projectUrl}">Project page</a>
          </figcaption>` : `
          <video src="${related.video}" poster="${related.poster}" preload="none" controls playsinline
            aria-label="${related.videoTitle}"></video>
          <figcaption>
            <span>${related.caption || related.videoTitle}</span>
            <a href="${related.projectUrl}">Project page</a>
          </figcaption>`;
      } else {
        $("more-media").innerHTML = "";
      }
    }
    audio.select(port);
  }

  // Lift a copy of the card out of the hand and drop it into the console's lower edge.
  function fly(card) {
    const r = card.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const left = r.left + r.width / 2 - w / 2, top = r.top + r.height / 2 - h / 2;
    const to = el.getBoundingClientRect();
    const dx = to.left + to.width * 0.25 - (left + w / 2);
    const dy = to.top + to.height * 0.98 - (top + h / 2);
    const rot = parseFloat(card.style.getPropertyValue("--r")) || 0;
    const ghost = card.cloneNode(true);
    ghost.className = "ghost";
    ghost.removeAttribute("style");
    ghost.disabled = true;
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, { left: `${left}px`, top: `${top}px`, width: `${w}px` });
    document.body.append(ghost);
    const anim = ghost.animate([
      { transform: `translate(0, 0) rotate(${rot}deg) scale(1)`, opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 48}px) rotate(${rot * 0.3 + 4}deg) scale(0.73)`, opacity: 1, offset: 0.52 },
      { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(0.36)`, opacity: 0 },
    ], { duration: 420, easing: getComputedStyle(el).getPropertyValue("--ease-out").trim() });
    return anim.finished.catch(() => {}).finally(() => ghost.remove());
  }

  async function insert(i, animate) {
    if (i === index || busy) return;

    const port = ports[i];
    const card = cards[i];
    const back = cards[index];
    const moveFocus = document.activeElement === card || hand.contains(document.activeElement);
    index = i;
    busy = true;

    const flight = animate && !motion.matches ? fly(card) : null;
    if (flight) {
      el.classList.add("is-switching");
      back?.classList.add("enter");
    }
    card.classList.add("away");
    card.disabled = true;
    if (back) {
      back.disabled = false;
      back.classList.remove("away");
    }
    layout();
    if (moveFocus && back) back.focus({ preventScroll: true });
    if (flight) {
      back?.getBoundingClientRect();
      back?.classList.remove("enter");
      await flight;
    }

    const url = new URL(location.href);
    url.searchParams.set("port", port.id);
    history.replaceState(null, "", url);
    showPort(port);
    audio.insert();
    device.show(port, { transition: !flight });
    if (flight) el.classList.remove("is-switching");
    busy = false;
  }

  async function launch(i) {
    const port = ports[i];
    const card = cards[i];
    index = i;
    card.classList.add("away");
    card.disabled = true;
    hand.inert = true;
    showPort(port);
    layout();

    if (!motion.matches) {
      el.classList.add("is-booting");
      hand.classList.add("awaiting-deal");
      await el.querySelector(".n3ds-body").decode().catch(() => {});
      audio.open();
      el.classList.add("is-opening");
      device.show(port);
      hand.classList.remove("awaiting-deal");
      hand.classList.add("is-dealing");
      await Promise.allSettled(el.querySelector(".n3ds-lid").getAnimations().map(a => a.finished));
      el.classList.remove("is-booting", "is-opening");
    } else {
      audio.open();
      device.show(port);
    }

    audio.start();
    await Promise.allSettled(cards.flatMap(card => card.getAnimations().map(a => a.finished)));
    hand.classList.remove("is-dealing");
    hand.inert = false;
    busy = false;
  }

  const q = new URLSearchParams(location.search).get("port");
  launch(Math.max(0, ports.findIndex((p) => p.id === q)));
})();
