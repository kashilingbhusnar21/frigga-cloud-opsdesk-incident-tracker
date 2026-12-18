const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const incidentRoutes = require('./routes/incidentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', service: 'opsdesk-api' });
});

app.use('/api/incidents', incidentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
