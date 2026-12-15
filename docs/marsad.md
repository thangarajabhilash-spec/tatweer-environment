> Archived. This was our first idea, dropped on 14 Dec 2026 because we were not convinced it solved a real problem for rangers. The current project is [Tidewise](../README.md). Run the commands below from the repo root.

# Marsad: patrol shortlist for Al Dhafra's marine reserves

Rangers in the Marawah Marine Biosphere Reserve (4,255 km²) and Al Yasat Marine Protected Area (2,256 km²) cannot watch all of that water. Marsad turns free satellite radar data into a short list of five places to check next, then records what the patrol found.

**Signal.** Sentinel-1 radar detects boats day and night, through cloud. Global Fishing Watch matches each detection against AIS, the transponder that most larger vessels broadcast. A boat seen by radar but not broadcasting is a "dark" detection. Inside the two reserves, Jan 2024 to Dec 2026:

| Reserve | Dark detections | Broadcasting |
|---|---|---|
| Marawah | 733 | 1,874 |
| Al Yasat | 100 | 50 |

**Ranking.** Each reserve is cut into zones of about 5 km. Every dark detection adds to its zone's score, and its weight halves every 120 days, so recent activity ranks first. Zones with many broadcasting boats are flagged as "busy work area", since dark craft there are more likely to be service boats.

**Limits, stated plainly.**
- Radar passes every few days, not every night.
- It misses most boats under about 15 m.
- A "dark" boat isn't necessarily illegal; many small local boats never carry AIS.

Marsad tells rangers where to look. It does not say who is guilty.

## Run it
```
python3 -m venv .venv && .venv/bin/pip install requests shapely
echo "GFW_TOKEN=..." > .env          # free token from globalfishingwatch.org/our-apis
.venv/bin/python scripts/build_shortlist.py   # writes web/data.json
cd web && python3 -m http.server 8765
```

Data: Global Fishing Watch (CC BY-NC 4.0), WDPA/UNEP-WCMC boundaries, OpenStreetMap basemap.
