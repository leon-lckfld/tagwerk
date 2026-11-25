# Tagwerk

Eine eigene Neuer-Tab-Seite für Chromium-Browser mit Uhr, Weltuhren, Tagesbild, Todoist-Aufgaben, Kalendern (jeder iCal-Link), Wetter, Fokus-Timer und Spotify-Player.

*English in short: A personal new-tab extension for Chromium browsers (Brave, Chrome, Edge). It shows your Todoist tasks, today's calendar events from any iCal link (read-only), weather for up to three places, a Pomodoro timer and Spotify playback control. Built for myself, tested only in Brave, no support, written with Claude and not reviewed in detail. Use at your own risk. The instructions below are in German.*

---

## Wichtig vorab

Bitte lies diesen Abschnitt, bevor du die Erweiterung benutzt.

- **Ich habe das Projekt für mich selbst gebaut.** Du darfst es gerne selbst nutzen, anpassen und weitergeben (siehe Lizenz).
- **Getestet habe ich es nur in Brave.** In Chrome und Edge sollte es genauso laufen, garantieren kann ich das nicht. Firefox wird nicht unterstützt.
- **Es gibt keinen Support.** Ich kann nicht versprechen, Fragen zu beantworten oder Fehler zu beheben.
- **Der Code ist mit Claude (einer KI von Anthropic) entstanden.** Ich habe ihn nicht im Detail geprüft. Dieses Vorgehen nennt man "Vibe Coding". Wenn dir Sicherheit wichtig ist, lies den Code selbst oder lass ihn von jemandem durchsehen.
- **Die Erweiterung bekommt Zugriff auf sensible Daten**, nämlich auf deine Aufgaben und deinen Kalender. Nutze sie nur, wenn du damit einverstanden bist. Was genau wohin geht, steht weiter unten im Abschnitt [Datenschutz und Sicherheit](#datenschutz-und-sicherheit).
- **Nutzung auf eigene Gefahr.** Es gibt keine Gewährleistung und keine Haftung.
- Dieses Projekt steht in keiner Verbindung zu Todoist, Google, Spotify, Unsplash, Open-Meteo, Freedom oder Brave. Alle Namen gehören ihren jeweiligen Inhabern.

---

## Was kann Tagwerk?

| Funktion | Beschreibung |
|---|---|
| Uhr und Weltuhren | Große Uhr mit wählbarer Zeitzone und bis zu drei zusätzlichen Weltuhren |
| Tagesbild | Jeden Tag ein neues Foto von Unsplash, mit Namen des Fotografen |
| Hauptaufgabe des Tages | Eine wichtigste Aufgabe, groß in der Mitte. Selbst eintippen (wird in Todoist für heute mit Priorität 1 angelegt) oder in der Liste mit dem Stern markieren |
| Aufgaben | Todoist-Aufgaben nach deinen Filtern: Priorität, Fälligkeit, Projekte. Ein Klick auf den Kreis hakt sie ab. Eine Schnelleingabe legt neue Aufgaben in natürlicher Sprache an |
| Notiz | Schnellnotiz auf der Startseite, auf Wunsch direkt an Joplin gesendet |
| Countdown | Bis zu drei Daten, auf die du hinarbeitest |
| Statistik | Abgeschlossene Fokus-Sessions heute, in 7 und 30 Tagen, Serie und Tagesbalken |
| Termine | Termine des Tages aus bis zu fünf Kalendern per iCal-Link. Nur lesend. Ganztägige Termine ausblendbar, drei Detailgrade |
| Wetter | Aktuelles Wetter, Ausblick und Sonnenauf- und -untergang für bis zu drei Orte |
| Fokus-Timer | Oben links. Du planst vor dem Start, entweder nach Anzahl der Sessions oder nach Gesamtzeit, ähnlich wie in den Fokussitzungen der Windows-Uhr. Beim Start wird der Timer farbig hervorgehoben |
| Sounds | Eigener Klang am Ende einer Session, einer Pause und des gesamten Fokuszeitraums |
| Freedom | Ein Knopf, der Freedom zum Starten einer Blockier-Session öffnet |
| Spotify | Kleiner Player im Tab mit Cover, Titel, Fortschritt, Zurück, Play und Pause und Weiter. Startet auf Wunsch beim Fokus-Beginn eine Playlist |
| Themes und Stile | Acht Farbthemen (Dunkel, Hell, Hacker, Clean Girl, Fußball, Minimal, Ozean, Abendrot) und ein frei einstellbares eigenes Thema. Dazu fünf Schriftarten und sechs Stil-Vorlagen, die Farben, Schrift und Elemente auf einmal setzen. Funktioniert auch ganz ohne Fotos |
| Einführung | Beim ersten Start öffnet sich eine Einrichtung. Du wählst, ob du neu bist oder Einstellungen importierst |
| Tastenkürzel | Frei belegbar, zum Beispiel F für den Fokus-Timer |
| Eigenes Hintergrundbild | Bild vom Computer statt Unsplash |
| Einstellungen | In Reiter aufgeteilt. Export und Import als Datei, auf Wunsch mit Passwort |
| Ein- und Ausklappen | Jedes Element lässt sich in den Einstellungen abschalten oder auf der Startseite einklappen |
| Sync | Optional: gleiche Einstellungen in mehreren Browser-Profilen über eine verschlüsselte Datei |
| Update-Hinweis | Zeigt unten einen Hinweis, wenn es auf GitHub eine neuere Version gibt. Lässt sich abschalten |

Alles ist optional. Du kannst zum Beispiel nur das Wetter und die Uhr nutzen und alles andere abschalten.

---

## Voraussetzungen

- Ein Chromium-Browser: **Brave**, **Google Chrome** oder **Microsoft Edge**.
- Ein Computer (Windows, Mac oder Linux). Für Handys ist die Erweiterung nicht gedacht.
- Je nach Funktion ein Konto bei dem jeweiligen Dienst:
  - Todoist (kostenlos reicht)
  - Ein Kalender mit iCal-Link (Google, Proton, Outlook, Nextcloud und viele andere)
  - Unsplash-Entwicklerkonto (kostenlos)
  - Spotify **Premium** (ohne Premium kann Spotify von außen nicht gesteuert werden)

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

Öffne einen neuen Tab. Du siehst jetzt die Uhr auf einem dunklen Hintergrund. Alles Weitere richtest du über das Zahnrad ⚙ unten rechts ein.

---

## Einrichtung

Öffne einen neuen Tab und klicke unten rechts auf das Zahnrad ⚙. Oben im Fenster wählst du den Reiter, unten klickst du auf **Speichern**. Änderungen gelten erst nach dem Speichern.

### Reiter Allgemein

Dein Name für die Begrüßung. Dazu Häkchen für jedes Element (Uhr, Aufgaben, Termine, Wetter, Fokus-Timer, Spotify-Player). Abgeschaltete Elemente verschwinden. Wer ein Element nur kurz nicht braucht, klappt es auf der Startseite mit dem kleinen Pfeil in der Kopfzeile ein. Der Zustand wird gemerkt.

### Reiter Design

- **Stil-Vorlagen:** *Alles drin*, *Hacker*, *Clean Girl*, *Fußball*, *Minimalist* und *Fokus pur*. Eine Vorlage setzt Farbthema, Schrift und die Auswahl der Elemente. Deine Zugänge, Orte und Kalender bleiben unberührt. Die Änderung erscheint sofort als Vorschau und gilt erst nach dem Speichern.
- **Farbthema:** Wähle eines der acht Themen oder **Eigenes**. Beim eigenen Thema stellst du Hintergrundverlauf, Textfarbe und Akzentfarbe selbst ein und wählst zwischen dunklen und hellen Karten.
- **Schriftart:** Passend zum Thema oder frei gewählt. Es werden nur Schriften genutzt, die dein Computer ohnehin hat, deshalb kann das Aussehen je nach System leicht abweichen.
- **Ohne Fotos:** Schalte im Reiter Hintergrund Unsplash und das eigene Bild ab. Dann zeigt Tagwerk nur das Farbthema.

### Reiter Uhr

Die Zeitzone der Hauptuhr schreibst du als Ortsangabe, zum Beispiel `Europe/Berlin` oder `America/New_York`. Beim Tippen schlägt der Browser passende Einträge vor. Leer bedeutet die Zeitzone deines Computers. Dazu bis zu drei Weltuhren mit eigenem Namen. Außerdem 24-Stunden-Anzeige, Sekunden und Datum.

### Reiter Aufgaben (Todoist)

1. Melde dich bei Todoist im Browser an.
2. Klicke auf dein Profilbild, dann **Einstellungen**, **Integrationen**, **Entwickler**.
3. Kopiere den **API-Token** und füge ihn im Feld ein.

Danach legst du fest, was du sehen willst:
- **Fälligkeit:** überfällig, heute, morgen, nächste 7 Tage, ohne Datum. Mehrere sind kombinierbar. Alternativ **Alle offenen Aufgaben**.
- **Prioritäten:** P1 bis P4 einzeln an- oder abwählen.
- **Projekte:** Klicke auf **Projekte laden** und hake die gewünschten an. Ohne Auswahl werden alle Projekte gezeigt.
- **Darstellung:** Projektnamen anzeigen, Schnelleingabe ein- oder ausblenden, wie viele Aufgaben direkt sichtbar sind (der Rest hinter "weitere anzeigen") und die Sortierung.

### Reiter Kalender (jeder iCal-Link)

Tagwerk liest einen Kalender über seine **geheime iCal-Adresse**. Du meldest dich nirgends an, und es wird nichts verändert. Du kannst bis zu fünf Kalender eintragen. Die Adresse endet meist auf `.ics`, `webcal://` ist ebenfalls erlaubt.

Wo du die Adresse findest:
- **Google Calendar:** Einstellungen, deinen Kalender wählen, **Kalender integrieren**, **Geheime Adresse im iCal-Format**.
- **Proton Calendar:** Einstellungen, **Kalender**, beim Kalender **Teilen**, dann bei **Mit jedem teilen, der den Link hat** einen Link erzeugen. Wichtig: Es muss der Link zum **Abonnieren in einer anderen App** sein (er endet auf `.ics`). Ein normaler Freigabelink funktioniert nicht.
- **Outlook, Nextcloud und andere:** Suche nach "iCal-Link", "ICS-Link" oder "Kalender abonnieren".

Beim Speichern fragt der Browser **einmal pro Server**, ob Tagwerk auf diese Adresse zugreifen darf. Das musst du erlauben, sonst kann der Browser den Kalender nicht laden. Der Zugriff gilt nur für die Server deiner Kalender-Links.

Darstellung:
- **Ganztägige Termine ausblenden** per Häkchen.
- **Detailgrad:** *Vollständig* zeigt Zeit, Titel, Ort, Beschreibung, Kalendername und einen Beitrittslink, *Normal* Zeit, Titel und Ort, *Kompakt* nur Zeit und Titel.

### Hauptaufgabe, Schnelleingabe und Stern

- **Hauptaufgabe:** Das Feld unter der Uhr. Was du eintippst, wird in Todoist im Eingang angelegt, heute fällig mit Priorität 1. Alternativ markierst du in der Aufgabenliste eine bestehende Aufgabe mit dem Stern, dann wird an ihr nichts verändert. Ein Klick auf den Kreis hakt sie ab. Am nächsten Tag fragt Tagwerk neu.
- **Schnelleingabe:** Das Feld über der Aufgabenliste versteht die natürliche Sprache von Todoist, zum Beispiel `Zahnarzt morgen 10 Uhr p1 #Privat`.

### Reiter Wetter

Schreibe bis zu drei Ortsnamen, zum Beispiel `Hamburg`. Beim Speichern wird der Ort gesucht. Findet er sich nicht, hilft ein genauerer Name wie `Frankfurt am Main`. Mit einem Häkchen schaltest du Sonnenaufgang und Sonnenuntergang ein oder aus. Das Wetter kommt von Open-Meteo, ohne Konto und ohne Schlüssel.

### Reiter Fokus und Sounds

**Planung:** Wähle, ob du die **Anzahl der Sessions** oder die **Gesamtzeit** festlegst. Dazu stellst du Sessionlänge, kurze Pause und optional eine lange Pause ein (nach jeder wievielten Session, 0 heißt nie). Unter den Feldern siehst du live, was daraus wird, zum Beispiel: `4 Sessions à 25 min, 3 Pausen, gesamt 1 h 55 min`.

Die Regeln dahinter:
- Pausen gibt es nur **zwischen** den Sessions. Der Plan endet nie mit einer Pause.
- Bei Gesamtzeit füllt Tagwerk so viele Sessions mit Pausen ein, wie hineinpassen. Die letzte Session wird so angepasst, dass die Summe genau stimmt.

Die Planung kannst du auch direkt im Fokus-Kasten oben links vor dem Start ändern.

**Sounds:** Für das Ende einer Session, einer Pause und des gesamten Fokuszeitraums wählst du je einen Klang oder **Aus**. Mit **Anhören** probierst du ihn aus. Dazu gibt es eine Lautstärke. Die Klänge spielen auch, wenn kein Tab offen ist.

**Ablauf:** Nächsten Abschnitt automatisch starten, Benachrichtigungen ein- oder ausschalten.

**Freedom:** Freedom hat keine Schnittstelle. Der Knopf öffnet nur die Freedom-Seite, auf der du deine Session startest. Du kannst die Adresse ändern.

### Reiter Musik (Spotify)

Die Einrichtung ist die aufwendigste, weil Spotify von jedem Nutzer eine eigene "App" verlangt.

Vorher wichtig:
- Du brauchst **Spotify Premium**.
- Spotify muss auf einem Gerät **geöffnet** sein. Tagwerk gibt nur Befehle und spielt die Musik nicht selbst ab.
- Spotify begrenzt solche privaten Apps auf wenige Nutzer. Für den Eigengebrauch ist das unproblematisch.

Schritte:
1. Gehe auf **developer.spotify.com/dashboard** und melde dich an.
2. Klicke auf **Create app**. Name und Beschreibung sind frei.
3. Kopiere in Tagwerk die **Redirect-URI** aus dem Reiter Musik. Sie sieht aus wie `https://abcdefgh.chromiumapp.org/`.
4. Füge sie bei Spotify im Feld **Redirect URIs** ein und klicke auf **Add**.
5. Hake bei den APIs **Web API** an und speichere.
6. Kopiere in den Spotify-Settings die **Client ID** und füge sie in Tagwerk ein.
7. Füge einen Playlist-Link ein (in Spotify: **Teilen**, **Link zur Playlist kopieren**).
8. Klicke auf **Verbinden** und erlaube den Zugriff.
9. Klicke auf **Speichern**.

Der kleine Player unten links zeigt dann, was läuft, und hat Zurück, Play und Pause und Weiter. Läuft nichts, erscheint **Playlist starten**. In den Einstellungen legst du fest, ob die Musik mit einer Fokus-Session startet und in Pausen pausiert.

> Die Redirect-URI hängt vom Ordner ab, aus dem du die Erweiterung geladen hast. Ändert sich der Ordner, ändert sich die Adresse und muss bei Spotify neu eingetragen werden.

### Reiter Notizen (Joplin)

Im Notiz-Kasten schreibst du einen Gedanken. Der Entwurf bleibt gespeichert, bis du ihn leerst. Die erste Zeile wird der Titel. Mit Joplin verbindest du das so:
1. Öffne Joplin am Computer, dann **Extras**, **Optionen**, **Web Clipper**, und schalte den Web-Clipper-Dienst ein.
2. Kopiere unter **Erweiterte Optionen** den **Autorisierungs-Token** in Tagwerk.
3. Klicke auf **Notizbücher laden** und wähle das Ziel.

Joplin muss laufen, wenn du eine Notiz sendest. Die Verbindung geht nur über deinen eigenen Computer (127.0.0.1). Die Synchronisation mit deinen anderen Geräten übernimmt Joplin.

### Reiter Countdown

Bis zu drei Einträge mit Name und Datum. Sie erscheinen unter der Uhr.

### Reiter Tastenkürzel

Klicke in ein Feld und drücke die gewünschte Taste. Standard: **F** Fokus starten oder pausieren, **T** Schnelleingabe, **N** Notiz, **H** Hauptaufgabe, **I** Statistik, **,** Einstellungen. Einzelne Tasten wirken nur, wenn du gerade nicht in ein Textfeld tippst. Browser-Kürzel wie Strg+T lassen sich nicht überschreiben.

### Reiter Hintergrund

**Eigenes Bild:** Wähle ein Bild von deinem Computer. Es wird verkleinert und nur in diesem Browser-Profil gespeichert. Export und Sync enthalten es nicht.

**Unsplash:**

1. Gehe auf **unsplash.com/developers**, melde dich an und lege mit **New Application** eine App an.
2. Kopiere den **Access Key** (nicht den Secret Key) in Tagwerk.
3. Optional ein Suchbegriff, zum Beispiel `mountains`. Englisch klappt am besten. Pro Tag wird ein Bild geholt.

### Reiter Daten und Sync

**Exportieren:** Speichert alle Einstellungen in einer Datei. Mit einem Passwort wird sie verschlüsselt (AES-256), sodass deine API-Schlüssel nicht lesbar in der Datei stehen. Ohne Passwort stehen sie im Klartext, davor warnt Tagwerk.

**Importieren:** Datei wählen. Ist sie verschlüsselt, fragt Tagwerk nach dem Passwort. Der Import ersetzt die aktuellen Einstellungen. Einstellungsdateien älterer Versionen werden automatisch umgewandelt, und Dateien neuerer Versionen werden so weit gelesen, wie es geht.

**Sync zwischen Browser-Profilen:** Wenn du mehrere Profile hast und überall dieselben Einstellungen willst, richtest du eine gemeinsame, immer verschlüsselte Sync-Datei ein.
1. Im ersten Profil: Passwort vergeben und **Neue Sync-Datei anlegen**. Lege sie in einen Ordner, den alle Profile erreichen (zum Beispiel Dokumente oder ein Cloud-Ordner).
2. In jedem weiteren Profil: dasselbe Passwort eingeben und **Vorhandene Datei wählen**.

Danach gleicht Tagwerk beim Öffnen und nach jedem Speichern ab. Die jüngere Änderung gewinnt. Nach einem Browserneustart braucht Tagwerk das Sync-Passwort einmal wieder, dann erscheint unten ein Hinweis. Nicht synchronisiert werden der Spotify-Login, der laufende Timer und Zwischenspeicher. Sie gehören zum jeweiligen Profil.

> **Wichtig für Brave:** Brave sperrt den Dateizugriff, den die Sync-Datei braucht, standardmäßig. Dann zeigt Tagwerk einen Hinweis. Du kannst in `brave://flags` die Option **File System Access API** aktivieren und Brave neu starten. Andernfalls bleibt der Weg über Export und Import. Der eingebaute Sync von Chrome funktioniert in Brave nicht für Erweiterungen.

**Zurücksetzen:** Löscht alle Einstellungen dieses Profils.

### Einführung

Beim allerersten Installieren öffnet sich automatisch eine Einführung. Sie fragt zuerst, ob du neu bist oder Einstellungen importieren möchtest, und führt dich dann durch Name, Todoist, Kalender, Wetter, Fokus und Extras. Jeder Schritt lässt sich überspringen. Du kannst sie im Reiter Allgemein jederzeit erneut öffnen.

### Update-Hinweis

Tagwerk fragt standardmäßig **einmal am Tag** bei GitHub nach einer neueren Version. Gibt es eine, erscheint unten ein Hinweis mit Link. Mit dem **×** blendest du ihn für diese Version aus. Die Erweiterung aktualisiert sich dadurch nicht selbst. Abschalten kannst du die Abfrage im Reiter Allgemein.

---

## So benutzt du es im Alltag

**Fokus starten:** Stelle oben links Sessions oder Gesamtzeit ein, kontrolliere die Vorschau und klicke auf **Start**. Der Kasten wird blau (Pause grün) und zeigt Restzeit, Session und Gesamtrest. Die Zeit steht auch im Tab-Titel. Mit **Pause**, **Weiter** und **Stopp** steuerst du den Ablauf. Eingeklappt zeigt die Kopfzeile weiterhin die Restzeit. Der Timer läuft auch weiter, wenn du den Tab schließt.

**Aufgaben abhaken:** Klick auf den Kreis. Die Farbe zeigt die Priorität. Hinter "weitere anzeigen" öffnet sich die komplette Liste mit eigener, dezenter Bildlaufleiste.

**Statistik:** Unter dem Fokus-Kasten öffnet **Statistik** die Übersicht. Gezählt werden nur Sessions, die bis zum Ende durchgelaufen sind. Die Daten bleiben in diesem Profil.

**Musik:** Siehe den Player unten links.

---

## Aktualisieren

1. Lade die neue Version als ZIP herunter und entpacke sie.
2. Ersetze die Dateien in deinem bisherigen Ordner durch die neuen. Der Ordner muss derselbe bleiben.
3. Öffne die Erweiterungsseite deines Browsers und klicke bei **Tagwerk** auf das Symbol zum **Neu laden**.

Deine Einstellungen bleiben dabei erhalten und werden bei Bedarf automatisch auf das neue Format umgestellt. Zur Sicherheit kannst du vorher exportieren.

**Bescheid bekommen:** Neben dem Hinweis in der Erweiterung kannst du dir auch Mails von GitHub schicken lassen. Klicke dazu auf der Projektseite oben auf **Watch**, dann auf **Custom** und setze das Häkchen bei **Releases**.

## Entfernen

1. Öffne die Erweiterungsseite deines Browsers.
2. Klicke bei **Tagwerk** auf **Entfernen**. Damit werden auch alle gespeicherten Einstellungen gelöscht.
3. Wenn du möchtest, kannst du die Zugänge vorsorglich ungültig machen: den Todoist-Token neu erzeugen, die geheime Kalenderadresse zurücksetzen und in den Spotify-Kontoeinstellungen unter **Apps** den Zugriff entfernen.

---

## Häufige Probleme

| Problem | Mögliche Lösung |
|---|---|
| Neuer Tab ist ganz normal und nicht Tagwerk | Prüfe auf der Erweiterungsseite, ob Tagwerk eingeschaltet ist. In Brave kann in den Einstellungen unter "Neuer Tab" eine andere Seite ausgewählt sein |
| "Todoist-Token ungültig" | Token neu kopieren und ohne Leerzeichen einfügen. Falls er in Todoist neu erzeugt wurde, den neuen verwenden |
| "Todoist nicht erreichbar" | Internetverbindung prüfen. Falls es weiter auftritt, hat Todoist eventuell seine Schnittstelle geändert |
| Hinweis "Zugriff fehlt" beim Kalender | Im Reiter Kalender erneut auf Speichern klicken und die Zugriffsfrage des Browsers erlauben |
| "Der Link liefert keinen Kalender" | Es ist nicht der iCal-Link. Bei Proton den Link zum Abonnieren in einer anderen App verwenden |
| Hinweis "Link ungültig oder abgelaufen" | Link beim Anbieter neu erzeugen und eintragen |
| Joplin: "nicht erreichbar" | Joplin starten, Web Clipper in den Joplin-Optionen einschalten, Port und Token prüfen |
| Tastenkürzel reagieren nicht | Klicke zuerst auf die Seite. In Textfeldern wirken einzelne Tasten nicht |
| Einstellungen lassen sich nicht synchronisieren | Brave: File System Access API in `brave://flags` aktivieren. Sonst Export und Import nutzen |
| Termine fehlen oder sind doppelt | Die Erweiterung zeigt nur den einen Kalender, dessen Link du eingetragen hast |
| Hintergrund bleibt dunkel | Unsplash Access Key prüfen. Unsplash erlaubt in der Demo-Stufe nur eine begrenzte Zahl an Abrufen pro Stunde |
| "Ort nicht gefunden" | Den Ortsnamen genauer oder auf Englisch schreiben |
| Spotify: "Kein aktives Spotify-Gerät" | Spotify auf einem Gerät öffnen und kurz irgendein Lied abspielen, dann erneut versuchen |
| Spotify: "Premium nötig oder Zugriff eingeschränkt" | Spotify Premium wird gebraucht. Außerdem muss dein Konto in der Spotify-App als Nutzer eingetragen sein, falls du die App nicht selbst angelegt hast |
| Spotify-Login schlägt fehl | Prüfe, dass die Redirect-URI aus der Erweiterung exakt in Spotify eingetragen ist, auch mit dem Schrägstrich am Ende |
| Der Update-Hinweis erscheint nicht | Er erscheint nur, wenn das Projekt öffentlich ist und auf GitHub eine neuere Version als **Release** veröffentlicht wurde. Außerdem wird nur einmal am Tag geprüft. Nach einer Abschaltung in den Einstellungen erscheint er gar nicht |
| Keine Benachrichtigung am Ende der Phase | Erlaube in den Einstellungen deines Betriebssystems Benachrichtigungen für den Browser |
| Nach dem Verschieben des Ordners geht nichts mehr | Die Erweiterung entfernen und den Ordner am neuen Ort neu laden |

---

## Datenschutz und Sicherheit

Es gibt **keinen Server von mir**. Die Erweiterung läuft komplett in deinem Browser. Es werden keine Daten an mich oder an Dritte gesendet, außer an die Dienste, die du selbst einrichtest, und die tägliche Update-Abfrage bei GitHub, die du abschalten kannst.

### Wohin gehen welche Daten?

| Dienst | Was dorthin gesendet wird | Wann |
|---|---|---|
| Todoist | Dein API-Token, Abfrage deiner Aufgaben, Meldung "Aufgabe erledigt" | Bei jedem neuen Tab und beim Abhaken |
| Dein Kalenderanbieter | Die geheime iCal-Adresse, dein ganzer Kalender wird geladen | Pro Kalender höchstens alle 10 Minuten |
| Open-Meteo | Ortsnamen und Koordinaten deiner Orte | Höchstens alle 15 Minuten pro Ort |
| Joplin (auf deinem Computer) | Deine Notiz und der Joplin-Token, nur an `127.0.0.1` | Nur beim Klick auf In Joplin speichern und beim Laden der Notizbücher |
| Unsplash | Dein Access Key und der Suchbegriff | Einmal am Tag |
| Spotify | Dein Login-Token, Befehle wie "spiele diese Playlist" und die Abfrage, was gerade läuft (alle paar Sekunden, nur solange ein Tab sichtbar ist). Die Cover-Bilder lädt dein Browser von Spotify | Bei sichtbarem Tab mit Player, bei Fokus-Phasen oder Klick |
| GitHub | Eine anonyme Abfrage nach der neuesten Release-Nummer, ohne Konto und ohne Token | Höchstens einmal am Tag, abschaltbar |

Außerdem sehen all diese Dienste beim Abruf deine **IP-Adresse**, wie bei jeder Website.

### Wo werden meine Zugangsdaten gespeichert?

Im laufenden Betrieb liegt alles im lokalen Speicher der Erweiterung in deinem Browser, **unverschlüsselt**. Verschlüsselt werden nur Dateien, die du mit Passwort exportierst oder die Sync-Datei. Dazu gehören dein Todoist-Token, die Kalenderadresse, der Unsplash-Key und das Spotify-Token. Das bedeutet:

- Wer Zugriff auf dein Browser-Profil hat, etwa durch Schadsoftware auf deinem Computer, kann sie auslesen.
- Eine Festplattenverschlüsselung und ein gesperrter Computer schützen dich dagegen.
- Nutze die Erweiterung nicht auf fremden oder geteilten Computern.
- Im Zwischenspeicher liegt außerdem für bis zu zehn Minuten der Inhalt deines Kalenders.

### Wofür braucht die Erweiterung welche Berechtigungen?

| Berechtigung | Wofür |
|---|---|
| Speicher (`storage`) | Einstellungen und Zwischenspeicher |
| Wecker (`alarms`) | Der Fokus-Timer läuft auch bei geschlossenem Tab weiter |
| Benachrichtigungen (`notifications`) | Meldung am Ende einer Phase |
| Identität (`identity`) | Spotify-Login über das Browserfenster |
| Zugriff auf `127.0.0.1` und `localhost` | Nur für Joplin auf deinem eigenen Computer |
| Offscreen-Dokument (`offscreen`) | Spielt die Klänge ab, auch wenn kein Tab offen ist |
| Optionaler Zugriff auf deine Kalender-Server | Wird erst beim Speichern eines Kalenders angefragt und gilt nur für die Server deiner Links. Technisch lässt der Browser Erweiterungen dafür auch beliebige Adressen anfragen, Tagwerk fragt aber nur nach den eingetragenen |
| Zugriff auf `api.todoist.com`, `api.open-meteo.com`, `geocoding-api.open-meteo.com`, `api.unsplash.com`, `accounts.spotify.com`, `api.spotify.com`, `api.github.com` | Die oben aufgeführten Dienste |

Die Erweiterung hat **keinen** Zugriff auf deine anderen Tabs, deinen Verlauf oder die Inhalte anderer Webseiten. Sie lädt außerdem keinen Programmcode aus dem Internet nach.

### Was du tun kannst

- Gib die Zugänge nur dann ein, wenn du den Code oder mir vertraust. Du kannst jederzeit nachlesen, was die Dateien tun.
- Wenn du dir unsicher bist, richte nur die Funktionen ein, die du wirklich nutzt.
- Setze Zugänge zurück, wenn du den Verdacht hast, dass sie in falsche Hände geraten sind. Todoist-Token neu erzeugen, geheime Kalenderadresse zurücksetzen, Spotify-Zugriff in den Kontoeinstellungen entziehen.

---

## Bekannte Einschränkungen

- Bis zu fünf Kalender, aber nur Termine des heutigen Tages, kein Zeitraum.
- Sehr komplexe Terminserien mit ungewöhnlichen Regeln werden eventuell falsch angezeigt.
- Wetter nur in Grad Celsius.
- Spotify funktioniert nur mit Premium und braucht ein geöffnetes Spotify auf einem Gerät.
- Die Sync-Datei braucht den Dateizugriff des Browsers, den Brave standardmäßig sperrt.
- Timer-Stand, Spotify-Login, Statistik und eigenes Hintergrundbild sind pro Browser-Profil getrennt.
- Joplin funktioniert nur, wenn Joplin am selben Computer läuft und der Web Clipper eingeschaltet ist.
- Der Update-Hinweis informiert nur, er installiert nichts.
- Freedom kann nicht automatisch gestartet werden, weil Freedom keine Schnittstelle dafür anbietet.
- Todoist und Spotify können ihre Schnittstellen ändern. Dann kann es sein, dass Funktionen nicht mehr gehen, ohne dass ich es mitbekomme.
- Keine Übersetzung. Die Oberfläche ist auf Deutsch.

---

## Für Neugierige: Aufbau der Dateien

| Datei | Aufgabe |
|---|---|
| `manifest.json` | Steckbrief der Erweiterung mit Name, Version und Berechtigungen |
| `newtab.html`, `newtab.css` | Aussehen der Neuer-Tab-Seite |
| `core.js`, `app.js` | Gemeinsame Helfer, Start und Einklappen |
| `clock.js`, `tasks.js`, `events.js`, `weather.js`, `bg.js` | Uhr, Aufgaben, Termine, Wetter und Hintergrundbild |
| `focus.js`, `plan.js` | Fokus-Kasten und die Berechnung des Plans |
| `background.js` | Der eigentliche Timer, der auch bei geschlossenem Tab weiterläuft |
| `sounds.js`, `offscreen.html`, `offscreen.js` | Klänge |
| `spotify.js`, `player.js` | Spotify-Login, Steuerung und Minispieler |
| `themes.js` | Farbthemen, Schriften und Stil-Vorlagen |
| `settings-core.js`, `settings-ui.js` | Aufbau, Prüfung und Umwandlung der Einstellungen sowie der Einstellungsdialog |
| `maintask.js`, `qa.js`, `notes.js`, `countdown.js`, `stats.js`, `shortcuts.js` | Hauptaufgabe, Schnelleingabe, Notiz und Joplin, Countdown, Statistik, Tastenkürzel |
| `onboarding.html`, `onboarding.js`, `onboarding.css` | Einführung beim ersten Start |
| `vault.js`, `sync.js` | Verschlüsselter Export und Import sowie die Sync-Datei |
| `update.js` | Prüft einmal am Tag, ob es auf GitHub eine neuere Version gibt. Wer das Projekt forkt, trägt oben in der Datei sein eigenes Repository ein |
| `ical.js` | Liest die Kalenderdatei und sucht die heutigen Termine heraus |
| `icon48.png`, `icon128.png` | Symbole |
| `CHANGELOG.md` | Liste der Versionen |

Es gibt keinen Build-Schritt und keine fremden Bibliotheken.

---

## Lizenz und Dank

Der Code steht unter der [MIT-Lizenz](LICENSE). Du darfst ihn frei nutzen, verändern und weitergeben, auch wenn ich dafür keine Haftung übernehme.

Danke an:
- [Open-Meteo](https://open-meteo.com) für die freie Wetterschnittstelle
- [Unsplash](https://unsplash.com) und die Fotografinnen und Fotografen für die Bilder
- Claude von Anthropic für die Hilfe beim Schreiben des Codes
