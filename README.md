<p align="center">
  <img src="docs/logo.png" width="104" alt="DL Cut Logo">
</p>
<h1 align="center">DL Cut</h1>
<p align="center">YouTube-Videos und Audio direkt in Chrome abspielen, schneiden und speichern.</p>
<p align="center">
  <a href="https://github.com/frechdax1337/DL-Cut/releases/latest/download/DL-Cut-Windows-x64.zip"><strong>Download für Windows x64</strong></a> ·
  <a href="https://github.com/frechdax1337/DL-Cut/releases">Releases</a> ·
  <a href="https://github.com/frechdax1337/DL-Cut/issues">Fehler melden</a>
</p>

**Neu in [1.1.0](https://github.com/frechdax1337/DL-Cut/releases/tag/v1.1.0)** · Wechsle zwischen Audio und Video, ohne den markierten Zeitbereich zu verlieren. Speichere den Ausschnitt als MP4 mit Ton oder lade das gesamte Video ohne erneute Kodierung.

<p align="center"><img src="docs/video.png" width="510" alt="MP4-Vorschau mit 1920 × 1080 Pixeln und einem markierten Ausschnitt von 2,5 Sekunden"></p>

Filmbild aus [Big Buck Bunny](https://peach.blender.org/about/) · (c) copyright 2008, Blender Foundation / www.bigbuckbunny.org · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

## Installation

Du brauchst aktuelles Google Chrome auf Windows 10 oder 11 (x64) und eine Internetverbindung. Die Erweiterung wird lokal geladen.

1. [ZIP für Version 1.1.0 herunterladen](https://github.com/frechdax1337/DL-Cut/releases/download/v1.1.0/DL-Cut-Windows-x64.zip) und **alle Dateien** in einen dauerhaften Ordner mit Schreibzugriff entpacken.
2. **Install.cmd** per Doppelklick starten. Fehlen Node.js oder FFmpeg, bietet das Setup die Installation über WinGet an. Es lädt yt-dlp von GitHub, prüft die SHA-256-Summe und registriert den lokalen Helfer für dein Windows-Konto.
3. In Chrome `chrome://extensions` aufrufen und rechts oben den **Entwicklermodus** einschalten.
4. **Entpackte Erweiterung laden** wählen und den Unterordner **extension** öffnen. Über das Puzzleteil in der Symbolleiste kannst du DL Cut anpinnen.

Ohne WinGet installierst du [Node.js ab Version 22](https://nodejs.org/) und [FFmpeg](https://ffmpeg.org/download.html) selbst. Beide Programme müssen im PATH verfügbar sein. Starte danach Install.cmd erneut.

## Update von 1.0

Schließe alle DL-Cut-Fenster. Entpacke die neue Version in den bisherigen Installationsordner und ersetze die alten Programmdateien. Starte **Install.cmd** und klicke unter `chrome://extensions` bei DL Cut auf **Neu laden**. Oben rechts im Editor sollten jetzt **Audio** und **Video** stehen. **Update.cmd** aktualisiert nur yt-dlp.

## Vom Video zum Clip

Öffne ein öffentliches YouTube-Video, pausiere die Wiedergabe und klicke auf DL Cut. Der Editor lädt die Quelle vor der Vorschau vollständig. Bei langen Videos kann das einige Zeit dauern.

- **Audio** lädt die beste von yt-dlp gewählte WebM- oder M4A-Audiospur.
- **Video** lädt Bild und Ton und zeigt die Auflösung über der Vorschau. Beim Moduswechsel lädt der Editor die neue Quelle und übernimmt die Auswahl.

### Schnitt und Export

- **Auswählen** · Ziehe die grünen Griffe oder gib Start und Ende ein. Für dieselbe Position funktionieren etwa `01:23.500` und `83,5`. Stunden sind ebenfalls möglich.
- **Vorhören** · Klicke in die Zeitleiste und drücke ▶. Mit **Start setzen** oder **Ende setzen** übernimmst du die aktuelle Position.
- **Speichern** · Wähle das Format und klicke auf den grünen Button. Er zeigt die Dauer des Ausschnitts. Lass das Fenster bis zum Abschluss des Downloads offen.

| Ausgabe | Wann sie passt |
| --- | --- |
| MP4 · Video | Die beste verfügbare H.264-Spur mit AAC-Ton. Das vollständige MP4 wird ohne erneute Kodierung gespeichert. Beim Schnitt kodiert FFmpeg Bild und Ton neu. Höhere Auflösungen, die nur in VP9 oder AV1 vorliegen, bleiben außen vor. |
| Original · WebM oder M4A | Für die komplette Audiospur ohne erneute Kodierung. Die Auswahl wird ignoriert. |
| FLAC | Für Schnitte zur Weiterbearbeitung. Die Datei kann deutlich größer werden. Bereits verlorene Klangdetails kommen nicht zurück. |
| MP3 · 320 kbit/s | Für breite Gerätekompatibilität. MP3 kodiert erneut verlustbehaftet und kann Mehrkanalton auf Stereo reduzieren. |

<details>
<summary>Screenshots des Audiomodus anzeigen</summary>

![Markierter Ausschnitt für den MP3-Export](docs/selection.png)

![Vollständige Wellenform und Originaldownload](docs/editor.png)

Beide Screenshots zeigen die Audiospur von [Big Buck Bunny](https://www.youtube.com/watch?v=aqz-KE-bpKQ) der Blender Foundation.
</details>

## Grenzen und Datenschutz

- Anmeldepflichtige Videos und Livestreams werden nicht unterstützt. Nutze DL Cut nur für Inhalte, die du herunterladen und bearbeiten darfst.
- Im Videomodus berechnet FFmpeg die Wellenform. Im Audiomodus zeigt der Editor die Wellenform für Aufnahmen unter 20 Minuten an. Bei längeren Aufnahmen bleiben die Zeitleiste und die Zeitfelder verfügbar. Lange Dateien benötigen viel Arbeitsspeicher und freien Speicherplatz. Die kleinste Auswahl beträgt 50 Millisekunden. Das Schnittende darf höchstens bei 24 Stunden liegen.
- **activeTab** liest beim Klick die URL und den Titel. **nativeMessaging** verbindet Chrome mit dem lokalen Node.js-Prozess. **downloads** speichert Dateien über Chrome.
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) ruft das Video mit seiner ID bei YouTube ab. DL Cut übergibt keine Browser-Cookies. FFmpeg verarbeitet die Datei lokal. Beim regulären Schließen entfernt der Helfer seinen temporären Ordner. DL Cut betreibt keinen eigenen Server und erhebt keine Telemetrie.

## Wartung

| Problem | Lösung |
| --- | --- |
| Download schlägt fehl | Editor schließen und **Update.cmd** ausführen. Das aktualisiert yt-dlp. Auch die Verfügbarkeit des Videos prüfen. |
| Helfer nicht verbunden | **Install.cmd** erneut starten, besonders nach dem Verschieben des Ordners. In Chrome die Erweiterung neu laden. |
| Neue DL-Cut-Version | Neues ZIP entpacken, **Install.cmd** ausführen und in Chrome den neuen Erweiterungsordner laden. |
| Deinstallation | Erweiterung in Chrome entfernen, **Uninstall.cmd** im Installationsordner starten und den Ordner löschen. Node.js und FFmpeg bleiben installiert. |

## Entwicklung

Kein Build-Schritt erforderlich. Die Erweiterung verwendet Manifest V3. Der öffentliche Schlüssel in `manifest.json` hält die Erweiterungs-ID für die lokale Registrierung stabil. Der Helfer akzeptiert genau diese Chrome-ID.

Nach dem Setup prüft `node smoke.cjs` mit dem öffentlichen Testvideo den Abruf und beide Schnittformate. Mit `node smoke.cjs --video` prüfst du den MP4-Abruf und Videoschnitt. Die Tests benötigen Netzwerkzugriff. Generierte Konfigurationen und ausführbare Drittprogramme sind vom Repository ausgeschlossen.
