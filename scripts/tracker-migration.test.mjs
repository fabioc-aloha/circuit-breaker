import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('the retired local core and its behavior suite are gone', () => {
  assert.equal(existsSync(new URL('public/client/constellation-tracker.js', root)), false);
  assert.equal(existsSync(new URL('scripts/constellation-tracker-client.test.mjs', root)), false);
});

test('CSP allows the hosted client origin for scripts', () => {
  const config = JSON.parse(read('public/staticwebapp.config.json'));
  const csp = config.globalHeaders['Content-Security-Policy'];
  assert.match(csp, /script-src[^;]*https:\/\/tracker\.correax\.com/);
  assert.match(csp, /connect-src[^;]*https:\/\/tracker\.correax\.com/);
});

test('bootstrap wires only the consent UI to the hosted instance', () => {
  const bootstrap = read('public/client/tracker-bootstrap.js');
  assert.match(bootstrap, /CorreaXTrackerInstance/);
  assert.match(bootstrap, /analytics-choice/);
  assert.doesNotMatch(bootstrap, /createTracker/);
  assert.doesNotMatch(bootstrap, /CorreaXConstellationTracker/);
});

test('the site validator expects the hosted shape, not the retired core', () => {
  const validator = read('scripts/validate-site.mjs');
  assert.match(validator, /tracker\.correax\.com\/client\/v1\/tracker\.js/);
  assert.doesNotMatch(validator, /constellation-tracker/);
});

test('the settings panel carries the consent choice block', () => {
  const html = read('index.html');
  for (const id of ['analytics-choice', 'analytics-allow', 'analytics-decline', 'analytics-withdraw', 'analytics-status']) {
    assert.ok(html.includes(`id="${id}"`), `index.html must carry #${id}`);
  }
  assert.match(html, /id="analytics-choice" data-always-show/);
});
