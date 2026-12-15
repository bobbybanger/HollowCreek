// Input buffer (MECHANICS-POLISH.md, global rules): an action pressed during a transition (zone load, fade, choice guard)
// is kept for 250 ms and run when the transition ends, if still valid. One buffered action max; the latest wins.
export const InputBuffer = {
  item: null,
  push(fn, label = ''){ this.item = { fn, label, t: performance.now() }; },
  // call every frame with busy=true while a transition is running
  flush(busy){ const it = this.item; if(!it) return; if(performance.now() - it.t > 250){ this.item = null; return; } if(busy) return; this.item = null; try{ it.fn(); }catch(e){ console.warn('InputBuffer', e && e.message); } },
  clear(){ this.item = null; }
};
// Text speed (characters per second); 'instant' completes lines immediately. Default keeps the current snappy feel.
export const TEXT_SPEEDS = { normal: 60, fast: 120, instant: Infinity };
