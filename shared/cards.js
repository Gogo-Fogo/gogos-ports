// Markup for a 3DS-style game card. Needs shared/art.js for the label.
// The outline is traced from a front photo of a real card: about square, the keying tab
// sticks out at the upper right and slopes back in, and both sides step in near the bottom.
window.Cards = {
  shell: `<svg class="gc-shell" viewBox="0 0 350 350" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="gc-plastic" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#3a3b3f"/><stop offset="0.5" stop-color="#232427"/><stop offset="1" stop-color="#18191b"/></linearGradient></defs>
    <path d="M6 0H344Q350 0 350 6V55L333 66V301L329 307V344Q329 350 323 350H11Q5 350 5 344V307L0 301V6Q0 0 6 0Z" fill="url(#gc-plastic)" stroke="rgb(255 255 255 / .16)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
    <rect x="23" y="22" width="284" height="304" rx="8" fill="rgb(0 0 0 / .22)" stroke="rgb(255 255 255 / .07)" stroke-width="1" vector-effect="non-scaling-stroke"/>
    <path d="M320 74V296" stroke="rgb(255 255 255 / .06)" stroke-width="1" vector-effect="non-scaling-stroke"/>
  </svg>`,
  face(port, i) {
    return `<span class="gc">${this.shell}<span class="gc-label">`
      + `<span class="gc-strip"><span>GOGO'S <b>PORTS</b></span><span class="gc-num">${String(i + 1).padStart(2, "0")}</span></span>`
      + `<span class="gc-art">${PortArt.label(port)}</span></span></span>`;
  },
};
