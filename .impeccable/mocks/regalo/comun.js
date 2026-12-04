// Piezas comunes de las tres maquetas: iconos, cabecera y presentación.
const R2 = "https://pub-cf8e96c456a14ef3a07ff7378f7409ed.r2.dev/biblioteca/";
window.R2 = R2;
const sprite = `
<svg width="0" height="0" style="position:absolute">
  <symbol id="i-flecha" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-atras" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-cesta" viewBox="0 0 24 24"><path d="M5 8h14l-1.3 11.1a2 2 0 0 1-2 1.9H8.3a2 2 0 0 1-2-1.9L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></symbol>
  <symbol id="i-vela" viewBox="0 0 24 24"><path d="M8 10h8v11H8z"/><path d="M12 10V7"/><path d="M12 3c1.5 1.5 1.5 3-0 4-1.5-1-1.5-2.5 0-4Z"/></symbol>
  <symbol id="i-joya" viewBox="0 0 24 24"><path d="M6 3l6 6 6-6"/><path d="M12 9v3"/><path d="M9 15l3-3 3 3-3 5-3-5Z"/></symbol>
  <symbol id="i-dulce" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M7.5 9.5 3 7v10l4.5-2.5M16.5 9.5 21 7v10l-4.5-2.5"/></symbol>
  <symbol id="i-caja" viewBox="0 0 24 24"><path d="M3 9h18v12H3z"/><path d="M2 5h20v4H2zM12 5v16"/><path d="M12 5c-2-3-6-3-6 0M12 5c2-3 6-3 6 0"/></symbol>
  <symbol id="i-pluma" viewBox="0 0 24 24"><path d="M20 4c-6 0-12 5-13 13l-3 3"/><path d="M7 17c5-1 9-5 9-9"/></symbol>
  <symbol id="i-foto" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/></symbol>
  <symbol id="i-qr" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M21 14v7h-4M17 21h-3"/></symbol>
  <symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></symbol>
  <symbol id="i-mas" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-sube" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></symbol>
</svg>`;
window.ico = (n, s = 16) => `<svg class="ico" width="${s}" height="${s}" style="width:${s}px;height:${s}px"><use href="#i-${n}"/></svg>`;

const cabecera = `
<header class="cab">
  <img class="logo" src="https://pub-cf8e96c456a14ef3a07ff7378f7409ed.r2.dev/sitio/logo-sweet-secret-completo-03bc852b.webp" alt="Sweet Secret">
  <nav><span>Productos</span><span>Regalos</span><b>Crea tu regalo</b></nav>
  <div class="pill"><span>${ico("cesta")}</span><span style="opacity:.3">|</span><span>${ico("user")}</span></div>
</header>`;

const intro = `
<section class="intro cont">
  <div class="grid">
    <div>
      <h1 class="titular">Crea<span class="cursiva">tu regalo</span></h1>
      <p class="lead">Elige una vela, una joya y una delicia, mételas en su caja y añade, si quieres, una dedicatoria o una foto. Nosotras lo preparamos a mano.</p>
      <div class="pasos">
        <div>${ico("vela", 18)}<span><b>Llena la caja</b><small>Una pieza de cada: vela, joya y delicia. Las que quieras.</small></span></div>
        <div>${ico("caja", 18)}<span><b>Elige el packaging</b><small>Estándar, o premium con cierre magnético.</small></span></div>
        <div>${ico("pluma", 18)}<span><b>Hazlo tuyo</b><small>Dedicatoria, foto o QR con vuestra canción.</small></span></div>
      </div>
      <a class="pildora avellana cta" href="#constructor"><span>Empezar mi regalo</span><span class="circulo papel">${ico("flecha")}</span></a>
    </div>
    <div class="escena">
      <div class="caja" style="background-image:url(${R2}caja1-efcd52c1.webp)"></div>
      <div class="bola" style="left:0;top:22%;background-image:url(${R2}vela1-54041131.webp)"></div>
      <div class="bola" style="right:0;top:0;background-image:url(${R2}joya1-3487fda5.webp)"></div>
      <div class="bola" style="right:4%;bottom:0;background-image:url(${R2}dulce1-ca0ed704.webp)"></div>
      <div class="tag" style="left:6%;bottom:6%"><i>+</i>Dedicatoria y foto</div>
    </div>
  </div>
</section>`;

document.body.insertAdjacentHTML("afterbegin", sprite + cabecera + (document.body.dataset.intro === "no" ? "" : intro));
