/* =========================================================
   APP-SCHIL: kompas, welkomstscherm, film en paginawissels.
   Voor inhoud hoef je hier niet te zijn.
   ========================================================= */
const RUSTIG = matchMedia("(prefers-reduced-motion: reduce)");
const WIND = ["N","NO","O","ZO","Z","ZW","W","NW"];
const KOERS_RUST = "Wijs een knooppunt aan";

function kompasSvg(){
  let strepen = "";
  for (let g = 0; g < 360; g += 5){
    const groot = g % 45 === 0;
    strepen += `<line class="streep${groot ? " groot" : ""}" x1="0" y1="-150" x2="0" y2="${groot ? -134 : -142}" transform="rotate(${g})"/>`;
  }
  const letters = WIND.map((w,i) => {
    if (i % 2) return "";
    const r = i * 45 * Math.PI / 180;
    return `<text class="${i === 0 ? "noord" : ""}" x="${(Math.sin(r) * 112).toFixed(1)}" y="${(-Math.cos(r) * 112).toFixed(1)}">${w}</text>`;
  }).join("");
  return `<svg viewBox="-160 -160 320 320" role="presentation">
    <circle class="ver" r="330"/><circle class="ver" r="262"/><circle class="ver" r="204"/>
    <circle class="ring" r="158" stroke-width="1.5"/>
    <circle class="ring" r="84" stroke-width="1.2" stroke-dasharray="2 7"/>
    ${strepen}${letters}
    <g id="naald">
      <path class="blad" d="M0 -124 C42 -82 42 -36 0 -8 C-42 -36 -42 -82 0 -124Z"/>
      <path class="nerf" d="M0 -104 V-22"/>
      <polygon class="staart" points="0,92 -15,-8 0,5 15,-8"/>
      <circle class="dop" r="8"/>
    </g>
  </svg>`;
}

/* De naald veert naar zijn doel, zoals een echt kompas: iets doorschieten, dan tot rust komen.
   De lus stopt zodra de naald stilstaat, de startpagina weg is of het venster verborgen is. */
const K = {a:-140, w:0, doel:0, vast:false, t:0};
let kompasLoopt = false, rustSinds = 0;
function zetNaald(){
  const n = document.getElementById("naald");
  if (n) n.setAttribute("transform", "rotate(" + K.a.toFixed(2) + ")");
}
function startKompas(){
  if (kompasLoopt || RUSTIG.matches || document.hidden || !document.getElementById("naald")) return;
  kompasLoopt = true; K.t = 0; rustSinds = 0;
  requestAnimationFrame(kompasTik);
}
function kompasTik(ts){
  if (!document.getElementById("naald") || document.hidden){ kompasLoopt = false; return; }
  const dt = K.t ? Math.min(.05, (ts - K.t) / 1000) : .016; K.t = ts;
  let doel = K.doel, wiebel = 0;
  if (!K.vast){
    if (!rustSinds) rustSinds = ts;
    wiebel = Math.max(0, 1 - (ts - rustSinds) / 6000);           // zes seconden zacht zoeken, dan stil
    doel += (Math.sin(ts / 1900) * 5 + Math.sin(ts / 640) * 1.6) * wiebel;
  } else rustSinds = 0;
  const verschil = ((doel - K.a + 540) % 360 + 360) % 360 - 180;
  K.w += (verschil * 42 - K.w * 5.2) * dt;
  K.a += K.w * dt;
  zetNaald();
  if (wiebel === 0 && Math.abs(verschil) < .05 && Math.abs(K.w) < .05){ kompasLoopt = false; return; }
  requestAnimationFrame(kompasTik);
}
function koers(hoek, naam, vast){
  K.doel = hoek; K.vast = vast;
  const el = document.getElementById("koersnaam"); if (el) el.textContent = naam;
  if (RUSTIG.matches){ K.a = hoek; K.w = 0; zetNaald(); } else startKompas();
}
const knoopLink = e => e.target.closest ? e.target.closest(".knopen a[data-hoek]") : null;
["mouseover","focusin"].forEach(ev => app.addEventListener(ev, e => {
  const a = knoopLink(e); if (a) koers(+a.dataset.hoek, a.querySelector("strong").textContent, true);
}));
["mouseout","focusout"].forEach(ev => app.addEventListener(ev, e => {
  if (knoopLink(e)) koers(0, KOERS_RUST, false);
}));
app.addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  const hero = e.target.closest ? e.target.closest(".hero") : null; if (!hero) return;
  const svg = hero.querySelector(".kompas svg"); if (!svg) return;
  const r = svg.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < 14) return;
  K.doel = Math.atan2(dx, -dy) * 180 / Math.PI; K.vast = true;
  if (RUSTIG.matches){ K.a = K.doel; zetNaald(); } else startKompas();
});
app.addEventListener("pointerout", e => {
  const hero = e.target.closest ? e.target.closest(".hero") : null;
  if (hero && !(e.relatedTarget && hero.contains(e.relatedTarget))) koers(0, KOERS_RUST, false);
});
document.addEventListener("visibilitychange", startKompas);
if (RUSTIG.matches) K.a = 0;

