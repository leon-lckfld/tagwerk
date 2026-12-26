# Roadmap

Tagwerk bleibt zuerst eine Neuer-Tab-Seite. Alle Kernfunktionen müssen im Browser ohne weitere Software funktionieren.

## Jetzt

- [ ] Veröffentlichung im Chrome Web Store
- [ ] Reibungspunkte aus der täglichen Nutzung bei Aufgabe des Tages, Tageslinie und Fokusmodus beheben

## Später: Tagwerk auf dem Desktop

Eine Ansicht für den Windows-Desktop im selben Stil, mit Uhr, Tagesbild und Aufgabe des Tages. Zuerst mit Beispieldaten vergleichen:

| Ansatz | Wann er sich lohnt |
| --- | --- |
| Generiertes Hintergrundbild | Ein statisches Bild ohne laufende Uhr genügt |
| Lively Wallpaper mit eigener HTML-Seite | Die Ansicht soll das Browserdesign spiegeln |
| Rainmeter | Frei platzierbare Widgets sind wichtig |
| Eigene Windows-App | Die anderen Ansätze reichen nicht |

Der Browser verwaltet weiterhin Aufgaben, Einstellungen und Sessions. Der Desktop bekommt nur freigegebene Anzeigedaten, keine Zugänge und keine Kalenderlinks.

## Für jede Version

Vor der Veröffentlichung `tests/index.html` ausführen und für behobene Fehler nach Möglichkeit einen Test ergänzen. Ergebnisse stehen in [tests/ergebnisse.md](tests/ergebnisse.md).
