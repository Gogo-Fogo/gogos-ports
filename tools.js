// Gogo's Tools: the ports page's console and details, with a cartridge for each tool.
(function () {
  const tools = window.TOOLS;
  const $ = (id) => document.getElementById(id);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const el = $("device");
  const device = Device(el, { eager: true, hinge: true });
  const audio = HandAudio($("sound"));
  Backdrop($("bd"), { mode: "ambient", device: el });
  const hand = $("hand");
  let index = -1;
  let busy = true;

  const art = (t) => `<span class="pa pa-${t.id}"${t.label ? "" : ` style="background-image:url('${t.tile}')"`}>`
    + `${t.label ? `<img class="pa-logo" src="${t.label}" alt="">` : ""}</span>`;
  hand.innerHTML = tools.map((t, i) =>
    `<button class="hc" type="button" data-i="${i}" aria-label="Put ${t.title} in the console">${Cards.face(t, i, { brand: "TOOLS", art: art(t) })}</button>`).join("");
  const cards = [...hand.children];
  hand.style.setProperty("--held", Math.max(1, tools.length - 1));
  // Invite a tap until the visitor has picked a cartridge once.
  const store = (() => { try { return window.localStorage; } catch { return null; } })();
  if (!store?.getItem("gt-picked")) hand.classList.add("hint");
  const picked = () => { hand.classList.remove("hint"); try { store?.setItem("gt-picked", "1"); } catch {} };
  hand.addEventListener("click", (e) => {
    const b = e.target.closest(".hc");
    if (b) { picked(); insert(Number(b.dataset.i), e.detail > 0); }
  });
  hand.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    picked();
    insert((index + d + tools.length) % tools.length, false);
  });

  // Fan the cards still in the hand along a shallow arc.
  function layout() {
    const held = cards.filter((_, i) => i !== index);
    const cw = cards[0].offsetWidth;
    held.forEach((c, k) => {
      const t = k - (held.length - 1) / 2;
      c.style.setProperty("--x", `${t * cw * 0.8}px`);
      c.style.setProperty("--y", `${t * t * cw * 0.06}px`);
      c.style.setProperty("--r", `${t * 6}deg`);
      c.style.setProperty("--deal-delay", `${k * 42}ms`);
      c.style.zIndex = k + 1;
    });
  }
  addEventListener("resize", layout);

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
    $("details-title").textContent = t.fullTitle || t.title;
    const media = `assets/media/${t.id}/${t.showcase || "top"}`;
    $("showcase").innerHTML = t.youtube ? `
      <iframe src="https://www.youtube-nocookie.com/embed/${t.youtube}"
        title="${t.showcaseLabel || t.title}" loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <figcaption><a href="https://www.youtube.com/watch?v=${t.youtube}">Watch on YouTube</a>
        <span class="capture-platform">${t.captionPlatform}</span></figcaption>` : `
      <video src="${media}.mp4" poster="${media}.jpg" preload="none" controls loop muted playsinline aria-label="${t.showcaseLabel || `${t.title} on the HOME Menu`}"></video>
      <figcaption><span>${t.caption}</span><span class="capture-platform">${t.captionPlatform}</span></figcaption>`;
    $("requirements").innerHTML = t.requirements.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    $("install").innerHTML = t.install.map((step) => `<li>${step}</li>`).join("");
    $("tests-title").textContent = t.testsTitle || "Tested on my console";
    $("tests").innerHTML = t.tests.map(([k, v, pending]) => `<div${pending ? ' class="pending"' : ""}><dt>${k}</dt><dd>${v}</dd></div>`).join("");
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
    const storeQr = $("store-qr");
    storeQr.hidden = !t.storeQr;
    if (t.storeQr) $("store-qr-img").src = t.storeQr;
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
    const t = tools[i];
    const card = cards[i];
    const back = cards[index];
    const moveFocus = hand.contains(document.activeElement);
    index = i;
    busy = true;

    const flight = animate && !motion.matches ? fly(card) : null;
    if (flight) {
      el.classList.add("is-switching");
      back.classList.add("enter");
    }
    card.classList.add("away");
    card.disabled = true;
    back.disabled = false;
    back.classList.remove("away");
    layout();
    if (moveFocus) back.focus({ preventScroll: true });
    if (flight) {
      back.getBoundingClientRect();
      back.classList.remove("enter");
      await flight;
    }

    const url = new URL(location.href);
    url.searchParams.set("tool", t.id);
    history.replaceState(null, "", url);
    showTool(t);
    audio.insert();
    device.show(t, { transition: !flight });
    if (flight) el.classList.remove("is-switching");
    busy = false;
  }

  async function launch(i) {
    const t = tools[i];
    index = i;
    cards[i].classList.add("away");
    cards[i].disabled = true;
    hand.inert = true;
    showTool(t);
    layout();
    if (!motion.matches) {
      el.classList.add("is-booting");
      hand.classList.add("awaiting-deal");
      await el.querySelector(".n3ds-body").decode().catch(() => {});
      audio.open();
      el.classList.add("is-opening");
      device.show(t);
      hand.classList.remove("awaiting-deal");
      hand.classList.add("is-dealing");
      await Promise.allSettled(el.querySelector(".n3ds-lid").getAnimations().map((a) => a.finished));
      el.classList.remove("is-booting", "is-opening");
    } else {
      audio.open();
      device.show(t);
    }
    audio.start();
    await Promise.allSettled(cards.flatMap((c) => c.getAnimations().map((a) => a.finished)));
    hand.classList.remove("is-dealing");
    hand.inert = false;
    busy = false;
  }

  const q = new URLSearchParams(location.search).get("tool");
  launch(Math.max(0, tools.findIndex((t) => t.id === q)));
})();
