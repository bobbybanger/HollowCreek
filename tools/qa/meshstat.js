// dev helper: list mesh counts by top-level object / material in the station scene (used for the merge pass)
const L = require('./lib');
(async()=>{ const b = await L.launch(); const {page} = await L.open(b, process.env.VP||'phone', '?test&q='+(process.env.Q||'low')); await L.clockIn(page);
  const out = await page.evaluate(()=>{ const S=GS3D.world.scene; const byTop={}, byMat={}; let n=0, skinned=0, inst=0;
    S.traverse(o=>{ if(!o.isMesh) return; n++; if(o.isSkinnedMesh){skinned++;return;} if(o.isInstancedMesh){inst++;return;}
      let t=o; while(t.parent && t.parent!==S) t=t.parent; const k=(t.name||t.type)+(t.userData&&t.userData.prop?':'+t.userData.prop:''); byTop[k]=(byTop[k]||0)+1;
      const m=Array.isArray(o.material)?'ARRAY':(o.material.name||o.material.type); byMat[m]=(byMat[m]||0)+1; });
    const top=Object.entries(byTop).sort((a,b)=>b[1]-a[1]).slice(0,25); const mats=Object.entries(byMat).sort((a,b)=>b[1]-a[1]).slice(0,25);
    return {n,skinned,inst,nMats:Object.keys(byMat).length,top,mats}; });
  console.log(JSON.stringify(out)); await b.close(); })();
