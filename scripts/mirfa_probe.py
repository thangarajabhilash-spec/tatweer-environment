import numpy as np, rasterio, pystac_client, planetary_computer as pc
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
BBOX=(53.30,23.95,53.70,24.20)
cat=pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1",modifier=pc.sign_inplace)
wc=list(cat.search(collections=["esa-worldcover"],bbox=BBOX).items())
print("worldcover items",[i.id for i in wc])
for it in wc:
    href=it.assets["map"].href
    with rasterio.open(href) as src:
        b=transform_bounds("EPSG:4326",src.crs,*BBOX)
        a=src.read(1,window=from_bounds(*b,src.transform))
        u,c=np.unique(a,return_counts=True); print(it.id,dict(zip(u.tolist(),c.tolist())))
s2=cat.search(collections=["sentinel-2-l2a"],bbox=BBOX,datetime="2019-01-01/2026-12-13",query={"eo:cloud_cover":{"lt":20}})
items=list(s2.items()); print("s2 items",len(items))
tiles={}
for i in items: tiles[i.properties["s2:mgrs_tile"]]=tiles.get(i.properties["s2:mgrs_tile"],0)+1
print(tiles)
