import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, after } from 'node:test';
import { createHash } from 'node:crypto';

const packageRoot = new URL('..', import.meta.url);
const consumer = await mkdtemp(path.join(tmpdir(), 'agent-data-platform-'));
const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', consumer], {cwd:packageRoot, encoding:'utf8'}));
await writeFile(path.join(consumer, 'package.json'), JSON.stringify({private:true,type:'module'}));
execFileSync('npm', ['install','--ignore-scripts','--prefer-offline','--no-audit','--no-fund',path.join(consumer,packed[0].filename)],{cwd:consumer,stdio:'pipe'});
await writeFile(path.join(consumer,'entry.mjs'), "export * from '@agent-data/sdk';\n");
const {AgentData,AgentDataError} = await import(pathToFileURL(path.join(consumer,'entry.mjs')));
after(()=>rm(consumer,{recursive:true,force:true}));

const historical = new URL('../../../test/fixtures/discovery/', import.meta.url);
test('installed discovery preserves prepared groups and serializes explicit empty CSV collections', async()=>{
  const raw=await readFile(new URL('search-first.json',historical),'utf8');
  assert.equal(createHash('sha256').update(raw).digest('hex'),'dc162ecf808835c3f687b040df7f92ec7914ca7318f6e39e11b840dfbe523d99');
  const data=JSON.parse(raw), calls=[];
  // The historical evidence records parsed body and HTTP 200, not raw text/headers.
  // Explicit JSON parsing permits replay without inventing missing content headers.
  const sdk=new AgentData({apiKey:'caller-key',fetch:async request=>{
    calls.push(request);
    return new Response(new TextEncoder().encode(raw),{status:200});
  }});
  const page=await sdk.apis.search({q:data.query,limit:1},{parseAs:'json'});
  assert.deepEqual(page.data,data);
  assert.equal(page.data.related.listings[0].handle,'news-ycombinator-com');
  assert.equal(page.data.related.pagination.offset,0);
  assert.ok(page.data.related.categories.length>0);
  assert.ok(Array.isArray(page.data.related.listings[0].health.routes));
  assert.equal(new URL(calls[0].url).searchParams.has('groups'),false);
  const stopped=new Error('Stop before network; no provider response is simulated');
  const inspect=new AgentData({apiKey:'caller-key',fetch:async request=>{calls.push(request);throw stopped;}});
  await assert.rejects(()=>inspect.apis.search({q:data.query,groups:['direct','related'],api_ids:['news-ycombinator-com','lobste-rs'],tags:['news,search']}),error=>error.cause===stopped);
  assert.equal(new URL(calls.at(-1).url).search,'?q=Hacker%20News%20stories%20and%20discussions&groups=direct,related&api_ids=news-ycombinator-com,lobste-rs&tags=news%2Csearch');
  const input={q:data.query,groups:[],tags:[],api_ids:[],exclude_api_ids:[]};
  await assert.rejects(()=>inspect.apis.search(input),error=>error.cause===stopped);
  assert.equal(new URL(calls.at(-1).url).search,'?q=Hacker%20News%20stories%20and%20discussions&groups=&tags=&api_ids=&exclude_api_ids=');
  await assert.rejects(()=>inspect.apis.search({q:data.query}),error=>error.cause===stopped);
  assert.equal(new URL(calls.at(-1).url).searchParams.has('groups'),false);
  assert.equal(new URL(calls.at(-1).url).searchParams.has('api_ids'),false);
});

