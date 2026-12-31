// Markup for a 3DS-style game card. Needs shared/art.js for the label.
// The outline is traced from a front photo of a real card: about square, the keying tab
// sticks out at the upper right and curves back in, both sides step in slightly near the
// bottom, and the lower-left corner is the roundest.
window.Cards = {
  shell: `<svg class="gc-shell" viewBox="0 0 350 350" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="gc-plastic" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#3a3b3f"/><stop offset="0.5" stop-color="#232427"/><stop offset="1" stop-color="#18191b"/></linearGradient></defs>
    <path d="M8 0H343Q350 0 350 7V52Q350 60 342 62Q333 63 333 71V300L331 303V341Q331 350 322 350H26Q4 350 4 328V304L0 300V8Q0 0 8 0Z" fill="url(#gc-plastic)" stroke="rgb(255 255 255 / .16)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
    <path d="M31 22H298Q306 22 306 30V317Q306 325 298 325H47L23 301V30Q23 22 31 22Z" fill="rgb(0 0 0 / .22)" stroke="rgb(255 255 255 / .07)" stroke-width="1" vector-effect="non-scaling-stroke"/>
  </svg>`,
  face(port, i, { brand = "PORTS", art = PortArt.label(port) } = {}) {
    return `<span class="gc">${this.shell}<span class="gc-label">`
      + `<span class="gc-strip"><span>GOGO'S <b>${brand}</b></span><span class="gc-num">${String(i + 1).padStart(2, "0")}</span></span>`
      + `<span class="gc-art">${art}</span></span></span>`;
  },
};
