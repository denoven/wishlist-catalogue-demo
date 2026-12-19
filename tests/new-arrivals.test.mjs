import test from 'node:test';
import assert from 'node:assert/strict';
import {selectNewArrivals,defaultNewArrivals} from '../src/new-arrivals.mjs';
import {validateNewArrivals} from '../netlify/lib/new-arrivals.mjs';
const products=Array.from({length:32},(_,n)=>({id:'p'+n,visible:true,archived:false,variants:[{enabled:true,archived:false}]}));
const candidates=products.slice(1).map(p=>p.id).reverse();
test('selects eight newest cards and a rolling 24-card collection independent of catalogue order',()=>{
 const state=selectNewArrivals(products,candidates,defaultNewArrivals());
 assert.deepEqual(state.showcaseIds,candidates.slice(0,8));assert.deepEqual(state.productIds,candidates.slice(0,24));
 assert.deepEqual(selectNewArrivals([...products].reverse(),candidates,defaultNewArrivals()),state);
 assert.ok(!state.productIds.includes('p0'));
});
test('pins first, exclusions override and only public products appear',()=>{
 const ps=structuredClone(products);ps[31].visible=false;ps[30].archived=true;ps[29].variants[0].archived=true;ps[28].variants[0].enabled=false;
 const state=selectNewArrivals(ps,candidates,{enabled:true,includeIds:['p0','p31','p5'],excludeIds:['p27']});
 assert.deepEqual(state.showcaseIds,['p0','p5','p26','p25','p24','p23','p22','p21']);
 assert.ok(!state.productIds.includes('p27'));assert.equal(state.productIds.length,24);
 assert.deepEqual(selectNewArrivals(ps,candidates,{enabled:false,includeIds:['p0'],excludeIds:[]}),{enabled:false,productIds:[],showcaseIds:[]});
});
test('validates settings and rejects excessive pins, overlap, duplicates and unknown products',()=>{
 const good={enabled:true,includeIds:['p0'],excludeIds:['p1']};
 assert.deepEqual(validateNewArrivals(good,products),good);
 for(const invalid of [{...good,enabled:'true'},{...good,includeIds:['p0','p0']},{...good,excludeIds:['p0']},{...good,includeIds:['unknown']},{...good,includeIds:products.slice(0,9).map(p=>p.id)}])assert.throws(()=>validateNewArrivals(invalid,products));
});