const privateRoot=process.env.AGENT_DATA_PLATFORM_EVIDENCE;
const privateOnly={skip:privateRoot?false:'Set AGENT_DATA_PLATFORM_EVIDENCE to the private HTTP capture directory'};
async function wire(relative) {
  const manifestBytes=await readFile(path.join(privateRoot,'evidence-manifest.json'));
  assert.equal(createHash('sha256').update(manifestBytes).digest('hex'),'82c3f8d5b6f17bed4a390a3a0a173a9b6bf26fcf0c78be0a08090f3e96b4385c');
  const member=JSON.parse(manifestBytes).files.find(file=>file.path===relative);
  assert.ok(member,`Retained capture ${relative} must be in the manifest`);
  const bytes=await readFile(path.join(privateRoot,relative));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),member.sha256);
  const capture=JSON.parse(bytes);
  assert.equal(createHash('sha256').update(capture.bodyText).digest('hex'),capture.sha256);
  return capture;
}
function response(capture) {return new Response(capture.bodyText,{status:capture.status,headers:capture.headers});}
// Preserve historical responses exactly; caller inputs use the current Find contract.
function findInput(capture) {
  const {include_raw, include_shipping_country_details, ...input} = JSON.parse(capture.request.bodyText);
  return input;
}

test('catalog pages are lazy, preserve full HTTP evidence, and advance using returned metadata',privateOnly,async()=>{
  const capture=await wire('lifecycle-and-docs-metadata/catalog-first.private.json');
  const expected=JSON.parse(capture.bodyText), requests=[];
  const stopped=new Error('No later catalog page was captured; stop before network');
  const sdk=new AgentData({apiKey:'caller-key',fetch:async request=>{
    requests.push(request);
    if(requests.length===1)return response(capture);
    throw stopped;
  }});
  const input=Object.fromEntries(new URL(capture.request.url).searchParams);
  if(input.limit!==undefined)input.limit=Number(input.limit);
  if(input.offset!==undefined)input.offset=Number(input.offset);
  const pages=sdk.apis.listPages(input);
  assert.equal(requests.length,0);
  const first=(await pages.next()).value;
  assert.deepEqual(first.data,expected);
  assert.equal(requests[0].url,capture.request.url);
  assert.equal(first.response.status,capture.status);
  assert.deepEqual(Object.fromEntries(first.response.headers),capture.headers);
  assert.equal(requests.length,1);
  await assert.rejects(()=>pages.next(),error=>error.cause===stopped);
  assert.equal(new URL(requests[1].url).searchParams.get('offset'),String(expected.meta.offset+expected.meta.count));
  assert.equal(new URL(requests[1].url).searchParams.get('limit'),String(input.limit));
  assert.equal(requests.length,2);
  let calls=0;
  const breakSdk=new AgentData({apiKey:'caller-key',fetch:async()=>{calls++;return response(capture);}});
  for await(const page of breakSdk.apis.listPages(input)){assert.deepEqual(page.data,expected);break;}
  assert.equal(calls,1);
});

test('Find page traversal requests only on advance, preserves opaque cursors, and resumes explicitly',privateOnly,async()=>{
  const first=await wire('source-http/1796194246660-d190eb08-d250-4164-9081-8c5780850c1b.json');
  const next=await wire('source-http/1796194703512-2cfc001d-de7a-4979-857c-fb993d03bfb5.json');
  const captures=[first,next],bodies=[];
  const sdk=new AgentData({apiKey:'caller-key',fetch:async request=>{
    const capture=captures[bodies.length];
    assert.ok(capture,'No unrequested page or hidden retry');
    const body=await request.json();bodies.push(body);
    assert.deepEqual(body,findInput(capture));
    assert.equal(request.url,capture.request.url);
    return response(capture);
  }});
  const pages=sdk.findPages(findInput(first));
  assert.equal(bodies.length,0);
  const page1=(await pages.next()).value;
  assert.deepEqual(page1.data,JSON.parse(first.bodyText));
  assert.deepEqual(Object.fromEntries(page1.response.headers),first.headers);
  assert.equal(bodies.length,1);
  const page2=(await pages.next()).value;
  assert.deepEqual(page2.data,JSON.parse(next.bodyText));
  assert.equal(bodies.length,2);
  assert.equal((await pages.next()).done,true);
  assert.equal(bodies.length,2);
  let stoppedCount=0,continuation;
  const stopped=new AgentData({apiKey:'caller-key',fetch:async()=>{stoppedCount++;return response(first);}});
  for await(const page of stopped.findPages(findInput(first))){continuation=page.data.pagination.next_cursor;break;}
  assert.equal(stoppedCount,1);
  let resumedCount=0;
  const resumed=new AgentData({apiKey:'caller-key',fetch:async request=>{
    resumedCount++;assert.deepEqual(await request.json(),findInput(next));return response(next);
  }});
  const resumedPages=resumed.findPages({cursor:continuation});
  assert.deepEqual((await resumedPages.next()).value.data,JSON.parse(next.bodyText));
  assert.equal((await resumedPages.next()).done,true);
  assert.equal(resumedCount,1);
});

