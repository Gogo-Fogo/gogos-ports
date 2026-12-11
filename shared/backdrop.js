// Page backdrop that follows the game in the console.
// Usage: const bd = Backdrop(el, { mode: "scene" | "lcd" | "ambient", device: deviceRoot }); bd.show(port)
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.Backdrop = function (root, { mode = "scene", device = null } = {}) {
    root.classList.add("bd", `bd-${mode}`);
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = `<div class="bd-media"></div><div class="bd-tex"></div>`;
    const media = root.firstElementChild;

    if (mode === "ambient") {
      // A tiny canvas, redrawn from the playing top screen and blurred by CSS.
      // Each draw only adds a tenth of the new frame, so the colour follows the game slowly.
      const c = document.createElement("canvas");
      c.width = 48; c.height = 28;
      media.append(c);
      const ctx = c.getContext("2d");
      const tv = device.querySelector(".n3ds-top video");
      const ti = device.querySelector(".n3ds-top img");
      let fresh = true;
      setInterval(() => {
        if (document.hidden) return;
        const src = tv.currentSrc && tv.readyState >= 2 ? tv : ti.complete && ti.naturalWidth ? ti : null;
        if (!src) return;
        ctx.globalAlpha = fresh || reduce ? 1 : 0.1;
        fresh = false;
        try { ctx.drawImage(src, 0, 0, c.width, c.height); } catch { /* not decoded yet */ }
      }, 100);
      return { show() {} };
    }

    const layers = {};
    return {
      show(port) {
        let layer = layers[port.id];
        if (!layer) {
          layer = layers[port.id] = document.createElement("div");
          layer.className = "bd-layer";
          layer.innerHTML = `<img alt="" src="${port.scene}" decoding="async">`;
          media.append(layer);
        }
        // A frame at opacity 0 first, so a new layer fades in rather than popping.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          for (const k in layers) layers[k].classList.toggle("on", layers[k] === layer);
        }));
      },
    };
  };
})();
