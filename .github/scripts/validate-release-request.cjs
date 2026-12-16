const assert = require('node:assert/strict');

/** Validate before checking out or executing any private source code. */
function validateReleaseRequest(env) {
  assert(/^[a-f0-9]{40}$/.test(env.REQUESTED_SOURCE_SHA || ''), 'An exact source commit SHA is required.');
  assert(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(env.REQUESTED_VERSION || ''), 'Invalid release version.');
}

if (require.main === module) {
  try {
    validateReleaseRequest(process.env);
    console.log('Release request validated before source checkout.');
  } catch (error) {
    // Do not echo untrusted input into workflow commands or logs.
    console.error(error.message.split('\n')[0]);
    process.exitCode = 1;
  }
}

module.exports = { validateReleaseRequest };
