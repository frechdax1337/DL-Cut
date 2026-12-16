<p align="center"><img src="docs/logo.png" width="92" alt="DL Cut"></p>
<h1 align="center">DL Cut</h1>
<p align="center">YouTube-Videos und Audio lokal schneiden · Chrome und Firefox · Windows x64</p>
<p align="center">
  <a href="https://github.com/frechdax1337/DL-Cut/releases/latest/download/DL-Cut-Windows-x64.zip"><strong>Windows-Paket herunterladen</strong></a> ·
  <a href="https://github.com/frechdax1337/DL-Cut/releases">Releases</a> ·
  <a href="https://github.com/frechdax1337/DL-Cut/issues">Fehler melden</a>
</p>

Öffne ein YouTube-Video und drücke **Alt + Umschalt + X**. Im Editor kannst du eine Stelle vorhören, in Schleife abspielen und mit Bild oder nur als Ton speichern. Für den vollständigen Download wählst du **Vollständiges Original speichern**.

**Neu in 1.3.0** · Update-Hinweis im Editor. In Chrome und Opera aktualisiert sich DL Cut per Klick selbst, in Firefox öffnet der Button die Release-Seite.

**Neu in 1.2.3** · Die Auswahlgriffe in der Zeitleiste lassen sich zuverlässiger ziehen: kein Sprung beim Anfassen, größere Trefferfläche und mehr Platz am Rand.

**Neu in 1.2.2** · Das Setup findet FFmpeg jetzt auch bei anderen Installationswegen und nennt bei einem Fehler den genauen Pfad.

**Neu in 1.2.1** · Der lokale Helfer wird jetzt auch für Opera, Edge, Brave und Chromium registriert. Behebt „Specified native messaging host not found“.

**Neu in 1.2.0** · Firefox-Unterstützung als temporäres Add-on, eine skalierbare Zeitleiste mit Zeitmarken, Tastenkürzel und Wellenformen auch für lange Audiospuren. Der Editor meldet, wenn der Browser den Download abgeschlossen hat.

<p align="center"><img src="docs/video.png" width="570" alt="MP4-Vorschau mit Wellenform und Zeitleiste"></p>