/* Knooppunt openen met de muis: de naald draait eerst een heel rondje, daarna opent de pagina.
   Met het toetsenbord (Enter) opent de pagina direct. */
let draaiTimer = 0;
app.addEventListener("click", e => {
  const a = knoopLink(e);
  if (!a || RUSTIG.matches || e.detail === 0 || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  clearTimeout(draaiTimer);
  app.querySelectorAll(".knopen a.draai").forEach(x => { if (x !== a) x.classList.remove("draai"); });
  a.classList.add("draai"); K.w += 1100; startKompas();
  draaiTimer = setTimeout(() => { location.hash = a.getAttribute("href").slice(1); }, 520);
});

/* Toetsenbord: keuzelijsten en schakelknoppen tekenen de pagina opnieuw; zet de focus daarna terug */
function onthoudFocus(e){
  const t = e.target; if (!t || !t.dataset) return;
  const sel = t.id ? "#" + CSS.escape(t.id) : t.dataset.niveau ? `[data-niveau="${t.dataset.niveau}"]` : t.dataset.model ? `[data-model="${t.dataset.model}"]` : null;
  if (!sel) return;
  setTimeout(() => {
    if (app.contains(document.activeElement)) return;
    const el = app.querySelector(sel); if (el) el.focus({preventScroll:true});
  }, 0);
}
app.addEventListener("change", onthoudFocus, true);
app.addEventListener("click", onthoudFocus, true);

/* Sneltoetsen: / zet de cursor in het zoekveld, Escape sluit film of welkomstscherm */
document.addEventListener("keydown", e => {
  if (e.key === "Escape"){
    if ($("#film").open) return;   // het filmvenster sluit zichzelf
    if (!$("#welkom").hidden && !$("#welkom").classList.contains("weg")) sluitWelkom();
    return;
  }
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || !$("#welkom").hidden || $("#film").open) return;
  e.preventDefault();
  const z = $("#zoek");
  if (z) z.focus(); else { staat.zoekFocus = true; location.hash = "home"; }
});

/* Film */
const film = $("#film"), video = $("#filmvideo");
let filmTerug = null;
function achtergrond(uit){ ["zij","inhoud"].forEach(id => { const el = document.getElementById(id); if (el) el.inert = uit; }); }
function openFilm(van){
  filmTerug = van || null;
  if (video.hidden){ video.hidden = false; $("#film-fout").hidden = true; video.load(); }   // na een fout opnieuw proberen
  if (film.showModal) film.showModal(); else film.setAttribute("open", "");
  $("#film-dicht").focus();
  const p = video.play(); if (p && p.catch) p.catch(() => {});
}
function sluitFilm(){ if (film.close) film.close(); else { film.removeAttribute("open"); filmDicht(); } }
function filmDicht(){
  video.pause();
  if (filmTerug && filmTerug.focus) filmTerug.focus();
}
video.addEventListener("error", () => { video.hidden = true; $("#film-fout").hidden = false; });
document.querySelectorAll("[data-film]").forEach(b => b.addEventListener("click", () => openFilm(b)));
$("#film-dicht").addEventListener("click", sluitFilm);
film.addEventListener("close", filmDicht);   // ook na Escape, waar de focus ook staat
film.addEventListener("click", e => { if (e.target === film) sluitFilm(); });

/* Focus op de hoofdkop van de pagina: zo weet een schermlezer dat de pagina is gewisseld */
function focusKop(){
  const kop = app.querySelector("h1"); if (!kop) return;
  kop.tabIndex = -1; kop.focus({preventScroll:true});
}
const skip = $("#skip");
if (skip) skip.addEventListener("click", focusKop);

