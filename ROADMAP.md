# Tagwerk – Roadmap

Tagwerk bleibt zuerst eine Neuer-Tab-Seite. Alle Kernfunktionen müssen im Browser ohne Desktop-Software funktionieren. Der spätere Windows-Companion soll denselben Stil und wenige ausgewählte Informationen zeigen. Die Technik ist offen.

## Jetzt · Browser stabilisieren

- [ ] Vor jeder Veröffentlichung die vorhandene Testsuite unter `tests/index.html` ausführen. Für reproduzierbare Fehler nach Möglichkeit einen Regressionstest ergänzen.
- [ ] In Brave mit mehreren Tabs, nach Standby und nach einem Neustart prüfen, ob Fokuszeit und Hauptaufgabe konsistent bleiben und Sessions nur einmal zählen.
- [ ] Offlinebetrieb, abgelaufene Zugänge und einzelne fehlerhafte Kalender testen. Andere Bereiche sollen benutzbar bleiben. Veraltete Daten kennzeichnen.
- [ ] Beim Update prüfen, ob Einstellungen erhalten bleiben. Bekannte Einschränkungen und Testergebnisse dokumentieren.

**Ziel für den nächsten Schritt** — Die Tests bestehen, die Kernabläufe funktionieren in Brave und es gibt keine bekannten offenen Fehler mit Datenverlust oder doppelten Aufgaben bzw. Sessions.

## Danach · Browser weiterentwickeln

- [ ] Anhand der täglichen Nutzung die größten Reibungspunkte bei Hauptaufgabe, Tagesplanung und Fokusmodus priorisieren und beheben.
- [ ] Bei Änderungen am Design gemeinsame Farben, Schriftgrößen und Abstände in CSS-Variablen bündeln. Keine Desktop-Abhängigkeit einführen.

## Später · Desktop-Prototyp

Zuerst mit Beispieldaten testen. Tagesbild, Typografie, Uhr und Hauptaufgabe reichen für den Vergleich. Lesbarkeit, Verhalten bei Win+D, Skalierung, mehrere Monitore, Leerlaufverbrauch und Installationsaufwand prüfen.

| Ansatz | Wann er sich lohnt | Was zu prüfen ist |
| --- | --- | --- |
| Generiertes Hintergrundbild | Tagesbild und statisches Design genügen | Bildwechsel und Zuschnitt. Keine laufende Uhr |
| Lively Wallpaper mit eigener HTML-Seite | Ein zusammenhängendes Layout soll das Browserdesign spiegeln | Wiederverwendung von CSS, Pausieren und Wiederaufnahme |
| Rainmeter | Frei platzierbare Widgets sind wichtig | Aufwand für einen zweiten Satz Layouts und Schriften |
| Eigene Windows-App | Die anderen Ansätze scheitern an konkreten Anforderungen | Desktop-Einbindung, Installation, Updates und Wartung |

**Erster Versuch** — Für eine dynamische Ansicht zuerst Lively testen. Wenn die statische Variante genügt, dort aufhören. Erst nach dem Vergleich eine Technik festlegen.

## Optional · Gemeinsamer Tagesstand

- [ ] Zuerst dasselbe Tagesbild samt Bildnachweis und die Hauptaufgabe anzeigen. Danach bei Bedarf nächsten Termin, Wetter und Fokus-Endzeit ergänzen.
- [ ] Der Browser verwaltet Aufgaben, Einstellungen und Sessions. Der Desktop liest nur freigegebene Anzeigedaten. Keine API-Schlüssel oder privaten Kalenderlinks exportieren.
- [ ] Lokale Übergabe separat prüfen, etwa über Native Messaging mit installiertem Hilfsprogramm. Wo möglich vorhandene Datenwege nutzen. Bei geschlossenem Browser den letzten Stand kennzeichnen und abgelaufene Angaben ausblenden.
- [ ] Persönliche Inhalte standardmäßig ausblenden, bis sie für den Desktop freigegeben sind.

Vollständige Aufgabenverwaltung, Kalenderansicht, Fokusplanung, Statistiken und Atempause bleiben im Browser.
