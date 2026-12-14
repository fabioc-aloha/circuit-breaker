import assert from 'node:assert/strict';
import test from 'node:test';
import { renderTrackerMarkup } from './tracker-markup.mjs';

test('omits tracker activation from preview builds', () => {
  assert.equal(renderTrackerMarkup(false), '');
});

test('emits exactly one production tracker activation block', () => {
  const markup = renderTrackerMarkup(true);
  assert.equal((markup.match(/tracker\.correax\.com\/client\/v1\/tracker\.js/g) ?? []).length, 1);
  assert.equal((markup.match(/\/client\/tracker-bootstrap\.js/g) ?? []).length, 1);
  assert.match(markup, /data-site-key="circuit-breaker"/);
  assert.match(markup, /data-consent-mode="eu-opt-in"/);
  assert.match(markup, /\bdefer\b/);
  assert.doesNotMatch(markup, /constellation-tracker\.js/);
  assert.doesNotMatch(markup, /correax-tracker/);
});
