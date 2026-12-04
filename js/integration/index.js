// GRAVE SHIFT Phase 2 integration layer: public entry point.
export { createSharedStorage, getSharedStorage, setSharedStorage, KEYS, MemoryStorage } from './storage.js';
export { createBus, bridgeWindow, UI_EVENT_TYPES } from './bus.js';
export { EV, EVENT_SPEC, P2_EVENT_MAP, validateEvent } from './events.js';
export { NAME_MAX, NameError, sanitizePlayerName, validatePlayerName, requirePlayerName } from './name.js';
export { hash32, localDateKey, isDateKey, dailySeed, dailyLabel, prettyDate, seedToCode, codeToSeed, parseSeedInput, seedFromLocation, shareUrl, shareText, describeSeed } from './seed.js';
export { SaveStore, SAVE_KEY, SAVE_VERSION, SAVE_SCHEMA, MODES, LIMITS, MIGRATIONS, createEmptySave, repairSave } from './save.js';
export { forgetEverything, registerIntegrationForgetKeys, INTEGRATION_KEYS, SETTINGS_KEYS } from './forget.js';
export { createDialogueAdapter } from './dialogue-adapter.js';
export { createGameSession, DEFAULT_YEAR } from './session.js';
