// GRAVE SHIFT integration: the dialogue adapter game.js calls. It wraps createDialogueEngine and
//   - forwards every player action to the engine (NPC memory, fallback learner) AND to the live director's telemetry,
//   - emits the gs:* bus events,
//   - honours Director Off: nothing is LEARNED while it is off (no engine learner, no director track/beginNight/endNight/beginRun), only tells remain.
import { EV } from './events.js';

const DIRECTOR_DECISION = { serve: 'serve', refuse: 'refuse', call: 'sheriff' };   // design/director.js track.decision kinds

export function createDialogueAdapter({ engine, bus = null, director = null } = {}) {
  if (!engine) throw new Error('createDialogueAdapter needs an engine');
  let dirNight = false;     // is a director night open (beginNight was called)?
  const emit = (type, payload) => { if (bus) bus.emit(type, payload); };
  const learning = () => engine.directorMode !== 'off';
  const dir = (fn) => { if (!director || !dirNight || !learning()) return; try { fn(director); } catch (e) { /* telemetry must never break play */ } };
  const info = c => { const n = engine.npc(c); return { customerId: n.id, name: n.name, archetype: n.archetype, isMonster: !!n.isMonster }; };

  const adapter = {
    engine, director,
    get learning() { return learning(); },

    // ---------------------------------------------------------------- lifecycle (session.js calls these; game.js rarely needs to)
    startRun(o = {}) {
      if (director && learning()) { try { director.beginRun(); } catch (e) { /* ignore */ } }
      return engine.startRun(o);
    },
    resumeRun() { return engine.resumeRun(); },
    startNight(n, opts) {
      const cfg = engine.startNight(n, opts);
      dirNight = false;
      if (director && learning()) { try { director.beginNight(n); dirNight = true; } catch (e) { dirNight = false; } }
      return cfg;
    },
    endNight({ meters = null, runOver = false, lost = false } = {}) {
      engine.endNight({ meters });
      if (dirNight && director && learning()) { try { director.endNight({ runOver, lost }); } catch (e) { /* ignore */ } }
      dirNight = false;
    },
    endRun(ending) {
      if (dirNight && director && learning()) { try { director.endNight({ runOver: true, lost: ending === 'dead' || ending === 'fired' }); } catch (e) { /* ignore */ } }
      dirNight = false;
      return engine.endRun(ending);
    },
    setDirectorMode(mode) { const m = engine.setDirectorMode(mode); emit(EV.SETTINGS, { directorMode: m }); return m; },

    // ---------------------------------------------------------------- the four game.js hooks
    /** A customer reached the counter (call again if they come back the same night). */
    arrive(c, opts) {
      const visit = engine.arrive(c, opts);
      dir(d => d.track.customerArrived());
      const i = info(c);
      emit(EV.CUSTOMER_ARRIVE, { ...i, night: engine.night, count: (visit && visit.count) || 1, mood: (visit && visit.mood) || null });
      return visit;
    },
    /** One line of speech. intent: greet|order|small|where|date|idle|farewell|served|refused|called. Returns the engine result ({text, ...}). */
    line(c, intent = 'greet', opts) {
      const r = engine.line(c, intent, opts);
      const i = info(c);
      emit(EV.DIALOGUE_LINE, { customerId: i.customerId, name: i.name, intent, text: r.text, source: r.source, mood: r.mood, tier: r.tier, level: r.level, tells: r.tells || [], night: engine.night });
      return r;
    },
    /** The player used a Talk prompt (small|where|date). Call before line(c, prompt). */
    recordTalk(c, prompt, opts = {}) {
      engine.recordTalk(c, prompt, opts);
      dir(d => d.track.action('talk'));
      emit(EV.TALK, { customerId: info(c).customerId, prompt, night: engine.night, first: !!opts.first });
    },
    /** serve | refuse | call (| none | left). correct = was it the right call (monster refused / human served). */
    recordDecision(c, decision, opts = {}) {
      engine.recordDecision(c, decision, opts);
      if (DIRECTOR_DECISION[decision]) dir(d => d.track.decision(DIRECTOR_DECISION[decision]));
      emit(EV.DECISION, { customerId: info(c).customerId, decision, correct: opts.correct ?? null, seconds: opts.seconds ?? null, night: engine.night, public: decision === 'refuse' || decision === 'call' });
    },

    // ---------------------------------------------------------------- telemetry the director wants (all no-ops while Director is Off)
    observe(c) { engine.recordAction({ type: 'observe' }); dir(d => d.track.action('observe')); },
    camView(seconds) { engine.recordAction({ type: 'cameras', seconds }); dir(d => d.track.camView(seconds)); },
    tick(dt, zone, flags = {}) { engine.recordAction({ type: 'tick', dt, zone, chore: !!flags.chore, counterUnattended: !!flags.counterUnattended }); dir(d => d.track.tick(dt, zone, flags)); },
    event(o = {}) { engine.recordAction({ type: 'event', id: o.id, eventType: o.type, handled: !!o.handled }); },

    // ---------------------------------------------------------------- gore lines
    death(monster) { return engine.death(monster); },
    deathNarration(monster) { return engine.deathNarration(monster); },
    aftermath(victim, o) { return engine.aftermath(victim, o); },
  };
  return adapter;
}
