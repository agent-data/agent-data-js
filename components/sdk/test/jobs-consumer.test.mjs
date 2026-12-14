import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {test, after} from 'node:test';
import {createRequire} from 'node:module';

const root = new URL('..', import.meta.url);
const privateApp = process.env.AGENT_DATA_PRIVATE_APP;
const app = privateApp ? pathToFileURL(path.resolve(privateApp) + path.sep) : undefined;
const consumer = await mkdtemp(path.join(tmpdir(), 'agent-data-jobs-consumer-'));
const packed = JSON.parse(execFileSync('npm', ['pack','--json','--pack-destination',consumer], {cwd:root,encoding:'utf8'}));
await writeFile(path.join(consumer,'package.json'),JSON.stringify({private:true,type:'module'}));
execFileSync('npm',['install','--prefer-offline','--ignore-scripts','--no-audit','--no-fund',path.join(consumer,packed[0].filename)],{cwd:consumer,stdio:'pipe'});
await writeFile(path.join(consumer,'entry.mjs'),"export * from '@agent-data/sdk';\n");
const {AgentData} = await import(pathToFileURL(path.join(consumer,'entry.mjs')));
after(()=>rm(consumer,{recursive:true,force:true}));

test('installed jobs catalogue traverses the actual configured producer route', {skip: privateApp ? false : 'Private producer check: set AGENT_DATA_PRIVATE_APP to the private application checkout with dependencies'}, async context => {
  execFileSync(process.execPath,['node_modules/esbuild/bin/esbuild','server/find/jobs-sdk.retained.ts','--bundle','--platform=node','--packages=external','--format=cjs','--outfile='+path.join(consumer,'producer.cjs')],{cwd:app,stdio:'pipe'});
  const require=createRequire(new URL('package.json',app));
  const {startCatalogue}=require(path.join(consumer,'producer.cjs'));
  const server=await startCatalogue(app.pathname);
  try {
    const sdk=new AgentData({baseUrl:server.baseUrl,apiKey:'local-route-caller'});
    assert.equal(typeof sdk.find,'function','Preserve the shopping/dining callable facade');
    const result=await sdk.find.jobs.listSources();
    assert.equal(result.response.status,200);
    assert.deepEqual(result.data.map(source=>source.handle),['linkedin-com','hiring-cafe','bandana-com','4dayweek-io','kleinanzeigen-de']);
    assert.ok(result.data.every(source=>Object.keys(source).sort().join(',')==='coverage,handle,name,pagination'));
    const data=await sdk.find.jobs.listSources({responseStyle:'data',throwOnError:false});
    assert.deepEqual(data,result.data);
    context.diagnostic(JSON.stringify({boundary:'installed package → actual local catalogue HTTP router; injected local caller, not deployed auth',sources:result.data,sourceCalls:0,modelCalls:0}));
  } finally { await server.close(); }
});

test('installed declarations narrow saved views and operation states and preserve native response styles',async()=>{
  await writeFile(path.join(consumer,'jobs.mts'),await readFile(new URL('./jobs-types.mts',import.meta.url)));
  execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit','--strict','--target','ES2022','--module','NodeNext','--moduleResolution','NodeNext',path.join(consumer,'jobs.mts')],{cwd:root,stdio:'inherit'});
});

test('installed wait distinguishes real terminal operation failures from successful HTTP status reads',async context=>{
  for(const name of ['cancelled','expired-queue']) {
    const capture=JSON.parse(await readFile(new URL('./fixtures/jobs-lifecycle/'+name+'-public-response.json',import.meta.url),'utf8'));
    const record=capture.response.body;
    let calls=0;const exchanges=[],states=[];
    const sdk=new AgentData({apiKey:'local-capture-caller',fetch:async request=>{
      calls++;assert.equal(request.method,capture.request.method);assert.equal(new URL(request.url).pathname,new URL(capture.request.url).pathname);
      return new Response(JSON.stringify(record),{status:capture.response.status,headers:capture.response.headers});
    }});
    const lookup=await sdk.find.jobs.getSearch(record.id);
    assert.equal(lookup.response.status,200);assert.deepEqual(lookup.data,record);
    await assert.rejects(sdk.find.jobs.waitForSearch(record.id,{onSearch:state=>{states.push(state);},onResponse:exchange=>{exchanges.push(exchange);}}),error=>{
      assert.equal(error.name,'AgentDataError');assert.equal(error.kind,'operation');assert.equal(error.phase,'execution');assert.equal(error.searchId,record.id);assert.equal(error.status,200);
      assert.equal(error.code,record.status==='failed'?record.error.code:'search_cancelled');assert.deepEqual(error.body,record);return true;
    });
    assert.equal(calls,2,'One explicit read and one helper read, without retry or page purchase');
    assert.deepEqual(states,[record]);assert.equal(exchanges.length,1);assert.equal(exchanges[0].phase,'status');
    context.diagnostic(JSON.stringify({searchId:record.id,status:record.status,readHttpStatus:200,boundary:'unchanged genuine local Temporal/HTTP response replay',calls,sourceCalls:0,modelCalls:0}));
  }
});

