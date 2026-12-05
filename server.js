const http = require('http');
const capitalizeText = require('./index');

const VERSION = 'v3';
const PORT = process.env.PORT || 8080;

// Структурований лог: один JSON-рядок на подію, рівні INFO / ERROR
function log(level, msg, extra = {}) {
  if (process.env.NODE_ENV === 'test') return;
  console.log(JSON.stringify({ time: new Date().toISOString(), level, msg, ...extra }));
}

function createServer() {
  return http.createServer((req, res) => {
    const start = Date.now();
    res.on('finish', () => {
      const level = res.statusCode >= 500 ? 'ERROR' : 'INFO';
      log(level, 'request', {
        method: req.method,
        path: req.url,
        status: res.statusCode,
        ms: Date.now() - start,
      });
    });

    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>${capitalizeText('hello devops')}</h1><p>Version: ${VERSION}</p>`);
    } else if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok' }));
    } else if (req.url === '/fail') {
      // навмисна помилка, щоб у логах з'явився рівень ERROR
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    }
  });
}

if (require.main === module) {
  createServer().listen(PORT, () => log('INFO', 'server started', { port: Number(PORT), version: VERSION }));
}

module.exports = { createServer };
