const express = require('express');
const logger = require('./middleware/logger');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(logger);
app.use(express.json());

app.get('/', function (req, res) {
  res.status(200).json({ message: 'TASKFLOW API çalışıyor.' });
});

app.use('/tasks', taskRoutes);

app.use(function (req, res) {
  res.status(404).json({ message: 'İstenen endpoint bulunamadı.' });
});

app.use(function (error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'İstek gövdesi geçerli JSON olmalıdır.' });
  }

  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'İstek işlenemedi.' });
  }

  res.status(500).json({ message: 'Beklenmeyen bir sunucu hatası oluştu.' });
});

module.exports = app;
