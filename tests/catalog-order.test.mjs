import test from 'node:test';
import assert from 'node:assert/strict';
import {newestFirst,orderProducts,validateCatalogOrder,defaultCatalogOrder} from '../netlify/lib/catalog-order.mjs';
const items=[{id:'seed1',sortOrder:0},{id:'seed2',sortOrder:1},{id:'added1',sortOrder:2},{id:'added2',sortOrder:3}];
const seedIds=new Set(['seed1','seed2']);
const ids=ps=>ps.map(p=>p.id);
test('new cards precede seed catalogue, with seed cards retaining their carefully chosen order',()=>{
 assert.deepEqual(ids(newestFirst(items,seedIds)),['added2','added1','seed1','seed2']);
 assert.deepEqual(ids(items),['seed1','seed2','added1','added2']);
});
test('manual positions are respected and additions not yet ordered rise to top',()=>{
 const newest=newestFirst(items,seedIds);
 assert.deepEqual(ids(orderProducts(newest,{mode:'manual',ids:['seed2','seed1','added1']})),['added2','seed2','seed1','added1']);
 assert.deepEqual(ids(orderProducts(newest,defaultCatalogOrder())),ids(newest));
});
test('manual saves validate complete membership and do not accept duplicate or unknown cards',()=>{
 const active=[...items,{id:'archived',sortOrder:4,archived:true}];
 assert.deepEqual(validateCatalogOrder({mode:'manual',ids:ids(items)},active,{complete:true}),{mode:'manual',ids:ids(items)});
 for(const ids of [['seed1'],['seed1','seed1'],['seed1','seed2','added1','archived']])assert.throws(()=>validateCatalogOrder({mode:'manual',ids},active,{complete:true}));
 assert.throws(()=>validateCatalogOrder({mode:'newest',ids:['seed1']},active));
});
