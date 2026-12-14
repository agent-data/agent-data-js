import {AgentData,AgentDataError,type JobSearchCriteria,type JobPage,type JobSearch,type JobFullPage,type JobBasicPage} from '@agent-data/sdk';
const sdk=new AgentData({apiKey:'caller-key'});
const criteria:JobSearchCriteria={keywords:'software engineer',location:'London, United Kingdom',workplaceTypes:['remote','native provider label'],posted:{start:'2026-11-01T00:00:00Z'},sources:['linkedin-com','hiring-cafe']};
async function consumer(view:'basic'|'full',optionalView:'full'|undefined) {
  const basic=await sdk.find.jobs.search(criteria);
  const full:JobFullPage=await sdk.find.jobs.search(criteria,{view:'full'});
  const page:JobPage=await sdk.find.jobs.search(criteria,{view});
  const nativeBasic:JobBasicPage=(await sdk.find.jobs.getPage('returned-cursor')).data;
  const nativeFull:JobFullPage=await sdk.find.jobs.getPage('returned-cursor',{view:'full',responseStyle:'data'});
  const optional=await sdk.find.jobs.getPage('returned-cursor',{view:optionalView});
  // @ts-expect-error optional full view can select basic at runtime
  const misleading:JobFullPage=optional.data;
  const dynamic=await sdk.find.jobs.getPage('returned-cursor',{view});
  if(dynamic.data.view==='full')dynamic.data.sourceOutcomes;
  // @ts-expect-error basic does not expose collected descriptions
  basic.results[0].description;
  // @ts-expect-error basic does not expose source outcomes
  nativeBasic.sourceOutcomes;
  if(page.view==='full')page.results[0].description;
  const status:JobSearch=(await sdk.find.jobs.startSearch(criteria,{idempotencyKey:'saved-submission'})).data;
  if(status.status==='succeeded')status.result.firstPageCursor;
  if(status.status==='failed')status.error.code;
  // @ts-expect-error successful result exists only after discriminant narrowing
  status.result;
  const nonthrow=await sdk.find.jobs.getSearch(status.id,{throwOnError:false,responseStyle:'data'});
  // @ts-expect-error native nonthrow data may be undefined
  nonthrow.id;
  const fields=await sdk.find.jobs.getPage('cursor',{throwOnError:false});
  if(fields.data)fields.data.results;
  const complete=await sdk.find.jobs.waitForSearch(status.id,{onSearch:s=>{s.status;},onResponse:({request,response,phase})=>{request.url;response.status;phase;}});
  complete.result.firstPageCursor;
  // @ts-expect-error submission does not accept presentation
  sdk.find.jobs.startSearch(criteria,{view:'full'});
  // @ts-expect-error compound helpers throw and return domain data
  sdk.find.jobs.search(criteria,{throwOnError:false});
  const detail=full.results[0].detailRequest;
  if(detail){const source=await sdk.apis.open(detail.apiHandle);await source.request(detail.operation,detail.inputs);}
  await sdk.find({category:'shopping',query:'running shoes'});
  await sdk.find({category:'dining',filters:{location:'London'}});
  try{await sdk.find.jobs.search(criteria);}catch(error){if(error instanceof AgentDataError){error.searchId;error.phase;error.cursor;}}
}
// @ts-expect-error New job searches use the typed jobs namespace.
sdk.find({category:'jobs',query:'software engineer'});
type CanonicalValue=string|number|boolean|null|CanonicalValue[]|{[key:string]:CanonicalValue};
async function canonicalType(){const page=await sdk.find.jobs.getPage('returned-cursor',{view:'full',responseStyle:'data'});const posting:Record<string,CanonicalValue>|null=page.results[0].jobPosting;return posting;}
