import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
globalThis.HTMLElement=class{};
const registrations=new Map();
globalThis.customElements={get:k=>registrations.get(k),define:(k,v)=>registrations.set(k,v)};
const {StorageHome}=await import('../ui/home.js');
test('native Home is registered and manifest binds read-only commands',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../plugin.json',import.meta.url),'utf8'));
 assert.equal(registrations.get('tr-storage-home'),StorageHome);
 assert.equal(manifest.ui.home,'home');
 for(const op of ['pressure','inventory','mounts','backup-health','cleanup-plan','drive-browse','shared-drives','drive-scan','placement-plan']){
  assert.equal(manifest.cli.subcommands.find(c=>c.name===op)?.effect,'read');
 }
});
test('Home uses host runner, parses output and fails closed on missing or malformed responses',async()=>{
 const home=new StorageHome(),calls=[];
 home.host={run:async(op,args)=>{calls.push([op,args]);return {output:'{"state":"observed"}'};}};
 await home.refresh();
 assert.deepEqual(calls.map(x=>x[0]),['pressure','inventory','mounts','backup-health']);
 assert.ok(calls.every(x=>x[1].includes('--json')));
 assert.equal(home.data.pressure.state,'observed');
 home.host={run:async()=>({output:'bad'})};await home.run('pressure');
 assert.equal(home.data.pressure.unavailable,true);
});
test('Drive cursor cannot be reused under a different scope',async()=>{
 const home=new StorageHome(),calls=[];
 home.account='a@example.com';
 home.host={run:async(op,args)=>{calls.push([op,args]);return {output:{nextPageToken:'fixture-cursor'}};}};
 await home.browse();await home.browse(true);
 assert.equal(calls.length,2);assert.ok(calls[1][1].includes('fixture-cursor'));
 home.account='b@example.com';await home.browse(true);
 assert.equal(calls.length,2);
});

test('Home passes an explicit binary capacity target through the host runner',async()=>{
 const home=new StorageHome(),calls=[];
 home.target='40GiB';home.host={run:async(op,args)=>{calls.push([op,args]);return {output:{state:'observed'}};}};
 await home.refreshPressure();
 assert.deepEqual(calls,[['pressure',['--target','40GiB','--json']]]);
});

test('Home uses a read-only placement command with explicit source and reserve',async()=>{
 const home=new StorageHome(),calls=[];home.copySize='10GB';home.reserve='5GiB';home.sourceMount='/';home.host={run:async(op,args)=>{calls.push([op,args]);return {output:{effect:'preview-only',transferAuthorized:false}};}};
 await home.previewPlacement();assert.deepEqual(calls,[['placement-plan',['--size','10GB','--reserve','5GiB','--source-mount','/','--json']]]);
});

const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
test('late Drive response cannot populate a different account or clear the current request',async()=>{
 const home=new StorageHome(),old=deferred(),current=deferred();
 home.account='old@example.com';home.host={run:(_,args)=>args.includes('old@example.com')?old.promise:current.promise};
 const first=home.browse();home.account='new@example.com';home.invalidate(['drive-browse','drive-scan','shared-drives']);
 const second=home.browse();old.resolve({output:{files:[{name:'private-old'}],nextPageToken:'old-token'}});await first;
 assert.equal(home.data['drive-browse'],undefined);assert.equal(home.busy.has('drive-browse'),true);
 current.resolve({output:{files:[{name:'new'}],nextPageToken:'new-token'}});await second;
 assert.equal(home.data['drive-browse'].files[0].name,'new');assert.equal(home.busy.size,0);
});
test('changing hosts invalidates old successes and errors; no cross-host data survives',async()=>{
 const home=new StorageHome(),old=deferred(),current=deferred();
 home.host={run:()=>old.promise};const first=home.refreshPressure();
 home.host={run:()=>current.promise};const second=home.refreshPressure();
 old.reject(Error('old host'));await first;assert.equal(home.busy.has('pressure'),true);assert.equal(home.data.pressure,undefined);
 current.resolve({output:{state:'adequate',freeBytes:42}});await second;
 assert.equal(home.data.pressure.freeBytes,42);home.host=null;assert.equal(home.data.pressure,undefined);
});
test('direct scope changes and disconnect suppress old capacity results',async()=>{
 const home=new StorageHome(),old=deferred();home.host={run:()=>old.promise};
 const first=home.refreshPressure();home.target='50GiB';old.resolve({output:{state:'pressure'}});await first;
 assert.equal(home.data.pressure,undefined);assert.equal(home.busy.size,0);
 const pending=deferred();home.host={run:()=>pending.promise};const second=home.refreshPressure();home.disconnectedCallback();pending.resolve({output:{state:'adequate'}});await second;
 assert.equal(home.data.pressure,undefined);
});
test('malformed owner arrays and failed wrapper outcomes are isolated; terminal-only commands never dispatch',async()=>{
 const home=new StorageHome(),calls=[];
 home.host={run:async(op)=>{calls.push(op);return op==='mounts'?{output:{nodes:[{mounts:'invalid'}]}}:{exitCode:1,output:{state:'observed'}};}};
 await home.run('mounts');await home.run('inventory');await home.run('copy-drill');await home.run('restore-drill');await home.run('source-file-plan');
 assert.equal(home.data.mounts.unavailable,true);assert.equal(home.data.inventory.unavailable,true);assert.deepEqual(calls,['mounts','inventory']);
});
test('exact byte formatting preserves int64 values, never displays unknown as zero',async()=>{
 const {gb}=await import('../ui/home.js');
 assert.match(gb('9223372036854775807'),/9,223,372,036,854,775,807 B$/);
 assert.equal(gb(null),'Unavailable');assert.equal(gb(Number.MAX_SAFE_INTEGER+1),'Unavailable');assert.equal(gb(0),'0 B');
});

test('backup Home distinguishes missing coverage, failure and conflicts without inferring restore proof',async()=>{
 const {backupView}=await import('../ui/home.js');
 const unknown=backupView({coverage:'unread',jobs:[]});assert.equal(unknown.failed,null);assert.equal(unknown.complete,false);
 const v=backupView({coverage:'local-automation-metadata-only',sourceComplete:false,jobs:[{name:'failure',outcome:'failed',lastRunAgeMs:7200000},{outcome:'reported-success',restoreVerified:true},{outcome:'conflicting-evidence'},{outcome:'unobserved'}]});
 assert.equal(v.failed,1);assert.equal(v.reportedSuccess,1);assert.equal(v.unobserved,1);assert.equal(v.uncertain,1);assert.equal(v.rows[0].age,'2h at observation');assert.ok(v.rows.every(j=>j.restore==='Not verified'));
});
