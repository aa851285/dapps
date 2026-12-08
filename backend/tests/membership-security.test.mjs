import test from "node:test";
import assert from "node:assert/strict";
import { getMembershipDetails, hasMembershipFeature } from "../services/subscription/membershipService.js";
import { requireAge21 } from "../middleware/ageMiddleware.js";
import { requireVerified } from "../middleware/verifiedMiddleware.js";
import { requirePhotoOrigin } from "../middleware/photoOrigin.js";
const future = () => new Date(Date.now() + 3600000);
const past = () => new Date(Date.now() - 3600000);
const user = membership => ({ membership });
test("free members cannot message or see likes", () => {
  const details = getMembershipDetails(user({plan:"free",status:"active"}));
  assert.equal(details.features.dailyLikes,10);
  assert.equal(details.features.messaging,false);
  assert.equal(details.features.seeLikes,false);
  assert.equal(details.trialAvailable,true);
});
test("Plus trial grants five messaging contacts and expires without another trial", () => {
  const membership={plan:"plus",status:"trialing",trialUsedAt:past(),trialEndsAt:future()};
  const active=getMembershipDetails(user(membership));
  assert.equal(active.isTrial,true);
  assert.equal(active.features.maxMessagingContacts,5);
  assert.equal(active.features.seeLikes,false);
  const expired=getMembershipDetails(user({...membership,trialEndsAt:past()}));
  assert.equal(expired.plan,"free");
  assert.equal(expired.trialAvailable,false);
});
test("verified Stripe VIP grants VIP features only during an active period", () => {
  const membership={plan:"vip",status:"active",paymentProvider:"stripe",currentPeriodEndsAt:future()};
  assert.equal(hasMembershipFeature(user(membership),"seeLikes"),true);
  assert.equal(getMembershipDetails(user(membership)).features.maxMessagingContacts,null);
  for(const invalid of [{status:"past_due"},{currentPeriodEndsAt:past()},{currentPeriodEndsAt:"bad date"},{paymentProvider:"none"}]){
    assert.equal(getMembershipDetails(user({...membership,...invalid})).plan,"free");
  }
});
function invoke(middleware,req){
  let status=200,body,next=false;
  const res={status(n){status=n;return this;},json(data){body=data;return this;}};
  middleware(req,res,()=>{next=true;});
  return {status,body,next};
}
test("age guard rejects underage, missing and invalid dates",()=>{
  for(const dateOfBirth of [undefined,"invalid",new Date()]) assert.equal(invoke(requireAge21,{user:{dateOfBirth}}).status,403);
  assert.equal(invoke(requireAge21,{user:{dateOfBirth:"1990-01-01"}}).next,true);
});
test("origin guard rejects missing and foreign origins",()=>{
  const old=process.env.FRONTEND_URL;
  try{process.env.FRONTEND_URL="https://example.com";
    assert.equal(invoke(requirePhotoOrigin,{get:()=>undefined}).status,403);
    assert.equal(invoke(requirePhotoOrigin,{get:()=>"https://other.example"}).status,403);
    assert.equal(invoke(requirePhotoOrigin,{get:()=>"https://example.com"}).next,true);
  }finally{if(old===undefined)delete process.env.FRONTEND_URL;else process.env.FRONTEND_URL=old;}
});
test("identity verification guard follows server policy",()=>{
  const old=process.env.REQUIRE_ID_VERIFICATION;
  try{process.env.REQUIRE_ID_VERIFICATION="true";
    assert.equal(invoke(requireVerified,{user:{identityVerification:{status:"pending"}}}).status,403);
    assert.equal(invoke(requireVerified,{user:{identityVerification:{status:"verified"}}}).next,true);
  }finally{if(old===undefined)delete process.env.REQUIRE_ID_VERIFICATION;else process.env.REQUIRE_ID_VERIFICATION=old;}
});
