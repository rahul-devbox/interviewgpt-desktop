const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateReleaseRequest } = require('./validate-release-request.cjs');

const valid = {
  REQUESTED_SOURCE_SHA: '6e8930b71b2a1ba179582bcbd7bfd0b441f9c124',
  REQUESTED_VERSION: '3.6.19',
};

test('accepts an exact commit and a plain version', () => {
  validateReleaseRequest(valid);
});

for (const [name, change] of [
  ['missing SHA', { REQUESTED_SOURCE_SHA: undefined }],
  ['floating SHA', { REQUESTED_SOURCE_SHA: 'main' }],
  ['short SHA', { REQUESTED_SOURCE_SHA: '6e8930b' }],
  ['missing version', { REQUESTED_VERSION: '' }],
  ['version with a v', { REQUESTED_VERSION: 'v3.6.19' }],
  ['prerelease version', { REQUESTED_VERSION: '3.6.20-beta.1' }],
  ['shell substitution in version', { REQUESTED_VERSION: '3.6.19$(id)' }],
  ['quote injection', { REQUESTED_VERSION: '3.6.19"; echo injected; #' }],
  ['newline in version', { REQUESTED_VERSION: '3.6.19\ninjected' }],
]) {
  test(`rejects ${name} before source code can run`, () => {
    assert.throws(() => validateReleaseRequest({ ...valid, ...change }));
  });
}
