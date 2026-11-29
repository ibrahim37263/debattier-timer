/* =====================================================================
   Debattier-Timer – die Logik der App
   Aufbau:
     1. Hilfsfunktionen (Texte, Speichern, Zeit formatieren)
     2. Zustand (was gerade los ist)
     3. Zeitberechnung und Phasen
     4. Signale (Ton, Vibration, Anzeige)
     5. Bildschirm wachhalten
     6. Anzeige aktualisieren
     7. Bedienung (Knöpfe, Eingaben, Tastatur)
     8. Start der App und Offline-Modus
   ===================================================================== */
(function () {
  "use strict";

  // ---------- 1. Hilfsfunktionen ----------

  const $ = (id) => document.getElementById(id);

  // Einstellungen im Browser merken (localStorage – keine Cookies,
  // nichts wird irgendwohin geschickt).
  function speichern(k, v) {
    try { localStorage.setItem("debattimer." + k, JSON.stringify(v)); } catch (e) { /* z. B. privater Modus */ }
  }
  function laden(k, standard) {
    try {
      const v = localStorage.getItem("debattimer." + k);
      return v === null ? standard : JSON.parse(v);
    } catch (e) { return standard; }
  }
  function loeschen(k) {
    try { localStorage.removeItem("debattimer." + k); } catch (e) { /* egal */ }
  }

  // Sprache: gespeicherte Wahl, sonst die Sprache des Geräts
  let sprache = laden("sprache", (navigator.language || "de").startsWith("de") ? "de" : "en");
  if (!window.TEXTE[sprache]) sprache = "de";

  // Holt einen Text in der aktuellen Sprache, z. B. t("start") → "Start".
  // {nr} usw. im Text werden durch Werte ersetzt.
  function t(schluessel, werte) {
    let text = window.TEXTE[sprache][schluessel] ?? window.TEXTE.de[schluessel] ?? schluessel;
    for (const k in werte || {}) text = text.replace("{" + k + "}", werte[k]);
    return text;
  }

  // Namen können "Text" oder { de: "...", en: "..." } sein.
  function nameVon(obj) {
    if (typeof obj === "string") return obj;
    return obj[sprache] || obj.de || "";
  }

  // 125 Sekunden → "2:05"
  function zeitText(sekunden) {
    const s = Math.max(0, Math.floor(sekunden));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------- 2. Zustand ----------

  const FORMATE = window.FORMATE || [];
  const zustand = {
    formatIndex: 0,
    rolleIndex: 0,
    laeuft: false,
    gespeichertMs: 0,  // Zeit, die vor dem letzten Start schon gelaufen ist
    startMoment: 0,    // Zeitpunkt des letzten Starts (performance.now)
    letztePhase: "bereit",
    tonAn: laden("ton", true)
  };
  let taktgeber = null; // Kennung von setInterval

  function format() { return FORMATE[zustand.formatIndex]; }
  function rollen() { return format().rollen; }
  function rolle() { return rollen()[zustand.rolleIndex]; }

  // Rednernamen und Notizen: je Format eine Liste, Platz i = Rede i
  function liste(art) { return laden(art + "." + format().id, []); }
  function inListeSpeichern(art, i, wert) {
    const l = liste(art);
    l[i] = wert;
    speichern(art + "." + format().id, l);
  }
  function rednerName(i) { return (liste("namen")[i] || "").trim(); }

  // ---------- 3. Zeitberechnung und Phasen ----------

  // Wert einer Rolle holen; fehlt er dort, gilt der Wert des Formats.
  // null (= PLATZHALTER) bleibt null, damit wir "Zeit fehlt" erkennen.
  function wert(r, feld) {
    if (r[feld] !== undefined) return r[feld];
    if (format()[feld] !== undefined) return format()[feld];
    return 0;
  }

  function zeitenVon(r) {
    return {
      dauer: wert(r, "dauer"),
      schutzAnfang: wert(r, "schutzzeitAnfang"),
      schutzEnde: wert(r, "schutzzeitEnde")
    };
  }

  function istKomplett(r) {
    const z = zeitenVon(r);
    return typeof z.dauer === "number" && z.dauer > 0 &&
           typeof z.schutzAnfang === "number" && typeof z.schutzEnde === "number";
  }

  // Wie viele Sekunden sind seit Start vergangen?
  // Wir rechnen mit der Uhrzeit statt mitzuzählen – so bleibt der
  // Timer genau, auch wenn der Browser kurz hängt.
  function vergangen() {
    let ms = zustand.gespeichertMs;
    if (zustand.laeuft) ms += performance.now() - zustand.startMoment;
    return ms / 1000;
  }

  const PHASEN = ["bereit", "schutzAnfang", "offen", "schutzEnde", "ueberzeit"];

  function phaseBei(sek, z) {
    if (sek === 0 && !zustand.laeuft) return "bereit";
    if (sek < z.schutzAnfang) return "schutzAnfang";
    if (sek < z.dauer - z.schutzEnde) return "offen";
    if (sek < z.dauer) return "schutzEnde";
    return "ueberzeit";
  }

  // ---------- 4. Signale ----------

  let audio = null;
  // Browser erlauben Ton erst nach einem Klick – daher beim Start.
  function audioVorbereiten() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!audio && AC) audio = new AC();
    if (audio && audio.state === "suspended") audio.resume();
  }

  function piep(anzahl) {
    if (!zustand.tonAn || !audio) return;
    for (let i = 0; i < anzahl; i++) {
      const beginn = audio.currentTime + i * 0.4;
      const ton = audio.createOscillator();
      const lautstaerke = audio.createGain();
      ton.type = "sine";
      ton.frequency.value = 880;
      lautstaerke.gain.setValueAtTime(0.0001, beginn);
      lautstaerke.gain.exponentialRampToValueAtTime(0.5, beginn + 0.02);
      lautstaerke.gain.exponentialRampToValueAtTime(0.0001, beginn + 0.3);
      ton.connect(lautstaerke).connect(audio.destination);
      ton.start(beginn);
      ton.stop(beginn + 0.35);
    }
  }

  function signal(neuePhase) {
    const anzahl = neuePhase === "ueberzeit" ? 2 : 1;
    piep(anzahl);
    if (navigator.vibrate) navigator.vibrate(anzahl === 2 ? [250, 120, 250] : 250);

    // Sichtbares Signal: Timer-Fläche leuchtet einmal kurz auf
    const karte = $("timer");
    karte.classList.remove("signal");
    void karte.offsetWidth; // Trick: Animation neu starten
    karte.classList.add("signal");

    $("status").textContent = t("signal_" + neuePhase);
  }

  // ---------- 5. Bildschirm wachhalten ----------
  // Die "Wake Lock"-Funktion verhindert, dass das Handy während des
  // Timers dunkel wird. Nicht jeder Browser kann das – dann passiert nichts.

  let wachSperre = null;
  async function wachHalten() {
    if (!("wakeLock" in navigator) || wachSperre) return;
    try {
      wachSperre = await navigator.wakeLock.request("screen");
      wachSperre.addEventListener("release", () => { wachSperre = null; });
    } catch (e) { wachSperre = null; }
  }
  function schlafenErlauben() {
    if (wachSperre) wachSperre.release();
    wachSperre = null;
  }
  // Beim Wechsel in einen anderen Tab gibt der Browser die Sperre frei.
  // Kommt man zurück und der Timer läuft, holen wir sie wieder.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && zustand.laeuft) wachHalten();
  });

  // ---------- 6. Anzeige ----------

  // Wird bei jedem "Takt" aufgerufen (10x pro Sekunde, solange der Timer läuft).
  function takt() {
    const r = rolle();
    if (!istKomplett(r)) return;
    const z = zeitenVon(r);
    const sek = vergangen();
    const phase = phaseBei(sek, z);

    // Phase hat sich (vorwärts) geändert → Signal geben
    if (zustand.laeuft && PHASEN.indexOf(phase) > PHASEN.indexOf(zustand.letztePhase)) {
      signal(phase);
    }
    zustand.letztePhase = phase;

    document.body.dataset.phase = phase;
    $("phase").textContent = t("phase_" + phase);

    if (phase === "ueberzeit") {
      const drueber = sek - z.dauer;
      $("zeit").textContent = drueber >= 1 ? "+" + zeitText(drueber) : "0:00";
    } else {
      $("zeit").textContent = zeitText(Math.ceil(z.dauer - sek));
    }

    $("zeiger").style.left = (Math.min(1, sek / z.dauer) * 100) + "%";
  }

  // "Anna (Premierminister/in)" oder nur "Premierminister/in"
  function wer(i) {
    const rollenName = nameVon(rollen()[i].name);
    const name = rednerName(i);
    return name ? name + " (" + rollenName + ")" : rollenName;
  }

  // Alles neu zeichnen, was zur aktuellen Rede gehört.
  function rolleAnzeigen() {
    const r = rolle();
    const i = zustand.rolleIndex;
    $("rolle-nummer").textContent = t("redeVon", { nr: i + 1, gesamt: rollen().length });
    $("rolle-name").textContent = nameVon(r.name);
    $("redner-name").textContent = rednerName(i);
    $("redner-name").hidden = !rednerName(i);

    const komplett = istKomplett(r);
    $("start").disabled = !komplett;
    $("reset").disabled = !komplett;

    if (komplett) {
      const z = zeitenVon(r);
      $("zone-anfang").style.width = (z.schutzAnfang / z.dauer * 100) + "%";
      $("zone-ende").style.width = (z.schutzEnde / z.dauer * 100) + "%";
      takt();
    } else {
      document.body.dataset.phase = "fehlt";
      $("phase").textContent = t("phase_fehlt");
      $("zeit").textContent = "-:--";
      $("zone-anfang").style.width = "0";
      $("zone-ende").style.width = "0";
      $("zeiger").style.left = "0";
    }

    naechsteAnzeigen();
    $("zurueck").disabled = i === 0;
    $("vor").disabled = i === rollen().length - 1;

    // Aktuelle Rede in der Rednerliste markieren
    document.querySelectorAll("#rollen-liste li").forEach((li, k) => {
      li.classList.toggle("aktuell", k === i);
      const knopf = li.querySelector("button");
      if (k === i) knopf.setAttribute("aria-current", "step");
      else knopf.removeAttribute("aria-current");
    });

    // Notiz der aktuellen Rede
    $("notiz-label").textContent = t("notizenZu", { rolle: wer(i) });
    $("notiz").value = liste("notizen")[i] || "";

    startKnopfBeschriften();
  }

  function naechsteAnzeigen() {
    const k = zustand.rolleIndex + 1;
    $("naechste").textContent = k < rollen().length
      ? t("alsNaechstes") + " " + wer(k)
      : t("letzteRede");
  }

  function startKnopfBeschriften() {
    const knopf = $("start");
    if (zustand.laeuft) knopf.textContent = t("pause");
    else if (zustand.gespeichertMs > 0) knopf.textContent = t("weiter");
    else knopf.textContent = t("start");
    knopf.classList.toggle("laeuft", zustand.laeuft);
  }

  // Rednerliste aufbauen: pro Rede ein Knopf (auswählen) und ein Namensfeld
  function formatAnzeigen() {
    const ol = $("rollen-liste");
    ol.innerHTML = "";
    const namen = liste("namen");

    rollen().forEach((r, i) => {
      const li = document.createElement("li");

      const knopf = document.createElement("button");
      knopf.type = "button";
      knopf.className = "rolle-knopf";
      const titel = document.createElement("span");
      titel.textContent = (i + 1) + ". " + nameVon(r.name);
      const dauer = document.createElement("span");
      dauer.className = "dauer";
      dauer.textContent = istKomplett(r) ? zeitText(zeitenVon(r).dauer) : t("zeitFehlt");
      knopf.append(titel, dauer);
      knopf.addEventListener("click", () => rolleWaehlen(i));

      const feld = document.createElement("input");
      feld.type = "text";
      feld.className = "name-feld";
      feld.value = namen[i] || "";
      feld.placeholder = t("namePlatzhalter");
      feld.setAttribute("aria-label", t("nameFuer", { rolle: nameVon(r.name) }));
      feld.autocomplete = "off";
      feld.maxLength = 60;
      feld.addEventListener("input", () => {
        inListeSpeichern("namen", i, feld.value);
        if (i === zustand.rolleIndex) {
          $("redner-name").textContent = rednerName(i);
          $("redner-name").hidden = !rednerName(i);
          $("notiz-label").textContent = t("notizenZu", { rolle: wer(i) });
        }
        naechsteAnzeigen();
      });

      li.append(knopf, feld);
      ol.appendChild(li);
    });

    const fehlt = rollen().some((r) => !istKomplett(r));
    $("platzhalter-hinweis").hidden = !fehlt;
    $("platzhalter-hinweis").textContent = t("platzhalterHinweis");

    rolleAnzeigen();
  }

  // Alle festen Texte (mit data-t im HTML) in der aktuellen Sprache setzen
  function texteSetzen() {
    document.documentElement.lang = sprache;
    document.title = t("titel");
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    $("rollen-nav").setAttribute("aria-label", t("redenNav"));

    // Sprachknopf zeigt die ANDERE Sprache an
    const andere = sprache === "de" ? "en" : "de";
    $("sprache").textContent = andere === "en" ? "English" : "Deutsch";
    $("sprache").lang = andere;
    $("sprache").setAttribute("aria-label", window.TEXTE[andere].spracheWechseln);

    tonKnopfBeschriften();

    const auswahl = $("format");
    auswahl.innerHTML = "";
    FORMATE.forEach((f, i) => {
      const option = document.createElement("option");
      option.value = i;
      option.textContent = nameVon(f.name);
      auswahl.appendChild(option);
    });
    auswahl.value = zustand.formatIndex;
  }

  function tonKnopfBeschriften() {
    $("ton").textContent = zustand.tonAn ? t("tonAn") : t("tonAus");
    $("ton").setAttribute("aria-pressed", String(zustand.tonAn));
  }

  // ---------- 7. Bedienung ----------

  function start() {
    if (!istKomplett(rolle())) return;
    audioVorbereiten();
    zustand.startMoment = performance.now();
    zustand.laeuft = true;
    // Beim ersten Start: Phase zu Beginn merken, damit kein falsches Signal kommt
    if (zustand.letztePhase === "bereit") zustand.letztePhase = phaseBei(0, zeitenVon(rolle()));
    taktgeber = setInterval(takt, 100);
    $("status").textContent = "";
    wachHalten();
    takt();
    startKnopfBeschriften();
  }

  function pause() {
    zustand.gespeichertMs += performance.now() - zustand.startMoment;
    zustand.laeuft = false;
    clearInterval(taktgeber);
    schlafenErlauben();
    takt();
    startKnopfBeschriften();
  }

  function startPause() { zustand.laeuft ? pause() : start(); }

  function zuruecksetzen() {
    if (zustand.laeuft) pause();
    zustand.gespeichertMs = 0;
    zustand.letztePhase = "bereit";
    $("status").textContent = "";
    rolleAnzeigen();
  }

  // Beim Wechsel während der Timer läuft lieber nachfragen.
  function darfWechseln() {
    return !zustand.laeuft || window.confirm(t("bestaetigeWechsel"));
  }

  function rolleWaehlen(i) {
    if (i < 0 || i >= rollen().length || i === zustand.rolleIndex) return;
    if (!darfWechseln()) return;
    zustand.rolleIndex = i;
    zuruecksetzen();
  }

  function formatWaehlen(i) {
    if (!darfWechseln()) { $("format").value = zustand.formatIndex; return; }
    zustand.formatIndex = i;
    zustand.rolleIndex = 0;
    speichern("format", format().id);
    zuruecksetzen();
    formatAnzeigen();
  }

  $("start").addEventListener("click", startPause);
  $("reset").addEventListener("click", zuruecksetzen);
  $("zurueck").addEventListener("click", () => rolleWaehlen(zustand.rolleIndex - 1));
  $("vor").addEventListener("click", () => rolleWaehlen(zustand.rolleIndex + 1));
  $("format").addEventListener("change", (e) => formatWaehlen(Number(e.target.value)));

  $("ton").addEventListener("click", () => {
    zustand.tonAn = !zustand.tonAn;
    speichern("ton", zustand.tonAn);
    tonKnopfBeschriften();
  });

  $("sprache").addEventListener("click", () => {
    sprache = sprache === "de" ? "en" : "de";
    speichern("sprache", sprache);
    texteSetzen();
    formatAnzeigen();
    takt();
    $("sprache").focus();
  });

  // Notiz wird bei jeder Eingabe gespeichert – nur in diesem Browser
  $("notiz").addEventListener("input", (e) => {
    inListeSpeichern("notizen", zustand.rolleIndex, e.target.value);
  });

  $("namen-loeschen").addEventListener("click", () => {
    if (!window.confirm(t("bestaetigeNamenLoeschen"))) return;
    loeschen("namen." + format().id);
    formatAnzeigen();
  });
  $("notizen-loeschen").addEventListener("click", () => {
    if (!window.confirm(t("bestaetigeNotizenLoeschen"))) return;
    loeschen("notizen." + format().id);
    rolleAnzeigen();
  });

  $("timer").addEventListener("animationend", () => $("timer").classList.remove("signal"));

  // Tastatur – aber nicht, während man in ein Feld tippt.
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const ziel = e.target.tagName;
    if (ziel === "INPUT" || ziel === "TEXTAREA" || ziel === "SELECT") return;

    if (e.key === " ") { e.preventDefault(); startPause(); }
    else if (e.key === "r" || e.key === "R") zuruecksetzen();
    else if (e.key === "ArrowRight") rolleWaehlen(zustand.rolleIndex + 1);
    else if (e.key === "ArrowLeft") rolleWaehlen(zustand.rolleIndex - 1);
  });

  // ---------- 8. Start der App ----------

  if (FORMATE.length === 0) {
    $("rolle-name").textContent = "Keine Formate in js/formate.js gefunden.";
    return;
  }
  const gemerkt = FORMATE.findIndex((f) => f.id === laden("format", null));
  if (gemerkt >= 0) zustand.formatIndex = gemerkt;

  texteSetzen();
  formatAnzeigen();

  // Offline-Modus: Der Service Worker (sw.js) speichert die App-Dateien,
  // damit sie auch ohne Internet laden. Geht nur über https oder localhost.
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    // Gab es schon eine ältere Fassung, lädt die Seite nach einem Update
    // einmal neu, damit man sofort die neuen Formate sieht –
    // aber nie, während der Timer läuft (dann erst nach dem Zurücksetzen).
    const hatteAlteFassung = !!navigator.serviceWorker.controller;
    let updateWartet = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hatteAlteFassung) return;
      if (zustand.laeuft || zustand.gespeichertMs > 0) updateWartet = true;
      else location.reload();
    });
    $("reset").addEventListener("click", () => { if (updateWartet) location.reload(); });

    navigator.serviceWorker.register("sw.js").catch(() => { /* dann eben ohne Offline */ });
  }
})();