/* Welkomstscherm: elke keer dat je de app opent (niet bij een directe link naar een onderdeel) */
const welkom = $("#welkom");
let binnenKlaar = 0;
function sluitWelkom(){
  welkom.classList.add("weg");
  document.documentElement.classList.remove("op-slot");
  achtergrond(false);
  K.a = -220; K.w = 0; startKompas();
  app.classList.remove("binnen"); void app.offsetWidth; app.classList.add("binnen");
  clearTimeout(binnenKlaar); binnenKlaar = setTimeout(() => app.classList.remove("binnen"), 1600);
  focusKop();
  setTimeout(() => { welkom.hidden = true; }, RUSTIG.matches ? 0 : 950);
}
if (!location.hash || location.hash === "#home"){
  welkom.hidden = false;
  document.documentElement.classList.add("op-slot");
  achtergrond(true);
  setTimeout(() => $("#welkom-start").focus(), 60);
  setTimeout(() => welkom.classList.add("klaar"), 3200);
}
$("#welkom-start").addEventListener("click", sluitWelkom);

/* Opslag: alles wat je invult staat alleen in deze browser. Hier kun je het wissen. */
const wis = $("#wis"), wisStatus = $("#wis-status");
let wisZeker = 0;
if (wis) wis.addEventListener("click", () => {
  if (!wisZeker){
    wis.textContent = "Zeker weten? Klik nog een keer";
    wisZeker = setTimeout(() => { wisZeker = 0; wis.textContent = "Wis mijn gegevens"; }, 5000);
    return;
  }
  clearTimeout(wisZeker); wisZeker = 0; wis.textContent = "Wis mijn gegevens";
  try {
    Object.keys(localStorage).filter(k => k.startsWith("studentenkompas-go:")).forEach(k => localStorage.removeItem(k));
    wisStatus.textContent = "Gewist. De pagina laadt opnieuw.";
    setTimeout(() => location.reload(), 900);
  } catch(e){ wisStatus.textContent = "Wissen lukte niet in deze browser."; }
});
try { localStorage.setItem("studentenkompas-go:test", "1"); localStorage.removeItem("studentenkompas-go:test"); }
catch(e){ if (wisStatus) wisStatus.textContent = "Let op: deze browser bewaart niets. Wat je invult en aanvinkt verdwijnt als je de pagina sluit."; if (wis) wis.hidden = true; }

/* Paginawissel: titel en focus volgen de pagina, inhoud rijst in beeld,
   en de naald in het logo draait mee naar het onderdeel */
const NAVHOEK = {home:0, fase:60, scherper:120, wijzer:180, praktisch:240, faq:300};
const isHome = h => !h || h === "#home";
const hashVan = url => { const i = (url || "").indexOf("#"); return i < 0 ? "" : url.slice(i); };
let logoHoek = 0, homeY = 0, terugY = 0;
addEventListener("scroll", () => { if (isHome(location.hash)) homeY = scrollY; }, {passive:true});
function naRoute(anim, oud){
  if (anim && isHome(oud)) terugY = homeY;                    // onthoud waar je op de startpagina was
  route();
  const home = isHome(location.hash);
  if (anim && home && /^#k-/.test(oud || "")) scrollTo(0, terugY);   // terug vanaf een knooppunt: zelfde plek
  const kop = app.querySelector("h1");
  const naam = kop && kop.firstChild ? kop.firstChild.textContent.trim() : "";
  document.title = (!home && naam ? naam + " · " : "") + "Studentenkompas Green Office";
  if (anim && welkom.hidden) focusKop();
  if (home) startKompas();
  const actief = document.querySelector("[data-nav][aria-current]");
  const doel = actief ? NAVHOEK[actief.dataset.nav] : 330;
  logoHoek += ((doel - logoHoek) % 360 + 360) % 360;
  const naald = document.getElementById("logonaald"); if (naald) naald.style.setProperty("--hoek", logoHoek + "deg");
  if (actief && innerWidth <= 1020){ const m = actief.parentElement; m.scrollLeft = actief.offsetLeft - m.offsetLeft - (m.clientWidth - actief.offsetWidth) / 2; }   // alleen het menu, niet de pagina
  if (anim){ app.classList.remove("binnen"); void app.offsetWidth; }
  app.classList.add("binnen");
  clearTimeout(binnenKlaar); binnenKlaar = setTimeout(() => app.classList.remove("binnen"), 900);
}
window.addEventListener("hashchange", e => { clearTimeout(draaiTimer); if (film.open){ filmTerug = null; sluitFilm(); } naRoute(true, hashVan(e.oldURL)); });
naRoute(false, "");
