// A rendered New 3DS XL with the port's footage laid over both screens.
// Usage: const d = Device(el); d.show(port)
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const media = (id, screen, ext) => `assets/media/${id}/${screen}.${ext}`;

  window.Device = function (root, { eager = false, hinge = false } = {}) {
    root.classList.add("n3ds");
    const shell = (classes = "") => `<img class="n3ds-body ${classes}" alt="" width="1400" height="1518"
      ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}
      src="assets/device/new-3ds-xl-graphite-1400.webp"
      srcset="assets/device/new-3ds-xl-graphite-760.webp 760w, assets/device/new-3ds-xl-graphite-1400.webp 1400w"
      sizes="(max-width: 1000px) 92vw, 560px">`;
    const topScreen = `<div class="n3ds-screen n3ds-top"><img alt=""><video muted loop playsinline preload="none"></video></div>`;
    root.classList.toggle("has-hinge", hinge);
    root.innerHTML = `
      ${shell(hinge ? "n3ds-base-art" : "")}
      ${hinge ? `<div class="n3ds-lid">
        <div class="n3ds-lid-front">${shell("n3ds-lid-art")}${topScreen}</div>
        <div class="n3ds-lid-back" aria-hidden="true"></div>
      </div>` : topScreen}
      <div class="n3ds-screen n3ds-bottom"><img alt=""><video muted loop playsinline preload="none"></video><div class="n3ds-card"></div></div>`;
    const [top, bot] = root.querySelectorAll(".n3ds-screen");
    const tv = top.querySelector("video"), bv = bot.querySelector("video");
    const ti = top.querySelector("img"), bi = bot.querySelector("img");
    const card = bot.querySelector(".n3ds-card");
    let current = null, token = 0;

    // Keep the two screens on the same frame.
    tv.addEventListener("timeupdate", () => {
      if (!bv.src || bv.paused) return;
      if (Math.abs(bv.currentTime - tv.currentTime) > 0.2) bv.currentTime = tv.currentTime;
    });

    function load(port) {
      const id = port.id;
      ti.src = media(id, "top", "jpg");
      card.innerHTML = "";
      root.dataset.bottom = port.bottom || "card";
      if (port.bottom) {
        bi.src = media(id, "bottom", "jpg");
      } else {
        bi.removeAttribute("src");
        card.innerHTML = `${port.character ? `<img src="${port.character}" alt="">` : ""}<span>${port.title}</span>`;
      }
      for (const v of [tv, bv]) { v.pause(); v.removeAttribute("src"); v.load(); }
      if (reduce || port.still) return;
      tv.src = media(id, "top", "mp4");
      if (port.bottom === "mp4") bv.src = media(id, "bottom", "mp4");
      const mine = token;
      const start = () => {
        if (mine !== token) return;
        tv.currentTime = 0; if (bv.src) bv.currentTime = 0;
        tv.play().catch(() => {}); if (bv.src) bv.play().catch(() => {});
      };
      const ready = [new Promise(r => tv.addEventListener("canplay", r, { once: true }))];
      if (bv.src) ready.push(new Promise(r => bv.addEventListener("canplay", r, { once: true })));
      Promise.all(ready).then(start);
      tv.load(); if (bv.src) bv.load();
    }

    return {
      show(port, { transition = true } = {}) {
        if (current === port.id) return;
        const first = current === null;
        current = port.id; token++;
        root.style.setProperty("--accent", port.accent);
        if (first || reduce || !transition) { load(port); return; }
        // Brief blank between games, like switching software.
        root.classList.add("is-switching");
        const mine = token;
        setTimeout(() => {
          if (mine !== token) return;
          load(port);
          requestAnimationFrame(() => root.classList.remove("is-switching"));
        }, 180);
      },
      pause() { tv.pause(); bv.pause(); },
      restart() {
        if (!tv.src) return;
        tv.currentTime = 0; if (bv.src) bv.currentTime = 0;
        tv.play().catch(() => {}); if (bv.src) bv.play().catch(() => {});
      },
      get current() { return current; },
      play() { if (tv.src) tv.play().catch(() => {}); if (bv.src) bv.play().catch(() => {}); },
    };
  };
})();
