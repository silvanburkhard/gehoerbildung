# Gehörbildung

Intervalle, Dreiklänge und Vierklänge üben:

- **Lernen:** alle Klänge anhören und vergleichen, ohne Punkte
- **Erkennen:** hören und bestimmen
- **Nachsingen:** hören, Ton für Ton nachsingen, bestimmen
- **Frei singen:** ein Intervall ab dem unteren Ton aufwärts selbst singen (nur Intervalle)

Beim ersten Öffnen wählt man seine Stimmlage (Sopran, Alt, Tenor oder Bass), den Klavierklang und die Schreibweise der Töne und Akkorde (deutsch oder englisch). Alle Aufgaben bleiben im Umfang der Stimme. Danach erklärt ein kurzes Tutorial die App und zeigt, wo was ist. In den Einstellungen lässt es sich nochmals ansehen.

Die Lösung zeigt den genauen Namen und die Töne, zum Beispiel C-Dur mit C, E und G (deutsch mit H und B, in den Einstellungen auch englisch mit B und B♭). In den Einstellungen lässt sich das ausschalten. Jede Linie auf dem Plakat ist ein Halbton. Dazu kommt eine Lernhilfe: die Liedanfänge vom Arbeitsblatt der Schule (in `script.js` mit * markiert) oder der Aufbau des Akkords. Oben auf der Startseite öffnet «Lieder» eine Übersicht mit bekannten Stücken zu jedem Intervall und Akkord, alle Klänge lassen sich dort anhören.

Die Knöpfe «Zusammen» und «Nacheinander» spielen die Töne gleichzeitig oder einzeln.

| Datei | Inhalt |
|---|---|
| `index.html` | Aufbau der Seite |
| `style.css` | Gestaltung |
| `script.js` | Übungen, Ton, Mikrofon, Einstellungen |
| `rechtliches.html` | Impressum, Datenschutz und Quellen |
| `test.html` | Prüft Notennamen, Tonhöhen-Erkennung und die Bewertung beim Singen, nach Änderungen an `script.js` im Browser öffnen |
| `klaviere/` | Vier Klaviere als Daten (nicht von Hand bearbeiten) |
| `schriften/` | Archivo und Familjen Grotesk, lokal eingebunden |
| `icon.svg`, `icon.png` | Symbol für Browser-Tab und Home-Bildschirm: das G aus dem Schriftzug |

## Kopfhörer

Beim Singen schaltet «Kopfhörer» oben den Dauerklang ein. Bei «Frei singen» läuft der Startton leise weiter. Beim Nachsingen gilt: Der Klang wiederholt sich leise, während man die Töne dazu singt. «Zusammen» und «Nacheinander» bestimmen, wie er sich wiederholt. Ohne Kopfhörer hört das Mikrofon das Klavier mit und bewertet falsch.

## Signal

Trifft man beim Singen einen Ton, erklingt ein kurzes Signal. In den Einstellungen lässt es sich mit «Signal bei Treffer» ausschalten.

## Tastatur

Leertaste: zusammen. N: nacheinander. Enter: weiter. Esc: zurück.

## Ohne Mikrofon

In den Einstellungen «Ohne Mikrofon» einschalten. Man beurteilt dann selbst, ob man richtig gesungen hat.

## Starten

`index.html` im Browser öffnen. Auf dem Handy braucht das Mikrofon eine HTTPS-Adresse.

Lokal mit Server, im Ordner ausführen und danach http://localhost:8000 öffnen:

    python3 -m http.server 8000

## Hochladen

Vor jedem Hochladen die Zahl hinter `?v=` erhöhen: viermal in `index.html`, zweimal in `rechtliches.html`. Sonst mischt der Browser bis zu 10 Minuten lang alte und neue Dateien.

## Schriften

Archivo und Familjen Grotesk stehen unter der SIL Open Font License. Die Lizenztexte liegen in `schriften/`.

## Klavieraufnahmen

Alle Aufnahmen sind gekürzt, gestimmt und in der Lautstärke angeglichen. Die Zahl vor jeder Aufnahme ist ihre gemessene Tonhöhe (60 = c′), damit gleicht die App kleine Verstimmungen aus.

| Datei in `klaviere/` | Quelle | Lizenz |
|---|---|---|
| `steinway.js`, `steinway-weich.js` | Steinway B, [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `yamaha-c3.js` | [Headroom Piano](https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano) von Bengt Nilsson, SFZ-Fassung von kinwie | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `yamaha-c5.js` | [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) von Alexander Holm | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

Die Hinweise zu den beiden Yamaha-Flügeln müssen bei einer Veröffentlichung erhalten bleiben.
