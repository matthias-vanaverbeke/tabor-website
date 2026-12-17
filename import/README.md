# Kalender importeren

Zet hier een kalenderbestand per ploeg en de site neemt het over bij de volgende build:

- `eerste-ploeg.ics` of `eerste-ploeg.json`
- `veteranen.ics` of `veteranen.json`

Een `.ics` is een gewoon agendabestand (titel van elke afspraak: `Thuisploeg - Uitploeg`, optioneel gevolgd door de uitslag, bv. `2-1`).
Een `.json` heeft de vorm `{ "fixtures": [...], "ranking": [...] }`, zie `scripts/sync-calendar.mjs`.

Liever een link die vanzelf up-to-date blijft? Zet ze in GitHub onder Settings > Secrets and variables > Actions > Variables
als `CALENDAR_URL_EERSTE_PLOEG` en `CALENDAR_URL_VETERANEN`. De site haalt ze dan elke ochtend op.
