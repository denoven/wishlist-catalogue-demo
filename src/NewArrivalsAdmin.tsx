import {useState} from 'react';
import {selectNewArrivals,isPublicArrival,SHOWCASE_LIMIT,COLLECTION_LIMIT} from './new-arrivals.mjs';
import './new-arrivals.css';
type Settings={enabled:boolean,includeIds:string[],excludeIds:string[],revision:number};
export function NewArrivalsAdmin({products,candidateIds,settings,onChange,onSave,onDiscard,busy,dirty,photo}:{products:any[],candidateIds:string[],settings:Settings,onChange:(s:Settings)=>void,onSave:()=>void,onDiscard:()=>void,busy:boolean,dirty:boolean,photo:(p:any)=>string|null}){
 const [search,setSearch]=useState('');
 const preview=selectNewArrivals(products,candidateIds,{...settings,enabled:true});
 const candidates=new Set(candidateIds);
 const filtered=products.filter(p=>(p.brand+' '+p.name+' '+p.category).toLowerCase().includes(search.trim().toLowerCase()));
 function change(id:string,mode:string){
  const includeIds=settings.includeIds.filter(x=>x!==id),excludeIds=settings.excludeIds.filter(x=>x!==id);
  if(mode==='pin'){if(includeIds.length>=SHOWCASE_LIMIT)return;includeIds.push(id);}
  if(mode==='exclude')excludeIds.push(id);
  onChange({...settings,includeIds,excludeIds});
 }
 return <section className="editor-card arrivals-admin">
  <h2>New Arrivals showcase</h2>
  <label className="arrivals-toggle"><input type="checkbox" checked={settings.enabled} disabled={busy} onChange={e=>onChange({...settings,enabled:e.target.checked})}/> Show New Arrivals on the catalogue</label>
  <p>The showcase displays up to {SHOWCASE_LIMIT} cards. View All New Arrivals includes up to {COLLECTION_LIMIT}. Newly created products appear automatically; pins take priority, and excluded cards remain in the regular catalogue.</p>
  <div className="catalogue-order-save"><strong>{dirty?'Unsaved showcase changes':'Showcase settings saved'}</strong><div className="admin-toolbar">{dirty&&<button className="admin-outline" disabled={busy} onClick={onDiscard}>Discard changes</button>}<button className="admin-primary" disabled={busy||!dirty} onClick={onSave}>Save showcase</button></div></div>
  <h3>{settings.enabled?'Showcase preview':'Showcase preview (currently hidden)'}</h3>
  {!preview.showcaseIds.length?<p>No public products qualify yet. Pin a visible card or add a new product.</p>:<div className="arrivals-admin-preview">{preview.showcaseIds.map((id,index)=>{const p=products.find(p=>p.id===id),src=photo(p);return <div key={id}><span className="arrival-admin-index">{index+1}</span>{src?<img src={src} alt="" loading="lazy"/>:<div className="arrival-admin-placeholder"/>}<strong>{p.brand} {p.name}</strong>{settings.includeIds.includes(id)&&<small>Pinned</small>}</div>})}</div>}
  <h3>Choose products</h3>
  <p>{settings.includeIds.length} of {SHOWCASE_LIMIT} pins used · {preview.productIds.length} products in the New Arrivals collection.</p>
  <label>Find products<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, brand or category"/></label>
  <div className="arrivals-admin-list">{filtered.map(p=>{
   const mode=settings.includeIds.includes(p.id)?'pin':settings.excludeIds.includes(p.id)?'exclude':'auto';
   return <div className="arrivals-admin-row" key={p.id}>
    <div className="arrivals-admin-product"><div><strong>{p.brand} {p.name}</strong><small>{p.archived?'Archived':!isPublicArrival(p)?'Not public':preview.showcaseIds.includes(p.id)?'In showcase':preview.productIds.includes(p.id)?'In New Arrivals':candidates.has(p.id)?'Eligible for automatic placement':'Original catalogue product'}</small></div></div>
    <select aria-label={'New Arrivals setting for '+p.brand+' '+p.name} value={mode} disabled={busy} onChange={e=>change(p.id,e.target.value)}><option value="auto">Automatic</option><option value="pin" disabled={mode!=='pin'&&settings.includeIds.length>=SHOWCASE_LIMIT}>Pin to showcase</option><option value="exclude">Exclude</option></select>
   </div>
  })}{!filtered.length&&<p>No matching products.</p>}</div>
 </section>;
}
