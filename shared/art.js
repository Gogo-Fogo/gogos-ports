// Label art for a port: used for HOME banners, game-card labels and thumbnails.
window.PortArt = {
  label(p, { logo = true } = {}) {
    const mark = !logo ? "" : p.logo
      ? `<img class="pa-logo" src="${p.logo.src}" alt="">`
      : `<span class="pa-type">${p.title}</span>`;
    if (p.id === "patapon") return `<span class="pa pa-black">${mark}</span>`;
    if (p.id === "naruto") return `<span class="pa pa-naruto"><img class="pa-char" src="${p.character}" alt="">${mark}</span>`;
    if (p.id === "impact") return `<span class="pa pa-impact" style="background-image:url('${p.backdrop}')"></span>`;
    return `<span class="pa pa-${p.id}" style="background-image:url('${p.backdrop}')">${mark}</span>`;
  },
};
