'use strict';
/* Marke „Mein Vermieterbüro“: Namen, Sprüche, Logo-Plätze, Farben fürs PDF und die vorbereitete Pro-Freischaltung.
   Die Farben der Oberfläche stehen zentral in app.css (:root). Hier stehen nur die Werte, die JavaScript braucht (PDF, Unterschrift).
   Beschreibung des ganzen Designsystems: BRAND_GUIDELINES.md */
const MARKE = {
  dachmarke: 'Mein Vermieterbüro',
  produkt: 'Mein Übergabebüro',
  domain: 'meinvermieterbuero.de',
  slogan: 'Selbst vermieten. Nicht alles selbst machen.',
  slogan2: 'Werte erhalten. Zukunft gestalten.',
  botschaft: 'Mehr Zeit für das Wesentliche.',
  /* Plätze für das Original-Logo. Solange hier nichts steht, zeigt die App nur den Schriftzug als Text.
     Quelle derzeit: Profilbild bei LinkedIn (800 px). Für die Stores die Originaldatei (SVG) einsetzen.
     Neue Dateien auch in sw.js (DATEIEN) eintragen, damit sie ohne Netz da sind. */
  logo: { hell: 'marke/logo-360.png', symbol: 'marke/symbol.png', pdf: 'marke/symbol-pdf.jpg' },
  logoPdfMass: [360, 184], /* Breite und Höhe von symbol-pdf.jpg in Pixeln */
  /* Markenfarben als Zahlen (0 bis 1) für das PDF. Gleiche Werte wie in app.css. */
  pdf: {
    primaer: [0x36 / 255, 0x59 / 255, 0x4d / 255],     /* Primary #36594D */
    text: [0x2d / 255, 0x34 / 255, 0x30 / 255],        /* Text Primary #2D3430 */
    leise: [0x5f / 255, 0x6a / 255, 0x63 / 255],       /* Text Secondary, barrierearme Stufe #5F6A63 */
    linie: [0xd8 / 255, 0xde / 255, 0xd8 / 255],       /* Border #D8DED8 */
    kopfFlaeche: [0xe9 / 255, 0xef / 255, 0xe9 / 255], /* Secondary Light #E9EFE9 */
    sekundaer: [0xa2 / 255, 0xb6 / 255, 0xa5 / 255],   /* Secondary #A2B6A5 */
    hauch: [0x9a / 255, 0xa3 / 255, 0x9d / 255]        /* sehr leise Angaben (Prüfsumme) */
  },
  tinte: '#0d1a59' /* Farbe der Unterschrift (Kugelschreiber-Blau), bewusst unverändert, damit vorhandene Unterschriften gleich aussehen */
};

/* Pro-Freischaltung: nur vorbereitet. Es gibt noch keinen Kauf und keinen Preis.
   Welche Funktionen später zu Pro gehören, ist noch nicht entschieden. Bis dahin ist alles frei nutzbar.
   Später wird `freigeschaltet` nach einem einmaligen In-App-Kauf (App Store / Google Play) gesetzt. */
const PRO = {
  freigeschaltet: false,
  /* Namen der Funktionen, die später Pro sein sollen, z. B. 'vergleich', 'ki'. Leer = alles frei. */
  funktionen: [],
  hat(funktion) { return this.freigeschaltet || !this.funktionen.includes(funktion); },
  stufe() { return this.freigeschaltet ? 'Pro' : 'Basisversion'; }
};

/* Logo-Zeichen für die Oberfläche. Ohne Original-Logo nur der Name als Text, kein nachgebautes Symbol. */
/* Logo fürs PDF als JPEG-Bytes, einmal geladen (liegt offline im Speicher der App). */
let logoPdfBytes = null;
async function logoFuerPdf() {
  if (logoPdfBytes || !MARKE.logo.pdf) return logoPdfBytes;
  try { const r = await fetch(MARKE.logo.pdf); if (r.ok) logoPdfBytes = new Uint8Array(await r.arrayBuffer()); } catch (e) { /* dann nur Schriftzug */ }
  return logoPdfBytes;
}
function markenZeichen(variante) {
  const dunkel = matchMedia('(prefers-color-scheme: dark)').matches;
  const datei = MARKE.logo[variante] || MARKE.logo[dunkel ? 'dunkel' : 'hell'] || MARKE.logo.hell;
  if (datei) return h('img', { class: 'marke-logo' + (variante === 'symbol' ? ' marke-symbol' : ''), src: datei, alt: MARKE.dachmarke });
  return h('span', { class: 'marke-wort' }, MARKE.dachmarke);
}
