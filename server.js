const app = require('./src/app');

const port = Number(process.env.PORT || 3000);

const server = app.listen(port, function (error) {
  if (error) {
    console.error(`Sunucu başlatılamadı (${port}): ${error.code || error.message}`);
    process.exitCode = 1;
    return;
  }

  console.log(`TASKFLOW API çalışıyor: http://localhost:${server.address().port}`);
});