test('lifecycle metadata reads retain target, published history, live build status and real ownership denial',privateOnly,async()=>{
  const target=await wire('lifecycle-and-docs-metadata/hacker-news-extension-target.private.json');
  const extension=await wire('lifecycle-and-docs-metadata/known-extension-status.private.json');
  const build=await wire('lifecycle-and-docs-metadata/owned-extension-build-status.private.json');
  const denied=await wire('lifecycle-and-docs-metadata/known-build-status.private.json');
  const captures=[target,extension,build,denied],requests=[];
  const sdk=new AgentData({apiKey:'caller-key',fetch:async request=>{
    requests.push(request);const capture=captures.find(value=>value.request.url===request.url);
    assert.ok(capture,'Only captured read requests are replayed');return response(capture);
  }});
  for(const [capture,read] of [
    [target,()=>sdk.apis.extensionTarget(new URL(target.request.url).pathname.split('/').at(-1))],
    [extension,()=>sdk.apis.extensionStatus(JSON.parse(extension.bodyText).requestId)],
    [build,()=>sdk.apis.creationStatus(JSON.parse(build.bodyText).parse_job_id)],
  ]) {
    const result=await read();assert.deepEqual(result.data,JSON.parse(capture.bodyText));
    assert.deepEqual(Object.fromEntries(result.response.headers),capture.headers);assert.equal(result.response.status,capture.status);
  }
  assert.equal(requests.length,3,'No implicit status polling');
  const deniedId=new URL(denied.request.url).pathname.split('/').at(-1);
  await assert.rejects(()=>sdk.apis.creationStatus(deniedId),error=>{
    assert.ok(error instanceof AgentDataError);assert.equal(error.status,403);
    assert.equal(error.bodyText,denied.bodyText);assert.deepEqual(error.body,JSON.parse(denied.bodyText));return true;
  });
  const returned=await sdk.apis.creationStatus(deniedId,{throwOnError:false});
  assert.deepEqual(returned.error,JSON.parse(denied.bodyText));
  assert.equal(requests.length,5);
});

test('create and extend send caller-authored inputs without generating identities or polling',async()=>{
  const target=JSON.parse(await readFile(new URL('../../../test/fixtures/discovery/extension-target.json',import.meta.url),'utf8'));
  const stopped=new Error('Stopped before network; no build or extension is submitted');
  const requests=[];
  const sdk=new AgentData({apiKey:'caller-key',fetch:async request=>{requests.push({url:request.url,headers:request.headers,body:await request.json()});throw stopped;}});
  const input={url:'https://news.ycombinator.com/',task:'Retrieve Hacker News stories',force_new:true,target_listing_id:target.listingId,
    allow_interrupts:'disabled',model:null,recon_dossier:null,recon_inject_tokens:null,session_deadline_s:null};
  await assert.rejects(()=>sdk.apis.create(input,{idempotencyKey:'caller-authored-key'}),error=>error.cause===stopped);
  assert.equal(requests[0].url,'https://agent-data.motie.dev/api/v1/parse');
  assert.deepEqual(requests[0].body,input);assert.equal(requests[0].headers.get('Idempotency-Key'),'caller-authored-key');
  await assert.rejects(()=>sdk.apis.create(input),error=>error.cause===stopped);
  assert.equal(requests[1].headers.has('Idempotency-Key'),false);
  const extension={requestId:'12f50cb1-c16d-4d25-8bfb-3e32458d1440',listingId:target.listingId,contractVersion:target.contractVersion,
    url:'https://news.ycombinator.com/',prompt:'Retrieve Hacker News stories'};
  await assert.rejects(()=>sdk.apis.extend(extension),error=>error.cause===stopped);
  assert.equal(requests[2].url,'https://agent-data.motie.dev/api/v1/parse/extensions');
  assert.deepEqual(requests[2].body,extension);assert.equal(requests[2].headers.has('Idempotency-Key'),false);
  assert.equal(requests.length,3);
});

