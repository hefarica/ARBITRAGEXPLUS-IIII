// CORS seguro — ejemplo Express (server.js)
const cors = require('cors');
const ALLOWED = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

app.use(cors({
  origin: function(origin, cb) {
    if (!origin) return cb(null, true);            // permite tools tipo curl
    const ok = ALLOWED.some(a => origin.includes(a));
    return cb(ok ? null : new Error('CORS blocked'), ok);
  },
  credentials: true,
}));
