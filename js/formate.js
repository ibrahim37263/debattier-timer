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
    // Format unseres Debattierclubs.
    // Rede: 5:00. Geschützt (keine Zwischenfragen): erste und letzte Minute.
    // → Signal bei 1:00 (Zwischenfragen ab jetzt erlaubt),
    //   Signal bei 4:00 (ab jetzt keine Zwischenfragen mehr),
    //   2 Signale bei 5:00 (Redezeit um).
    // Freie Redner: 2:30 ohne geschützte Zeit → nur Signal am Ende.
    // Weitere Reden: einfach eine Zeile bei "rollen" kopieren.
    id: "club",
    name: { de: "Debattierclub", en: "Debating club" },
    schutzzeitAnfang: 1 * 60,
    schutzzeitEnde: 1 * 60,
    rollen: [
      { name: { de: "Rede", en: "Speech" }, dauer: 5 * 60 },
      { name: { de: "Freie Redner", en: "Free speakers" }, dauer: 2 * 60 + 30,
        schutzzeitAnfang: 0, schutzzeitEnde: 0 }
    ]
  },

  {
    // Nur zum Ausprobieren der App – das sind KEINE echten Debattierzeiten.
    id: "test",
    name: {
      de: "Testformat (nur zum Ausprobieren)",
      en: "Test format (for trying out only)"
    },
    schutzzeitAnfang: 5,
    schutzzeitEnde: 5,
    rollen: [
      { name: { de: "Test-Rede A", en: "Test speech A" }, dauer: 20 },
      { name: { de: "Test-Rede B", en: "Test speech B" }, dauer: 20 },
      { name: { de: "Test-Rede C (ohne Schutzzeit)", en: "Test speech C (no protected time)" },
        dauer: 15, schutzzeitAnfang: 0, schutzzeitEnde: 0 }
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
