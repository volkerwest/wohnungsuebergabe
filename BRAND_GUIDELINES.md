# Designsystem „Mein Vermieterbüro“ 1.0 – Mein Übergabebüro

Diese Datei beschreibt, wie die App aussieht und wo die Werte stehen.
Die App ist Teil der Dachmarke **Mein Vermieterbüro** (meinvermieterbuero.de).

## Marke

| | |
|---|---|
| Dachmarke | Mein Vermieterbüro |
| Produktname | Mein Übergabebüro (vorläufig) |
| Hauptslogan | Selbst vermieten. Nicht alles selbst machen. |
| Ergänzender Slogan | Werte erhalten. Zukunft gestalten. |
| Markenbotschaft | Mehr Zeit für das Wesentliche. |

Namen und Sprüche stehen an einer Stelle: `marke.js` (`MARKE`).

## Wo die Werte stehen

| Was | Datei |
|---|---|
| Alle Farben, Schrift, Abstände, Rundungen, Schatten der Oberfläche | `app.css`, ganz oben im Block `:root` |
| Farben für das PDF und die Unterschrift | `marke.js` (`MARKE.pdf`, `MARKE.tinte`) |
| Logo-Plätze | `marke.js` (`MARKE.logo`) |
| Pro-Freischaltung (vorbereitet) | `marke.js` (`PRO`) |

Regel: In den einzelnen Bausteinen stehen keine eigenen Farbwerte, nur die Variablen (`var(--…)`).

## Farben

### Verbindliche Markenfarben

| Token | HEX | CSS-Variable |
|---|---|---|
| Primary | #36594D | `--mvb-primary` |
| Primary Hover | #46745F | `--mvb-primary-hover` |
| Secondary | #A2B6A5 | `--mvb-secondary` |
| Secondary Light | #E9EFE9 | `--mvb-secondary-light` |
| Background | #F4F3EE | `--mvb-background` |
| Accent | #EAE5D9 | `--mvb-accent` |
| Text Primary | #2D3430 | `--mvb-text` |
| Text Secondary | #68736C | `--mvb-text-secondary` |
| Surface | #FFFFFF | `--mvb-surface` |
| Border | #D8DED8 | `--mvb-border` |
| Success | #2E7D4F | `--mvb-success` |
| Warning | #A66B16 | `--mvb-warning` |
| Error | #B54747 | `--mvb-error` |

### Abgeleitete Stufen für ausreichenden Kontrast (WCAG 2.2 AA)

Einige Markenfarben erreichen als kleine Schrift auf hellem Grund knapp nicht 4,5 : 1.
Dafür gibt es eine etwas dunklere Stufe derselben Farbe. Sie wird nur für Schrift genutzt.

| Variable | HEX | Warum |
|---|---|---|
| `--mvb-text-secondary-aa` | #5F6A63 | Text Secondary auf Background nur 4,44 : 1, so 5,07 : 1 |
| `--mvb-success-text` | #276B44 | Success-Schrift auf hellem Grün 5,46 : 1 |
| `--mvb-warning-text` | #8A5810 | Warning auf Weiß nur 4,43 : 1, so 6,03 : 1 |
| `--mvb-error-text` | #A23E3E | Error-Schrift auf hellem Rot über 4,5 : 1 |
| `--mvb-success-light` | #E3F0E7 | Hintergrund für „Unterschrieben“ |
| `--mvb-warning-light` | #F7EEDD | Hintergrund für Hinweise |
| `--mvb-error-light` | #F8EAE8 | Hintergrund für Mängel |

Geprüfte Kontraste (Auswahl): Weiß auf Primary 7,8 : 1 · Weiß auf Primary Hover 5,35 : 1 ·
Text Primary auf Background 11,5 : 1 · Primary auf Secondary Light 6,7 : 1.

### Bedeutung in der App

Die Bausteine nutzen sprechende Namen, die auf die Markenfarben zeigen:

