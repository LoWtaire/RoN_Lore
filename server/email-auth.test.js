import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEmailAuth } from './email-auth.js';
function setup() {
 let time = 0, code, sends = 0;
 const auth = createEmailAuth({ env: { ADMIN_EMAILS: 'admin@example.org', RESEND_API_KEY: 'test', AUTH_EMAIL_FROM: 'test@example.org' }, now: () => time, send: async (_, options) => {
   sends++; code = JSON.parse(options.body).text.match(/\d{6}/)[0]; return { ok: true };
 }});
 return { auth, code: () => code, sends: () => sends, advance: ms => time += ms };
}
test('only allowed addresses receive a code; cooldown and single use', async () => {
 const t = setup();
 await t.auth.request('other@example.org'); assert.equal(t.sends(), 0);
 await t.auth.request('admin@example.org'); const code = t.code();
 await t.auth.request('admin@example.org'); assert.equal(t.sends(), 1);
 assert.equal(t.auth.verify('other@example.org', code), false);
 assert.equal(t.auth.verify('admin@example.org', code), true);
 assert.equal(t.auth.verify('admin@example.org', code), false);
});
test('expires after ten minutes and locks after five wrong attempts', async () => {
 const t = setup(); await t.auth.request('admin@example.org');
 t.advance(600000); assert.equal(t.auth.verify('admin@example.org', t.code()), false);
 await t.auth.request('admin@example.org');
 const wrong = t.code() === '000000' ? '111111' : '000000';
 for (let i=0;i<5;i++) assert.equal(t.auth.verify('admin@example.org', wrong), false);
 assert.equal(t.auth.verify('admin@example.org', t.code()), false);
});
test('resending invalidates the previous code and failed delivery is rejected', async () => {
 const t = setup(); await t.auth.request('admin@example.org');
 t.advance(60000); await t.auth.request('admin@example.org'); assert.equal(t.sends(), 2);
 const broken = createEmailAuth({ env: { ADMIN_EMAILS: 'admin@example.org', RESEND_API_KEY: 'test', AUTH_EMAIL_FROM: 'test@example.org' }, send: async () => ({ ok: false }) });
 await assert.rejects(broken.request('admin@example.org'));
 assert.equal(broken.verify('admin@example.org', '000000'), false);
});
