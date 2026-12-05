const http = require('http');
const capitalizeText = require('./index');

const VERSION = 'v3';

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<h1>${capitalizeText('hello devops')}</h1><p>Version: ${VERSION}</p>`);
}).listen(8080);
