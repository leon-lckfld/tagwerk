# Tagwerk

Eine eigene Neuer-Tab-Seite für Chromium-Browser mit Uhr, Weltuhren, Tagesbild, Todoist-Aufgaben, Kalendern (jeder iCal-Link), Wetter und Fokus-Timer.

*English in short: A personal new-tab extension for Chromium browsers (Brave, Chrome, Edge). It shows your Todoist tasks, today's calendar events from any iCal link (read-only), weather for up to three places and a Pomodoro timer. Built for myself, tested only in Brave, no support, written with Claude and not reviewed in detail. Use at your own risk. The instructions below are in German.*

![Startseite von Tagwerk mit Uhr, Aufgabe des Tages, Wetter und Tageslinie, mit Beispieldaten](store/bilder/1-startseite.jpg)

---

## Wichtig vorab

Bitte lies diesen Abschnitt, bevor du die Erweiterung benutzt.

- **Ich habe das Projekt für mich selbst gebaut.** Du darfst es gerne selbst nutzen, anpassen und weitergeben (siehe Lizenz).
- **Getestet habe ich es nur in Brave.** In Chrome und Edge sollte es genauso laufen, garantieren kann ich das nicht. Firefox wird nicht unterstützt.
- **Es gibt keinen Support.** Ich kann nicht versprechen, Fragen zu beantworten oder Fehler zu beheben.
- **Der Code ist mit Claude (einer KI von Anthropic) entstanden.** Ich habe ihn nicht im Detail geprüft. Dieses Vorgehen nennt man "Vibe Coding". Wenn dir Sicherheit wichtig ist, lies den Code selbst oder lass ihn von jemandem durchsehen.
- **Die Erweiterung bekommt Zugriff auf sensible Daten**, nämlich auf deine Aufgaben und deinen Kalender. Nutze sie nur, wenn du damit einverstanden bist. Was genau wohin geht, steht weiter unten im Abschnitt [Datenschutz und Sicherheit](#datenschutz-und-sicherheit).
- **Nutzung auf eigene Gefahr.** Es gibt keine Gewährleistung und keine Haftung.
- Dieses Projekt steht in keiner Verbindung zu Todoist, Google, Unsplash, Open-Meteo, Freedom oder Brave. Alle Namen gehören ihren jeweiligen Inhabern.

---

## Was kann Tagwerk?

| Funktion | Beschreibung |
|---|---|
| Uhr und Weltuhren | Große Uhr mit wählbarer Zeitzone und bis zu drei zusätzlichen Weltuhren |
| Hintergrundbild | Jeden Tag ein neues Foto von Unsplash, mit Namen des Fotografen, oder ein eigenes Bild. Ohne Unsplash zeigt Tagwerk ein mitgeliefertes Bild |
| Aufgabe des Tages | Eine wichtigste Aufgabe, groß in der Mitte. Selbst eintippen (wird in Todoist für heute mit Priorität 1 angelegt) oder in der Aufgabenliste mit dem Stern wählen |
| Aufgaben | Aufklappbar unten links: Todoist-Aufgaben nach deinen Filtern für Fälligkeit, Priorität und Projekte. Ein Klick auf den Kreis hakt sie ab, das Feld darunter legt neue in natürlicher Sprache an |
| Countdowns | Bis zu drei Daten, auf die du hinarbeitest, oben links |
| Statistik | Eigene Seite mit Balken für 14 Tage, Serie, 7 Tagen, 30 Tagen und Gesamtzeit. Ein Klick auf einen Tag zeigt Fokuszeit, Sessions und erledigte Tagesaufgaben |
| Tageslinie | Dein Tag als Linie am unteren Rand, mit der aktuellen Uhrzeit und den Terminen aus bis zu fünf Kalendern per iCal-Link. Nur lesend. Ein Klick auf einen Termin zeigt Zeit, Ort und Beschreibung |
| Wetter | Oben rechts: aktuelles Wetter für bis zu drei Orte, für den ersten auch ein Ausblick |
| Fokusmodus | Startet eine Session, wird die Seite ruhig: großer Ring mit der Restzeit, deine Aufgabe und die Tageslinie |
| Atempause | Optional, standardmäßig aus. Eine Minute ruhig atmen, auf Wunsch nach jeder Session vorgeschlagen |
| Fokus-Timer | Aufklappbar unten rechts. Du planst nach Sessions oder Gesamtzeit und siehst die Sessions vor dem Start auf der Tageslinie |
| Sounds | Eigener Klang am Ende einer Session, einer Pause und des gesamten Fokuszeitraums |
| Freedom | Ein Knopf, der Freedom zum Starten einer Blockier-Session öffnet |
| Aussehen | Sechs Akzentfarben, drei Schriftarten und ein Regler, der das Bild abdunkelt |
| Einführung | Beim ersten Start öffnet sich eine Einrichtung. Du wählst, ob du neu bist oder Einstellungen importierst |
| Tastenkürzel | Frei belegbar, zum Beispiel F für den Fokus-Timer |
| Einstellungen | Leiste am rechten Rand mit fünf Bereichen. Änderungen gelten sofort. Export und Import als Datei, auf Wunsch mit Passwort |
| Ein- und Ausschalten | Tageslinie, Aufgaben und Fokus-Timer lassen sich ausblenden. Countdowns und Wetter erscheinen, sobald etwas eingetragen ist |
| Tagwerk-Ordner | Optional: Einstellungen und Fokus-Statistik liegen verschlüsselt in einem Ordner auf deinem Computer. Bei Updates oder in neuen Profilen holst du sie dort wieder ab |

Alles ist optional. Du kannst zum Beispiel nur das Wetter und die Uhr nutzen und alles andere abschalten.

---

## Voraussetzungen

- Ein Chromium-Browser: **Brave**, **Google Chrome** oder **Microsoft Edge**.
- Ein Computer (Windows, Mac oder Linux). Für Handys ist die Erweiterung nicht gedacht.
- Je nach Funktion ein Konto bei dem jeweiligen Dienst:
  - Todoist (kostenlos reicht)
  - Ein Kalender mit iCal-Link (Google, Proton, Outlook, Nextcloud und viele andere)
  - Unsplash-Entwicklerkonto (kostenlos)

Du brauchst keine Programmierkenntnisse und musst nichts installieren außer der Erweiterung selbst.

---

## Installation Schritt für Schritt

Die Erweiterung ist nicht im Chrome Web Store. Du lädst sie deshalb als Ordner direkt in den Browser. Das ist ein offiziell vorgesehener Weg für selbstgebaute Erweiterungen und dauert etwa zwei Minuten.

### 1. Dateien herunterladen

1. Öffne die Startseite dieses Projekts auf GitHub.
2. Klicke auf den grünen Knopf **Code** und dann auf **Download ZIP**.
3. Die Datei landet in deinem Download-Ordner.

### 2. Entpacken und an einen festen Ort legen

1. Entpacke die ZIP-Datei. Unter Windows geht das per Rechtsklick und **Alle extrahieren**.
2. Du bekommst einen Ordner, zum Beispiel `tagwerk-main`. **Öffne ihn.** Du solltest dort Dateien wie `manifest.json`, `newtab.html` und `README.md` sehen. Falls du stattdessen nur einen weiteren Ordner siehst, öffne diesen, bis du `manifest.json` siehst.
3. Verschiebe den Ordner an einen Ort, an dem er dauerhaft bleibt, zum Beispiel in deine Dokumente.

> **Wichtig:** Der Browser liest die Dateien direkt aus diesem Ordner. Wenn du den Ordner später löschst oder verschiebst, funktioniert die Erweiterung nicht mehr.

### 3. In den Browser laden

1. Öffne in der Adresszeile die Erweiterungsseite deines Browsers:
   - **Brave:** `brave://extensions`
   - **Chrome:** `chrome://extensions`
   - **Edge:** `edge://extensions`
2. Schalte oben rechts (Edge: links unten) den **Entwicklermodus** ein.
3. Klicke auf **Entpackte Erweiterung laden**.
4. Wähle den Ordner aus, in dem `manifest.json` liegt, und bestätige.
5. Die Erweiterung **Tagwerk** erscheint in der Liste. Der Browser fragt eventuell, ob die Neuer-Tab-Seite ersetzt werden darf. Bestätige das.

### 4. Ausprobieren

Öffne einen neuen Tab. Du siehst jetzt die Uhr auf einem Hintergrundbild. Alles Weitere richtest du über den Knopf mit den Reglern unten rechts ein.

---

## Einrichtung

Öffne einen neuen Tab und klicke unten rechts auf den Knopf mit den Reglern. Rechts öffnet sich eine Leiste mit fünf Bereichen. Jede Änderung gilt sofort, einen Speichern-Knopf gibt es nicht. Ein Klick neben die Leiste oder Esc schließt sie.

### Start

- **Einblenden:** Tageslinie, Aufgaben und Fokus-Timer. Uhr, Datum und Aufgabe des Tages sind immer da.
- **Tageslinie:** Beginn und Ende in vollen Stunden. Liegt ein Termin außerhalb, wird die Linie an diesem Tag länger. Ganztägige Termine stehen darüber und lassen sich ausblenden.
- **Countdowns:** Bis zu drei Einträge mit Name und Datum.
- **Uhr:** 24-Stunden-Anzeige, Sekunden, Zeitzone und bis zu drei Weltuhren. Zeitzonen schreibst du als Ortsangabe, zum Beispiel `Europe/Berlin`. Der Browser schlägt passende Einträge vor. Leer bedeutet die Zeitzone deines Computers.

### Aussehen

- **Hintergrund:** **Tagesbild** holt jeden Tag ein Foto von Unsplash, dafür brauchst du einen Zugang (siehe Dienste). Als Motiv klappt ein englischer Begriff am besten, zum Beispiel `mountains`. **Eigenes Bild** wird verkleinert und nur in diesem Browser-Profil gespeichert. Export und Tagwerk-Ordner enthalten es nicht.
- **Abdunkeln:** Mehr davon macht die Schrift besser lesbar. Helle Bilder dunkelt Tagwerk von selbst etwas stärker ab.
- **Akzentfarbe und Schriftart:** Standard ist DM Sans, die Schrift aus dem Tagwerk-Logo. Sie liegt der Erweiterung bei.

### Dienste

Der Punkt vor jedem Dienst zeigt, ob er eingerichtet ist. Ein Klick klappt ihn auf.

#### Todoist

1. Melde dich bei Todoist im Browser an.
2. Klicke auf dein Profilbild, dann **Einstellungen**, **Integrationen**, **Entwickler**.
3. Kopiere den **API-Token** und füge ihn im Feld ein.

Danach legst du fest, welche Aufgaben du sehen willst: nach Fälligkeit, Priorität und Projekt. Ohne ausgewähltes Projekt zeigt Tagwerk alle.

#### Kalender (jeder iCal-Link)

Tagwerk liest einen Kalender über seine **geheime iCal-Adresse**. Du meldest dich nirgends an, und es wird nichts verändert. Du kannst bis zu fünf Kalender eintragen. Die Adresse endet meist auf `.ics`, `webcal://` ist ebenfalls erlaubt, unverschlüsselte `http://`-Adressen nicht.

Wo du die Adresse findest:
- **Google Calendar:** Einstellungen, deinen Kalender wählen, **Kalender integrieren**, **Geheime Adresse im iCal-Format**.
- **Proton Calendar:** Einstellungen, **Kalender**, beim Kalender **Teilen**, dann bei **Mit jedem teilen, der den Link hat** einen Link erzeugen. Wichtig: Es muss der Link zum **Abonnieren in einer anderen App** sein (er endet auf `.ics`). Ein normaler Freigabelink funktioniert nicht.
- **Outlook, Nextcloud und andere:** Suche nach "iCal-Link", "ICS-Link" oder "Kalender abonnieren".

Unter einem neuen Kalender erscheint der Knopf **Zugriff auf den Kalender erlauben**. Der Browser fragt dann **einmal pro Server** nach. Das musst du erlauben, sonst kann er den Kalender nicht laden. Der Zugriff gilt nur für die Server deiner Kalender-Links.

#### Wetter

Schreibe einen Ortsnamen und klicke auf **Hinzufügen**, bis zu drei Orte sind möglich. Findet sich der Ort nicht, hilft ein genauerer Name wie `Frankfurt am Main`. Für den ersten Ort zeigt Tagwerk auch den Ausblick. Das Wetter kommt von Open-Meteo, ohne Konto und ohne Schlüssel.

#### Unsplash

1. Gehe auf **unsplash.com/developers**, melde dich an und lege mit **New Application** eine App an.
2. Kopiere den **Access Key** (nicht den Secret Key) in Tagwerk.

#### Freedom

Freedom hat keine Schnittstelle. Der Knopf im Fokus-Timer öffnet nur die Freedom-Seite, auf der du deine Session startest. Ohne Link verschwindet er.

### Fokus

**Zeiten:** Wähle, ob du nach **Sessions** oder nach **Gesamtzeit** planst. Dazu kommen die Länge von Fokus und Pause und auf Wunsch eine lange Pause nach jeder wievielten Session (0 heißt nie). Darunter steht, was daraus wird, zum Beispiel: `4 Sessions à 25 min, 3 Pausen, gesamt 1 h 55 min`.

Die Regeln dahinter:
- Pausen gibt es nur **zwischen** den Sessions. Der Plan endet nie mit einer Pause.
- Bei Gesamtzeit füllt Tagwerk so viele Sessions mit Pausen ein, wie hineinpassen. Die letzte Session wird so angepasst, dass die Summe genau stimmt.

**Ablauf:**
- **Automatisch weiter** startet nach jeder Session die Pause und danach die nächste Session.
- **Fokusmodus beim Start** wechselt in die ruhige Ansicht mit großem Ring. Ist deine Aufgabe abgehakt, wählst du dort die nächste aus Todoist oder tippst eine neue ein. Der Pfeil oben links führt zurück zur normalen Seite.
- **Aufgabe bis zum Abhaken festhalten** sorgt dafür, dass du während einer Session bei deiner Aufgabe bleibst.
- **Atempause** ist standardmäßig aus. Du kannst sie auf Knopfdruck oder nach jeder Session anbieten lassen. Sie dauert eine Minute: vier Sekunden ein, sechs Sekunden aus.

**Klänge:** Je einer für das Ende einer Session, einer Pause und des ganzen Plans, dazu die Lautstärke. Mit dem Pfeil hörst du ihn an. Die Klänge spielen auch, wenn kein Tab offen ist.

### Allgemein

**Name:** So begrüßt dich Tagwerk, solange noch keine Aufgabe des Tages feststeht.

**Tastenkürzel:** Klicke in ein Feld und drücke die gewünschte Taste, Entf leert es. Standard: **F** Fokus starten oder pausieren, **T** neue Aufgabe, **H** Aufgabe des Tages, **I** Statistik, **,** Einstellungen. Einzelne Tasten wirken nur, wenn du gerade nicht in ein Textfeld tippst. Browser-Kürzel wie Strg+T lassen sich nicht überschreiben.

**Exportieren:** Speichert alle Einstellungen in einer Datei. Mit einem Passwort wird sie verschlüsselt (AES-256), sodass deine API-Schlüssel nicht lesbar in der Datei stehen. Ohne Passwort stehen sie im Klartext, davor warnt Tagwerk.

**Importieren:** Datei wählen. Ist sie verschlüsselt, fragt Tagwerk nach dem Passwort. Der Import ersetzt die aktuellen Einstellungen. Einstellungsdateien älterer Versionen werden automatisch umgewandelt, und Dateien neuerer Versionen werden so weit gelesen, wie es geht.

**Tagwerk-Ordner:** Hier legst du Einstellungen und Fokus-Statistik verschlüsselt in einem Ordner auf deinem Computer ab, zum Beispiel unter Dokumente/Tagwerk. So gehen bei einer neuen Version, in einem neuen Browser-Profil oder nach einer Neuinstallation keine Daten verloren, und du brauchst keinen Export mehr.

> **Wichtig: Das Passwort ist kein Konto-Passwort.** Du legst bei Tagwerk kein Konto an. Das Passwort verschlüsselt nur die Dateien in deinem Ordner (AES-256), damit deine API-Schlüssel dort nicht lesbar liegen. Es bleibt auf deinem Computer. Wenn du es vergisst, kann es niemand zurücksetzen, und die Dateien lassen sich nicht mehr öffnen.

1. Lege im Ordner Dokumente einen Ordner namens Tagwerk an.
2. Klicke auf **Verbinden**, vergib ein Passwort und klicke auf **Ordner wählen**.
3. Danach gleicht Tagwerk beim Öffnen und nach jeder Änderung ab. Die jüngere Änderung gewinnt.

In einem neuen Profil oder nach einer Neuinstallation wählst du in der Einführung **Aus meinem Tagwerk-Ordner holen**, zeigst den Ordner einmal und gibst das Passwort ein. Der Browser erlaubt Erweiterungen nicht, selbständig in deinen Ordnern nachzusehen, deshalb muss dieser eine Klick sein. Tagwerk merkt sich das Passwort in diesem Browser-Profil, bis du auf **Trennen** klickst. Es liegt dort nicht im Klartext. Wer Zugriff auf dein ganzes Browser-Profil hat, könnte trotzdem herankommen, wie auch an deine übrigen Zugänge.

Die Statistik wird pro Browser-Profil getrennt in dieselbe Datei geschrieben und beim Anzeigen zusammengezählt, sodass sich mehrere Profile nicht überschreiben. Nicht im Ordner liegen der laufende Timer, Zwischenspeicher und das eigene Hintergrundbild.

> **Wichtig für Brave:** Brave sperrt den Ordnerzugriff standardmäßig. Dann zeigt Tagwerk einen Hinweis. Öffne `brave://flags`, aktiviere **File System Access API** und starte Brave neu. Andernfalls bleibt der Weg über Export und Import. Der eingebaute Sync von Chrome funktioniert in Brave nicht für Erweiterungen.

**Alles zurücksetzen:** Löscht alle Einstellungen und die Statistik dieses Profils.

### Einführung

Beim allerersten Installieren öffnet sich automatisch eine Einführung. Zuerst erklärt sie, was mit deinen Daten passiert. Ohne deine Zustimmung lädt Tagwerk nichts. Danach fragt sie, ob du neu bist oder Einstellungen importieren möchtest, und führt dich dann durch Name, Farbe, Todoist, Kalender, Wetter, Fokus und Extras. Jeder Schritt lässt sich überspringen. Du kannst sie unter Allgemein jederzeit erneut öffnen.

---

## So benutzt du es im Alltag

**Aufgabe des Tages:** Tippe sie unter der Uhr ein, dann legt Tagwerk sie in Todoist im Eingang an, heute fällig mit Priorität 1. Oder öffne **Aufgaben** und klicke bei einer vorhandenen auf den Stern, dann wird an ihr nichts verändert. Ein Klick auf den Kreis hakt sie ab, über den Stift daneben änderst du sie. Am nächsten Tag fragt Tagwerk neu.

**Aufgaben:** Der Knopf unten links klappt die Liste auf. Die Farbe des Kreises zeigt die Priorität, ein Klick darauf hakt ab. Das Feld darunter versteht die natürliche Sprache von Todoist, zum Beispiel `Zahnarzt morgen 10 Uhr p1 #Privat`.

**Termine:** Gleichzeitige Termine liegen untereinander. Ist für einen Namen kein Platz, erscheint er, wenn du mit der Maus auf den Balken zeigst. Ein Klick öffnet die Einzelheiten.

**Fokus starten:** Klicke unten rechts auf **Fokus**, stelle die Zeiten ein und klicke auf **Starten**. Die geplanten Sessions siehst du auf der Tageslinie. Während der Session zeigt der Knopf die Restzeit, sie steht auch im Tab-Titel. Der Timer läuft weiter, wenn du den Tab schließt.

**Statistik:** Das Balkensymbol im Fokus-Kasten öffnet sie. Gezählt werden nur Sessions, die bis zum Ende durchgelaufen sind. Die Daten bleiben in diesem Profil.

---

## Aktualisieren

1. Lade die neue Version als ZIP herunter und entpacke sie.
2. Ersetze die Dateien in deinem bisherigen Ordner durch die neuen. Der Ordner muss derselbe bleiben.
3. Öffne die Erweiterungsseite deines Browsers und klicke bei **Tagwerk** auf das Symbol zum **Neu laden**.

Ab Version 0.9.0 bleiben deine Einstellungen dabei erhalten und werden bei Bedarf automatisch auf das neue Format umgestellt. Exportiere sie trotzdem vorher: Seit 0.11.0 liegen die Daten verschlüsselt im Browser, ältere Versionen können sie danach nicht mehr lesen.

> **Von 0.8 oder älter:** Exportiere deine Einstellungen **vor** dem Update und importiere sie danach. Seit 0.9.0 hat Tagwerk eine feste Erweiterungs-ID. Der Browser behandelt es deshalb als neue Erweiterung und übernimmt nichts. Die Fokus-Statistik ist im Export nicht enthalten.

**Bescheid bekommen:** Tagwerk fragt nicht selbst nach neuen Versionen. Du kannst dir aber Mails von GitHub schicken lassen. Klicke dazu auf der Projektseite oben auf **Watch**, dann auf **Custom** und setze das Häkchen bei **Releases**.

## Entfernen

1. Öffne die Erweiterungsseite deines Browsers.
2. Klicke bei **Tagwerk** auf **Entfernen**. Damit werden auch alle gespeicherten Einstellungen gelöscht.
3. Wenn du möchtest, kannst du die Zugänge vorsorglich ungültig machen: den Todoist-Token neu erzeugen und die geheime Kalenderadresse zurücksetzen.

---

## Häufige Probleme

| Problem | Mögliche Lösung |
|---|---|
| Neuer Tab ist ganz normal und nicht Tagwerk | Prüfe auf der Erweiterungsseite, ob Tagwerk eingeschaltet ist. In Brave kann in den Einstellungen unter "Neuer Tab" eine andere Seite ausgewählt sein |
| "Todoist-Token ungültig" | Token neu kopieren und ohne Leerzeichen einfügen. Falls er in Todoist neu erzeugt wurde, den neuen verwenden |
| Hinter einer Meldung steht "Stand 14:05" | Der Dienst ist gerade nicht erreichbar. Angezeigt wird, was Tagwerk um diese Zeit zuletzt geladen hat |
| "Todoist nicht erreichbar" | Internetverbindung prüfen. Falls es weiter auftritt, hat Todoist eventuell seine Schnittstelle geändert |
| Hinweis "Zugriff fehlt" beim Kalender | Unter Einstellungen, Dienste, Kalender auf **Zugriff auf den Kalender erlauben** klicken |
| "Der Link liefert keinen Kalender" | Es ist nicht der iCal-Link. Bei Proton den Link zum Abonnieren in einer anderen App verwenden |
| Hinweis "Link ungültig oder abgelaufen" | Link beim Anbieter neu erzeugen und eintragen |
| Tastenkürzel reagieren nicht | Klicke zuerst auf die Seite. In Textfeldern wirken einzelne Tasten nicht |
| Einstellungen lassen sich nicht synchronisieren | Brave: File System Access API in `brave://flags` aktivieren. Sonst Export und Import nutzen |
| Termine fehlen oder sind doppelt | Tagwerk zeigt nur die Kalender, deren Links du eingetragen hast |
| Das Tagesbild wechselt nicht | Unsplash Access Key prüfen. Unsplash erlaubt in der Demo-Stufe nur eine begrenzte Zahl an Abrufen pro Stunde. Bis dahin zeigt Tagwerk das mitgelieferte Bild |
| "Ort nicht gefunden" | Den Ortsnamen genauer oder auf Englisch schreiben |
| Keine Benachrichtigung am Ende der Phase | Erlaube in den Einstellungen deines Betriebssystems Benachrichtigungen für den Browser |
| Nach dem Verschieben des Ordners geht nichts mehr | Die Erweiterung entfernen und den Ordner am neuen Ort neu laden |

---

## Datenschutz und Sicherheit

Es gibt **keinen Server von mir**. Die Erweiterung läuft komplett in deinem Browser. Es werden keine Daten an mich oder an Dritte gesendet, außer an die Dienste, die du selbst einrichtest. Die vollständige Fassung steht in der [Datenschutzerklärung](DATENSCHUTZ.md) (Deutsch und Englisch).

### Wohin gehen welche Daten?

| Dienst | Was dorthin gesendet wird | Wann |
|---|---|---|
| Todoist | Dein API-Token, Abfrage deiner Aufgaben, Meldung "Aufgabe erledigt" | Bei jedem neuen Tab und beim Abhaken |
| Dein Kalenderanbieter | Die geheime iCal-Adresse, dein ganzer Kalender wird geladen | Pro Kalender etwa alle 30 Sekunden, solange ein Tagwerk-Tab sichtbar ist |
| Open-Meteo | Ortsnamen und Koordinaten deiner Orte | Höchstens alle 15 Minuten pro Ort |
| Unsplash | Dein Access Key und der Suchbegriff | Einmal am Tag |

Außerdem sehen all diese Dienste beim Abruf deine **IP-Adresse**, wie bei jeder Website.

### Wo werden meine Zugangsdaten gespeichert?

Alles liegt im lokalen Speicher der Erweiterung in deinem Browser, **verschlüsselt mit AES-256**: Einstellungen, Zugänge, Aufgaben, Statistik und Zwischenspeicher. Den Schlüssel erzeugt Tagwerk beim ersten Start. Er liegt ebenfalls in deinem Browser-Profil und lässt sich über die Browser-Schnittstellen nicht auslesen. Nach dem Update von einer älteren Version wird der Bestand einmalig umgewandelt. Das bedeutet:

- Wer Zugriff auf dein Browser-Profil hat, etwa durch Schadsoftware auf deinem Computer, kann sie auslesen.
- Eine Festplattenverschlüsselung und ein gesperrter Computer schützen dich dagegen.
- Nutze die Erweiterung nicht auf fremden oder geteilten Computern.
- Im Zwischenspeicher liegt außerdem der zuletzt geladene Inhalt deiner Kalender, damit du bei einem Ausfall den letzten Stand siehst.

### Wofür braucht die Erweiterung welche Berechtigungen?

| Berechtigung | Wofür |
|---|---|
| Speicher (`storage`) | Einstellungen und Zwischenspeicher |
| Wecker (`alarms`) | Der Fokus-Timer läuft auch bei geschlossenem Tab weiter |
| Benachrichtigungen (`notifications`) | Meldung am Ende einer Phase |
| Offscreen-Dokument (`offscreen`) | Spielt die Klänge ab, auch wenn kein Tab offen ist |
| Optionaler Zugriff auf deine Kalender-Server | Wird erst nach deinem Klick unter einem neuen Kalender angefragt und gilt nur für die Server deiner Links. Technisch lässt der Browser Erweiterungen dafür auch beliebige Adressen anfragen, Tagwerk fragt aber nur nach den eingetragenen |
| Zugriff auf `api.todoist.com`, `api.open-meteo.com`, `geocoding-api.open-meteo.com`, `api.unsplash.com` | Die oben aufgeführten Dienste |

Die Erweiterung hat **keinen** Zugriff auf deine anderen Tabs, deinen Verlauf oder die Inhalte anderer Webseiten. Sie lädt außerdem keinen Programmcode aus dem Internet nach.

### Was du tun kannst

- Gib die Zugänge nur dann ein, wenn du den Code oder mir vertraust. Du kannst jederzeit nachlesen, was die Dateien tun.
- Wenn du dir unsicher bist, richte nur die Funktionen ein, die du wirklich nutzt.
- Setze Zugänge zurück, wenn du den Verdacht hast, dass sie in falsche Hände geraten sind. Todoist-Token neu erzeugen, geheime Kalenderadresse zurücksetzen.

---

## Bekannte Einschränkungen

- Bis zu fünf Kalender, aber nur Termine des heutigen Tages, kein Zeitraum.
- Sehr komplexe Terminserien mit ungewöhnlichen Regeln werden eventuell falsch angezeigt.
- Wetter nur in Grad Celsius.
- Der Tagwerk-Ordner braucht den Ordnerzugriff des Browsers, den Brave standardmäßig sperrt.
- Nach einem Browserneustart kann der Browser vor dem ersten Zugriff auf den Ordner einmal nach der Erlaubnis fragen.
- Neue Termine erscheinen erst, wenn dein Anbieter sie in den iCal-Link übernimmt. Darauf hat Tagwerk keinen Einfluss.
- Das Passwort des Tagwerk-Ordners lässt sich nicht zurücksetzen.
- Timer-Stand, Statistik und eigenes Hintergrundbild sind pro Browser-Profil getrennt.
- Freedom kann nicht automatisch gestartet werden, weil Freedom keine Schnittstelle dafür anbietet.
- Todoist kann seine Schnittstelle ändern. Dann kann es sein, dass Funktionen nicht mehr gehen, ohne dass ich es mitbekomme.
- Keine Übersetzung. Die Oberfläche ist auf Deutsch.

---

## Für Neugierige: Aufbau der Dateien

| Datei | Aufgabe |
|---|---|
| `manifest.json` | Steckbrief der Erweiterung mit Name, Version und Berechtigungen |
| `newtab.html`, `newtab.css` | Aussehen der Neuer-Tab-Seite |
| `safe.js` | Verschlüsselter Speicher, über den alle anderen Dateien lesen und schreiben, und die Zustimmung |
| `core.js`, `app.js` | Gemeinsame Helfer, Start, Sichtbarkeit der Elemente und die zentrale Stelle für Ereignisse (Speicheränderungen, Tab wieder sichtbar, Takt, regelmäßiges Neuladen) |
| `clock.js`, `tasks.js`, `tasks-logic.js`, `events.js`, `weather.js`, `bg.js` | Uhr, Aufgaben (Filter- und Sortierlogik getrennt in `tasks-logic.js`), Termine, Wetter und Hintergrund |
| `dayline.js`, `dayline-logic.js` | Tageslinie, die Berechnungen dazu getrennt in `dayline-logic.js` |
| `panels.js` | Auf- und Zuklappen von Aufgaben und Fokus-Timer |
| `focus.js`, `plan.js` | Fokus-Kasten und die Berechnung des Plans |
| `fm.js`, `breath.js` | Fokusmodus mit Ring-Timer und die Atempause |
| `background.js` | Der eigentliche Timer, der auch bei geschlossenem Tab weiterläuft |
| `sounds.js`, `offscreen.html`, `offscreen.js` | Klänge |
| `icons.js` | Symbole als Inline-SVG |
| `themes.js` | Akzentfarben, Schriften und Abdunklung |
| `wallpaper.jpg` | Mitgeliefertes Hintergrundbild |
| `settings-core.js` | Aufbau, Prüfung und Umwandlung der Einstellungen |
| `settings-ui.js`, `settings/` | Einstellungsleiste: Bausteine und Rahmen in `settings-ui.js`, die Bereiche in `settings/start.js`, `look.js` (Aussehen), `services.js` (Dienste), `focus.js` und `general.js` (Allgemein) |
| `maintask.js`, `qa.js`, `countdown.js`, `stats.js`, `shortcuts.js` | Aufgabe des Tages, Eingabe neuer Aufgaben, Countdowns, Statistik, Tastenkürzel |
| `onboarding.html`, `onboarding.js`, `onboarding.css` | Einführung beim ersten Start |
| `vault.js`, `datadir.js`, `sync.js` | Verschlüsselung, der Tagwerk-Ordner und sein Abgleich |
| `ical.js` | Liest die Kalenderdatei und sucht die heutigen Termine heraus |
| `icon48.png`, `icon128.png`, `icon.svg`, `logo-dunkel.svg` | App-Symbol und Logo |
| `fonts/` | DM Sans, die Schrift aus dem Logo, mit Lizenz |
| `tests/` | Automatische Tests im Browser, siehe unten |
| `store/` | Bilder und das Skript, das das Paket für den Chrome Web Store baut |
| `CHANGELOG.md`, `ROADMAP.md`, `DATENSCHUTZ.md` | Liste der Versionen, Pläne und Datenschutzerklärung |

Es gibt keinen Build-Schritt und keine fremden Bibliotheken.

**Tests:** Öffne in der installierten Erweiterung die Seite `chrome-extension://<ID>/tests/index.html`. Die ID steht unter `brave://extensions` oder `chrome://extensions`. Die Seite prüft ohne Netz die Einstellungen samt Migration, die Verschlüsselung, den verschlüsselten Speicher, den Fokus-Plan, das Lesen von Kalendern, die Aufgabenfilter, die Tageslinie und das Aussehen. Vor jeder neuen Version einmal öffnen: Oben muss „Alle … Tests bestanden“ stehen.

---

## Lizenz und Dank

Der Code steht unter der [MIT-Lizenz](LICENSE). Du darfst ihn frei nutzen, verändern und weitergeben, auch wenn ich dafür keine Haftung übernehme.

Danke an:
- [Open-Meteo](https://open-meteo.com) für die freie Wetterschnittstelle
- [Unsplash](https://unsplash.com) und die Fotografinnen und Fotografen für die Bilder
- Claude von Anthropic für die Hilfe beim Schreiben des Codes
