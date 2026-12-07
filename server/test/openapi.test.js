process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'openapi-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../server');
const spec = require('../docs/openapi');

function mountPath(layer) {
  let source = layer.regexp.source;
  source = source.replace(/^\^/, '');
  source = source.replace(/\\\//g, '/');
  source = source.replace(/\/\?\(\?=\/\|\$\)/, '');
  source = source.replace(/\$$/, '');
  return source === '' ? '/' : source;
}

function registeredRoutes() {
  const routes = new Set();
  for (const layer of app._router.stack) {
    if (layer.route) {
      for (const method of Object.keys(layer.route.methods)) {
        if (method === '_all') continue;
        routes.add(`${method.toUpperCase()} ${layer.route.path}`);
      }
      continue;
    }
    if (layer.name !== 'router' || !layer.handle?.stack) continue;

    const base = mountPath(layer);
    for (const sub of layer.handle.stack) {
      if (!sub.route) continue;
      for (const method of Object.keys(sub.route.methods)) {
        if (method === '_all') continue;
        const subPath = sub.route.path === '/' ? '' : sub.route.path;
        routes.add(`${method.toUpperCase()} ${base}${subPath}`);
      }
    }
  }
  return routes;
}

function documentedRoutes() {
  const routes = new Set();
  for (const [path, operations] of Object.entries(spec.paths)) {
    const expressPath = path.replace(/\{([^}]+)\}/g, ':$1');
    for (const method of Object.keys(operations)) {
      routes.add(`${method.toUpperCase()} ${expressPath}`);
    }
  }
  return routes;
}

test('every served API route is documented in the OpenAPI spec', () => {
  const served = [...registeredRoutes()].filter((entry) => !entry.includes(' /api/docs'));
  assert.ok(served.length > 80, `expected the router inventory to be populated, got ${served.length}`);

  const documented = documentedRoutes();
  const missing = served.filter((entry) => !documented.has(entry));
  assert.deepEqual(missing, [], `routes missing from docs/openapi.js:\n${missing.join('\n')}`);
});

test('the spec documents no route the app does not serve', () => {
  const served = new Set([...registeredRoutes()].filter((entry) => !entry.includes(' /api/docs')));
  const stale = [...documentedRoutes()].filter((entry) => !served.has(entry));
  assert.deepEqual(stale, [], `documented routes that do not exist:\n${stale.join('\n')}`);
});

test('protection matches the router', () => {
  const protectedRoute = spec.paths['/api/bookings'].post;
  assert.deepEqual(protectedRoute.security, [{ bearerAuth: [] }]);

  const publicRoute = spec.paths['/api/destinations'].get;
  assert.equal(publicRoute.security, undefined);

  const optionalRoute = spec.paths['/api/shared/trips/{token}'].get;
  assert.deepEqual(optionalRoute.security, [{ bearerAuth: [] }, {}]);

  const adminRoute = spec.paths['/api/admin/users'].get;
  assert.deepEqual(adminRoute.security, [{ bearerAuth: [] }]);
});

test('path parameters are described', () => {
  const parameters = spec.paths['/api/bookings/{id}'].get.parameters;
  assert.ok(Array.isArray(parameters));
  assert.deepEqual(
    parameters.map((parameter) => [parameter.name, parameter.in, parameter.required]),
    [['id', 'path', true]]
  );
});

test('the JSON spec and Swagger UI are served', async () => {
  const json = await request(app).get('/api/docs/openapi.json');
  assert.equal(json.status, 200, json.text);
  assert.equal(json.body.openapi, '3.0.3');
  assert.ok(Object.keys(json.body.paths).length > 40);

  const ui = await request(app).get('/api/docs/');
  assert.equal(ui.status, 200, ui.text);
  assert.match(ui.headers['content-type'], /text\/html/);
  assert.match(ui.text, /swagger-ui/i);
});