| Variable | Bedeutung | Hell | Dunkel |
|---|---|---|---|
| `--grund` | Seitenhintergrund | Background | #1B211E |
| `--flaeche` | Karten, Felder, Dialoge | Surface | #242C28 |
| `--linie` | Rahmen und Trennlinien | Border | #36423C |
| `--text` | Haupttext | Text Primary | #E8ECE8 |
| `--leise` | Hilfetexte, Beschriftungen | Text Secondary (AA) | #A9B5AD |
| `--akz` | Hauptknöpfe, Auswahl, Links | Primary | Secondary #A2B6A5 |
| `--akz-hover` | Hauptknopf beim Darüberfahren/Drücken | Primary Hover | #B8C9BB |
| `--akz-hell` | aktive Navigation, leichte Hervorhebung | Secondary Light | #2B3A33 |
| `--akzent` | warme Fläche (Hover in der Navigation) | Accent | #2E3530 |
| `--zweit` | Linien mit Markenbezug, Ringe | Secondary | Secondary |
| `--ok`, `--warn`, `--rot` | Status-Schrift | AA-Stufen | helle Töne |
| `--ok-hell`, `--warn-hell`, `--rot-hell` | Status-Flächen | helle Töne | dunkle Töne |
| `--papier…` | Vorschau, Unterschriftsfeld (bleiben immer hell) | | |

Das dunkle Erscheinungsbild folgt der Geräte-Einstellung. Es nutzt dieselbe ruhige Grün-Familie, ohne grelle Töne.

## Schrift

- Schriftfamilie: **Inter**, wenn sie auf dem Gerät vorhanden ist; sonst die Systemschrift (iPhone/iPad: San Francisco).
  Inter wird nicht aus dem Netz geladen, weil die App ohne Internet laufen muss. Für die Store-Fassung kann Inter als Datei in die App gepackt werden.
- Gewichte: Überschriften Semibold (600, `--gew-titel`), Fließtext Regular (400, `--gew-text`), Knöpfe Medium (500, `--gew-knopf`), Hilfetexte Regular.
- Keine verspielten Schriften. Eine Handschrift wäre nur für den ergänzenden Slogan erlaubt und wird derzeit nicht genutzt.

| Variable | Größe | Verwendung |
|---|---|---|
| `--gr-start` | 34 px | Produktname auf der Startseite |
| `--gr-h1` | 28 px | Seitentitel |
| `--gr-dlg` | 20 px | Dialogtitel |
| `--gr-h2` | 18 px | Kartentitel |
| `--gr-text` | 17 px | Fließtext, Eingaben (verhindert Zoom auf dem iPhone) |
| `--gr-h3` | 16 px | Untertitel |
| `--gr-hilfe` | 15 px | Hilfetexte, Feldbeschriftungen |
| `--gr-mini` | 14 px | Statusschilder, Fußzeilen |

## Abstände, Rundungen, Schatten

- Abstände: `--a1` 4 · `--a2` 8 · `--a3` 12 · `--a4` 16 · `--a5` 24 · `--a6` 32 · `--a7` 48 (px)
- Rundungen: `--r-klein` 8 (kleine Elemente, Fotos in der Vorschau) · `--r-feld` 12 (Eingabefelder, Knöpfe, Hinweise) · `--r-karte` 16 (Karten, Listeneinträge) · `--r-gross` 20 (Dialoge) · `--r-pille` (Statusschilder, Meldungen)
- Schatten: `--schatten-1` sehr dezent für Karten, `--schatten-2` für Dialoge und Meldungen. Im Dunkeln keine Karten-Schatten.
- Touch-Flächen: mindestens 44 px, Standard `--touch` 48 px.

## Bausteine

