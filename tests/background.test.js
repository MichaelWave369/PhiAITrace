import test from "node:test";
import assert from "node:assert/strict";
const sleep=()=>new Promise(r=>setTimeout(r,0));
function area(){
  const data={};
  return {
    data,
    async get(keys){return Object.fromEntries((Array.isArray(keys)?keys:[keys]).filter(k=>k in data).map(k=>[k,structuredClone(data[k])]));},
    async set(values){Object.assign(data,structuredClone(values));},
    async remove(key){delete data[key];}
  };
}
function hook(){return {listener:null,args:null,addListener(fn,...args){this.listener=fn;this.args=args;}};}
test("background: opt-in history, tab isolation, no raw payloads, revocation and clear",async()=>{
  const local=area(),session=area(),badges={};
  const request=hook(),removed=hook(),updated=hook(),permissionRemoved=hook(),message=hook();
  globalThis.chrome={
    storage:{local,session},
    webRequest:{onBeforeRequest:request},
    tabs:{onRemoved:removed,onUpdated:updated,async get(id){return {id,incognito:id===99};}},
    action:{async setBadgeBackgroundColor(){},async setBadgeText({tabId,text}){badges[tabId]=text;}},
    permissions:{onRemoved:permissionRemoved},
    runtime:{id:"test-extension",onMessage:message}
  };
  try {
    await import("../extension/background.js");
    assert.equal(request.args.length,1); // no requestBody or headers option
    const send=(type,extra={})=>new Promise(resolve=>message.listener({type,...extra},{id:"test-extension"},resolve));
    const emit=(tabId=1)=>request.listener({tabId,method:"POST",url:"https://chatgpt.com/backend-api/conversation?private=secret",requestBody:{raw:"secret"}});
    emit();await send("status");
    assert.equal(local.data.history,undefined);assert.equal(session.data.recent[1].service,"ChatGPT");assert.equal(badges[1],"AI?");
    assert.equal(message.listener({type:"clear"},{id:"other"},()=>{}),false);
    assert.equal(message.listener({type:"clear"},{id:"test-extension",tab:{}},()=>{}),false);
    await send("history",{enabled:true});
    emit(1);emit(2);emit(99);
    const result=await send("status");
    assert.equal(result.history.length,2);
    assert.equal(JSON.stringify(result).includes("secret"),false);
    assert.equal(session.data.recent[99],undefined);
    updated.listener(1,{status:"loading"});await send("status");
    assert.equal(session.data.recent[1],undefined);assert.equal(badges[1],"");
    assert.equal(session.data.recent[2].service,"ChatGPT");
    permissionRemoved.listener();await send("status");
    assert.equal(session.data.recent,undefined);assert.equal(badges[2],"");
    await send("clear");assert.equal(local.data.history,undefined);
    emit(2);await send("status");assert.equal(local.data.history.length,1);
    await send("history",{enabled:false});assert.equal(local.data.history,undefined);
    emit(2);await send("status");assert.equal(local.data.history,undefined);
    removed.listener(2);await send("status");assert.equal(session.data.recent[2],undefined);
    await sleep();
  } finally{delete globalThis.chrome;}
});
