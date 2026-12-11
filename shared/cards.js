// Markup for a 3DS-style game card. Needs shared/art.js for the label.
window.Cards = {
  face(port, i) {
    return `<span class="gc"><span class="gc-shell"></span><span class="gc-num">${String(i + 1).padStart(2, "0")}</span><span class="gc-label">${PortArt.label(port)}</span></span>`;
  },
};
