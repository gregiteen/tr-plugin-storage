// Explicit browser acceptance. Uses the existing Core Playwright dependency,
// exact native frame document and command validator; no real dashboard session.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const [core,installedRoot,cliBin]=process.argv.slice(2);
if(Boolean(installedRoot)!==Boolean(cliBin))throw Error('Installed root and CLI must be specified together');
if(!core)throw Error('Provide the existing Core checkout path');
const requireCore=createRequire(join(resolve(core),'package.json'));
const {chromium}=requireCore('playwright');
const {pluginFrameDocument,allowedFrameCommand,browserPluginOperations,pluginCommandTimeouts}=await import(pathToFileURL(join(resolve(core),'frontend/src/components/plugins/plugin-frame.ts')));
const manifest=JSON.parse(await readFile(installedRoot?join(installedRoot,'plugin.json'):new URL('../plugin.json',import.meta.url),'utf8'));
const source=await readFile(installedRoot?join(installedRoot,'ui/home.js'):new URL('../ui/home.js',import.meta.url),'utf8');
const ops=browserPluginOperations({manifest,cli:manifest.cli}).filter(c=>c.effect==='read').map(c=>c.name);
for(const op of ['copy-drill','restore-drill','source-file-plan','directory-plan','cross-pool-drill'])assert.ok(!ops.includes(op));
const allowed=new Set(ops),channel='storage-browser-acceptance';
const execute=promisify(execFile);
const live=async(op,args)=>{
 const {stdout}=await execute(cliBin??'total-recall',['storage',op,...args],{timeout:60000,maxBuffer:4*1024*1024});
 return JSON.parse(stdout);
};
// Only known safe commands use live runtime. Private provider/account cases are synthetic.
const pressure=await live('pressure',['--target','40GB','--json']);
assert.equal(pressure.effect,'preview-only');assert.equal(pressure.actualReclaimedBytes,0);
const results={pressure,inventory:{coverage:'partial',disks:[{hostname:'fixture-offline',state:'offline',availableBytes:null}],providers:[]},mounts:{nodes:[]},'backup-health':{coverage:'local-automation-metadata-only',sourceComplete:false,jobs:[{name:'Fixture backup',outcome:'failed',lastRun:{state:'failed'},lastRunAgeMs:7200000,restoreVerified:false},{name:'Conflicting fixture',outcome:'conflicting-evidence',lastRun:null,restoreVerified:false}]},'cleanup-plan':{state:'unread',estimatedReclaimableBytes:null,actualReclaimedBytes:0,candidates:[]},'shared-drives':{drives:[]},'drive-scan':{coverage:'partial',files:0,knownBytes:'0',pendingScopes:1,largest:[]}};
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 // No third-party requests from the test; do not contact live browser/credential services.
 await page.route('**/*',r=>r.abort());
 let calls=[],held=null;
 await page.exposeFunction('storageTestRun',async request=>{
  if(!allowedFrameCommand(request,allowed))throw Error('Rejected by native frame command policy');
  calls.push(request.subcommand);
  if(request.subcommand==='placement-plan')return live('placement-plan',request.args);
  if(request.subcommand==='drive-browse'){
   if(request.args.includes('old@example.test'))return new Promise(resolve=>{held=resolve;});
   return {coverage:'partial',files:[{name:'NEW_SCOPE',id:'fixture',sizeBytes:'9223372036854775807'}],nextPageToken:'next'};
  }
  return results[request.subcommand];
 });
 await page.setContent('<iframe sandbox="allow-scripts" title="Storage interface" style="width:100%;height:850px;border:0"></iframe>');
 await page.evaluate(({html,channel})=>{
  const frame=document.querySelector('iframe');window.addEventListener('message',async e=>{
   if(e.source!==frame.contentWindow||e.origin!=='null'||e.data?.channel!==channel||e.data.type!=='run')return;
   try{const result=await window.storageTestRun(e.data);e.source.postMessage({channel,type:'result',requestId:e.data.requestId,result},'*');if(e.data.args.includes('old@example.test'))window.storageOldDelivered=true;}
   catch{e.source.postMessage({channel,type:'result',requestId:e.data.requestId,error:'Fixture request failed'},'*');}
  });frame.srcdoc=html;
 },{html:pluginFrameDocument(source,'tr-storage-home',channel,{},'storage',pluginCommandTimeouts(manifest),ops),channel});
 const frame=page.frameLocator('iframe'),home=frame.locator('tr-storage-home');
 await home.waitFor({state:'visible'});
 await frame.getByText('Capacity source:',{exact:false}).waitFor();
 await frame.getByText('fixture-offline',{exact:true}).waitFor();
 await frame.getByText('Fixture backup',{exact:true}).waitFor();
 await frame.getByText('Conflicting evidence',{exact:true}).waitFor();
 await frame.getByText('2h at observation',{exact:true}).waitFor();
 await frame.getByText('Automation metadata: Partial or conflicting',{exact:false}).waitFor();
 await frame.getByText('Production restore evidence: not verified',{exact:true}).waitFor();
 assert.equal(await frame.getByText('Not verified',{exact:true}).count(),2);
 await frame.getByRole('button',{name:'Preview placement'}).click();
 await frame.getByText('No transfer or reclamation is authorized by this preview.',{exact:true}).waitFor({timeout:65000});
 await frame.getByRole('button',{name:'Preview safe caches'}).click();
 await frame.getByText('Estimated Unavailable',{exact:false}).waitFor();
 const account=frame.getByRole('textbox',{name:'Google account'});
 await account.fill('old@example.test');
 await frame.getByRole('button',{name:'Browse',exact:true}).click();
 // Await receipt of the old request, not a fixed sleep.
 await new Promise((resolve,reject)=>{const started=Date.now();const check=()=>held?resolve():Date.now()-started>3000?reject(Error('Old request absent')):setTimeout(check,10);check();});
 await account.fill('new@example.test');
 await frame.getByRole('button',{name:'Browse',exact:true}).click();
 await frame.getByText('NEW_SCOPE',{exact:true}).waitFor();
 held({coverage:'partial',files:[{name:'OLD_PRIVATE_SCOPE'}],nextPageToken:'old'});
 await page.waitForFunction(()=>window.storageOldDelivered===true);
 await home.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await frame.getByRole('button',{name:'Next page'}).waitFor();
 assert.equal(await frame.getByText('OLD_PRIVATE_SCOPE',{exact:true}).count(),0);
 assert.equal(await frame.getByText('NEW_SCOPE',{exact:true}).count(),1);
 assert.match(await home.evaluate(e=>e.shadowRoot.textContent),/9,223,372,036,854,775,807 B/);
 await frame.getByRole('button',{name:'Shared drives',exact:true}).click();
 await frame.getByRole('button',{name:'Shared drives',exact:true}).waitFor();
 await frame.getByRole('button',{name:'Scan metadata',exact:true}).click();
 await frame.getByText('1 pending scopes',{exact:false}).waitFor();
 assert.ok(calls.includes('shared-drives')&&calls.includes('drive-scan'));
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:900});
  const layout=await home.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,focus:!!e.shadowRoot.querySelector('button')}));
  assert.ok(layout.focus&&layout.scroll<=layout.width+2,JSON.stringify({width,layout}));
 }
 assert.ok(calls.includes('pressure')&&calls.includes('placement-plan'));
 assert.ok(calls.every(x=>allowed.has(x)));assert.ok(['pressure','inventory','mounts','backup-health','placement-plan','cleanup-plan','drive-browse','shared-drives','drive-scan'].every(x=>calls.includes(x)));
 console.log(JSON.stringify({ok:true,scope:installedRoot?'installed-runtime-native-frame-in-isolated-headless-chromium':'actual-native-frame-in-isolated-headless-chromium',viewports:[1440,768,390],live:['pressure','placement-plan'],synthetic:['private Drive scope race','missing owner cache preview','offline node','failed backup'],terminalOnlyExcluded:true,authenticatedDashboardVerified:false,calls:calls.length}));
}finally{await browser.close();}
