"""Plot boundaries in and out: KML (Verra asks for the project area as KML) and GeoJSON."""
from __future__ import annotations

import json
import math
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape


def _ring(coords):
    ring = [[float(x), float(y)] for x, y, *_ in coords]
    if ring and ring[0] != ring[-1]:
        ring.append(ring[0])
    return ring


def parse_geojson(text):
    g = json.loads(text)
    feats = g["features"] if g.get("type") == "FeatureCollection" else [g if g.get("type") == "Feature" else {"type": "Feature", "geometry": g, "properties": {}}]
    out = []
    for i, f in enumerate(feats, 1):
        geom, props = f.get("geometry") or {}, f.get("properties") or {}
        polys = [geom["coordinates"]] if geom.get("type") == "Polygon" else geom.get("coordinates", []) if geom.get("type") == "MultiPolygon" else []
        for j, p in enumerate(polys):
            name = props.get("name") or props.get("Name") or f"Plot {i}" + (f".{j + 1}" if len(polys) > 1 else "")
            out.append(dict(name=str(name), polygon=_ring(p[0])))
    return out


def parse_kml(text):
    root = ET.fromstring(text.encode() if isinstance(text, str) else text)
    ns = ""
    if root.tag.startswith("{"):
        ns = root.tag.split("}")[0] + "}"
    out = []
    for i, pm in enumerate(root.iter(f"{ns}Placemark"), 1):
        name_el = pm.find(f"{ns}name")
        base = name_el.text.strip() if name_el is not None and name_el.text else f"Plot {i}"
        polys = list(pm.iter(f"{ns}Polygon"))
        for j, poly in enumerate(polys):
            c = poly.find(f".//{ns}outerBoundaryIs//{ns}coordinates")
            if c is None or not c.text:
                continue
            pts = [tuple(t.split(",")) for t in c.text.split()]
            out.append(dict(name=base + (f" {j + 1}" if len(polys) > 1 else ""), polygon=_ring(pts)))
    return out


def parse_any(filename, text):
    f = filename.lower()
    if f.endswith(".kml"):
        plots = parse_kml(text)
    elif f.endswith((".geojson", ".json")):
        plots = parse_geojson(text)
    else:
        raise ValueError("Use a .kml or .geojson file. Shapefile import is not supported yet.")
    if not plots:
        raise ValueError("No polygons found in the file. Points and lines can't be used as plots.")
    return plots


def area_ha(ring):
    r, rad = 6378137.0, math.pi / 180
    a = 0.0
    for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
        a += (x2 - x1) * rad * (2 + math.sin(y1 * rad) + math.sin(y2 * rad))
    return abs(a * r * r / 2) / 1e4


def centroid(ring):
    pts = ring[:-1] if len(ring) > 1 and ring[0] == ring[-1] else ring
    return [sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)]


def to_kml(project_name, plots):
    marks = []
    for p in plots:
        coords = " ".join(f"{x:.7f},{y:.7f},0" for x, y in p["polygon"])
        marks.append(f"""  <Placemark>
    <name>{escape(p['name'])}</name>
    <description>Planting date: {escape(p.get('planting_date') or 'not set')}. Area: {area_ha(p['polygon']):.2f} ha.</description>
    <Polygon><outerBoundaryIs><LinearRing><coordinates>{coords}</coordinates></LinearRing></outerBoundaryIs></Polygon>
  </Placemark>""")
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
  <name>{escape(project_name)}</name>
{chr(10).join(marks)}
</Document>
</kml>
"""
