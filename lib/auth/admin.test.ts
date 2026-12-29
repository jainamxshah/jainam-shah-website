import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAdmin } from './admin';

const env = { ADMIN_EMAIL: 'owner@example.test', ADMIN_PASSWORD: 'correct horse' };

test('lets in only the exact email and password from the settings', () => {
  assert.equal(isAdmin('owner@example.test', 'correct horse', env), true);
  assert.equal(isAdmin('owner@example.test', 'wrong', env), false);
  assert.equal(isAdmin('someone@example.test', 'correct horse', env), false);
});

test('refuses everyone while a setting is missing or empty', () => {
  for (const missing of [{}, { ...env, ADMIN_EMAIL: '' }, { ...env, ADMIN_PASSWORD: undefined }]) {
    assert.equal(isAdmin('owner@example.test', 'correct horse', missing), false);
    assert.equal(isAdmin('', '', missing), false);
    assert.equal(isAdmin(undefined, undefined, missing), false);
  }
});
