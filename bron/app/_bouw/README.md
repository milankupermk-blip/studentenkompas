# Studentenkompas: app-versie bouwen

De inhoud staat in `studentenkompas_v4.html` (twee mappen hoger). Deze map bevat de schil eromheen.
Na een wijziging in de inhoud of de schil:

    node app/_bouw/build.js

Dat schrijft drie versies:

| Bestand | Waarvoor |
|---|---|
| `app/index.html` | het Claude-artifact |
| `app/Studentenkompas.html` | lokaal openen met een dubbelklik |
| `app/web/` | de installeerbare web-app; deze map staat online op GitHub Pages |

Wat is wat in deze map:

- `build.js`: het bouwscript. Paden zijn relatief, het werkt dus op elke computer met Node.
- `home.js`: de startpagina (kompas, knooppuntkaarten, hulpladder).
- `extra.js`: kompasnaald, welkomstscherm, film, paginawissels, focus en opslag wissen.
- `shell.html`: het paginaskelet (welkomstscherm, filmvenster, zijbalk, voettekst).
- `skin.css`: de stijl bovenop de stijl van versie 4.
- `sw.js`, `manifest.webmanifest`, `iconen/`: maken de web-app installeerbaar en offline bruikbaar.
- `server.js`: lokale testserver (`node app/_bouw/server.js`, daarna http://localhost:4175/web/).

Online zetten: de inhoud van `app/web/` in de root van de repository `milankupermk-blip/studentenkompas`
(branch `main`). De map `bron/` in die repository is een kopie van de bron en deze bouwmap.
De film `app/intro.mp4` staat niet in `bron/`; de kopie in de root van de repository is dezelfde.
