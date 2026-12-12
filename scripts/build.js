import {cpSync,mkdirSync,readFileSync,writeFileSync,rmSync} from "node:fs";
const manifest=JSON.parse(readFileSync("extension/manifest.json","utf8"));
for(const target of ["chromium","firefox"]){
  const out="dist/"+target;
  rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
  cpSync("extension",out,{recursive:true});
  const m=structuredClone(manifest);
  if(target==="firefox"){
    delete m.minimum_chrome_version;
    m.background={scripts:["background.js"],type:"module"};
    m.browser_specific_settings={gecko:{id:"phiaitrace@phi369labs.org",strict_min_version:"128.0",data_collection_permissions:{required:["none"]}}};
  }
  writeFileSync(out+"/manifest.json",JSON.stringify(m,null,2)+"\n");
  console.log("Built "+out);
}
