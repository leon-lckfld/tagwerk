# Änderungsprotokoll

## 0.11.0
- **Wichtig beim Update:** Vorher die Einstellungen exportieren und danach importieren. Tagwerk hat jetzt dieselbe Erweiterungs-ID wie im Chrome Web Store, der Browser übernimmt die alten Daten deshalb nicht. Die Fokus-Statistik bleibt nur mit einem verbundenen Tagwerk-Ordner erhalten
- Neue Oberfläche: Uhr und Aufgabe des Tages groß in der Mitte, Countdowns oben links, Wetter oben rechts und immer ein Hintergrundbild. Ohne Unsplash zeigt Tagwerk ein mitgeliefertes Bild
- Tageslinie am unteren Rand mit der aktuellen Uhrzeit, deinen Terminen und den geplanten Fokus-Sessions. Sie ersetzt den Termin-Kasten. Ein Klick auf einen Termin zeigt die Einzelheiten
- Aufgaben und Fokus-Timer sind zugeklappt und öffnen sich per Knopf unten links und unten rechts
- Fokusmodus und Statistik im selben Stil. Erledigte Tagesaufgaben stehen jetzt in der Statistik beim jeweiligen Tag, der nächste Termin auf der Tageslinie
- Einstellungen als Leiste am rechten Rand mit fünf Bereichen. Änderungen gelten sofort. Beim Update bleiben Zugänge, Kalender, Orte, Countdowns und Zeiten erhalten
- Neu: sechs Akzentfarben, Regler zum Abdunkeln, Beginn und Ende der Tageslinie. Helle Bilder werden von selbst stärker abgedunkelt
- Entfernt: Farbthemen, Stil-Vorlagen, einfarbiger Hintergrund, drei Schriftarten, Detailgrad der Termine, Zahl der sichtbaren Aufgaben, Projektnamen und die Schalter für Schnelleingabe, Datum, Uhr, Hauptaufgabe, Countdowns und Wetter
- Das Passwort des Tagwerk-Ordners bleibt über den Browserneustart gemerkt, bis du den Ordner trennst
- Kalender werden alle 30 Sekunden geladen statt höchstens alle 10 Minuten
- Behoben: „Alles zurücksetzen“ trennt jetzt auch den Tagwerk-Ordner, sonst kamen die Einstellungen von dort zurück
- Alle Daten liegen jetzt verschlüsselt im Browser (AES-256).
- Vor dem ersten Laden erklärt Tagwerk den Umgang mit deinen Daten und fragt nach deiner Zustimmung, nach dem Update auch einmal bei bestehender Einrichtung
- Kalender nur noch über `https`. Alte Links mit `http` werden gemeldet
- Entfernt: Update-Hinweis und die tägliche Abfrage bei GitHub
- „Alle offenen Aufgaben“ entfällt. Wer es nutzte, hat danach alle Zeiträume ausgewählt

## 0.10.0
- **Wichtig beim Update von 0.8 oder älter:** Vorher die Einstellungen exportieren. Seit 0.9.0 hat Tagwerk eine feste Erweiterungs-ID, der Browser übernimmt die alten Daten deshalb nicht
- Behoben: Antwortete ein Dienst nicht, blieben auch Timer, Hauptaufgabe und alle folgenden Bereiche leer. Jetzt lädt jeder Bereich für sich, nach 15 Sekunden gilt ein Dienst als nicht erreichbar
- Bei einem Ausfall zeigen Termine und Wetter den letzten Stand mit Uhrzeit, die Aufgabenliste im offenen Tab ebenso
- Wetter aktualisiert sich auch in offenen Tabs. Ist das Netz zurück, lädt Tagwerk sofort neu
- Behoben: Misslungenes Abhaken wurde im Fokusmodus nicht gemeldet
- Behoben: Ein neuer Tab ohne Netz unterdrückte den Update-Hinweis für einen Tag
- Behoben: Nach einem Browser-Neustart blieb eine laufende Fokus-Session bei 00:00 stehen und wurde nicht gezählt. Nach Standby zählt sie jetzt zu ihrer geplanten Endzeit, auch über Mitternacht
- Behoben: Beenden genau beim Phasenwechsel startete den Timer wieder, ein zweites Start in einem anderen Tab setzte ihn zurück
- Behoben: Die Hauptaufgabe wird in allen offenen Tabs sofort übernommen und am nächsten Tag auch in offenen Tabs neu abgefragt
- Spotify ist komplett entfernt: Karte, Leiste im Fokusmodus, Reiter Musik, Fokus-Playlist und die Rechte `identity`, `api.spotify.com` und `accounts.spotify.com`
- Notizen sind komplett entfernt: Notiz-Kasten, Markdown-Vorschau, Joplin, Obsidian, Reiter Notizen, Tastenkürzel N und der Zugriff auf `127.0.0.1` und `localhost`
- Gespeicherte Spotify-Anmeldung und Notiz-Entwurf werden beim Update gelöscht
- Elemente werden wieder nur in den Einstellungen (Allgemein) ein- und ausgeschaltet. Die Symbole am Bildschirmrand entfallen. Was bisher auf „Versteckt“ stand, ist jetzt ausgeschaltet
- Wetter ohne Rahmen fest oben rechts in der Ecke, rechtsbündig und mit den Orten untereinander, damit es wie ein Teil des Hintergrunds wirkt. In schmalen Fenstern nur aktuelles Wetter, ohne Ausblick