- **Knöpfe**: Hauptknopf (`.btn.pri`) Primary mit weißer Schrift, Nebenknopf (`.btn`) weiß mit Rahmen, Gefahr (`.btn.gefahr`) mit roter Schrift und Rahmen. Höhe 48 px, groß 52 px. Rundung 12.
- **Eingabefelder**: weiß, Rahmen Border, Rundung 12, beim Antippen Rahmen in Primary plus Fokusring.
- **Karten**: weiß, Rahmen Border, Rundung 16, Innenabstand 24 (iPhone 16), dezenter Schatten.
- **Navigation**: iPad als Seitenleiste, iPhone als waagerechte Leiste. Aktiver Abschnitt mit Secondary Light und Primary-Schrift. Erledigt-Punkte in Success.
- **Untere Leiste** (ab 1.6.0): Start, Protokolle, Neu, Mehr. Weiße Fläche mit feiner Linie oben, aktive Seite in Primary mit hellgrüner Pille hinter dem Icon, „Neu“ als grüner Kreis. Höhe 56 px (`--tab-hoehe`), Schrift 13 px (`--gr-tab`). Im geöffneten Protokoll ist die Leiste ausgeblendet, dort führt der Zurück-Pfeil zur vorherigen Seite.
- **Dialoge**: Rundung 20, Schatten, abgedunkelter Hintergrund.
- **Status**: „Unterschrieben“ grün, „Unterschrift fehlt noch“ ocker, „In Arbeit“ Primary auf Secondary Light. Mängel in hellem Rot.
- **Icons**: eigene Linien-Icons im Stil von Lucide (24er Raster, Strichstärke 2, runde Enden), direkt im Code. Keine fremde Bibliothek.
- **Bewegung**: nur sehr kurze Farbwechsel. Wer „Bewegung reduzieren“ eingestellt hat, bekommt keine.

## Logo

Das Logo (rundes Zeichen mit Hausdach, vier Fensterflächen, Schriftzug und Slogan) stammt derzeit aus dem LinkedIn-Profilbild (800 × 800 px).
Es wurde **nicht neu gestaltet**, nur zugeschnitten und verkleinert. Für die Stores wird die Originaldatei (am besten SVG) gebraucht.

| Datei | Inhalt | Einsatz |
|---|---|---|
| `marke/logo-360.png` | ganzes rundes Logo, außen durchsichtig | Startseite, Startbild |
| `marke/symbol.png` | nur das Haussymbol (Dach, Schornstein, Fenster), durchsichtig | Navigation auf dem iPad |
| `marke/symbol-pdf.jpg` | Haussymbol auf Weiß | Kopf jeder PDF-Seite |
| `icon-180.png`, `icon-512.png` | Haussymbol auf Weiß, ohne Schrift | App-Symbol |
| `marke/app-symbol-1024-entwurf.png` | wie oben, 1024 px | Entwurf für die Stores; hochgerechnet, daher mit Original neu erzeugen |

Im dunklen Erscheinungsbild steht das Symbol auf einer hellen Fläche, weil es kein helles Logo gibt.
Eine eigene Variante für dunkle Hintergründe sollte aus dem Original erstellt werden.
Einbau neuer Dateien: in `marke.js` bei `MARKE.logo` eintragen und in `sw.js` bei `DATEIEN` ergänzen.

## Startbild

Beim Öffnen steht sofort ein ruhiges Startbild da (Logo, Produktname, Slogan), bis die App gezeichnet ist. Es steht direkt in `index.html`, ohne Wartezeit und ohne Animation.
Hintergrund- und Themenfarbe im Manifest sind Background #F4F3EE. Für die Store-Fassung (eigene Hülle) kommt das Startbild mit dem Original-Logo als Bilddatei dazu.

## PDF-Protokolle

- Kopf jeder Seite: Haussymbol und „Mein Vermieterbüro“ in Primary links, „Mein Übergabebüro“ rechts, feine Linie in Secondary.
- Überschriften in Primary, Tabellenköpfe auf Secondary Light, Linien in Border, Text in Text Primary.
- Fuß: Adresse, Datum, Seitenzahl, Prüfsumme und meinvermieterbuero.de.
- Schrift im PDF bleibt Helvetica (ist in jedem PDF-Programm vorhanden, keine eingebettete Datei nötig).
- Unterschriften bleiben in Kugelschreiber-Blau, damit vorhandene Unterschriften gleich aussehen.

## Funktionsumfang

Die App konzentriert sich auf Wohnungsübergabe, Wohnungsabnahme, Räume, Fotos, Mängel, Zähler, Schlüssel, Unterschriften, PDF und Abnahme plus Übergabe in einem Termin.
Funktionen zu Mietersuche, Interessenten oder Vermittlung gibt es in der App nicht.

## Basis und Pro

`PRO` in `marke.js` ist nur vorbereitet: ein Schalter `freigeschaltet` und eine Liste `funktionen`.
Die Liste ist leer, also ist alles frei nutzbar. Es gibt keinen Kauf und keinen Preis.
Welche Funktionen später Pro sind, wird noch entschieden. Der Kauf selbst kommt erst mit der Store-Hülle.
