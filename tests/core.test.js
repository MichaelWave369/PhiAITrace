import test from "node:test";
import assert from "node:assert/strict";
import {serviceFor,classifyRequest,estimate,receipt,appendHistory,replaceRecent,MAX_HISTORY,MAX_RECENT_TABS,hosts} from "../extension/core.js";
const obs=(url,extra={})=>classifyRequest({method:"POST",tabId:1,url,...extra});
const scenario={requests:100,whLow:0.3,whHigh:3,pue:1.2,carbon:400,water:0.5};
test("exact HTTPS service matching and spoof rejection",()=>{
  assert.equal(serviceFor("https://chatgpt.com/c/private")?.name,"ChatGPT");
  for(const url of ["http://chatgpt.com","https://chatgpt.com.evil.test","https://evil.test/?chatgpt.com","https://chatgpt.com@evil.test","https://u:p@chatgpt.com","https://chatgpt.com:1234","invalid"]) assert.equal(serviceFor(url),null);
});
test("known POST routes are inferred signals only",()=>{
  const fixtures=[
    ["https://chatgpt.com/backend-api/conversation?token=secret","ChatGPT","Chat request"],
    ["https://chatgpt.com/backend-api/f/conversation","ChatGPT","Chat request"],
    ["https://claude.ai/api/organizations/123/chat_conversations/abc/completion","Claude","Chat request"],
    ["https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate","Gemini","Chat request"],
    ["https://api.openai.com/v1/responses","OpenAI API","Response request"],
    ["https://api.openai.com/v1/images/generations","OpenAI API","Image request"],
    ["https://api.openai.com/v1/audio/transcriptions","OpenAI API","Transcription request"],
    ["https://api.openai.com/v1/embeddings","OpenAI API","Embedding request"],
    ["https://api.anthropic.com/v1/messages","Anthropic API","Message request"],
    ["https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent","Gemini API","Generation request"]
  ];
  for(const [url,service,activity] of fixtures) assert.deepEqual(obs(url),{service,activity,evidence:"inferred",kind:"matching-request"});
});
test("reject ordinary traffic, spoofing, malformed routes, private and background requests",()=>{
  for(const url of ["https://chatgpt.com/backend-api/conversations","https://api.openai.com/v1/models","https://api.openai.com/v1/responses/extra","https://chatgpt.com.evil.test/backend-api/conversation","https://generativelanguage.googleapis.com/v1beta/models/abc:countTokens"]) assert.equal(obs(url),null);
  for(const extra of [{method:"GET"},{method:"OPTIONS"},{tabId:-1},{tabId:"1"},{incognito:true}]) assert.equal(obs("https://api.openai.com/v1/responses",extra),null);
});
test("scenario units and PUE applied once; direct water uses IT energy",()=>{
  const r=estimate(scenario);
  assert.deepEqual(r.itKwh,[0.03,0.3]);
  assert.deepEqual(r.facilityKwh,[0.036,0.36]);
  assert.ok(Math.abs(r.carbonKg[0]-0.0144)<1e-12);
  assert.deepEqual(r.directWaterL,[0.015,0.15]);
  assert.equal(r.evidence,"scenario");
});
test("zero scenario, exact zero water/CO2, invalid input rejected",()=>{
  assert.deepEqual(estimate({...scenario,requests:0}).facilityKwh,[0,0]);
  assert.deepEqual(estimate({...scenario,carbon:0,water:0}).directWaterL,[0,0]);
  for(const invalid of [{requests:-1},{requests:1.5},{whLow:9},{whHigh:Infinity},{pue:0.9},{carbon:NaN},{water:-1},{requests:"100"},{whLow:null}]) assert.throws(()=>estimate({...scenario,...invalid}),RangeError);
});
test("ledger receipts discard secrets and unknown fields; limits enforced",()=>{
  const signal=obs("https://api.openai.com/v1/responses?secret=123");
  const event=receipt({...signal,url:"secret",prompt:"private",headers:{authorization:"secret"}},123);
  assert.deepEqual(Object.keys(event).sort(),["activity","evidence","kind","service","time"]);
  assert.throws(()=>receipt({...signal,activity:"invented"},123));
  let history=[],recent={};
  for(let i=0;i<MAX_HISTORY+3;i++) history=appendHistory(history,{...event,time:i,extra:"secret"});
  for(let i=0;i<MAX_RECENT_TABS+3;i++) recent=replaceRecent(recent,i,{...event,time:i});
  assert.equal(history.length,MAX_HISTORY);assert.equal(history[0].time,3);
  assert.equal(Object.keys(recent).length,MAX_RECENT_TABS);assert.equal(recent[0],undefined);
  assert.equal(JSON.stringify(history).includes("secret"),false);
});
test("permission list is exact and bounded",()=>{assert.equal(hosts.length,6);assert.ok(hosts.every(h=>/^https:\/\/[^/*]+\/\*$/.test(h)));});
