import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { makeHandler } from "./api/razorpay-canary.mjs";
const secret="unit-test-only";
const raw=(amount=9900)=>Buffer.from(JSON.stringify({event:"payment.captured",payload:{payment:{entity:{id:"pay_fixture",order_id:"order_fixture",amount,currency:"INR",captured:true,status:"captured",amount_refunded:0}}}}));
const sig=body=>createHmac("sha256",secret).update(body).digest("hex");
let seen=[];
const fake=result=>async (url,opts)=>{seen.push({url,opts});return Response.json({result});};
async function call(body,signature,upstream=fake("credited"),env={DP_RAZORPAY_RELAY_SECRET:secret,VERCEL_ENV:"production"}) {
  const h=makeHandler(upstream,env);
  const res={statusCode:0,setHeader(){},end(){}};
  await h({method:"POST",headers:{"x-razorpay-signature":signature},async *[Symbol.asyncIterator](){yield body;}},res);
  return res.statusCode;
}
assert.equal(await call(raw(),undefined),401);
assert.equal(await call(raw(),"0".repeat(64)),401);
assert.equal(seen.length,0);
for(const a of [9900,29900,49900]) { const b=raw(a); assert.equal(await call(b,sig(b)),204); assert.equal(seen.at(-1).url,"https://www.defencepathshala.in/api/wallet/webhook");assert.deepEqual(seen.at(-1).opts.body,b); }
const b=raw(); assert.equal(await call(b,sig(b),fake("already_credited")),204);
assert.equal(await call(b,sig(b),fake("mismatch")),204);
assert.equal(await call(b,sig(b),fake("disabled")),502);
assert.equal(await call(b,sig(b),async()=>new Response("not ready",{status:404})),502);
assert.equal(await call(b,sig(b),async()=>new Response(null,{status:307})),502);
assert.equal(await call(b,sig(b),fake("credited"),{DP_RAZORPAY_RELAY_SECRET:secret,VERCEL_ENV:"preview"}),503);
const ignored=Buffer.from('{"event":"order.paid"}');assert.equal(await call(ignored,sig(ignored)),204);
const huge=Buffer.alloc(256001);assert.equal(await call(huge,sig(huge)),413);
console.log("Permanent relay checks passed: signature, three packs, replay, off/retry, no redirect, preview guard and size.");