## 0.9.0
- Die Seite scrollt nicht mehr. Was nicht passt, scrollt innerhalb seiner Karte, auch im Fokusmodus
- Elemente lassen sich verstecken: Sie liegen dann als Symbol an ihrem festen Platz am Bildschirmrand (Timer oben links, Spotify links, Aufgaben unten links, Notiz unten Mitte, Termine unten rechts, Wetter oben rechts, Countdowns rechts) und erscheinen per Klick direkt daneben (Esc blendet alles aus). Ein Symbol gibt es, sobald das Element eingerichtet ist. In den Einstellungen wählst du je Element Eingeblendet, Versteckt oder Deaktiviert. Standardmäßig sind nur Uhr und Hauptaufgabe eingeblendet
- Einklappen entfällt, Ein- und Ausblenden übernimmt die Symbolleiste
- Begrüßung steht jetzt unter der Uhr und wechselt je nach Tageszeit (Moin, Mahlzeit, Schönen Nachmittag, Noch wach? …). Dabei behoben: Die Stunde wurde falsch gelesen, deshalb hieß es bisher immer „Guten Abend“
- Spotify als Karte mit deinen Playlists zum Antippen, Zufallswiedergabe und Fokus-Playlist per Zielscheiben-Symbol. Ohne aktives Gerät nimmt Tagwerk das erste verfügbare. Für die Playlists einmal neu verbinden
- Feste Erweiterungs-ID: Die Spotify-Redirect-URI bleibt bei Updates gleich (einmalig nach dem Update auf 0.9 neu eintragen)
- Knöpfe mit Symbolen statt Text (Timer, Spotify, Fokusmodus, Statistik, Freedom, Atempause)
- Kalender: lange Links und Beschreibungen brechen um und ragen nicht mehr aus der Karte
- Einstellungen springen nach einer Änderung (z. B. Farbthema) nicht mehr nach oben
- Fokusmodus: nichts wird mehr oben abgeschnitten, Ring und Liste passen sich der Fensterhöhe an

## 0.8.0
- Fokusmodus: Beim Start einer Session wechselt die Seite in eine ruhige Ansicht mit großem Ring-Timer, Aufgabe, Tagesbilanz, nächstem Termin und Spotify
- Aufgabe festhalten: Während einer Session erst nach dem Abhaken eine neue wählen, Auswahl aus Todoist direkt im Fokusmodus
- Atempause (standardmäßig aus): auf Knopfdruck oder als Vorschlag nach jeder Session
- Notizen in Markdown mit Vorschau, Speichern nach Obsidian (in einen Ordner schreiben oder per Link) zusätzlich zu Joplin
- Tagwerk-Ordner: Einstellungen und Fokus-Statistik verschlüsselt in einem Ordner auf dem Computer, ersetzt die einzelne Sync-Datei. Einführung kann direkt aus diesem Ordner einrichten
- Neues Raster ohne Überlappung: Fokus links, Mitte, Wetter rechts oder über der Uhr. Abgeschaltete Elemente machen Platz, bei schmalen Fenstern rutscht alles untereinander
- Spotify als schmale Leiste oben in der Mitte, nur sichtbar, solange etwas läuft. Playlist-Start im Fokus-Kasten, Verbinden in den Einstellungen
- Wetter wieder kompakt und nebeneinander: auf sehr breiten Bildschirmen oben rechts, sonst als Leiste über der Uhr
- Notiz bleibt einzeilig und öffnet sich erst beim Hineinklicken
- Hintergrund wählbar: Farbthema, eigene Farbe (Palette, HEX, RGB, HSL, Farbnamen), Tagesbild oder eigenes Bild, mit Live-Vorschau
- Farbthemen und Stil-Vorlagen stellen den Hintergrund mit um. Fußball zeigt ein Spielfeld, Minimal ist weiß
- Sport-Schrift nur noch für Uhr und Überschriften, Texte und Einstellungen bleiben lesbar
- Erledigte Aufgaben des Tages werden lokal für die Tagesbilanz gezählt
- Neues Logo und App-Symbol (Erweiterung, Tab, Einführung), im Tab steht jetzt „Tagwerk“
- DM Sans, die Schrift aus dem Logo, ist die Standardschrift. Sie liegt der Erweiterung bei und wird nicht aus dem Internet geladen
- Tagwerk-Ordner schneller: Der Schlüssel aus dem Passwort wird nur einmal pro Browsersitzung berechnet statt bei jedem neuen Tab mehrfach. Beim Tab-Wechsel wird höchstens einmal pro Minute abgeglichen
- Das Ordner-Passwort wird in einem eigenen Dialog mit verdeckter Eingabe abgefragt. Passt ein gespeichertes Passwort nicht, fragt Tagwerk jetzt nach einem neuen
- Spotify wird nur noch alle 30 Sekunden abgefragt, solange nichts läuft (bei laufender Musik weiter alle 5 Sekunden). Beim Start einer Fokus-Session fragt Tagwerk gleich nach
- Automatische Tests im Browser (tests/index.html) für Einstellungen, Verschlüsselung, Markdown, Fokus-Plan, Kalender, Aufgabenfilter, Farben und Versionsvergleich
- Intern aufgeräumt: Verschlüsselung an einer Stelle, Timer und Listener zentral in core.js, Stylesheet nach Bereichen gegliedert, Einstellungsdialog in Reiter-Dateien (settings/) aufgeteilt, Aufgabenlogik getrennt (tasks-logic.js)

