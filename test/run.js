// Runs the plain-Node tests (no dependencies). Usage: node test/run.js
const path = require('path');
process.env.NODE_PATH = path.join(__dirname, 'node_modules');
require('module').Module._initPaths();
require('./recurrence.test.js');

(async () => {
  await require('./settings-import.test.js')();
  console.log('all tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
