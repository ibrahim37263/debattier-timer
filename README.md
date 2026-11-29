# Debattier-Timer

Ein Timer für Debattierrunden, der einfach im Browser läuft – am Handy, Tablet oder Laptop.
Ohne Anmeldung, ohne Tracking, und nach dem ersten Besuch auch ohne Internet.

**Live-Seite:** https://ibrahim37263.github.io/debattier-timer/ (wird aktiviert, sobald die echten Redezeiten eingetragen sind)

<img src="docs/screenshot.png" alt="Screenshot: Timer zeigt 0:13 in der offenen Zeit, darunter Start/Pause, Rede wechseln und Notizen" width="320">

## Funktionen

- **Debattierformate** zur Auswahl (z. B. BPS, OPD, eigenes Format) – alle in einer Datei: [`js/formate.js`](js/formate.js)
- **Großer Countdown** mit Start, Pause und Zurücksetzen
- **Schutzzeit** am Anfang und Ende jeder Rede, farbig in der Leiste markiert
- **Signale**: sichtbares Aufleuchten, Ansage auf dem Bildschirm, Vibration und (abschaltbar) Ton
  - 1 Signal: Schutzzeit am Anfang vorbei / Schutzzeit am Ende beginnt
  - 2 Signale: Redezeit ist um – danach zählt die Überzeit rot hoch
- **Rednerliste**: Reihenfolge der Reden, wer gerade dran ist, wer als Nächstes kommt, Namen eintragbar
- **Notizen pro Rede** – werden nur im eigenen Browser gespeichert
- **Offline nutzbar** (PWA) und auf dem Startbildschirm installierbar
- **Deutsch und Englisch**
- **Barrierefrei**: hohe Kontraste, große Tasten, Tastatur-Bedienung, Ansagen für Screenreader, heller und dunkler Modus, weniger Animation wenn gewünscht
- **Bildschirm bleibt an**, solange der Timer läuft (wenn der Browser das kann)

## Bedienung

1. Oben das **Format** wählen.
2. Optional in der **Rednerliste** Namen eintragen.
3. **Start** drücken. Mit **Pause** anhalten, mit **Weiter** fortsetzen.
4. Mit **Nächste ▶** zur nächsten Rede – oder in der Rednerliste direkt auf eine Rede tippen.

Tastatur (am Laptop):

| Taste | Wirkung |
|---|---|
| Leertaste | Start / Pause |
| R | Zurücksetzen |
| ← / → | vorherige / nächste Rede |

## Zeiten eintragen

Die Zeiten in [`js/formate.js`](js/formate.js) sind absichtlich **Platzhalter** (`PLATZHALTER`),
weil jeder Club andere Regeln hat. Solange ein Wert fehlt, zeigt die App „Zeit fehlt“ und startet diese Rede nicht.

Alle Zeiten stehen in **Sekunden** – also z. B. `7 * 60` für 7 Minuten:

```js
schutzzeitAnfang: 60,
schutzzeitEnde: 60,
rollen: [
  { name: { de: "Premierminister/in", en: "Prime Minister" }, dauer: 7 * 60 },
  ...
]
```

Das „Testformat“ ist nur zum Ausprobieren gedacht und enthält keine echten Debattierzeiten.

> **Wichtig nach jeder Änderung:** In [`sw.js`](sw.js) die Zahl bei `VERSION` um 1 erhöhen.
> Sonst zeigt die installierte App noch die alte Fassung aus dem Offline-Speicher.

## Offen

Diese Punkte stimme ich noch mit meinem Club ab. In [`js/formate.js`](js/formate.js) sind sie
mit `PLATZHALTER` und dem Kommentar `// OFFEN` markiert:

- [ ] **BPS:** Schutzzeit am Anfang und Ende, Redezeit aller 8 Reden
- [ ] **OPD:** Schutzzeit am Anfang und Ende, Redezeit aller 9 Reden (eigene Zeit für freie Redner?)
- [ ] **BPS und OPD:** Rollennamen und Reihenfolge prüfen
- [ ] **Eigenes Format:** Vorlage ausfüllen oder löschen
- [ ] Danach GitHub Pages aktivieren

## Lokal ausprobieren

Einfach `index.html` im Browser öffnen – der Timer funktioniert so schon.
Für den Offline-Modus braucht es einen kleinen Webserver, z. B.:

```bash
python3 -m http.server 8000
```

und dann http://localhost:8000 öffnen.

## Datenschutz

- Kein Tracking, keine Cookies, keine externen Dienste, keine Schriften oder Skripte von fremden Servern.
- Namen, Notizen und Einstellungen liegen nur im `localStorage` deines Browsers und verlassen das Gerät nie.

## Entstehung

Dieses Projekt wurde mit [Claude Code](https://claude.com/claude-code) entwickelt.
Wie es aufgebaut ist und warum, steht in [ERKLAERUNG.md](ERKLAERUNG.md).

## Lizenz

[MIT](LICENSE) – du darfst den Code frei verwenden, ändern und weitergeben.