## 0.7.0
- Acht Farbthemen und ein frei einstellbares eigenes Thema
- Fünf Schriftarten (nur Systemschriften)
- Sechs Stil-Vorlagen: Alles drin, Hacker, Clean Girl, Fußball, Minimalist, Fokus pur
- Stil-Auswahl in der Einführung

## 0.6.0
- Einführung beim ersten Start (neu einrichten oder Einstellungen importieren)
- Hauptaufgabe des Tages: selbst eintippen (Todoist, heute, Priorität 1) oder mit dem Stern markieren
- Todoist-Schnelleingabe
- Notiz-Kasten mit Versand an Joplin über den Web Clipper
- Countdowns (bis zu drei)
- Fokus-Statistik
- Sonnenauf- und -untergang beim Wetter, abschaltbar
- Frei belegbare Tastenkürzel
- Eigenes Hintergrundbild hochladen

## 0.5.0
- Einstellungen in Reiter aufgeteilt, Darstellung des Dialogs repariert
- Kalender: beliebige iCal-Links (auch Proton), bis zu fünf Kalender, ganztägige Termine ausblendbar, drei Detailgrade
- Fokus: Planung nach Anzahl der Sessions oder Gesamtzeit mit Vorschau, Pausen nur zwischen den Sessions, Timer oben links und hervorgehoben
- Sounds für Session, Pause und Ende des Fokuszeitraums, auch ohne offenen Tab
- Spotify-Minispieler im Tab
- Aufgaben: Filter nach Priorität, Fälligkeit und Projekten, schlankere Liste
- Uhr: Zeitzone wählbar, bis zu drei Weltuhren
- Elemente abschaltbar und auf der Startseite einklappbar
- Einstellungen als Datei exportieren und importieren, optional mit Passwort (AES-256)
- Optionale Sync-Datei zwischen Browser-Profilen
- Einstellungsformat mit Versionsnummer, ältere Stände werden automatisch umgewandelt

## 0.4.0
- Update-Hinweis: Einmal am Tag wird bei GitHub nach einer neueren Version gesucht, unten erscheint dann ein Hinweis mit Link zur Release-Seite
- Die Prüfung lässt sich in den Einstellungen abschalten

## 0.3.0
- Fokus-Modus mit konfigurierbarem Pomodoro-Timer (Fokus, Pause, lange Pause, Runden)
- Desktop-Benachrichtigung am Ende jeder Phase
- Knopf zum Öffnen von Freedom
- Spotify: Playlist startet beim Fokus-Beginn und pausiert in Pausen
- Unsplash: Download-Meldung gemäß API-Richtlinien

## 0.2.0
- Wetter für bis zu drei Orte (Open-Meteo)
- Termine des Tages aus Google Calendar über die geheime iCal-Adresse (nur lesend)

## 0.1.0
- Neuer Tab mit Uhr, Begrüßung, Tagesbild von Unsplash und Todoist-Aufgaben
