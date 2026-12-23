import assert from 'node:assert/strict';
import { verifyAccess } from '../src/index.js';
const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1' };
globalThis.fetch = async url => { assert.equal(url, 'https://equip.cloudflareaccess.com/cdn-cgi/access/certs'); return new Response(JSON.stringify({ keys: [jwk] })); };
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const sign = async (payload, key = kp.privateKey, kid = 'k1') => { const h = b64({ alg: 'RS256', kid }), p = b64(payload); const s = Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(h + '.' + p))).toString('base64url'); return h + '.' + p + '.' + s; };
const env = { ACCESS_TEAM: 'equip', ACCESS_AUD: 'aud123' };
const req = t => new Request('https://x/', { headers: { 'cf-access-jwt-assertion': t } });
const ok = { aud: ['aud123'], email: 'Elena@Exemple.cat', exp: Math.floor(Date.now() / 1000) + 600, iss: 'https://equip.cloudflareaccess.com' };
assert.equal(await verifyAccess(req(await sign(ok)), env), 'elena@exemple.cat');
assert.equal(await verifyAccess(req(await sign({ ...ok, aud: ['altre'] })), env), null);
assert.equal(await verifyAccess(req(await sign({ ...ok, exp: 1 })), env), null);
assert.equal(await verifyAccess(req(await sign({ ...ok, iss: 'https://dolent.cloudflareaccess.com' })), env), null);
const other = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
assert.equal(await verifyAccess(req(await sign(ok, other.privateKey)), env), null, 'signatura falsa');
const t = await sign(ok); const [h, , s] = t.split('.');
assert.equal(await verifyAccess(req(h + '.' + b64({ ...ok, email: 'admin@x.cat' }) + '.' + s), env), null, 'payload manipulat');
console.log('OK: verificació JWT');
assert.equal(await verifyAccess(req('a.b.c'), env), null); console.log('OK: token mal format');
{ const { exp, ...senseExp } = ok; assert.equal(await verifyAccess(req(await sign(senseExp)), env), null, 'sense exp'); }
{ const { iss, ...senseIss } = ok; assert.equal(await verifyAccess(req(await sign(senseIss)), env), null, 'sense iss'); }
console.log('OK: exp i iss obligatoris');
