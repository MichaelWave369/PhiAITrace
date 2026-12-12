import {hosts,classifyRequest,receipt,appendHistory,replaceRecent} from "./core.js";
const api=globalThis.browser||globalThis.chrome;
// Queue writes so overlapping requests and clear/disable actions cannot lose updates.
let queue=Promise.resolve();
function serial(fn) {
  const job=queue.then(fn);
  queue=job.catch(e=>console.warn("PhiAITrace local operation failed",e?.name));
  return job;
}
const session=api.storage.session;
async function clearTab(tabId) {
  const {recent={}}=await session.get("recent");
  delete recent[tabId];
  await session.set({recent});
  await api.action.setBadgeText({tabId,text:""}).catch(()=>{});
}
api.webRequest.onBeforeRequest.addListener(details=>{
  const signal=classifyRequest(details);
  if (!signal) return;
  const {tabId}=details;
  const event=receipt(signal,Date.now());
  void serial(async()=>{
    const tab=await api.tabs.get(tabId).catch(()=>null);
    if (!tab || tab.incognito) return;
    const {recent={}}=await session.get("recent");
    await session.set({recent:replaceRecent(recent,tabId,event)});
    const {historyEnabled=false,history=[]}=await api.storage.local.get(["historyEnabled","history"]);
    if(historyEnabled) await api.storage.local.set({history:appendHistory(history,event)});
    await api.action.setBadgeBackgroundColor({tabId,color:"#087f83"}).catch(()=>{});
    await api.action.setBadgeText({tabId,text:"AI?"}).catch(()=>{});
  }).catch(()=>{});
},{urls:hosts}); // No requestBody, headers, blocking or response data.
api.tabs.onRemoved.addListener(tabId=>{void serial(()=>clearTab(tabId)).catch(()=>{});});
api.tabs.onUpdated.addListener((tabId,change)=>{if(change.status==="loading") void serial(()=>clearTab(tabId)).catch(()=>{});});
api.permissions.onRemoved.addListener(()=>{void serial(async()=>{
  const {recent={}}=await session.get("recent");
  await session.remove("recent");
  for(const tabId of Object.keys(recent)) await api.action.setBadgeText({tabId:Number(tabId),text:""}).catch(()=>{});
}).catch(()=>{});});
api.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id!==api.runtime.id || sender.tab || !message) return false;
  if(!["history","clear","status"].includes(message.type)) return false;
  serial(async()=>{
    if(message.type==="history") {
      if(typeof message.enabled!=="boolean") throw new Error("Invalid setting");
      await api.storage.local.set({historyEnabled:message.enabled});
      if(!message.enabled) await api.storage.local.remove("history");
    } else if(message.type==="clear") {
      await api.storage.local.remove("history");
    }
    return await api.storage.local.get(["historyEnabled","history"]);
  }).then(result=>reply({ok:true,...result}),()=>reply({ok:false}));
  return true;
});
