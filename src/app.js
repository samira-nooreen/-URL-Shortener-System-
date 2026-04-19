const express = require('express');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const urlRoutes = require('./routes/urlRoutes');
const rateLimiter = require('./middlewares/rateLimiter');
const latencyLogger = require('./middlewares/latencyLogger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const urlCache = require('./utils/cache');

const app = express();

app.set('trust proxy', true);
app.use(helmet());
app.use(express.json());
app.use(morgan(':method :url :status :response-time ms - :res[content-length]'));
app.use(latencyLogger);
app.use(rateLimiter);
app.use(express.static(path.join(__dirname, '../public')));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    cache: urlCache.stats(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/', urlRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
