// Gogo's Tools: the ports page's console and details, with HOME Menu style tiles instead of cartridges.
(function () {
  const tools = window.TOOLS;
  const $ = (id) => document.getElementById(id);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const el = $("device");
  const device = Device(el, { eager: true, hinge: true });
  const audio = HandAudio($("sound"));
  Backdrop($("bd"), { mode: "ambient", device: el });
  const shelf = $("shelf");
  let index = -1;
  let busy = true;

  shelf.innerHTML = tools.map((t, i) => `
    <button class="tt" type="button" data-i="${i}" aria-pressed="false" style="--deal-delay:${i * 60}ms">
      <span class="tt-icon"><img src="${t.tile}" alt="" width="96" height="96"></span>
      <span class="tt-name">${t.title}</span>
      <span class="tt-kind">${t.kind}</span>
    </button>`).join("");
  const tiles = [...shelf.children];
  shelf.addEventListener("click", (e) => {
    const b = e.target.closest(".tt");
    if (b) select(Number(b.dataset.i), e.detail > 0);
  });
  shelf.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d || tools.length < 2) return;
    e.preventDefault();
    const next = (index + d + tools.length) % tools.length;
    tiles[next].focus();
    select(next, false);
  });

  const toolLinks = {
    devkitARM: "https://devkitpro.org/",
    libctru: "https://github.com/devkitPro/libctru",
    makerom: "https://github.com/3DSGuy/Project_CTR",
    bannertool: "https://github.com/carstene1ns/3ds-bannertool",
    pycgfx: "https://github.com/skyfloogle/pycgfx",
    GodMode9: "https://github.com/d0k3/GodMode9",
    Luma3DS: "https://github.com/LumaTeam/Luma3DS",
    Ghidra: "https://ghidra-sre.org/",
    "Claude Code": "https://claude.com/claude-code",
  };
  const toolPattern = new RegExp(`(${Object.keys(toolLinks).join("|")})`, "g");
  const linkTools = (text) => text.replace(toolPattern, (name) => `<a href="${toolLinks[name]}">${name}</a>`);

  function render(t) {
    const html = `
      <p class="from">${t.kind} · ${t.platform} · ${t.year}</p>
      <h1>${t.title}</h1>
      <p class="line">${t.intro}</p>
      <div class="meta"><span class="state">${t.status}</span><span>${t.progress}</span></div>`;
    const copy = $("copy");
    $("facts").innerHTML = t.facts.map(([k, v]) => `<li><span>${k}</span>${v}</li>`).join("");
    if (!copy.innerHTML || motion.matches) { copy.innerHTML = html; return; }
    copy.classList.add("out");
    setTimeout(() => { copy.innerHTML = html; copy.classList.remove("out"); }, 80);
  }

  function showTool(t) {
    document.documentElement.style.setProperty("--accent", t.accent);
    document.title = `${t.fullTitle || t.title} · Gogo's Tools`;
    render(t);
    tiles.forEach((b, i) => b.setAttribute("aria-pressed", String(tools[i] === t)));
    $("details-title").textContent = t.fullTitle || t.title;
    const media = `assets/media/${t.id}/${t.showcase || "top"}`;
    $("showcase").innerHTML = t.youtube ? `
      <iframe src="https://www.youtube-nocookie.com/embed/${t.youtube}"
        title="${t.showcaseLabel || t.title}" loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <figcaption><a href="https://www.youtube.com/watch?v=${t.youtube}">Watch on YouTube</a>
        <span class="capture-platform">${t.captionPlatform}</span></figcaption>` : t.still ? `
      <img src="${media}.jpg" alt="${t.showcaseLabel || t.title}" loading="lazy">
      <figcaption><span>${t.caption}</span><span class="capture-platform">${t.captionPlatform}</span></figcaption>` : `
      <video src="${media}.mp4" poster="${media}.jpg" preload="none" controls loop muted playsinline aria-label="${t.showcaseLabel || `${t.title} on the HOME Menu`}"></video>
      <figcaption><span>${t.caption}</span><span class="capture-platform">${t.captionPlatform}</span></figcaption>`;
    $("requirements").innerHTML = t.requirements.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    $("install").innerHTML = t.install.map((step) => `<li>${step}</li>`).join("");
    $("tests").innerHTML = t.tests.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const wins = t.wins || [];
    $("wins").innerHTML = wins.map(([stat, title, text]) =>
      `<li><span class="win-stat">${stat}</span><strong>${title}</strong>${text}</li>`).join("");
    $("wins-block").hidden = !wins.length;
    const design = t.design || [];
    $("design").innerHTML = design.map(([title, text]) => `<li><strong>${title}</strong>${text}</li>`).join("");
    $("design-block").hidden = !design.length;
    const used = t.tools || [];
    $("tools").innerHTML = used.map((x) => `<li>${linkTools(x)}</li>`).join("");
    $("tools-block").hidden = !used.length;
    const credits = t.credits || [];
    $("credits").innerHTML = credits.map(([name, url, note]) =>
      `<li><a href="${url}">${name}</a> <span>${note}</span></li>`).join("");
    $("credits-block").hidden = !credits.length;
    const release = $("release-link");
    release.href = t.releaseUrl || t.projectUrl || document.querySelector(".github").href;
    const qr = $("release-qr");
    qr.hidden = !(t.releaseUrl && t.qr);
    if (!qr.hidden) {
      $("release-qr-img").src = t.qr;
      $("release-qr-img").alt = `QR code to install ${t.title || "this tool"} with FBI`;
    }
    if (t.releaseUrl) {
      $("release-label").textContent = "Download on GitHub";
      $("release-status").textContent = t.releaseStatus || "Public build available.";
    } else if (t.projectUrl) {
      $("release-label").textContent = "Follow on GitHub";
      $("release-status").textContent = "No public build yet.";
    } else {
      $("release-label").textContent = "Follow Gogo-Fogo on GitHub";
      $("release-status").textContent = "No public build yet. The source is private while I test it.";
    }
    audio.select(t);
  }

  // A copy of the tile drops into the SD card slot on the console's left side.
  function fly(tile) {
    const icon = tile.querySelector(".tt-icon");
    const r = icon.getBoundingClientRect();
    const to = el.getBoundingClientRect();
    const dx = to.left + to.width * 0.06 - (r.left + r.width / 2);
    const dy = to.top + to.height * 0.78 - (r.top + r.height / 2);
    const ghost = icon.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.append(ghost);
    const anim = ghost.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(0.7) rotate(-6deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.3) rotate(0deg)`, opacity: 0 },
    ], { duration: 420, easing: getComputedStyle(el).getPropertyValue("--ease-out").trim() });
    return anim.finished.catch(() => {}).finally(() => ghost.remove());
  }

  async function select(i, animate) {
    if (i === index || busy) return;
    const t = tools[i];
    index = i;
    busy = true;
    const flight = animate && !motion.matches ? fly(tiles[i]) : null;
    if (flight) await flight;
    const url = new URL(location.href);
    url.searchParams.set("tool", t.id);
    history.replaceState(null, "", url);
    showTool(t);
    audio.insert();
    device.show(t, { transition: !flight });
    busy = false;
  }

  async function launch(i) {
    const t = tools[i];
    index = i;
    shelf.inert = true;
    showTool(t);
    if (!motion.matches) {
      el.classList.add("is-booting");
      shelf.classList.add("awaiting-deal");
      await el.querySelector(".n3ds-body").decode().catch(() => {});
      audio.open();
      el.classList.add("is-opening");
      device.show(t);
      shelf.classList.remove("awaiting-deal");
      shelf.classList.add("is-dealing");
      await Promise.allSettled(el.querySelector(".n3ds-lid").getAnimations().map((a) => a.finished));
      el.classList.remove("is-booting", "is-opening");
    } else {
      audio.open();
      device.show(t);
    }
    audio.start();
    await Promise.allSettled(tiles.flatMap((b) => b.getAnimations().map((a) => a.finished)));
    shelf.classList.remove("is-dealing");
    shelf.inert = false;
    busy = false;
  }

  const q = new URLSearchParams(location.search).get("tool");
  launch(Math.max(0, tools.findIndex((t) => t.id === q)));
})();
