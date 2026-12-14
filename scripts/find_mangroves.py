import numpy as np, rasterio, pystac_client, planetary_computer as pc
from rasterio.windows import from_bounds
BBOX=(51.5,23.6,54.6,24.6)
cat=pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1",modifier=pc.sign_inplace)
items=[i for i in cat.search(collections=["esa-worldcover"],bbox=BBOX).items() if "2021" in i.id]
res={}
for it in items:
    with rasterio.open(it.assets["map"].href) as src:
        l,b,r,t=[max(BBOX[0],src.bounds.left),max(BBOX[1],src.bounds.bottom),min(BBOX[2],src.bounds.right),min(BBOX[3],src.bounds.top)]
        if l>=r or b>=t: continue
        w=from_bounds(l,b,r,t,src.transform); a=src.read(1,window=w); tr=src.window_transform(w)
        ys,xs=np.nonzero(a==95)
        lon=tr.c+xs*tr.a; lat=tr.f+ys*tr.e
        for k in zip(np.floor(lon/0.05)*0.05,np.floor(lat/0.05)*0.05):
            res[k]=res.get(k,0)+1
print("total mangrove px (10m):",sum(res.values()))
for (x,y),n in sorted(res.items(),key=lambda kv:-kv[1])[:25]: print(f"{x:.2f},{y:.2f}  {n} px = {n/100:.1f} ha")
