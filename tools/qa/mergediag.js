// dev helper: why station meshes were not merged (run with ?nomerge)
const L = require('./lib');
(async()=>{ const b = await L.launch(); const {page} = await L.open(b, 'phone', '?test&q=low&nomerge'); await L.clockIn(page);
  const out = await page.evaluate(()=>{ const W=GS3D.world, S=W.scene; const R={}; const inc=k=>R[k]=(R[k]||0)+1; const names={};
    S.traverse(m=>{ if(!m.isMesh) return; if(m.isSkinnedMesh||m.isInstancedMesh){inc('skin/inst');return;}
      const mat=m.material; if(Array.isArray(mat)){inc('array');return;} if(mat.transparent){inc('transparent');return;} if(mat.isShaderMaterial){inc('shader');return;}
      if(m.onBeforeRender!==S.onBeforeRender){inc('onBeforeRender');return;}
      const g=m.geometry; if(Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute)){inc('interleaved');return;}
      if(m.renderOrder){inc('renderOrder');return;}
      for(let o=m;o&&o!==S;o=o.parent){ if(!o.visible){inc('hidden');return;} if(o.name && /door|hose|nozzle|screen|monitor|mirror|reflector|crt|tell_|veil|prop_|chore|mop|broom|salt|payroll|a3-|sign_flick|flicker|light|lamp_glow|bulb/i.test(o.name)){inc('name');names[o.name]=(names[o.name]||0)+1;return;} if(o.userData&&o.userData.act2Keep){inc('act2Keep');return;} }
      inc('ok'); });
    return {R, names:Object.entries(names).sort((a,b)=>b[1]-a[1]).slice(0,15)}; });
  console.log(JSON.stringify(out)); await b.close(); })();
