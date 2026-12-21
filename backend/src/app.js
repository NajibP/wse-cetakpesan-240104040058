const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { wajibLogin } = require('./middleware/auth');
const { Galat, penanganGalat } = require('./middleware/errors');

const app = express();
app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use(express.json({ limit: '20kb' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/spesifikasi', wajibLogin, require('./routes/spesifikasi'));
app.use('/api/desain', wajibLogin, require('./routes/desain'));
app.use('/api', wajibLogin, require('./routes/lainnya'));
app.use('/api', () => { throw new Galat(404, 'Endpoint tidak ditemukan'); });

app.use(express.static(path.join(__dirname, '../../frontend')));
app.use(penanganGalat);
module.exports = app;
