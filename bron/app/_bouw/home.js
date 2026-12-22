function viewHome(){
  const huidig = opslag.get("fase", "");
  const n = KNOOPPUNTEN.length;
  const aantal = telwoord(n);
  app.innerHTML = `
  <section class="hero" id="hero">
    <div class="hero-tekst">
      <div class="eyebrow">Net begonnen bij de Green Office</div>
      <h1>Waar loop je op <em>vast?</em></h1>
      <p class="lead">Het kompas geeft je geen kant-en-klaar antwoord. Wel een richting, een eerste stap en bij wie je daarna terechtkunt.</p>
      <div class="search">
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><line x1="13" y1="13" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <input id="zoek" type="search" placeholder="Zoek op je vraag" autocomplete="off" aria-label="Zoek in het kompas">
        <kbd aria-hidden="true">/</kbd>
      </div>
      <div id="zoekres" class="results" hidden></div><span class="sr" id="zoekstatus" role="status"></span>
      <a class="heronood" href="#k-persoonlijk">Het gaat niet goed met mij <span aria-hidden="true">&rarr;</span></a>
    </div>
    <div class="kompas" aria-hidden="true">
      ${kompasSvg()}
      <div class="koers"><span id="koersnaam">${esc(KOERS_RUST)}</span></div>
    </div>
  </section>
  <div class="home">
    <section>
      <div class="sectiekop">
        <div class="eyebrow">${esc(aantal.charAt(0).toUpperCase() + aantal.slice(1))} knooppunten</div>
        <h2>Kies wat er speelt</h2>
      </div>
      <ul class="knopen">
        ${KNOOPPUNTEN.map((k,i)=>`<li><a href="#k-${k.id}" data-hoek="${i*360/n}" style="--hoek:${i*360/n}deg"><span class="wind" aria-hidden="true"><svg width="46" height="46" viewBox="0 0 38 38"><circle cx="19" cy="19" r="17" fill="none" stroke="var(--spoor)" stroke-width="2"/><g class="mini"><path d="M19 4 C25 10 25 16 19 19 C13 16 13 10 19 4 Z" fill="var(--groen)"/><polygon points="19,33 15.5,19 19,21 22.5,19" fill="var(--ink-2)"/><circle cx="19" cy="19" r="2" fill="var(--surface)"/></g></svg></span><strong>${esc(k.titel)}</strong><span class="sub">${esc(k.sub)}</span><span class="pijl" aria-hidden="true">&rarr;</span></a></li>`).join("")}
      </ul>
      <p class="nietbij">Staat je vraag er niet tussen? Zoek hierboven met je eigen woorden, maak hem scherp met de <a href="#scherper">Vraagscherper</a>, of <a href="#feedback">laat weten wat je mist</a>.</p>
      <a class="nood" href="#k-persoonlijk">
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="flex:none;margin-top:2px"><circle cx="11" cy="11" r="10" fill="none" stroke="var(--warn)" stroke-width="2"/><line x1="11" y1="6" x2="11" y2="12.5" stroke="var(--warn)" stroke-width="2.2" stroke-linecap="round"/><circle cx="11" cy="16" r="1.4" fill="var(--warn)"/></svg>
        <div><b>${esc(NOOD.titel)}</b><small>${esc(NOOD.sub)}</small></div>
      </a>
      <div class="waar">
        <div>
          <div class="eyebrow">Waar sta ik?</div>
          <h2>Zoekend zijn hoort bij het begin</h2>
          <p class="lead">Klik op de fase van je stage. Je ziet wat normaal is, wanneer je door kunt en welke hulpmiddelen uit de GO-toolkit passen.</p>
        </div>
        ${routeHtml(huidig)}
      </div>
    </section>
    <aside class="ladder" aria-labelledby="ladderkop">
      <div class="eyebrow">Eerst zelf, dan samen</div>
      <h2 id="ladderkop">De hulpladder</h2>
      <p class="intro">Loop de treden van boven naar beneden. Bij elke trede wordt je vraag scherper, en dan helpt de volgende je sneller.</p>
      ${mijnHtml(true)}
      ${ladderHtml()}
      <div class="overslaan"><b>Direct naar je stagebegeleider of iemand van het MT</b> bij persoonlijke omstandigheden, een onveilige situatie of als je stage in gevaar komt. Gaat het om ongewenst gedrag, zoals intimidatie, pesten of discriminatie? Dan kun je ook naar een <a href="${esc(BRONNEN.vertrouwenspersoon.url)}" target="_blank" rel="noopener">vertrouwenspersoon van de HAN</a>.</div>
    </aside>
  </div>`;
  zetNaald(); startKompas();
  