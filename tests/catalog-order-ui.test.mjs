import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),temp=await mkdtemp(path.join(root,'tests/.catalog-order-ui-'));
await build({entryPoints:[root+'/src/Catalog.jsx'],outfile:path.join(temp,'component.mjs'),bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic',loader:{'.css':'empty'}});
const dom=new JSDOM('<div id="root"></div>',{url:'https://wishlist.example/'});Object.assign(globalThis,{window:dom.window,document:dom.window.document,HTMLElement:dom.window.HTMLElement,IS_REACT_ACT_ENVIRONMENT:true});Object.defineProperty(globalThis,'navigator',{value:dom.window.navigator,configurable:true});
const React=await import('react'),{createRoot}=await import('react-dom/client'),{default:Catalog}=await import(pathToFileURL(path.join(temp,'component.mjs')).href);const {act}=React;
const p=(id,name,price)=>({id,name,brand:'Test',category:'Gift',variants:[{id:'v-'+id,name:'Default',price,salePrice:null,enabled:true,quantity:null,imageUrl:'/products/photo.webp'}]});
const first=p('old','Older product',1000),second=p('new','Newer product',3000),app=createRoot(document.getElementById('root'));
const names=()=>[...document.querySelectorAll('.product-card h3')].map(h=>h.textContent);
async function render(mode,products){await act(async()=>app.render(React.createElement(Catalog,{initial:products,categories:['Gift'],catalogOrderMode:mode,newestProductIds:['new','old']})));}
async function choose(value){const select=document.querySelector('.sort-by select');await act(async()=>{select.value=value;select.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});}
await test('automatic catalogue order renders newest first and retains price sorting',async()=>{
 await render('newest',[second,first]);assert.deepEqual(names(),['Newer product','Older product']);assert.equal(document.querySelector('.sort-by select option').textContent,'Newest first');await choose('price-asc');assert.deepEqual(names(),['Older product','Newer product']);await choose('featured');
});
await test('manual order renders first and customers may independently select newest',async()=>{
 await render('manual',[first,second]);assert.deepEqual(names(),['Older product','Newer product']);assert.equal(document.querySelector('.sort-by select option').textContent,'Featured');await choose('newest');assert.deepEqual(names(),['Newer product','Older product']);
});

await test('showcase uses public IDs, filters collection, restores catalogue and focuses product',async()=>{
 const third=p('third','Third product',1500);
 const settings={enabled:true,showcaseIds:['new'],productIds:['new','third']};
 await act(async()=>app.render(React.createElement(Catalog,{initial:[first,second,third],catalogOrderMode:'manual',newestProductIds:['new','third','old'],newArrivals:settings})));
 await choose('featured');
 assert.equal(document.querySelectorAll('.arrival-card').length,1);assert.equal(document.querySelectorAll('.product-card .arrival-badge').length,2);assert.deepEqual(names(),['Older product','Newer product','Third product']);
 await act(async()=>document.querySelector('.arrivals-view-all').click());assert.deepEqual(names(),['Newer product','Third product']);
 await act(async()=>document.querySelector('.arrivals-filter button').click());assert.deepEqual(names(),['Older product','Newer product','Third product']);
 await act(async()=>document.querySelector('.arrival-card').click());assert.equal(document.activeElement.id,'product-new');
 await act(async()=>app.render(React.createElement(Catalog,{initial:[first,second,third],newArrivals:{enabled:false,showcaseIds:[],productIds:[]}})));
 assert.equal(document.querySelector('.new-arrivals-showcase'),null);assert.equal(document.querySelectorAll('.arrival-badge').length,0);
});
await act(async()=>app.unmount());dom.window.close();await rm(temp,{recursive:true,force:true});
