# Debattier-Timer

Ein Timer für Debattierrunden, der einfach im Browser läuft – am Handy, Tablet oder Laptop.
Ohne Anmeldung, ohne Tracking, und nach dem ersten Besuch auch ohne Internet.

**Live-Seite:** https://ibrahim37263.github.io/debattier-timer/

<img src="docs/screenshot.png" alt="Screenshot: Format Debattierclub, Rede 5 von 12 (Freier Redner 1) mit 2:30, darunter Start, Rede wechseln und als Nächstes die Antwort auf Freien Redner 1" width="320">

## Funktionen

- **Debattierformate** zur Auswahl (unser Club-Format, weitere Formate ergänzbar) – alle in einer Datei: [`js/formate.js`](js/formate.js)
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

## Formate

Alle Formate stehen in einer einzigen Datei: [`js/formate.js`](js/formate.js).

**Debattierclub** (unser Club-Format, alle Zeiten vom Club bestätigt). Die App führt die Runde
mit **Nächste ▶** der Reihe nach durch, die Rednerliste zeigt dieselbe Reihenfolge:

| Nr. | Rede | Redezeit | Geschützte Zeit (keine Zwischenfragen) |
|---|---|---|---|
| 1 | Regierung | 5:00 | erste und letzte Minute |
| 2 | Opposition | 5:00 | erste und letzte Minute |
| 3 | Regierung 2 | 5:00 | erste und letzte Minute |
| 4 | Opposition 2 | 5:00 | erste und letzte Minute |
| 5 | Freier Redner 1 | 2:30 | keine |
| 6 | Antwort auf Freien Redner 1 (Gegenseite) | 1:00 | keine |
| 7 | Freier Redner 2 | 2:30 | keine |
| 8 | Antwort auf Freien Redner 2 (Gegenseite) | 1:00 | keine |
| 9 | Freier Redner 3 | 2:30 | keine |
| 10 | Antwort auf Freien Redner 3 (Gegenseite) | 1:00 | keine |
| 11 | Opposition (Schlussrede) | 5:00 | erste und letzte Minute |
| 12 | Regierung (Schlussrede) | 5:00 | erste und letzte Minute |

Signale:
- **Reden mit geschützter Zeit (5:00):** 1 Signal bei 1:00 (ab jetzt Zwischenfragen erlaubt),
  1 Signal bei 4:00 (ab jetzt keine Zwischenfragen mehr), 2 Signale bei 5:00.
- **Freie Redner und Antworten:** nur 2 Signale, wenn die Redezeit um ist.

### Ein Format hinzufügen oder ändern

1. In [`js/formate.js`](js/formate.js) ganz unten die **VORLAGE** kopieren und die Kommentarzeichen entfernen.
2. `id` (ohne Leerzeichen) und `name` auf Deutsch und Englisch eintragen.
3. Die Zeiten in **Sekunden** eintragen – also z. B. `5 * 60` für 5:00 oder `2 * 60 + 30` für 2:30:

```js
{
  id: "mein-format",
  name: { de: "Mein Format", en: "My format" },
  schutzzeitAnfang: 60,   // geschützte Zeit am Anfang
  schutzzeitEnde: 60,     // geschützte Zeit am Ende
  rollen: [
    { name: { de: "Rede", en: "Speech" }, dauer: 5 * 60 },
    // eine Rede ohne geschützte Zeit:
    { name: { de: "Freie Redner", en: "Free speakers" }, dauer: 2 * 60 + 30,
      schutzzeitAnfang: 0, schutzzeitEnde: 0 }
  ]
}
```

Fehlt eine Zeit noch, kann man `PLATZHALTER` eintragen. Die App zeigt dann „Zeit fehlt“
und startet diese Rede nicht – so wird nie eine erfundene Zeit angezeigt.

> **Wichtig nach jeder Änderung:** In [`sw.js`](sw.js) die Zahl bei `VERSION` um 1 erhöhen.
> Sonst zeigt die installierte App noch die alte Fassung aus dem Offline-Speicher.

## Grenzen

- **Vibration funktioniert auf dem iPhone nicht**, weil iOS-Safari die Vibrations-Funktion
  (`navigator.vibrate`) nicht unterstützt. Auf dem iPhone kommen die Signale deshalb nur als
  Aufleuchten, Text und Ton. Auf Android-Handys vibriert es.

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
