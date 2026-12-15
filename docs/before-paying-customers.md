# Before we charge customers

Tidewise is a competition entry today. These points are parked on purpose. Pick them up if it moves to paying customers.

1. **Tide data licence.** `app/tide.py` uses Open-Meteo's free service, which is for non-commercial use. A paid product needs their paid plan or another tide source. Check their current terms at https://open-meteo.com/ first.
2. **Plot locations leave the app.** The tide check sends Open-Meteo a position rounded to 0.05 degrees (a few kilometres). Satellite requests to Microsoft Planetary Computer also reveal the area. Tell customers, or ask their consent.
3. **The tide limit needs more evidence.** The 56% under-water limit comes from one Abu Dhabi site and one species, *Avicennia marina*. Test it on more sites before selling verdicts based on it. See [backcast-sites.md](backcast-sites.md).

Decided 15 December 2026.