Filmbild aus [Big Buck Bunny](https://peach.blender.org/about/) · (c) copyright 2008, Blender Foundation / www.bigbuckbunny.org · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

## Installation

1. [Windows-Paket herunterladen](https://github.com/frechdax1337/DL-Cut/releases/download/v1.3.0/DL-Cut-Windows-x64.zip) und vollständig in einen dauerhaften Ordner mit Schreibzugriff entpacken. Es enthält beide Browser-Versionen und den lokalen Helfer.
2. **Install.cmd** starten. Das Setup registriert den Helfer für dein Windows-Konto und lädt yt-dlp mit SHA-256-Prüfung von GitHub. Fehlen Node.js oder FFmpeg, bietet es die Installation über WinGet an.
3. Die Erweiterung im gewünschten Browser laden. Für beide Browser reicht ein Durchlauf von Install.cmd.

| Browser | So lädst du die Erweiterung |
| --- | --- |
| Google Chrome | Unter `chrome://extensions` den **Entwicklermodus** aktivieren. **Entpackte Erweiterung laden** wählen und den Ordner **extension** öffnen. |
| Firefox ab 142 für Windows | Unter `about:debugging#/runtime/this-firefox` auf **Temporäres Add-on laden** klicken und **firefox/manifest.json** auswählen. |

**Firefox** · Das Add-on ist unsigniert. Nach jedem Neustart von Firefox musst du es [erneut temporär laden](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/). Das Windows-Setup bleibt erhalten. Das [separate Firefox-ZIP](https://github.com/frechdax1337/DL-Cut/releases/download/v1.3.0/DL-Cut-Firefox-temporary.zip) kannst du im selben Dialog direkt auswählen, wenn der Helfer ab 1.3.0 bereits installiert ist.

**Voraussetzungen** · Windows 10 oder 11 (x64), aktueller Browser und Internetzugang. Ohne WinGet installierst du [Node.js ab Version 22](https://nodejs.org/) und [FFmpeg](https://ffmpeg.org/download.html) selbst. Beide Programme müssen im PATH verfügbar sein. Starte danach Install.cmd erneut.

**Update von 1.0 oder 1.1** · Schließe alle Editorfenster. Entpacke das neue Windows-Paket über die bisherige Installation, ersetze die Programmdateien und starte Install.cmd erneut. Lade DL Cut in Chrome neu oder folge den Firefox-Schritten oben. **Update.cmd** aktualisiert nur yt-dlp.

## Vom Video zum Clip

Pausiere das Video auf YouTube und klicke auf das DL-Cut-Symbol. Die Quelle wird vor der Vorschau vollständig geladen. Beim Wechsel zwischen **Audio** und **Video** lädt der Editor die neue Quelle und übernimmt den markierten Zeitbereich.

1. Ziehe die grünen Griffe oder gib Start und Ende ein. `01:23.500` und `83,5` stehen für dieselbe Position.
2. Klicke in die Zeitleiste oder steuere die Vorschau per Tastatur. Mit dem Schleifensymbol wiederholst du die Auswahl.
3. Wähle das Format und klicke auf **Speichern**. Die Zeit auf der Taste zeigt die Länge des Ausschnitts. Lass das Fenster bis zur Bestätigung offen.

| Taste | Funktion |
| --- | --- |
| Leertaste | Abspielen oder pausieren |
| I / O | Abspielposition als Start oder Ende setzen |
| L | Schleife ein- oder ausschalten |
| ← / → | Eine Sekunde zurück oder vor |
| Umschalt + ← / → | Eine Zehntelsekunde zurück oder vor |

<p align="center"><img src="docs/selection.png" width="630" alt="Audiomodus mit markiertem Abschnitt und MP3-Ausgabe"></p>

<details><summary>Gesamte Audiospur anzeigen</summary>

![Audio mit vollständiger Wellenform](docs/editor.png)

</details>

## Qualität und Grenzen

| Ausgabe | Qualität |
| --- | --- |
| MP4 | Beste verfügbare H.264-Spur mit AAC-Ton. Das vollständige MP4 bleibt ohne erneute Kodierung. Für Ausschnitte kodiert FFmpeg Bild und Ton neu. Höhere Auflösungen, die nur als VP9 oder AV1 vorliegen, sind nicht verfügbar. |
| Originalaudio | Vollständige von yt-dlp gewählte WebM- oder M4A-Audiospur ohne erneute Kodierung. |
| FLAC | Schnitt ohne weiteren verlustbehafteten Kodierschritt. Verlorene Details der Quelle bleiben verloren. |
| MP3 | 320 kbit/s, verlustbehaftet. Mehrkanalton kann auf Stereo reduziert werden. |

- Nur öffentliche, abrufbare Videos. Livestreams und Videos mit Anmeldepflicht werden nicht unterstützt. Nutze das Programm nur für Inhalte, die du herunterladen und bearbeiten darfst.
- Große Dateien benötigen viel Arbeitsspeicher und freien Speicherplatz. Die kleinste Auswahl beträgt 50 Millisekunden. Das Schnittende darf höchstens bei 24 Stunden liegen. Videogrenzen hängen von der Bildrate ab.

## Datenschutz

**activeTab** liest beim Aufruf URL und Titel des aktiven Tabs. **nativeMessaging** verbindet den Editor mit dem lokalen Node.js-Helfer. **downloads** speichert Dateien und prüft ihren Downloadstatus. DL Cut übergibt die Video-ID an [yt-dlp](https://github.com/yt-dlp/yt-dlp), um die Quelle bei YouTube abzurufen. Es übergibt keine Browser-Cookies. FFmpeg verarbeitet die Datei lokal. Beim regulären Schließen entfernt der Helfer seinen temporären Ordner. DL Cut betreibt keinen eigenen Server und erhebt keine Telemetrie.

## Hilfe und Deinstallation

- **Downloadfehler** · Verfügbarkeit auf YouTube prüfen, Editor schließen und Update.cmd starten.
- **Helfer nicht verbunden** · Install.cmd erneut starten, insbesondere nach dem Verschieben des Ordners. Anschließend die Erweiterung neu laden.
- **Deinstallation** · Erweiterung in beiden Browsern entfernen, Uninstall.cmd im Installationsordner starten und den Ordner löschen. Node.js und FFmpeg bleiben installiert.

## Entwicklung

Der Ordner `extension` enthält den gemeinsamen Editor und das Chrome-Manifest. `node build-firefox.cjs` erzeugt daraus den Ordner `firefox` mit eigener Gecko-ID und Hintergrundskript. Das Setup führt diesen Schritt automatisch aus. Beide Browser verwenden separate Native-Messaging-Manifeste mit jeweils einer zugelassenen Erweiterungs-ID.

Nach der Einrichtung testen `node smoke.cjs` und `node smoke.cjs --video` den Abruf und die Schnittformate mit dem öffentlichen Testvideo Big Buck Bunny. Die Tests erfordern Netzwerkzugriff. `powershell -NoProfile -File package.ps1` baut aus dem letzten Commit das Windows-Paket, das Firefox-ZIP und SHA256SUMS.txt. Generierte lokale Einstellungen und ausführbare Drittprogramme sind ausgeschlossen.
