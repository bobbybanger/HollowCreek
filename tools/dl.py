import json, urllib.request, os, sys
op=urllib.request.build_opener(); op.addheaders=[('User-Agent','GraveShift3D-asset-fetch/1.0 (free game prototype)')]; urllib.request.install_opener(op)
def get(u): return json.load(urllib.request.urlopen(u))
def fetch(u, p):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    if not os.path.exists(p): urllib.request.urlretrieve(u, p)
models = ["CashRegister_01","Television_01","Shelf_01","worn_metal_rack","long_life_food","russian_food_cans_01","bleach_bottle","multi_cleaner_bottle","plastic_bottle_gallon","cardboard_box_01","metal_jerrycan","small_oil_can_01","WetFloorSign_01","metal_trash_can","street_lamp_01","power_box_01","metal_stool_01","wall_clock","boombox","ornate_mirror_01","can_rusted","plastic_crate_01","utility_box_01"]
res = sys.argv[1] if len(sys.argv)>1 else '1k'
info = {}
for m in models:
    try:
        f = get(f"https://api.polyhaven.com/files/{m}")
        g = f['gltf'][res]['gltf']
        fetch(g['url'], f"models/{m}/{m}.gltf")
        for rel, inc in g.get('include',{}).items(): fetch(inc['url'], f"models/{m}/{rel}")
        a = get(f"https://api.polyhaven.com/info/{m}")
        info[m] = {'name':a.get('name'), 'authors':list(a.get('authors',{}).keys()), 'license':'CC0'}
        print('ok', m)
    except Exception as e: print('FAIL', m, e)
texs = ["old_linoleum_flooring_01","linoleum_brown","dark_paneled_wood","wooden_panels","ceiling_interior","asphalt_02","worn_asphalt","concrete_floor_worn_001","painted_plaster_wall","long_white_tiles","rusty_metal_02","metal_plate","corrugated_iron","plastered_wall","brushed_concrete"]
for t in texs:
    try:
        f = get(f"https://api.polyhaven.com/files/{t}")
        for k,key in [('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('arm','arm')]:
            if k in f and res in f[k]: fetch(f[k][res]['jpg']['url'], f"textures/{t}/{t}_{key}_{res}.jpg")
        a = get(f"https://api.polyhaven.com/info/{t}")
        info[t] = {'name':a.get('name'), 'authors':list(a.get('authors',{}).keys()), 'license':'CC0'}
        print('ok tex', t)
    except Exception as e: print('FAIL', t, e)
for h in ["moonless_golf","dikhololo_night"]:
    try:
        f = get(f"https://api.polyhaven.com/files/{h}")
        fetch(f['hdri']['1k']['hdr']['url'], f"hdri/{h}_1k.hdr")
        a = get(f"https://api.polyhaven.com/info/{h}"); info[h]={'name':a.get('name'),'authors':list(a.get('authors',{}).keys()),'license':'CC0'}
        print('ok hdri', h)
    except Exception as e: print('FAIL', h, e)
json.dump(info, open('credits.json','w'), indent=1)
