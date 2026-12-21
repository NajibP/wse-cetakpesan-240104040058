const app = require('./app');
const { port } = require('./config');
app.listen(port, (err) => {
  if (err) {
    console.error(err.code === 'EADDRINUSE' ? `Port ${port} sedang dipakai.` : err.message);
    process.exit(1);
  }
  console.log(`CetakPesan berjalan di http://localhost:${port}`);
});
