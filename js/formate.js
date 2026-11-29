/* =====================================================================
   DEBATTIERFORMATE – die einzige Datei, die du zum Anpassen brauchst
   =====================================================================

   So funktioniert's:
   - Jedes Format ist ein Eintrag in der Liste FORMATE (unten).
     Das erste Format in der Liste ist beim ersten Öffnen ausgewählt.
   - Alle Zeiten stehen in SEKUNDEN. Beispiel: 5 Minuten = 5 * 60
   - PLATZHALTER bedeutet: "Wert fehlt noch". Die App zeigt dann
     "Zeit fehlt" an und lässt diese Rede nicht starten.

   Felder eines Formats:
     id               kurzer Name ohne Leerzeichen (wird gespeichert)
     name             Anzeigename auf Deutsch (de) und Englisch (en)
     schutzzeitAnfang geschützte Zeit am Anfang jeder Rede (Sekunden)
     schutzzeitEnde   geschützte Zeit am Ende jeder Rede (Sekunden)
                      (0 = keine Schutzzeit)
     rollen           die Reden in der Reihenfolge, in der sie dran sind

   Felder einer Rolle (Rede):
     name             Anzeigename (de/en)
     dauer            Redezeit in Sekunden
     schutzzeitAnfang / schutzzeitEnde
                      optional: überschreibt den Wert des Formats nur
                      für diese eine Rede

   Signale: Die App gibt ein Signal, wenn die Schutzzeit am Anfang
   vorbei ist, wenn die Schutzzeit am Ende beginnt (1 Signal) und
   wenn die Redezeit um ist (2 Signale).

   Ein neues Format hinzufügen: Die VORLAGE ganz unten kopieren,
   die Kommentarzeichen entfernen und die Werte eintragen.
   ===================================================================== */

const PLATZHALTER = null;

window.FORMATE = [
  {
    // Format unseres Debattierclubs – alle Zeiten vom Club bestätigt.
    // Ablauf: 12 Reden in genau dieser Reihenfolge.
    //
    // Fraktionsreden (5:00): geschützt sind die erste und die letzte Minute
    //   (keine Zwischenfragen). Das gilt für alle Reden, die unten KEINE
    //   eigene Schutzzeit haben, weil hier beim Format 1:00 eingetragen ist.
    //   → Signal bei 1:00 (Zwischenfragen ab jetzt erlaubt),
    //     Signal bei 4:00 (ab jetzt keine Zwischenfragen mehr),
    //     2 Signale bei 5:00 (Redezeit um).
    // Freie Redner (2:30) und Antworten der Gegenseite (1:00):
    //   ohne Schutzzeit (bei der Rede auf 0 gesetzt) → nur Signal am Ende.
    id: "club-runde",
    name: { de: "Debattierclub", en: "Debating club" },
    schutzzeitAnfang: 1 * 60,
    schutzzeitEnde: 1 * 60,
    rollen: [
      // Eröffnung
      { name: { de: "Regierung", en: "Government" }, dauer: 5 * 60 },
      { name: { de: "Opposition", en: "Opposition" }, dauer: 5 * 60 },
      { name: { de: "Regierung 2", en: "Government 2" }, dauer: 5 * 60 },
      { name: { de: "Opposition 2", en: "Opposition 2" }, dauer: 5 * 60 },

      // Freie Redner, jeweils mit Antwort der Gegenseite
      { name: { de: "Freier Redner 1", en: "Free speaker 1" },
        dauer: 2 * 60 + 30, schutzzeitAnfang: 0, schutzzeitEnde: 0 },
      { name: { de: "Antwort auf Freien Redner 1", en: "Reply to free speaker 1" },
        dauer: 1 * 60, schutzzeitAnfang: 0, schutzzeitEnde: 0 },
      { name: { de: "Freier Redner 2", en: "Free speaker 2" },
        dauer: 2 * 60 + 30, schutzzeitAnfang: 0, schutzzeitEnde: 0 },
      { name: { de: "Antwort auf Freien Redner 2", en: "Reply to free speaker 2" },
        dauer: 1 * 60, schutzzeitAnfang: 0, schutzzeitEnde: 0 },
      { name: { de: "Freier Redner 3", en: "Free speaker 3" },
        dauer: 2 * 60 + 30, schutzzeitAnfang: 0, schutzzeitEnde: 0 },
      { name: { de: "Antwort auf Freien Redner 3", en: "Reply to free speaker 3" },
        dauer: 1 * 60, schutzzeitAnfang: 0, schutzzeitEnde: 0 },

      // Schlussreden
      { name: { de: "Opposition (Schlussrede)", en: "Opposition (closing)" }, dauer: 5 * 60 },
      { name: { de: "Regierung (Schlussrede)", en: "Government (closing)" }, dauer: 5 * 60 }
    ]
  }

  /* ---------------- VORLAGE für ein weiteres Format ----------------
     Vor dieser Vorlage ein Komma hinter die "}" des letzten Formats setzen.

  , {
    id: "mein-format",
    name: { de: "Mein Format", en: "My format" },
    schutzzeitAnfang: PLATZHALTER,
    schutzzeitEnde: PLATZHALTER,
    rollen: [
      { name: { de: "Rede 1", en: "Speech 1" }, dauer: PLATZHALTER },
      { name: { de: "Rede 2", en: "Speech 2" }, dauer: PLATZHALTER }
    ]
  }
  ------------------------------------------------------------------ */
];
