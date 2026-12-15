// dev helper: per-pass draw-call breakdown at the station floor/counter views (phone low)
const L = require('./lib');
(async()=>{ const b = await L.launch(); const {page} = await L.open(b, process.env.VP||'phone', '?test&q=low'+(process.env.EXTRA||'')); await L.clockIn(page);
  for (const v of [[0,1.6,-2, 0,1.2,4],[0,1.6,3, 0,1.2,-6]]){
  const out = await page.evaluate((v)=>{ const W=GS3D.world, r=GS3D.renderer, cam=GS3D.camera; const V=cam.position.constructor;
    GS3D.eng.camOverride={pos:new V(v[0],v[1],v[2]), look:new V(v[3],v[4],v[5])}; GS3D.sim(0.05);
    cam.position.copy(GS3D.eng.camOverride.pos); cam.lookAt(GS3D.eng.camOverride.look); cam.updateMatrixWorld();
    r.info.autoReset=false; r.info.reset(); const mv=W.mirrors.map(m=>m.visible); W.mirrors.forEach(m=>m.visible=false); const sm=r.shadowMap.autoUpdate; r.shadowMap.autoUpdate=false; r.shadowMap.needsUpdate=false;
    r.setRenderTarget(null); r.render(W.scene, cam); const main=r.info.render.calls;
    r.info.reset(); W.mirrors.forEach((m,i)=>m.visible=mv[i]); r.render(W.scene, cam); const withMirror=r.info.render.calls;
    r.info.reset(); r.shadowMap.needsUpdate=true; r.render(W.scene, cam); const withShadow=r.info.render.calls; r.info.autoReset=true;
    // visible meshes in frustum by material count
    const F=new (cam.projectionMatrix.constructor)(); const fr=new (Object.getPrototypeOf(cam).constructor.prototype.constructor)(); 
    let vis=0; const byTop={}; const S=W.scene; const frustum = new (GS3D.THREE ? GS3D.THREE.Frustum : Object)();
    return {main, withMirror, withShadow, mirrorsVisible:mv}; }, v);
  console.log(JSON.stringify(out)); }
  await b.close(); })();
