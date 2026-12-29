import assert from 'node:assert/strict';
import test from 'node:test';
import { buildContactEmail, contactError } from './contact-email';

const body = { name: 'Riya', email: 'riya@example.com', message: 'Hello' };

test('rejects a missing field or a bad address', () => {
  assert.equal(contactError(null), 'Missing required fields');
  assert.equal(contactError({ ...body, name: '' }), 'Missing required fields');
  assert.equal(contactError({ ...body, message: 5 }), 'Missing required fields');
  assert.equal(contactError({ ...body, email: 'riya@' }), 'Invalid email format');
  assert.equal(contactError(body), null);
});

test('rejects a field of only spaces', () => {
  assert.equal(contactError({ ...body, name: '  ' }), 'Missing required fields');
  assert.equal(contactError({ ...body, message: ' \n\t' }), 'Missing required fields');
});

test('the old body keeps its subject; a topic names it instead', () => {
  assert.equal(buildContactEmail(body).subject, 'New Contact from Riya');
  assert.equal(
    buildContactEmail({ ...body, topic: 'A new AI product' }).subject,
    'A new AI product, from Riya'
  );
  assert.equal(
    buildContactEmail({ ...body, topic: 'a\r\nBcc: x' }).subject,
    'a Bcc: x, from Riya'
  );
});

test("the visitor's text is escaped and keeps its line breaks", () => {
  const { html } = buildContactEmail({
    name: '<b>Riya</b>',
    email: 'a&b@example.com',
    message: '<img src=x onerror="go()">\nsecond \'line\'',
    topic: '<script>',
  });
  assert.doesNotMatch(html, /<img|<script|<b>/);
  assert.match(html, /&lt;b&gt;Riya&lt;\/b&gt;/);
  assert.match(html, /a&amp;b@example\.com/);
  assert.match(html, /&quot;go\(\)&quot;&gt;<br>second &#39;line&#39;/);
});
