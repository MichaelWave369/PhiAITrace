// Exact-host rules; experimental web UI routes may change without notice.
export const services = [
  {name:"ChatGPT",host:"chatgpt.com",routes:[["/backend-api/conversation","Chat request"],["/backend-api/f/conversation","Chat request"]]},
  {name:"Claude",host:"claude.ai",routes:[["/api/organizations/:id/chat_conversations/:id/completion","Chat request"]]},
  {name:"Gemini",host:"gemini.google.com",routes:[["/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate","Chat request"]]},
  {name:"OpenAI API",host:"api.openai.com",routes:[["/v1/chat/completions","Chat request"],["/v1/responses","Response request"],["/v1/images/generations","Image request"],["/v1/audio/transcriptions","Transcription request"],["/v1/embeddings","Embedding request"]]},
  {name:"Anthropic API",host:"api.anthropic.com",routes:[["/v1/messages","Message request"]]},
  {name:"Gemini API",host:"generativelanguage.googleapis.com",routes:[["/v1beta/models/:generate","Generation request"],["/v1/models/:generate","Generation request"]]}
];
export const hosts=services.map(s=>"https://"+s.host+"/*");
export function serviceFor(url) {
  try {
    const u=new URL(url);
    return u.protocol==="https:" && !u.username && !u.password && !u.port ? services.find(s=>s.host===u.hostname) || null : null;
  } catch { return null; }
}
function matchPath(pattern,path) {
  const a=pattern.split("/"),b=path.split("/");
  return a.length===b.length && a.every((v,i)=>v===":id" ? /^[a-zA-Z0-9_-]+$/.test(b[i]) : v===":generate" ? /^[a-zA-Z0-9_.-]+:(streamGenerateContent|generateContent)$/.test(b[i]) : v===b[i]);
}
export function classifyRequest(details) {
  if (details.method!=="POST" || !Number.isInteger(details.tabId) || details.tabId<0 || details.incognito===true) return null;
  const service=serviceFor(details.url);
  if (!service) return null;
  const path=new URL(details.url).pathname;
  const route=service.routes.find(([pattern])=>matchPath(pattern,path));
  if (!route) return null;
  return {service:service.name,activity:route[1],evidence:"inferred",kind:"matching-request"};
}
export const limits=Object.freeze({requests:[0,1000000],whLow:[0,10000],whHigh:[0,10000],pue:[1,5],carbon:[0,3000],water:[0,100]});
export function estimate(input) {
  for (const [key,[min,max]] of Object.entries(limits)) {
    const n=input[key];
    if (typeof n!=="number" || !Number.isFinite(n) || n<min || n>max) throw new RangeError("Invalid "+key);
  }
  if (!Number.isInteger(input.requests) || input.whLow>input.whHigh) throw new RangeError("Invalid count or energy range");
  const it=[input.whLow,input.whHigh].map(v=>v*input.requests/1000);
  const facility=it.map(v=>v*input.pue);
  return {itKwh:it,facilityKwh:facility,carbonKg:facility.map(v=>v*input.carbon/1000),directWaterL:it.map(v=>v*input.water),evidence:"scenario"};
}
export const MAX_HISTORY=200;
export const MAX_RECENT_TABS=100;
export function receipt(signal,time) {
  if (!Number.isFinite(time) || !services.some(s=>s.name===signal?.service && s.routes.some(r=>r[1]===signal.activity))) throw new Error("Invalid event");
  return {service:signal.service,activity:signal.activity,evidence:"inferred",kind:"matching-request",time};
}
export function appendHistory(history,event) {
  return [...(Array.isArray(history)?history:[]),receipt(event,event.time)].slice(-MAX_HISTORY);
}
export function replaceRecent(recent,tabId,event) {
  const next={...(recent||{}),[tabId]:receipt(event,event.time)};
  return Object.fromEntries(Object.entries(next).sort((a,b)=>b[1].time-a[1].time).slice(0,MAX_RECENT_TABS));
}
