import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isSupportedNode} from './check-node-version.mjs';

test('only patched stable versions on the configured Node.js 22 line are accepted', () => {
  for (const version of ['20.17.0', '22.0.0', '22.22.99', '22.23.3', '22.23.4-rc.1', '24.22.1']) {
    assert.equal(isSupportedNode(version), false, version);
  }
  for (const version of ['22.23.4', '22.23.5', '22.24.0']) {
    assert.equal(isSupportedNode(version), true, version);
  }
});
