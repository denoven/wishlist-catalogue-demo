import {HttpError} from './domain.mjs';
import {SHOWCASE_LIMIT,defaultNewArrivals} from '../../src/new-arrivals.mjs';
export const newArrivalsKey='system/new-arrivals';
export function validateNewArrivals(raw,products){
 if(!raw||typeof raw.enabled!=='boolean'||!Array.isArray(raw.includeIds)||!Array.isArray(raw.excludeIds)||raw.includeIds.length>SHOWCASE_LIMIT||raw.excludeIds.length>1500)
  throw new HttpError(400,'Invalid New Arrivals settings. Pin up to eight product cards.');
 const valid=new Set(products.map(p=>p.id)),all=[...raw.includeIds,...raw.excludeIds];
 if(all.some(id=>typeof id!=='string'||!valid.has(id)))throw new HttpError(409,'The catalogue changed. Refresh before saving the showcase.');
 if(new Set(all).size!==all.length)throw new HttpError(400,'An item cannot appear twice or be pinned and excluded.');
 return {enabled:raw.enabled,includeIds:[...raw.includeIds],excludeIds:[...raw.excludeIds]};
}
export async function readNewArrivals(store){
 return await store.get(newArrivalsKey,{type:'json'})||defaultNewArrivals();
}
export async function writeNewArrivals(store,details,revision){
 const current=await store.getWithMetadata(newArrivalsKey,{type:'json'}),previous=current?.data||defaultNewArrivals();
 if(!Number.isSafeInteger(revision)||revision!==previous.revision)throw new HttpError(409,'New Arrivals changed. Refresh before saving.');
 const next={...details,revision:revision+1};
 const result=await store.setJSON(newArrivalsKey,next,current?{onlyIfMatch:current.etag}:{onlyIfNew:true});
 if(!result.modified)throw new HttpError(409,'New Arrivals changed. Refresh before saving.');
 return next;
}
