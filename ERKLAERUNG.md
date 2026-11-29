# So funktioniert der Debattier-Timer

Diese Datei erklärt in einfachen Worten, wie die App aufgebaut ist und warum sie so gebaut wurde.

## Die Idee in einem Satz

Eine Webseite, die nur aus HTML, CSS und JavaScript besteht und deshalb kostenlos
auf GitHub Pages laufen kann – ohne Server, ohne Datenbank, ohne Anmeldung.

## Die Dateien

| Datei | Wofür? |
|---|---|
| `index.html` | Das Gerüst: welche Teile es auf der Seite gibt (Timer, Knöpfe, Liste …) |
| `css/style.css` | Das Aussehen: Farben, Größen, Abstände |
| `js/formate.js` | **Die Daten:** alle Debattierformate und Redezeiten |
| `js/texte.js` | Alle Texte auf Deutsch und Englisch |
| `js/app.js` | Die Logik: Timer, Signale, Rednerliste, Notizen |
| `sw.js` | Der „Service Worker“ für den Offline-Modus |
| `manifest.webmanifest` | Name und Icon, wenn man die App auf den Startbildschirm legt |
| `icons/` | Die App-Icons |

Man kann sich das wie ein Haus vorstellen: HTML sind die Wände, CSS ist die Farbe,
JavaScript ist der Strom, der alles zum Laufen bringt.

## Wichtige Entscheidungen

### 1. Kein Framework

Ich habe bewusst kein React oder Ähnliches benutzt. Die App ist klein genug, dass
normales JavaScript reicht. Vorteil: Man muss nichts installieren, nichts „bauen“,
und jede Zeile Code ist direkt lesbar.

### 2. Formate in einer eigenen Datei

Alle Formate stehen in `js/formate.js`. Wer neue Zeiten eintragen will, muss nur diese
eine Datei anfassen und nicht den eigentlichen Programmcode. Das trennt **Daten** von **Logik**.

Eingetragen ist das Format unseres Clubs mit 12 Reden in fester Reihenfolge:
Regierung, Opposition, Regierung 2, Opposition 2 (je 5:00), dann drei freie Redner
(je 2:30), nach jedem eine Antwort der Gegenseite (1:00), zum Schluss die Schlussreden
von Opposition und Regierung (je 5:00).

Die Reihenfolge in der Liste `rollen` ist die Reihenfolge der Runde. „Nächste Rede“
geht einfach einen Platz weiter, und die Rednerliste zeigt die Reden genau so an.
Wer die Reihenfolge ändern will, verschiebt nur die Zeilen in der Datei.

Fehlt bei einem neuen
Format eine Zeit, schreibt man `PLATZHALTER` (= `null`). Die App erkennt das und zeigt
„Zeit fehlt“, statt mit einer erfundenen Zeit zu laufen.

Eine Rede kann die Schutzzeit des Formats überschreiben. Die App schaut zuerst bei der
Rede nach, und wenn dort nichts steht, beim Format. So ist beim Club-Format die
Schutzzeit von 1:00 nur einmal beim Format eingetragen und gilt für alle 5-Minuten-Reden.
Die freien Redner und die Antworten haben bei sich `schutzzeitAnfang: 0` und
`schutzzeitEnde: 0` stehen – dort gibt es also keine geschützte Zeit.

### 3. Wie der Timer genau bleibt

Die naheliegende Idee wäre: „Jede Sekunde eins abziehen.“ Das Problem: Browser sind
nicht pünktlich. Wenn das Handy kurz hängt, geht so ein Timer nach.

Deshalb merkt sich die App den **Zeitpunkt beim Start** und rechnet bei jeder
Anzeige aus: *jetzt minus Start = vergangene Zeit*. Die Anzeige wird 10-mal pro
Sekunde aktualisiert, aber die Zeit selbst kommt immer von der Uhr. Bei Pause wird
die bisher gelaufene Zeit gespeichert und beim Weiterlaufen dazugezählt.

