import test from 'node:test';
import assert from 'node:assert/strict';
import {driveBrowse,sharedDrives} from '../drive.mjs';
const account='user@example.com';
const f={id:'file_1',name:'Test',mimeType:'application/octet-stream',size:'9007199254740993',modifiedTime:'2026-12-16T00:00:00Z',secret:'excluded'};
const response={ok:true,account,folderId:null,files:[f]};
test('bounded listing preserves exact bytes and strips extra fields',async()=>{
  const r=await driveBrowse({account,limit:2},async args=>{
    assert.deepEqual(args,['google-accounts','drive-list','--account',account,'--max','2','--json','--view','my-drive']);
    return response;
  });
  assert.equal(r.complete,false);assert.equal(r.files[0].sizeBytes,f.size);assert.equal(r.count,1);
  assert.ok(!JSON.stringify(r).includes('excluded'));
});
test('folder scope and unknown size preserved',async()=>{
  const r=await driveBrowse({account,folderId:'folder_1'},async args=>{
    assert.deepEqual(args.slice(-2),['--folder-id','folder_1']);
    return {...response,folderId:'folder_1',files:[{...f,size:null}]};
  });
  assert.equal(r.files[0].sizeBytes,null);
});
test('empty result remains partial',async()=>assert.equal((await driveBrowse({account},async()=>({...response,files:[]}))).complete,false));
test('invalid scopes, IDs, duplicates and limit rejected',async()=>{
  for(const opts of [{account:'--bad'},{account,folderId:'../bad'},{account,limit:51}])await assert.rejects(driveBrowse(opts,async()=>assert.fail('unexpected owner call')));
  for(const r of [{...response,account:'other@example.com'},{...response,folderId:'other'},{...response,files:[f,f]},{...response,files:[{...f,id:'../bad'}]}])await assert.rejects(driveBrowse({account},async()=>r));
  await assert.rejects(driveBrowse({account,limit:1},async()=>({...response,files:[f,{...f,id:'file_2'}]})));
});

test('continuation and shared-drive scope passed to owner, exact size preferred',async()=>{
  const r=await driveBrowse({account,driveId:'drive_1',pageToken:'previous',limit:2},async args=>{
    assert.deepEqual(args.slice(-4),['--drive-id','drive_1','--page-token','previous']);
    return {...response,driveId:'drive_1',nextPageToken:'next',incompleteSearch:false,files:[{...f,size:null,sizeBytes:'9007199254740993'}]};
  });
  assert.equal(r.nextPageToken,'next');assert.equal(r.complete,false);assert.equal(r.coverage,'page-partial');
  assert.equal(r.files[0].sizeBytes,'9007199254740993');
});
test('only a complete first scoped page may claim scope completeness',async()=>{
  const r={...response,nextPageToken:null,incompleteSearch:false};
  assert.equal((await driveBrowse({account},async()=>r)).coverage,'scope-complete');
  assert.equal((await driveBrowse({account,pageToken:'previous'},async()=>r)).coverage,'final-page');
  assert.equal((await driveBrowse({account},async()=>({...r,incompleteSearch:true}))).complete,false);
  await assert.rejects(driveBrowse({account,pageToken:'repeat'},async()=>({...r,nextPageToken:'repeat'})));
  await assert.rejects(driveBrowse({account,driveId:'drive_1'},async()=>r));
});
test('shared drives use member scope with explicit pagination',async()=>{
  const r=await sharedDrives({account,limit:5},async args=>{
    assert.deepEqual(args,['google-accounts','shared-drives','--account',account,'--max','5','--json']);
    return {ok:true,account,drives:[],nextPageToken:null};
  });
  assert.equal(r.complete,true);assert.equal(r.count,0);
  await assert.rejects(sharedDrives({account},async()=>({ok:true,account,drives:[{id:'a',name:'X'},{id:'a',name:'Y'}]})));
});
