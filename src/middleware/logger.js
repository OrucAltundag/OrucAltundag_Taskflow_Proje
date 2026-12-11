function logger(req, res, next) {
  const timestamp = new Date().toISOString();
  // Sorgu parametreleri kişisel veri içerebilir.
  const endpoint = req.originalUrl.split('?')[0];

  console.log(`[${timestamp}] ${req.method} ${endpoint}`);
  next();
}

module.exports = logger;
