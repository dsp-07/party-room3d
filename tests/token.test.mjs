import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import handler from '../api/token.js';

const secret = 'a'.repeat(40); // Fake signing key, never an Ably account credential.
function response(){
  return {
    headers:{},code:200,body:null,
    setHeader(k,v){this.headers[k]=v;return this},
    status(c){this.code=c;return this},
    json(b){this.body=b;return this},
    send(b){this.body=b;return this}
  };
}
const request={method:'GET',query:{room:'test-room123',id:'123456789012345678901234'}};
test('sign a room-scoped device token request with real v3 server SDK',async()=>{
  process.env.ABLY_API_KEY='testapp.testkey:'+secret;
  const res=response();await handler(request,res);
  assert.equal(res.code,200);assert.equal(res.headers['Cache-Control'],'no-store');
  const t=res.body;
  assert.equal(t.clientId,request.query.id);
  assert.deepEqual(JSON.parse(t.capability),{'party:test-room123':['publish','subscribe']});
  assert.ok(t.nonce&&t.mac&&Number.isFinite(t.timestamp));
  const fields=[t.keyName,t.ttl??'',t.capability,t.clientId,t.timestamp,t.nonce].join('\n')+'\n';
  assert.equal(t.mac,createHmac('sha256',secret).update(fields).digest('base64'));
  assert.ok(!JSON.stringify(t).includes(secret));
});
test('reject invalid IDs, missing keys and unsupported methods',async()=>{
  const a=response();await handler({...request,query:{...request.query,room:'*'}},a);assert.equal(a.code,400);
  delete process.env.ABLY_API_KEY;
  const b=response();await handler(request,b);assert.equal(b.code,503);
  const c=response();await handler({...request,method:'POST'},c);assert.equal(c.code,405);
});
