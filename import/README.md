# Kalender importeren

De site haalt kalender, uitslagen en klassement elke ochtend vanzelf op uit de downloads van de KBVB
(https://www.rbfa.be/nl/competities/downloads). Hier hoeft dus normaal niets te staan.

Wil je dat voor een ploeg vervangen, zet dan hier een kalenderbestand en de site neemt dat over bij de volgende build:

- `eerste-ploeg.ics` of `eerste-ploeg.json`
- `veteranen.ics` of `veteranen.json`

Een `.ics` is een gewoon agendabestand (titel van elke afspraak: `Thuisploeg - Uitploeg`, optioneel gevolgd door de uitslag, bv. `2-1`).
Een `.json` heeft de vorm `{ "fixtures": [...], "ranking": [...] }`, zie `scripts/sync-calendar.mjs`.

Liever een eigen link in plaats van de KBVB-gegevens? Zet ze in GitHub onder Settings > Secrets and variables > Actions > Variables
als `CALENDAR_URL_EERSTE_PLOEG` en `CALENDAR_URL_VETERANEN`. De site haalt ze dan elke ochtend op.