test('explicit data style and non-throwing modes retain native results through facade and iterator boundaries',privateOnly,async()=>{
  const first=await wire('source-http/1796194246660-d190eb08-d250-4164-9081-8c5780850c1b.json');
  const next=await wire('source-http/1796194703512-2cfc001d-de7a-4979-857c-fb993d03bfb5.json');
  const catalog=await wire('lifecycle-and-docs-metadata/catalog-first.private.json');
  const denied=await wire('lifecycle-and-docs-metadata/known-build-status.private.json');
  let count=0;
  const sdk=new AgentData({apiKey:'caller-key',fetch:async()=>response(count++===0?first:next)});
  const pages=sdk.findPages(findInput(first),{responseStyle:'data'});
  assert.deepEqual((await pages.next()).value,JSON.parse(first.bodyText));
  assert.deepEqual((await pages.next()).value,JSON.parse(next.bodyText));
  assert.equal((await pages.next()).done,true);assert.equal(count,2);
  const stopped=new Error('Stop after retained catalog page');let catalogCount=0;
  const listingSdk=new AgentData({apiKey:'caller-key',fetch:async()=>{if(catalogCount++===0)return response(catalog);throw stopped;}});
  const listings=listingSdk.apis.listPages({limit:3},{responseStyle:'data',throwOnError:false});
  assert.deepEqual((await listings.next()).value,JSON.parse(catalog.bodyText));
  assert.equal((await listings.next()).value,undefined);
  assert.equal((await listings.next()).done,true);assert.equal(catalogCount,2);
  const denialSdk=new AgentData({apiKey:'caller-key',fetch:async()=>response(denied)});
  const id=new URL(denied.request.url).pathname.split('/').at(-1);
  assert.equal(await denialSdk.apis.creationStatus(id,{responseStyle:'data',throwOnError:false}),undefined);
  let failureCount=0;
  const failed=new AgentData({apiKey:'caller-key',fetch:async()=>{failureCount++;throw stopped;}});
  const failedPages=failed.findPages(findInput(first),{throwOnError:false});
  assert.equal((await failedPages.next()).value.error,stopped);
  assert.equal((await failedPages.next()).done,true);assert.equal(failureCount,1);
});

test('installed platform types preserve lifecycle variants, rich discovery metadata and native result options',async()=>{
  await writeFile(path.join(consumer,'platform.mts'),`
import {AgentData, type CreationAccepted, type CreationStatus, type RequestOptions} from '@agent-data/sdk';
const sdk=new AgentData({apiKey:'caller-key'});
async function consume(accepted: CreationAccepted,status:CreationStatus) {
  const found=await sdk.apis.search({q:'Hacker News',groups:['direct'],tags:[],api_ids:[],direct_offset:0,related_offset:1});
  if(found.data.direct.status==='ok') {
    const routes=found.data.direct.listings[0].health?.routes;
    const endpoint:string|undefined=routes?.[0].endpoint;
    const categories=found.data.direct.categories;
  }
  const data=await sdk.apis.search({q:'Hacker News'},{responseStyle:'data'});
  const version:2=data.version;
  // @ts-expect-error data mode does not return an envelope
  const response:Response=data.response;
  for await(const page of sdk.findPages({category:'shopping',query:'running shoes'},{responseStyle:'data'})) {const id:string=page.search_id;}
  for await(const page of sdk.apis.listPages(undefined,{responseStyle:'data'})) {const more:boolean=page.meta.has_more;}
  for await(const page of sdk.apis.listPages(undefined,{throwOnError:false})) {if(page.data){const total:number=page.data.meta.total;}}
  const falseOptions:RequestOptions<false,'data'>={throwOnError:false,responseStyle:'data'};
  const maybe=await sdk.apis.list(undefined,falseOptions);
  const optionalTotal:number|undefined=maybe?.meta.total;
  const docs=await sdk.apis.docs('linkedin-com',{responseStyle:'data'}); const api:string=docs.api.base_url;
  const created=await sdk.apis.create({url:'https://news.ycombinator.com',model:null,recon_dossier:null},{idempotencyKey:'caller-key'});
  if(created.data.matched) {const listing:string=created.data.listing.id;} else {const id:string=created.data.parse_job_id;}
  const target=await sdk.apis.extensionTarget('news-ycombinator-com',{responseStyle:'data'});const versionHash:string=target.contractVersion;
  const extension=await sdk.apis.extensionStatus('caller-request-id',{responseStyle:'data'});const build:string|null=extension.buildId;
  const current=await sdk.apis.creationStatus('parse-job-id',{responseStyle:'data'});const project:string|null=current.project_id;
  const recovery=current.recovery?.availability;const managed=current.progress.managed?.engine;
  // @ts-expect-error the parse URL is required
  sdk.apis.create({task:'Stories'});
  // @ts-expect-error extension requires all five public identity/prompt fields
  sdk.apis.extend({requestId:'caller-request-id',listingId:'target'});
  // @ts-expect-error grouped discovery has no generic offset HTTP field
  sdk.apis.search({q:'Hacker News',offset:1});
}
`);
  execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit','--strict','--target','ES2022','--module','NodeNext','--moduleResolution','NodeNext',path.join(consumer,'platform.mts')],{cwd:packageRoot,stdio:'inherit'});
});

