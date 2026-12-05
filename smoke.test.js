process.env.NODE_ENV = 'test';
const assert = require('assert');
const http = require('http');
const { createServer } = require('./server');

function get(port, path) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path }, (res) => {
      let body = '';
      res.on('data', (d) => (body += d));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

const server = createServer();
server.listen(0, async () => {
  const { port } = server.address();
  try {
    let r = await get(port, '/');
    assert.strictEqual(r.status, 200);
    assert.ok(r.body.includes('Hello devops'));

    r = await get(port, '/health');
    assert.strictEqual(r.status, 200);
    assert.deepStrictEqual(JSON.parse(r.body), { status: 'ok' });

    r = await get(port, '/fail');
    assert.strictEqual(r.status, 500);

    r = await get(port, '/nope');
    assert.strictEqual(r.status, 404);

    console.log('Smoke tests passed');
    server.close();
  } catch (e) {
    console.error(e);
    server.close();
    process.exit(1);
  }
});