test('stopping a local wait preserves its ID and does not send a cancellation or retry',async()=>{
  const capture=JSON.parse(await readFile(new URL('./fixtures/jobs-lifecycle/cancelled-public-response.json',import.meta.url),'utf8'));
  let calls=0;const sdk=new AgentData({fetch:async()=>{calls++;throw Error('An already stopped wait must not send a request');}});
  const controller=new AbortController();controller.abort(new Error('Caller stopped waiting'));
  await assert.rejects(sdk.find.jobs.waitForSearch(capture.response.body.id,{signal:controller.signal}),error=>{
    assert.equal(error.kind,'wait-stopped');assert.equal(error.phase,'wait');assert.equal(error.searchId,capture.response.body.id);assert.equal(error.code,'wait_stopped');return true;
  });
  assert.equal(calls,0);
});

test('native nonthrow data failure is undefined and native fields retain the actual preparation error',async()=>{
  const sdk=new AgentData({apiKey:()=>{throw new Error('Credential provider cannot supply a key');}});
  assert.equal(await sdk.find.jobs.listSources({responseStyle:'data',throwOnError:false}),undefined);
  const fields=await sdk.find.jobs.listSources({throwOnError:false});
  assert.equal(fields.data,undefined);assert.equal(fields.error.message,'Credential provider cannot supply a key');
  await assert.rejects(sdk.find.jobs.search({keywords:'software engineer',location:'London, United Kingdom'}),error=>{
    assert.equal(error.kind,'preparation');assert.equal(error.phase,'submission');assert.equal(error.searchId,undefined);return true;
  });
});

// Retained unmodified response from the real local persistence/start/HTTP path.
test('installed submission errors retain the known search for direct and compound recovery',async()=>{
  const capture=JSON.parse(await readFile(new URL('./fixtures/jobs-lifecycle/unconfirmed-submission-public-response.json',import.meta.url),'utf8'));
  for(const method of ['startSearch','search']) {
    let calls=0;
    const sdk=new AgentData({apiKey:'local-capture-caller',fetch:async request=>{
      calls++;assert.equal(request.method,capture.request.method);assert.equal(new URL(request.url).pathname,capture.request.url);
      assert.equal(request.headers.has('Idempotency-Key'),false);
      assert.deepEqual(await request.json(),capture.request.body);
      return new Response(JSON.stringify(capture.response.body),{status:capture.response.status,headers:{'content-type':'application/json'}});
    }});
    await assert.rejects(sdk.find.jobs[method](capture.request.body),error=>{
      assert.equal(error.name,'AgentDataError');assert.equal(error.kind,'http');assert.equal(error.phase,'submission');
      assert.equal(error.searchId,capture.response.body.error.searchId);assert.equal(error.code,'job_search_submission_unconfirmed');assert.equal(error.status,503);
      assert.deepEqual(error.body,capture.response.body);assert.equal(error.request.method,'POST');assert.ok(error.cause);return true;
    });
    assert.equal(calls,1,'One submission, without hidden status, resubmission, page or cancellation requests');
  }
});

test('compound observation preserves an inner SDK failure phase and cursor while adding its known search ID',async()=>{
  const capture=JSON.parse(await readFile(new URL('./fixtures/jobs-lifecycle/cancelled-public-response.json',import.meta.url),'utf8'));
  // A caller-supplied cursor and unavailable credentials are real local inputs,
  // not a fabricated successful page or a fabricated signed service cursor.
  const cursor='caller-supplied-recovery-cursor';
  const credentialFailure=new Error('Local credential provider is unavailable');
  const unavailable=new AgentData({apiKey:()=>{throw credentialFailure;}});
  let pageFailure;
  try{await unavailable.find.jobs.getPage(cursor);}catch(error){pageFailure=error;}
  assert.equal(pageFailure.phase,'page');assert.equal(pageFailure.cursor,cursor);
  let calls=0;
  const sdk=new AgentData({apiKey:'local-capture-caller',fetch:async request=>{
    calls++;assert.equal(request.method,capture.request.method);assert.equal(new URL(request.url).pathname,new URL(capture.request.url).pathname);
    return new Response(JSON.stringify(capture.response.body),{status:capture.response.status,headers:capture.response.headers});
  }});
  await assert.rejects(sdk.find.jobs.waitForSearch(capture.response.body.id,{onSearch:()=>{throw pageFailure;}}),error=>{
    assert.equal(error.kind,'preparation');assert.equal(error.phase,'page');assert.equal(error.cursor,cursor);
    assert.equal(error.searchId,capture.response.body.id);assert.equal(error.cause,pageFailure);return true;
  });
  assert.equal(calls,1);
});
