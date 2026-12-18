import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {settingsPath, readSettings, candidateSettingsPaths} from '../settings.mjs';

test('a repo-local TR_PLUGIN_STATE_DIR cannot hide the operator settings in the home agent state',()=>{
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'storage-settings-'));
  try{
    const env={HOME:home,TR_PLUGIN_STATE_DIR:path.join(home,'repo','.agent','skills','total-recall','plugin-state','storage')};
    const paths=candidateSettingsPaths(env);
    const expected=path.join(home,'.agent','skills','total-recall','plugin-state','storage','settings.json');
    assert.ok(paths.includes(expected),'home agent state path must be a candidate');
    assert.ok(paths.indexOf(expected)<paths.indexOf(path.join(env.TR_PLUGIN_STATE_DIR,'settings.json')),'operator state resolves before the repo-local runner state');
  }finally{fs.rmSync(home,{recursive:true,force:true});}
});

test('readSettings ignores a missing repo-local file and reads the home operator settings',()=>{
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'storage-settings-'));
  try{
    const dir=path.join(home,'.agent','skills','total-recall','plugin-state','storage');
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'settings.json'),JSON.stringify({volumeProtection:{'/Volumes/Logic':'music-only'},pressureTargetVolume:'/Volumes/AI Models'}));
    const env={HOME:home,TR_PLUGIN_STATE_DIR:path.join(home,'repo','.agent','skills','total-recall','plugin-state','storage')};
    assert.equal(settingsPath(env),path.join(dir,'settings.json'));
    assert.deepEqual(readSettings(env),{volumeProtection:{'/Volumes/Logic':'music-only'},pressureTargetVolume:'/Volumes/AI Models'});
  }finally{fs.rmSync(home,{recursive:true,force:true});}
});

test('TR_STORAGE_SETTINGS overrides every discovered location',()=>{
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'storage-settings-'));
  try{
    const override=path.join(home,'override.json');
    fs.writeFileSync(override,JSON.stringify({volumeProtection:{'/Volumes/X':'backup-protected'}}));
    const env={HOME:home,TR_STORAGE_SETTINGS:override,TR_PLUGIN_STATE_DIR:path.join(home,'state')};
    assert.equal(settingsPath(env),override);
    assert.deepEqual(readSettings(env).volumeProtection,{'/Volumes/X':'backup-protected'});
  }finally{fs.rmSync(home,{recursive:true,force:true});}
});
