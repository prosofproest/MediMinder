'use strict';
// Run with:  npm run verify
// Checks that every file of the project is present (useful after the team has pushed their parts).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const OWNERS = {
  'Member 1 (Lead: server, setup, docs)': [
    'package.json', 'package-lock.json', 'server.js', 'README.md', '.gitignore',
    'start.sh', 'start.bat', 'scripts/verify.js', 'data/.gitkeep',
  ],
  'Member 2 (Database)': ['src/db.js'],
  'Member 3 (Reminders, push, PWA)': [
    'src/push.js', 'public/sw.js', 'public/manifest.webmanifest',
    'public/icons/icon-192.png', 'public/icons/icon-512.png', 'public/icons/icon-maskable-512.png',
    'public/icons/apple-touch-icon.png', 'public/icons/favicon.png',
  ],
  'Member 4 (UI shell and theme)': ['public/index.html', 'public/css/styles.css'],
  'Member 5 (App logic)': ['public/js/app.js'],
};

let missing = 0;
for (const [owner, files] of Object.entries(OWNERS)) {
  for (const f of files) {
    if (!fs.existsSync(path.join(root, f))) {
      console.log(`MISSING  ${f}   <- ${owner}`);
      missing++;
    }
  }
}
const major = Number(process.versions.node.split('.')[0]);
if (major < 20) { console.log(`Node ${process.versions.node} is too old. Install Node 20 or newer.`); missing++; }
if (!fs.existsSync(path.join(root, 'node_modules'))) console.log('Note: run "npm install" first.');

if (missing) { console.log(`\n${missing} problem(s) found.`); process.exit(1); }
console.log('All project files are present. Run "npm start" to launch the app.');
