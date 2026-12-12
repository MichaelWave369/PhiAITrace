import {hosts,serviceFor,estimate,limits} from "./core.js";
const api=globalThis.browser||globalThis.chrome;
const $=id=>document.getElementById(id);
const set=(id,value)=>{$(id).textContent=value;};
const fail=(id)=>set(id,"Local operation could not finish. Try again.");
for(const button of document.querySelectorAll("nav button")) button.addEventListener("click",()=>{
  for(const peer of document.querySelectorAll("nav button")) {
    const active=peer===button;
    peer.setAttribute("aria-pressed",String(active));
    $(peer.dataset.view).hidden=!active;
  }
  if(button.dataset.view==="ledger") void refreshLedger();
});
let activeTab;
async function refreshObserve(){
  [activeTab]=await api.tabs.query({active:true,currentWindow:true});
  const service=serviceFor(activeTab?.url);
  const granted=await api.permissions.getAll();
  const count=hosts.filter(h=>granted.origins?.includes(h)).length;
  const {recent={}}=await api.storage.session.get("recent");
  const event=recent[activeTab?.id];
  set("permission",count+" of "+hosts.length+" supported hosts granted.");
  $("enable").disabled=count===hosts.length;
  $("disable").disabled=count===0;
  set("service",event?.service||service?.name||"No recognized AI service");
  set("signal",event?"OBSERVED • matching network request":service?"RECOGNIZED • service domain":"UNKNOWN • no supported signal");
  set("explanation",event?"INFERRED: "+event.activity+". This is a request attempt, not confirmed model execution or a completed response.":service?"This domain is associated with AI features. Merely visiting does not establish that AI was used.":"AI may still be present in this page or behind its servers; this extension cannot see every operation.");
  set("time",event?"Last matching request: "+new Date(event.time).toLocaleString():"No matching request recorded for this tab.");
}
$("enable").addEventListener("click",async()=>{
  try{await api.permissions.request({origins:hosts});await refreshObserve();}catch{fail("permission");}
});
$("disable").addEventListener("click",async()=>{
  try{await api.permissions.remove({origins:hosts});await refreshObserve();}catch{fail("permission");}
});
api.storage.onChanged.addListener((changes,area)=>{if(area==="session"&&changes.recent) void refreshObserve().catch(()=>fail("signal"));});
async function request(message){
  const response=await api.runtime.sendMessage(message);
  if(!response?.ok) throw new Error("Local request failed");
  return response;
}
let records=[];
function renderLedger(data){
  records=Array.isArray(data.history)?data.history:[];
  $("history").checked=!!data.historyEnabled;
  $("events").replaceChildren();
  for(const event of [...records].reverse()){
    const item=document.createElement("li");
    item.textContent=new Date(event.time).toLocaleString()+" • "+event.service+" • "+event.activity+" (inferred)";
    $("events").append(item);
  }
  set("ledger-status",records.length+" saved records");
  $("export").disabled=records.length===0;
  $("clear").disabled=records.length===0;
}
async function refreshLedger(){try{renderLedger(await request({type:"status"}));}catch{fail("ledger-status");}}
$("history").addEventListener("change",async()=>{
  const enabled=$("history").checked;
  $("history").disabled=true;
  try{renderLedger(await request({type:"history",enabled}));}
  catch{$("history").checked=!enabled;fail("ledger-status");}
  finally{$("history").disabled=false;}
});
$("clear").addEventListener("click",async()=>{
  try{renderLedger(await request({type:"clear"}));}catch{fail("ledger-status");}
});
$("export").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({schema:"phiaitrace-ledger-v1",records},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="phiaitrace-ledger.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function calculate(){
  $("results").replaceChildren();set("calc-error","");
  try{
    const input=Object.fromEntries(Object.keys(limits).map(k=>[k,$("calculator").elements[k].valueAsNumber]));
    const result=estimate(input);
    for(const [name,range,unit] of [["IT electricity",result.itKwh,"kWh"],["Facility electricity",result.facilityKwh,"kWh"],["Electricity-related emissions",result.carbonKg,"kg CO₂e"],["Direct consumptive cooling water",result.directWaterL,"L"]]){
      const metric=document.createElement("div"),strong=document.createElement("strong");
      const fmt=n=>n.toLocaleString(undefined,{maximumSignificantDigits:4});
      metric.className="metric";metric.append(name);
      strong.textContent=fmt(range[0])+" – "+fmt(range[1])+" "+unit;
      metric.append(strong);$("results").append(metric);
    }
  }catch{set("calc-error","Enter valid values; low energy must not exceed high energy.");}
}
$("calculator").addEventListener("submit",e=>{e.preventDefault();calculate();});
$("calculator").addEventListener("input",calculate);
calculate();
void refreshObserve().catch(()=>fail("signal"));
void refreshLedger();
