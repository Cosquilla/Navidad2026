# Derselbe Mond · La misma luna

**[cosquilla.github.io/Navidad2026](https://cosquilla.github.io/Navidad2026/)**

![Links ein verschneites deutsches Dorf, rechts eine Krippe in Peru, über beiden derselbe Mond](bilder/vorschau.jpg)

## Deutsch

Ein Weihnachtsgruß für Familien, die an Heiligabend auf zwei Kontinenten sitzen.

Am 24. Dezember 2026 ist der Mond so gut wie voll und der Erde so nah wie bei keinem Vollmond seit Januar 2018. In dieser Nacht steht er einige Stunden lang gleichzeitig über Deutschland und Peru. Wenn in Peru um Mitternacht das Feuerwerk beginnt, ist es in Deutschland 6 Uhr früh, und beide können denselben Mond sehen.

Der Kasten ist ein *Retablo*, wie man ihn in Ayacucho schnitzt und bemalt, mit einem Schwibbogen aus dem Erzgebirge als Giebel. Antippen öffnet die Türen.

- **Oben Deutschland, unten Peru.** Oben blickst du nach Süden, unten nach Norden. Darum wandert der Mond oben nach rechts und unten nach links, und Orion steht in Peru auf dem Kopf.
- **Die Zeitleiste** zeigt beide Uhren. Im goldenen Bereich sehen beide den Mond. Abspielen lässt die Nacht vorbeiziehen.
- **Die Musik** spielt der Browser selbst: Deutschland Spieluhr, Peru Zampoña und Charango, am Ende beide zusammen.
- **Kerze anzünden:** Name und Gruß eintragen, Link weiterschicken. Jede Person kann eine Kerze dazustellen. Öffnet jemand zwei verschiedene Links, kommen die Kerzen zusammen.
- **Antippen lohnt sich:** Figuren, Kirchen und der Himmel reagieren.

Es gibt auch einen [Film](bilder/film.mp4) (eine Minute, mit Musik) und eine [Karte](bilder/karte.jpg) zum Verschicken.

**Was echt ist:** Sonne, Mond, Mondphase und Sterne werden für den gewählten Ort berechnet. Nur der Schnee ist gewünscht.

**Datenschutz:** keine Datenbank, keine Cookies, kein Tracking, nichts wird von anderen Seiten nachgeladen. Die Seite liegt bei GitHub, das wie jeder Webhoster Zugriffe sieht. Die Grüße stehen hinter dem `#` im Link. Dieser Teil wird nicht an den Webserver geschickt, aber wer den Link hat, kann sie lesen. Der eigene Browser merkt sich Kerzen und Orte.

## Español

Un saludo navideño para familias que pasan la Nochebuena en dos continentes.

El 24 de diciembre de 2026 la luna está casi llena, y desde enero de 2018 ninguna luna llena había estado tan cerca de la Tierra. Esa noche brilla durante unas horas sobre Alemania y el Perú al mismo tiempo. Cuando en el Perú empiezan los fuegos artificiales de medianoche, en Alemania son las 6 de la mañana, y todos pueden ver la misma luna.

La caja es un *retablo* ayacuchano, coronado por un arco de velas de los Montes Metálicos de Alemania. Toca las puertas para abrirlas.

- **Arriba Alemania, abajo el Perú.** Arriba miras hacia el sur, abajo hacia el norte. Por eso la luna avanza en sentidos opuestos, y en el Perú Orión está de cabeza.
- **La línea de tiempo** muestra los dos relojes. En la parte dorada, los dos países ven la luna.
- **La música** la toca el propio navegador: caja de música en Alemania, zampoña y charango en el Perú, y al final todos juntos.
- **Encender una vela:** escribe tu nombre y un saludo, y comparte el enlace. Cada persona puede añadir la suya.
- **Toca todo:** las figuras, las iglesias y el cielo responden.

También hay una [película](bilder/film.mp4) (un minuto, con música) y una [tarjeta](bilder/karte.jpg) para enviar.

**Qué es real:** el sol, la luna, su fase y las estrellas están calculados para la ciudad elegida. La nieve es un deseo.

**Privacidad:** sin base de datos, sin cookies, sin rastreo. La página está alojada en GitHub, que ve los accesos como cualquier proveedor web. Los saludos van detrás del `#` del enlace: no se envían al servidor web, pero quien tenga el enlace puede leerlos.

## Werkstatt · Taller

Reines HTML, CSS und JavaScript, ohne Abhängigkeiten und ohne Build.

```sh
npm start   # http://localhost:8000
npm test    # Astronomie, Musik, Szenen und Kerzen-Links
```

| Datei | Inhalt |
| --- | --- |
| `js/himmel.js` | Sonne, Mond, Phase, Auf- und Untergang (nach Meeus) |
| `js/kunst.js`, `js/zier.js` | Kulissen, Figuren und Bemalung, alles als SVG aus Code |
| `js/buehne.js` | Licht, Himmel, Schnee, Feuerwerk |
| `js/musik.js` | Instrumente und Satz von „Stille Nacht“ |
| `js/kerzen.js` | Kerzen im Link |
| `werkzeug/film.mjs` | dreht Film und Vorschaubilder |

Lizenz: [GPL-2.0](LICENSE). Schriften, Sterndaten und Lied: [HINWEISE.md](HINWEISE.md).
