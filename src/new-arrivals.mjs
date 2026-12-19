export const SHOWCASE_LIMIT=8;
export const COLLECTION_LIMIT=24;
export const defaultNewArrivals=()=>({enabled:true,includeIds:[],excludeIds:[],revision:0});
export const isPublicArrival=p=>p.visible&&!p.archived&&p.variants.some(v=>v.enabled&&!v.archived);

// Candidate IDs come from the original product-addition sequence, not the
// manually arranged catalogue order. Original seed cards are not auto-new.
export function selectNewArrivals(products,candidateIds,settings){
 if(!settings.enabled)return {enabled:false,productIds:[],showcaseIds:[]};
 const publicIds=new Set(products.filter(isPublicArrival).map(p=>p.id));
 const excluded=new Set(settings.excludeIds);
 const ids=[...new Set([...settings.includeIds,...candidateIds])].filter(id=>publicIds.has(id)&&!excluded.has(id)).slice(0,COLLECTION_LIMIT);
 return {enabled:true,productIds:ids,showcaseIds:ids.slice(0,SHOWCASE_LIMIT)};
}
