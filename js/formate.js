/* =====================================================================
   DEBATTIERFORMATE – die einzige Datei, die du zum Anpassen brauchst
   =====================================================================

   So funktioniert's:
   - Jedes Format ist ein Eintrag in der Liste FORMATE (unten).
   - Alle Zeiten stehen in SEKUNDEN. Beispiel: 7 Minuten = 7 * 60
   - PLATZHALTER bedeutet: "Wert fehlt noch". Die App zeigt dann
     "Zeit fehlt" an und lässt diese Rede nicht starten.
     → Ersetze jedes PLATZHALTER durch die Zahl deines Clubs.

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

   ---------------------------------------------------------------------
   OFFEN – NOCH MIT DEM CLUB ABSTIMMEN (alles, wo PLATZHALTER steht):
     [ ] BPS:  Schutzzeit Anfang, Schutzzeit Ende, Redezeit aller 8 Reden
     [ ] OPD:  Schutzzeit Anfang, Schutzzeit Ende, Redezeit aller 9 Reden
               (eigene Zeit für freie Redner?)
     [ ] BPS/OPD: Rollennamen und Reihenfolge prüfen
     [ ] Eigenes Format: nur eine Vorlage – ausfüllen oder löschen
   Das Testformat hat absichtlich kurze Fantasiezeiten zum Ausprobieren.
   ---------------------------------------------------------------------

   Signale: Die App gibt ein Signal, wenn die Schutzzeit am Anfang
   vorbei ist, wenn die Schutzzeit am Ende beginnt (1 Signal) und
   wenn die Redezeit um ist (2 Signale).
   ===================================================================== */

const PLATZHALTER = null;

window.FORMATE = [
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
  },

  {
    // British Parliamentary Style (BPS): 4 Teams, 8 Reden.
    // Rollen nach dem üblichen Ablauf – bitte mit deinem Club abgleichen.
    id: "bps",
    name: { de: "BPS (British Parliamentary)", en: "BP (British Parliamentary)" },
    schutzzeitAnfang: PLATZHALTER,   // OFFEN: mit Club abstimmen
    schutzzeitEnde: PLATZHALTER,   // OFFEN: mit Club abstimmen
    rollen: [
      { name: { de: "Premierminister/in", en: "Prime Minister" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Oppositionsführer/in", en: "Leader of the Opposition" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Stellv. Premierminister/in", en: "Deputy Prime Minister" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Stellv. Oppositionsführer/in", en: "Deputy Leader of the Opposition" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Mitglied der Regierung", en: "Member of Government" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Mitglied der Opposition", en: "Member of Opposition" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Regierungs-Whip", en: "Government Whip" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Oppositions-Whip", en: "Opposition Whip" }, dauer: PLATZHALTER }   // OFFEN
    ]
  },

  {
    // Offene Parlamentarische Debatte (OPD): 2 Fraktionen + 3 freie Redner.
    // Rollen nach dem üblichen Ablauf – bitte mit deinem Club abgleichen.
    // Tipp: Wenn freie Redner eine andere Zeit haben, trag sie bei
    // der jeweiligen Rolle ein.
    id: "opd",
    name: { de: "OPD (Offene Parlamentarische Debatte)", en: "OPD (Open Parliamentary Debate)" },
    schutzzeitAnfang: PLATZHALTER,   // OFFEN: mit Club abstimmen
    schutzzeitEnde: PLATZHALTER,   // OFFEN: mit Club abstimmen
    rollen: [
      { name: { de: "Eröffnung Regierung", en: "Government opening" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Eröffnung Opposition", en: "Opposition opening" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Ergänzung Regierung", en: "Government second speaker" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Ergänzung Opposition", en: "Opposition second speaker" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Freie/r Redner/in 1", en: "Independent speaker 1" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Freie/r Redner/in 2", en: "Independent speaker 2" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Freie/r Redner/in 3", en: "Independent speaker 3" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Schlussrede Opposition", en: "Opposition closing" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Schlussrede Regierung", en: "Government closing" }, dauer: PLATZHALTER }   // OFFEN
    ]
  },

  {
    // Vorlage für ein eigenes Format: kopieren, umbenennen, ausfüllen.
    id: "eigenes",
    name: { de: "Eigenes Format (Vorlage)", en: "Custom format (template)" },
    schutzzeitAnfang: PLATZHALTER,   // OFFEN: mit Club abstimmen
    schutzzeitEnde: PLATZHALTER,   // OFFEN: mit Club abstimmen
    rollen: [
      { name: { de: "Rede 1", en: "Speech 1" }, dauer: PLATZHALTER },   // OFFEN
      { name: { de: "Rede 2", en: "Speech 2" }, dauer: PLATZHALTER }   // OFFEN
    ]
  }
];
