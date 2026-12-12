'use strict';
const express = require('express');
const path = require('path');
const os = require('os');
const store = require('./src/db');
const push = require('./src/push');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

/* ---------- API ---------- */
const api = express.Router();

const idParam = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw store.httpError(400, 'Invalid id.');
  return id;
};
const wrap = (fn) => (req, res, next) => {
  try {
    Promise.resolve(fn(req, res)).catch(next);
  } catch (e) {
    next(e);
  }
};
const needDate = (v, name = 'date') => {
  if (!store.isValidDate(v)) throw store.httpError(400, `Invalid ${name}.`);
  return v;
};

api.get('/health', (req, res) => res.json({ ok: true }));

// medicines
api.get('/medicines', wrap((req, res) => res.json({ medicines: store.listMedicines() })));
api.post('/medicines', wrap((req, res) => res.status(201).json({ medicine: store.saveMedicine(req.body) })));
api.put('/medicines/:id', wrap((req, res) => res.json({ medicine: store.saveMedicine(req.body, idParam(req)) })));
api.patch('/medicines/:id/active', wrap((req, res) =>
  res.json({ medicine: store.setMedicineActive(idParam(req), !!(req.body && req.body.active)) })));
api.delete('/medicines/:id', wrap((req, res) => {
  store.deleteMedicine(idParam(req));
  res.json({ ok: true });
}));

// doses
api.get('/today', wrap((req, res) => {
  const date = needDate(req.query.date);
  res.json({ date, doses: store.dosesForDate(date) });
}));
api.post('/doses', wrap((req, res) => {
  const { schedule_id, date, status } = req.body || {};
  res.json({ dose: store.logDose(Number(schedule_id), date, status) });
}));

// stats / history
api.get('/stats', wrap((req, res) => res.json(store.getStats(needDate(req.query.date)))));
api.get('/history', wrap((req, res) => {
  const end = needDate(req.query.end, 'end date');
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 14, 1), 90);
  res.json({ days: store.getHistory(end, days) });
}));

// settings
api.get('/settings', wrap((req, res) => res.json({ timezone: store.getSetting('timezone', 'UTC') })));
api.put('/settings', wrap((req, res) => {
  const tz = String((req.body && req.body.timezone) || '');
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
  } catch {
    throw store.httpError(400, 'Invalid timezone.');
  }
  store.setSetting('timezone', tz);
  res.json({ timezone: tz });
}));

// push
api.get('/push/key', wrap((req, res) => res.json({ key: push.publicKey() })));
api.post('/push/subscribe', wrap((req, res) => {
  push.saveSubscription(req.body);
  res.status(201).json({ ok: true });
}));
api.post('/push/unsubscribe', wrap((req, res) => {
  if (req.body && req.body.endpoint) push.removeSubscription(req.body.endpoint);
  res.json({ ok: true });
}));
api.post('/push/test', wrap(async (req, res) => {
  const sent = await push.sendToAll({
    title: 'MediMinder test',
    body: 'Reminders are working on this device.',
    time: null,
    doses: [],
  });
  res.json({ sent });
}));

// export
api.get('/export', wrap((req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename="mediminder-export.json"');
  res.json(store.exportAll());
}));

api.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use('/api', api);

/* ---------- static frontend ---------- */
app.use(
  express.static(path.join(__dirname, 'public'), {
    extensions: ['html'],
    setHeaders(res, file) {
      if (file.endsWith('sw.js')) res.setHeader('Service-Worker-Allowed', '/');
      if (/\.(html|js|css|webmanifest)$/.test(file)) res.setHeader('Cache-Control', 'no-cache');
    },
  })
);
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

/* ---------- errors ---------- */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request data.' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : err.message });
});

/* ---------- start ---------- */
push.startScheduler();
app.listen(PORT, '0.0.0.0', () => {
  console.log('\n  MediMinder is running\n');
  console.log(`  On this computer:  http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  Object.values(nets).flat().filter((n) => n && n.family === 'IPv4' && !n.internal).forEach((n) =>
    console.log(`  On your phone:     http://${n.address}:${PORT}   (same Wi-Fi)`));
  console.log('\n  Press Ctrl+C to stop.\n');
});

process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
