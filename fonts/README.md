# Schrift: DM Sans

Tagwerk nutzt DM Sans, die Schrift aus dem Logo. Sie wird nur aus diesem Ordner geladen, nie aus dem Internet. Ist DM Sans auf dem Computer installiert, nimmt Tagwerk die installierte Version.

Erwartete Dateien (variable Schrift, alle Stärken in einer Datei):

| Datei | Inhalt |
|---|---|
| `DMSans.woff2` oder `DMSans.ttf` | DM Sans, aufrecht |
| `DMSans-Italic.woff2` oder `DMSans-Italic.ttf` | DM Sans, kursiv (optional) |
| `OFL.txt` | Lizenztext (SIL Open Font License 1.1), muss mitgeliefert werden |

Fehlen die Dateien, zeigt Tagwerk die Systemschrift.

Herkunft der beiliegenden Dateien: Paket `@fontsource-variable/dm-sans` 5.3.0 (Fontsource, über jsDelivr), Zeichensatz Latein mit allen Stärken von 100 bis 1000. Deutsche Umlaute und ß sind enthalten, kyrillische oder griechische Zeichen nicht. Diese zeigt der Browser dann in der Systemschrift.