### 4. Phasen und Signale

Jede Rede hat bis zu vier Phasen:

```
| Schutzzeit | offene Zeit | Schutzzeit | Überzeit →
0          Anfang       Ende-Schutz   Ende
```

Die App berechnet bei jedem Takt, in welcher Phase wir sind. Wenn sich die Phase
ändert, gibt es ein Signal: 1-mal bei den Schutzzeiten, 2-mal am Ende.

Das Signal kommt auf mehreren Wegen gleichzeitig, damit es jede/r mitbekommt:
- **sichtbar:** die Timer-Fläche leuchtet kurz auf und ein Text erscheint
- **hörbar:** ein Piepton, der direkt im Browser erzeugt wird (Web Audio) – keine Sounddatei nötig
- **fühlbar:** Vibration (nur auf Handys, die das können)
- **für Screenreader:** der Text wird vorgelesen (`aria-live`)

Browser erlauben Ton erst, nachdem man etwas angeklickt hat. Darum wird der Ton
beim Drücken auf „Start“ vorbereitet.

### 5. Daten bleiben auf dem Gerät

Namen, Notizen und Einstellungen werden im `localStorage` gespeichert. Das ist ein
kleiner Speicher im Browser, nur für diese Webseite. Es gibt keinen Server, also
kann auch nichts irgendwohin geschickt werden. Keine Cookies, kein Tracking.

### 6. Offline-Modus (PWA)

PWA heißt „Progressive Web App“: eine Webseite, die sich wie eine App verhält.
Dafür gibt es zwei Teile:

- **`manifest.webmanifest`**: sagt dem Handy Name, Farbe und Icon, damit man die
  Seite auf den Startbildschirm legen kann.
- **`sw.js` (Service Worker)**: läuft im Hintergrund. Beim ersten Besuch legt er alle
  Dateien in einen Speicher (Cache). Später fragt er zuerst diesen Speicher –
  deshalb geht die App auch ohne Internet.

Wenn man etwas ändert, muss man in `sw.js` die `VERSION` erhöhen. Dann merkt der
Browser, dass es etwas Neues gibt, und lädt die Dateien neu.

### 7. Zwei Sprachen

Kein Text steht fest im Programmcode. Alle Texte liegen in `js/texte.js` – einmal
unter `de` und einmal unter `en`. Die Funktion `t("start")` holt den passenden Text
in der gerade gewählten Sprache. Im HTML sind Texte mit `data-t="..."` markiert und
werden beim Umschalten ausgetauscht.

### 8. Barrierefreiheit

- **Kontraste:** Schrift und Hintergrund unterscheiden sich stark (es gibt einen
  dunklen und einen hellen Modus, je nach Einstellung des Geräts).
- **Große Tasten:** mindestens 44 Pixel hoch, die Haupttasten 72 Pixel – gut mit dem Daumen.
- **Tastatur:** Alles geht auch ohne Maus. Leertaste, R und Pfeiltasten als Abkürzungen.
  Wer mit Tab durchgeht, sieht immer einen deutlichen Rahmen um das gewählte Element.
- **Weniger Bewegung:** Wer am Gerät „Bewegung reduzieren“ eingestellt hat, bekommt
  statt des Aufleuchtens einen festen Rahmen.
- **Bildschirm bleibt an:** Mit der „Wake Lock“-Funktion bleibt das Display an, solange
  der Timer läuft. Geht der Browser das nicht, passiert einfach nichts – die App läuft trotzdem.

## Was man noch verbessern könnte

- Eigene Formate direkt in der App anlegen (statt in der Datei)
- Rednerliste umsortieren
- Notizen als Text exportieren

## Mit KI entwickelt

Der Code wurde mit Claude Code (einem KI-Programmierassistenten) geschrieben.
Ich habe vorgegeben, was die App können soll, die Zwischenstände geprüft und
die Zeiten meines Clubs eingetragen.
