# Testergebnisse

Stand 25.12.2026, Version 0.10.0, Brave (Chromium 159) unter Windows, headless mit eigenem Profil. Die Dienste waren simuliert, dazu kommen die Tests von Hand weiter unten. `tests/index.html`: alle 45 Tests bestanden.

## Update (Ticket 5)

Einstellungen in der alten Version gespeichert, Dateien im selben Ordner ersetzt, Browser neu gestartet und verglichen.

| Von | Ergebnis |
|---|---|
| 0.9.0 | Einstellungen, Statistik, Hauptaufgabe, eigenes Bild und laufender Timer bleiben erhalten. Elemente auf „Versteckt“ sind danach ausgeschaltet (gewollt) |
| 0.8.0 und 0.7.0 | **Nichts wird übernommen.** Seit 0.9.0 hat Tagwerk eine feste Erweiterungs-ID, für den Browser ist es damit eine neue Erweiterung. Ein Export der alten Version lässt sich vollständig einlesen |

## Ausfälle (Ticket 6)

| Fall | Ergebnis |
|---|---|
| Offline | Uhr, Timer und Hauptaufgabe funktionieren. Termine und Wetter zeigen den letzten Stand mit Uhrzeit, Aufgaben melden den Ausfall |
| Todoist-Zugang abgelaufen (401) | Meldung bei den Aufgaben, alles andere normal |
| Kalender liefert kein iCal oder 404 | Meldung mit Kalendername, andere Kalender bleiben sichtbar |
| Ein Dienst antwortet nicht | Die anderen Bereiche laden sofort, nach 15 Sekunden gilt der Dienst als nicht erreichbar |
| Abhaken schlägt fehl | Meldung, auch im Fokusmodus. Die Aufgabe bleibt offen |

## Fokuszeit und mehrere Tabs (Tickets 3 und 4)

| Fall | Ergebnis |
|---|---|
| Browser-Neustart vor oder nach dem geplanten Ende | Die Session läuft bis zur geplanten Endzeit weiter oder wird genau einmal gezählt |
| Session endet im Standby (simuliert) | Zählt einmal, am Tag des geplanten Endes. Die Pause beginnt beim Aufwachen |
| Zwei Tabs | Timer und Hauptaufgabe sind gleich, gleichzeitige Klicks zählen nicht doppelt |

## Tests von Hand

Leon hat in Brave den echten Standby und die Nutzung mit echten Konten getestet, beides ohne Auffälligkeiten.

## Einschränkungen

- Aufgaben werden nicht dauerhaft zwischengespeichert. Ein neuer Tab ohne Netz zeigt deshalb keine Liste. In einem offenen Tab bleibt sie mit Uhrzeit stehen.
- Der letzte Stand gilt bei Kalendern höchstens sieben Tage, beim Wetter höchstens sechs Stunden.
- Netzausfall, abgelaufener Zugang und fehlerhafte Kalender sind nur simuliert geprüft.
