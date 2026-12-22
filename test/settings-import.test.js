const assert = require('assert');
const { _internals } = require('../main.js');
const importLegacySettings = _internals.importLegacySettings;

// A plugin lookalike: only what importLegacySettings touches.
function fake(files) {
  const saved = [];
  return {
    saved,
    app: { vault: { configDir: '.obsidian', adapter: {
      exists: async (p) => Object.prototype.hasOwnProperty.call(files, p),
      read: async (p) => files[p],
    } } },
    saveData: async (d) => saved.push(d),
  };
}

module.exports = async () => {
  const legacyPath = '.obsidian/plugins/parchsidian/data.json';

  // A user who already configured Mac Agenda keeps those values; missing ones come from Parchsidian.
  let f = fake({ [legacyPath]: JSON.stringify({ folder: 'old/daily', hiddenCalendars: ['Work'], theme: 'legacy' }) });
  let merged = await importLegacySettings.call(f, { folder: 'notes/daily', refreshMinutes: 10 });
  assert.equal(merged.folder, 'notes/daily');
  assert.equal(merged.refreshMinutes, 10);
  assert.equal(merged.theme, 'legacy');
  assert.deepEqual(merged.hiddenCalendars, ['Work']);
  assert.equal(merged.legacyImported, true);
  assert.equal(f.saved.length, 1);
  assert.deepEqual(f.saved[0], merged);

  // Nothing to import.
  f = fake({});
  assert.equal(await importLegacySettings.call(f, {}), null);
  assert.equal(f.saved.length, 0);

  // Broken legacy file does not throw or write.
  f = fake({ [legacyPath]: '{not json' });
  assert.equal(await importLegacySettings.call(f, {}), null);
  assert.equal(f.saved.length, 0);

  console.log('settings import ok');
};
