import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hosts} from "../extension/core.js";
test("build both manifests, required assets and restrictive permissions",()=>{
  execFileSync(process.execPath,["scripts/build.js"]);
  for(const target of ["chromium","firefox"]){
    const base="dist/"+target+"/";
    const m=JSON.parse(readFileSync(base+"manifest.json","utf8"));
    assert.equal(m.manifest_version,3);
    assert.deepEqual(m.permissions,["activeTab","storage","webRequest"]);
    assert.deepEqual(m.optional_host_permissions,hosts);
    assert.equal(m.incognito,"not_allowed");assert.ok(m.content_security_policy.extension_pages.includes("connect-src 'none'"));
    assert.equal(m.host_permissions,undefined);assert.equal(m.content_scripts,undefined);
    assert.equal(target==="chromium"?m.background.service_worker:m.background.scripts[0],"background.js");
    for(const f of ["core.js","background.js","popup.js","popup.css","popup.html"]) assert.ok(existsSync(base+f));
  }
});
