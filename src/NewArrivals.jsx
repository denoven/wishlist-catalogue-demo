import React,{useEffect,useRef,useState} from 'react';
import './new-arrivals.css';

export default function NewArrivals({products,ids,onViewAll,onProduct,photo,price,money}){
 const rail=useRef(null),[edges,setEdges]=useState({start:true,end:false});
 const items=ids.map(id=>products.find(p=>p.id===id)).filter(Boolean);
 useEffect(()=>{
  const el=rail.current;if(!el)return;
  const update=()=>setEdges({start:el.scrollLeft<=2,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-2});
  update();el.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(update);observer?.observe(el);
  return()=>{el.removeEventListener('scroll',update);window.removeEventListener('resize',update);observer?.disconnect();};
 },[ids]);
 if(!items.length)return null;
 const move=direction=>rail.current?.scrollBy?.({left:direction*rail.current.clientWidth,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 return <section className="new-arrivals-showcase" aria-labelledby="new-arrivals-heading">
  <div className="arrivals-heading"><div><h2 id="new-arrivals-heading">New Arrivals</h2><p>Discover the latest additions to Wishlist.</p></div><button className="arrivals-view-all" onClick={onViewAll}>View All New Arrivals <span aria-hidden="true">→</span></button></div>
  <div className="arrivals-rail" ref={rail} aria-label="New arrival products">
   {items.map(p=>{
    const v=p.variants.find(v=>v.enabled&&v.quantity!==0&&(v.imageUrl||photo(p.brand,p.name,v.name,p.category)))||p.variants.find(v=>v.enabled)||p.variants[0];
    const src=v?.imageUrl||(v&&photo(p.brand,p.name,v.name,p.category))||p.imageUrl;
    const prices=p.variants.filter(v=>v.enabled&&v.quantity!==0&&v.price!=null).map(price).sort((a,b)=>a-b);
    return <button key={p.id} className="arrival-card" onClick={()=>onProduct(p.id)} aria-label={'View '+p.brand+' '+p.name}>
     <div className="arrival-photo">{src?<img src={src} alt="" loading="lazy"/>:<span>{p.brand}</span>}<span className="arrival-badge">NEW</span></div>
     <div className="arrival-info"><span className="arrival-brand">{p.brand}</span><strong>{p.name}</strong><span className="arrival-price">{prices.length?(prices[0]!==prices[prices.length-1]?'From ':'')+money(prices[0]):p.variants.some(v=>v.price==null)?'Price pending':'Out of Stock'}</span></div>
    </button>;
   })}
  </div>
  {items.length>1&&<div className="arrivals-controls"><button aria-label="Previous new arrivals" disabled={edges.start} onClick={()=>move(-1)}>‹</button><button aria-label="Next new arrivals" disabled={edges.end} onClick={()=>move(1)}>›</button></div>}
 </section>;
}
