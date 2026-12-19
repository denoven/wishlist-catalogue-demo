import {HttpError} from './domain.mjs';

export const catalogOrderKey = 'system/catalog-order';
export const defaultCatalogOrder = () => ({mode:'newest',ids:[],revision:0});

// Existing admin-created products have a monotonic sortOrder. Use that instead
// of inventing creation timestamps. Preserve the original order of seed cards.
export function newestFirst(products,seedIds) {
 const seed = seedIds instanceof Set ? seedIds : new Set(seedIds);
 const rank = p => Number.isFinite(p.sortOrder) ? p.sortOrder : 0;
 return [...products].sort((a,b)=>{
  const aSeed=seed.has(a.id),bSeed=seed.has(b.id);
  if(aSeed!==bSeed)return aSeed?1:-1;
  return (aSeed?rank(a)-rank(b):rank(b)-rank(a))||a.id.localeCompare(b.id);
 });
}
export function orderProducts(newest,setting) {
 if(setting.mode!=='manual')return newest;
 const byId=new Map(newest.map(p=>[p.id,p]));
 const saved=new Set(setting.ids);
 // Products created/restored after the last save stay at the top until arranged.
 return [...newest.filter(p=>!saved.has(p.id)),...setting.ids.map(id=>byId.get(id)).filter(Boolean)];
}
export function validateCatalogOrder(raw,products,{complete=false}={}) {
 if(!raw||!['newest','manual'].includes(raw.mode)||!Array.isArray(raw.ids)||raw.ids.length>1500||
    raw.ids.some(id=>typeof id!=='string'||!id||id.length>100)||new Set(raw.ids).size!==raw.ids.length)
  throw new HttpError(400,'Invalid catalogue order.');
 if(raw.mode==='newest'){
  if(raw.ids.length)throw new HttpError(400,'Automatic catalogue order does not accept manual positions.');
  return {mode:'newest',ids:[]};
 }
 const expected=new Set(products.filter(p=>!complete||!p.archived).map(p=>p.id));
 if(raw.ids.some(id=>!expected.has(id)))throw new HttpError(complete?409:400,'The catalogue changed. Refresh before saving the order.');
 if(complete&&raw.ids.length!==expected.size)throw new HttpError(409,'The catalogue changed. Refresh before saving the order.');
 return {mode:'manual',ids:[...raw.ids]};
}
export async function readCatalogOrder(store) {
 return (await store.get(catalogOrderKey,{type:'json'}))||defaultCatalogOrder();
}
export async function writeCatalogOrder(store,details,revision) {
 const current=await store.getWithMetadata(catalogOrderKey,{type:'json'});
 const previous=current?.data||defaultCatalogOrder();
 if(!Number.isSafeInteger(revision)||revision!==previous.revision)
  throw new HttpError(409,'The catalogue order changed. Refresh before saving.');
 const next={...details,revision:previous.revision+1};
 const result=await store.setJSON(catalogOrderKey,next,current?{onlyIfMatch:current.etag}:{onlyIfNew:true});
 if(!result.modified)throw new HttpError(409,'The catalogue order changed. Refresh before saving.');
 return next;
}
