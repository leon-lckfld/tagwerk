# Datenschutzerklärung für Tagwerk

Stand: 26. Dezember 2026, gilt ab Version 0.11.0

*[English version below](#privacy-policy-for-tagwerk)*

## Kurz gesagt

Tagwerk ist eine Browser-Erweiterung für den neuen Tab. Sie hat keinen eigenen Server, keine Werbung und keine Analyse- oder Tracking-Dienste. Deine Daten liegen in deinem Browser und gehen nur an die Dienste, die du selbst einrichtest. Der Entwickler erhält sie nicht.

## Verantwortlich

Leon Lieckfeld  
tagwerk.app@pm.me

## Welche Daten Tagwerk auf deinem Gerät speichert

- **Einstellungen:** dein Name für die Begrüßung, Orte für das Wetter, Countdowns, Aussehen, Tastenkürzel und Timer
- **Zugänge:** dein Todoist-Token, deine Kalenderlinks und dein Unsplash-Schlüssel
- **Aufgabe des Tages und erledigte Aufgaben:** Titel der in Tagwerk erledigten Aufgaben für bis zu 60 Tage mit Einträgen
- **Fokus-Timer und Statistik:** Zahl und Dauer deiner Sessions für bis zu 400 Tage mit Einträgen
- **Zwischenspeicher:** Inhalt deiner Kalender, Wetter, Namen deiner Todoist-Projekte und Angaben zum Tagesbild
- **Eigenes Hintergrundbild**, falls du eines auswählst

Diese Daten dienen nur dazu, deine Startseite anzuzeigen. Sie liegen verschlüsselt (AES-256-GCM) im lokalen Speicher der Erweiterung. Der Schlüssel liegt in deinem Browserprofil. Wer Zugriff auf das ganze Profil hat, kann die Daten deshalb unter Umständen trotzdem lesen. Nur der Zeitpunkt deiner Zustimmung ist nicht verschlüsselt.

## An welche Dienste Daten gehen

Tagwerk verbindet sich direkt und verschlüsselt mit diesen Diensten, jeweils nur, wenn du sie einrichtest:

| Dienst | Übertragene Daten | Zweck |
|---|---|---|
| [Todoist](https://todoist.com/privacy) | API-Token, Filter für deine Aufgaben, neue und erledigte Aufgaben | Aufgaben anzeigen, anlegen und abhaken |
| Dein Kalenderanbieter | Dein iCal-Link, der ganze Kalender wird geladen | Termine von heute anzeigen |
| [Open-Meteo](https://open-meteo.com/en/terms) | Eingegebene Ortsnamen und deren Koordinaten | Ort finden und Wetter anzeigen |
| [Unsplash](https://unsplash.com/privacy) | Zugangsschlüssel, Suchbegriff und die Meldung, dass ein Foto verwendet wird | Tagesbild laden |

Jeder dieser Dienste sieht beim Abruf auch deine IP-Adresse und übliche technische Angaben deines Browsers. Für die weitere Verarbeitung gelten die Datenschutzbestimmungen des jeweiligen Dienstes. Je nach Anbieter können Daten auch außerhalb der EU verarbeitet werden.

Tagwerk ermittelt deinen Standort nicht. Es nutzt nur die Orte, die du einträgst.

Der Freedom-Knopf öffnet nur die eingestellte Webseite. Tagwerk übergibt dabei keine Daten aus der Erweiterung.

## Export und Tagwerk-Ordner

Du kannst deine Einstellungen als Datei speichern. Mit Passwort wird die Datei verschlüsselt (AES-256-GCM), ohne Passwort stehen deine Zugänge lesbar darin.

Verbindest du einen Tagwerk-Ordner, legt Tagwerk Einstellungen und Statistik samt den Titeln erledigter Aufgaben dort verschlüsselt ab. Das Passwort merkt sich Tagwerk verschlüsselt in deinem Browser-Profil, bis du den Ordner trennst oder alles zurücksetzt. Liegt der Ordner in einem Cloud-Speicher, überträgt dessen Anbieter die verschlüsselten Dateien.

## Was Tagwerk nicht tut

- Es liest keine besuchten Webseiten und keinen Browserverlauf.
- Es verkauft keine Daten und gibt sie nicht für Werbung oder Kreditprüfungen weiter.
- Es überträgt keine Daten an den Entwickler.

Die Nutzung der Daten entspricht den Nutzerdaten-Richtlinien des Chrome Web Store einschließlich der Anforderungen zur eingeschränkten Nutzung (Limited Use).

## Berechtigungen

- **Speicher:** Einstellungen und Zwischenspeicher
- **Wecker:** Timer bei geschlossenem Tab
- **Benachrichtigungen:** Hinweis am Ende einer Phase, abschaltbar
- **Offscreen-Dokument:** Signalton ohne offenen Tab
- **Zugriff auf Dienste:** Todoist, Open-Meteo und Unsplash
- **Zugriff auf Kalenderserver:** wird erst beim Hinzufügen eines Kalenders für dessen Server angefragt

## Daten löschen

- Einzelne Angaben entfernst du in den Einstellungen.
- „Alles zurücksetzen“ löscht Einstellungen, Zugänge, Statistik und Zwischenspeicher und trennt einen verbundenen Ordner.
- Entfernst du die Erweiterung, löscht der Browser ihren lokalen Speicher.
- Exportierte Dateien und Dateien im Tagwerk-Ordner löschst du selbst.
- Das Todoist-Token und die Kalenderlinks kannst du beim jeweiligen Anbieter ungültig machen.

Daten bei Todoist, deinem Kalenderanbieter und den anderen Diensten bleiben davon unberührt.

## Deine Rechte

Nach der DSGVO hast du unter anderem das Recht auf Auskunft, Berichtigung, Löschung und Beschwerde bei einer Aufsichtsbehörde. Da der Entwickler deine Daten aus Tagwerk nicht erhält, kann er sie weder einsehen noch löschen. Für Daten bei den genannten Diensten wendest du dich an den jeweiligen Anbieter. Schreibst du dem Entwickler eine E-Mail, nutzt er deine Angaben nur, um dir zu antworten.

## Änderungen

Ändert sich, wie Tagwerk mit Daten umgeht, wird diese Erklärung angepasst. Auf wesentliche Änderungen weist die Erweiterung hin.

---

# Privacy Policy for Tagwerk

Last updated: 26 December 2026, applies from version 0.11.0

## Summary

Tagwerk is a browser extension for the new tab page. It has no server of its own, no advertising and no analytics or tracking. Your data is stored in your browser and is sent only to services you set up yourself. The developer does not receive it.

## Contact

Leon Lieckfeld  
tagwerk.app@pm.me

## Data stored on your device

- **Settings:** your name for the greeting, weather places, countdowns, appearance, shortcuts and timer settings
- **Credentials:** your Todoist token, calendar links and Unsplash access key
- **Main task and completed tasks:** titles of tasks completed in Tagwerk, for up to 60 days with entries
- **Focus timer and statistics:** number and length of sessions, for up to 400 days with entries
- **Cache:** contents of your calendars, weather, names of your Todoist projects and details of the daily photo
- **Your own background image**, if you choose one

This data is used only to display your new tab page. It is kept in the extension's local storage in encrypted form (AES-256-GCM). The key is stored in your browser profile, so someone with access to the entire profile may still be able to read the data. Only the time of your consent is not encrypted.

## Services that receive data

Tagwerk connects directly to these services over an encrypted connection, and only if you set them up:

| Service | Data sent | Purpose |
|---|---|---|
| [Todoist](https://todoist.com/privacy) | API token, task filters, new and completed tasks | Show, create and complete tasks |
| Your calendar provider | Your iCal link, the whole calendar is downloaded | Show today's events |
| [Open-Meteo](https://open-meteo.com/en/terms) | Place names you enter and their coordinates | Find places and show the weather |
| [Unsplash](https://unsplash.com/privacy) | Access key, search term and a notice that a photo is used | Load the daily photo |

Each service also sees your IP address and the usual technical details of your browser. The service's own privacy policy applies to its processing, which may take place outside the EU.

Tagwerk does not detect your location. It only uses the places you enter. The Freedom button only opens the configured website and passes on no data from the extension.

## Export and Tagwerk folder

You can save your settings to a file. With a password the file is encrypted (AES-256-GCM). Without a password it contains your credentials in readable form.

If you connect a Tagwerk folder, your settings and statistics, including titles of completed tasks, are stored there in encrypted form. Tagwerk remembers the password in encrypted form in your browser profile until you disconnect the folder or reset everything. If the folder is in cloud storage, that provider transfers the encrypted files.

## What Tagwerk does not do

- It does not read the web pages you visit or your browsing history.
- It does not sell data or pass it on for advertising or credit checks.
- It does not send data to the developer.

The use of data complies with the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Permissions

- **Storage:** settings and cache
- **Alarms:** timer while no tab is open
- **Notifications:** message at the end of a phase, can be turned off
- **Offscreen document:** sound while no tab is open
- **Access to services:** Todoist, Open-Meteo and Unsplash
- **Access to calendar servers:** requested only when you add a calendar, for that calendar's server

## Deleting your data

- You can remove individual entries in the settings.
- "Alles zurücksetzen" (reset everything) deletes settings, credentials, statistics and cache, and disconnects a connected folder.
- When you remove the extension, the browser deletes its local storage.
- You need to delete exported files and files in the Tagwerk folder yourself.
- You can revoke your Todoist token and calendar links with the respective provider.

Data held by Todoist, your calendar provider and the other services is not affected.

## Your rights

Under the GDPR you have, among others, the rights of access, rectification, erasure and complaint to a supervisory authority. Because the developer does not receive your data from Tagwerk, the developer can neither view nor delete it. For data held by the services above, please contact the provider. If you email the developer, your details are used only to reply to you.

## Changes

This policy will be updated if Tagwerk's handling of data changes. The extension will point out significant changes.