test('retained generation input accepts complete rich discovery and lifecycle data without mutation',privateOnly,async()=>{
  const {default:Ajv}=await import('ajv');
  const {default:addFormats}=await import('ajv-formats');
  const contract=JSON.parse(await readFile(new URL('../../../contracts/platform/openapi.json',import.meta.url),'utf8'));
  const ajv=new Ajv({strict:false});addFormats(ajv);
  const cases=[['DiscoveryResponse',JSON.parse(await readFile(new URL('search-first.json',historical),'utf8'))]];
  for(const [schema,file] of [
    ['CatalogPage','catalog-first.private.json'],['ExtensionTarget','hacker-news-extension-target.private.json'],
    ['ExtensionResult','known-extension-status.private.json'],['CreationStatus','owned-extension-build-status.private.json'],
  ])cases.push([schema,JSON.parse((await wire('lifecycle-and-docs-metadata/'+file)).bodyText)]);
  for(const [schema,data] of cases){
    const unchanged=structuredClone(data);
    const validate=ajv.compile({components:contract.components,$ref:'#/components/schemas/'+schema});
    assert.equal(validate(data),true,JSON.stringify(validate.errors));assert.deepEqual(data,unchanged);
  }
});

test('discovery keeps direct and related continuation independent and preserves unrequested groups',async()=>{
  const summary=JSON.parse(await readFile(new URL('summary.json',historical),'utf8'));
  const requests=[];
  for(const [name,input] of [
    ['search-next',{q:'Hacker News stories and discussions',limit:1,related_offset:1}],
    ['search-direct',{q:'Hacker News stories and discussions',limit:1,groups:['direct']}],
  ]){
    const evidence=summary.requests.find(request=>request.name===name);
    const raw=await readFile(new URL(name+'.json',historical),'utf8');
    const sdk=new AgentData({apiKey:'caller-key',fetch:async request=>{
      requests.push(request);assert.equal(new URL(request.url).pathname+new URL(request.url).search,evidence.path);
      return new Response(new TextEncoder().encode(raw),{status:evidence.status});
    }});
    const result=await sdk.apis.search(input,{parseAs:'json',responseStyle:'data'});
    assert.deepEqual(result,JSON.parse(raw));
    if(name==='search-next'){assert.equal(result.direct.pagination.offset,0);assert.equal(result.related.pagination.offset,1);assert.equal(result.related.listings[0].handle,'lobste-rs');}
    else assert.deepEqual(result.related,{status:'not_requested'});
  }
  assert.equal(requests.length,2);
});
