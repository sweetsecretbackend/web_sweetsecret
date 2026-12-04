// Productos de EJEMPLO para las maquetas (fotos reales de la galería; nombres y precios ilustrativos).
window.P = {
  velas: [
    { n: "Ceras perfumadas Jasmine", p: 18.9, img: "vela1-54041131.webp", v: ["Jasmine", "Vainilla", "Higo"] },
    { n: "Aceite de masaje relajante", p: 14.5, img: "aceite1-7ab3915e.webp" },
  ],
  joyas: [
    { n: "Collar de cordón con estrella", p: 34, img: "joya1-3487fda5.webp", v: ["Dorado", "Plateado"] },
    { n: "Pulsera glitter cuadrada", p: 22, img: "pulsera-glitter-cuadrada-9fb7d56a.webp" },
    { n: "Collar de cordón glitter", p: 26, img: "collares-cordon-glitter-1-712e80e1.webp" },
  ],
  delicias: [{ n: "Bombones artesanos", p: 9.5, img: "dulce1-ca0ed704.webp", agotado: true }],
};
window.eur = (n) => n.toFixed(2).replace(".", ",") + " €";
window.card = (x, { elegido = false, tinte = "rgb(60 40 10 / .45)", variante } = {}) => `
  <button class="prod ${elegido ? "elegido" : ""} ${x.agotado ? "agotado" : ""}" style="--tinte:${tinte}" ${x.agotado ? "disabled" : ""}>
    ${x.agotado ? `<span class="pastilla sello" style="background:#fff">Agotado</span>` : `<span class="marca">${elegido ? ico("check", 14) : ""}</span>`}
    <span class="foto" style="background-image:url(${R2}${x.img})"></span>
    <span class="info">
      <span class="nombre">${x.n}</span>
      <span class="precio cifra">${x.agotado ? "Sin stock ahora mismo" : "+ " + eur(x.p)}</span>
      ${elegido && x.v ? `<span class="variantes">${x.v.map((v) => `<span class="${v === variante ? "on" : ""}">${v}</span>`).join("")}</span>` : ""}
    </span>
  </button>`;
