"""Mangrove species and the parameters each one sets.

under: share of time under water the species is found at, (least, most).
  Avicennia marina   most: Vieira et al. 2026 (one Abu Dhabi site, 33-56%). least: 5%, reached only by the highest tides.
  Others             Van Loon et al. 2016, PLOS ONE, Table 2 (minutes a day / 1440). Genus ranges from natural forests in
                     Southeast Asia, not survival limits for saplings, so results for these are provisional.
salt: Reef & Lovelock 2014, Annals of Botany, Table 1. High = growth seen in soil saltier than seawater.
notes: what the species changes about a risk, by risk key.
"""
from __future__ import annotations

DEFAULT = "avicennia_marina"
VIEIRA = dict(name="Vieira et al. 2026", url="https://doi.org/10.3390/coasts6030033")
VANLOON = dict(name="Van Loon et al. 2016", url="https://doi.org/10.1371/journal.pone.0150302")
_LOW_SALT = "Low salt tolerance: measure soil salinity before planting."
_MID_SALT = "Medium salt tolerance: measure soil salinity before planting."


def _sea(name, common, lo, hi, salt, notes):
    genus = name.split()[0]
    return dict(name=name, common=common, under=[lo, hi], salt=salt, provisional=True, source=VANLOON, notes=notes,
                found=f"{genus} forests in Southeast Asia are under water about {round(lo * 100)}% to {round(hi * 100)}% of the time. "
                      "This range is for the genus and is not tested in the Gulf, so treat the result as provisional.")


SPECIES = {
    "avicennia_marina": dict(
        name="Avicennia marina", common="grey mangrove", under=[0.05, 0.56], salt="High", provisional=False, source=VIEIRA,
        found="Mangroves measured at one Abu Dhabi site were under water 33% to 56% of the time.",
        notes=dict(substrate="High salt tolerance.", sediment_burial="Avicennia seedlings are more easily killed by burial than Rhizophora or Sonneratia.")),
    "rhizophora_mucronata": _sea("Rhizophora mucronata", "red mangrove", 0.10, 0.28, "Low", dict(
        substrate=_LOW_SALT + " Did better on clay loam than bare sand at Sir Bani Yas.",
        wave_exposure="Grew best sheltered by Avicennia at Ras Ghanada.", barnacles="Fouling was reported at Ras Ghanada.",
        grazing="Gazelle grazing was reported at Ras Ghanada.")),
    "sonneratia_alba": _sea("Sonneratia alba", "mangrove apple", 0.28, 0.56, "Medium", dict(
        substrate=_MID_SALT, sediment_burial="Sonneratia seedlings survive burial better than Avicennia.")),
    "ceriops_tagal": _sea("Ceriops tagal", "yellow mangrove", 0.01, 0.17, "Medium", dict(substrate=_MID_SALT)),
    "bruguiera_gymnorrhiza": _sea("Bruguiera gymnorrhiza", "orange mangrove", 0.01, 0.28, "Medium", dict(substrate=_MID_SALT)),
    "lumnitzera_racemosa": _sea("Lumnitzera racemosa", "black mangrove", 0.01, 0.10, "High", dict(substrate="High salt tolerance.")),
}


def key(plot):
    """The plot's species. Plots saved before species was asked count as grey mangrove, as they were assessed."""
    return plot.get("species") or DEFAULT


def get(k):
    return SPECIES.get(k) or SPECIES[DEFAULT]


def check(k):
    if k is not None and k not in SPECIES:
        raise ValueError("Choose a species from the list.")
    return k or DEFAULT


def label(k):
    s = get(k)
    return f"{s['name']} ({s['common']})"
