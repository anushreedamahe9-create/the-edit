"use client";
import {useEffect,useState} from "react";
type P={id:string;name:string;category:string;sub:string;price:number};
const lines=["Good taste takes a second…","Beauty is a mood. Loading yours…","Steaming the satin…","Matching your shade…","Styling your next look…"];
export function Transitions(){
 const [veil,setVeil]=useState<string|null>("THE EDIT.");
 useEffect(()=>{let seen=false;try{seen=!!sessionStorage.getItem("edit-intro");sessionStorage.setItem("edit-intro","1")}catch{}
  const t=setTimeout(()=>setVeil(null),seen?250:2200);
  const leave=(url:string)=>{setVeil(lines[Math.floor(Math.random()*lines.length)]);setTimeout(()=>{window.location.href=url},650)};
  const click=(e:MouseEvent)=>{const a=(e.target as HTMLElement).closest("a");if(!a||e.ctrlKey||e.metaKey||a.origin!==location.origin)return;e.preventDefault();leave(a.href)};
  const go=(e:Event)=>leave((e as CustomEvent).detail);const back=()=>setVeil(null);
  document.addEventListener("click",click);window.addEventListener("edit-go",go);window.addEventListener("pageshow",back);
  return()=>{clearTimeout(t);document.removeEventListener("click",click);window.removeEventListener("edit-go",go);window.removeEventListener("pageshow",back)}},[]);
 return <>{veil&&<div className="veil"><b>{veil}</b>{veil==="THE EDIT."&&<span>where your aesthetic lives</span>}</div>}<div className="floaties" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{left:(i*83)%100+"%",animationDelay:-i*1.7+"s",animationDuration:12+(i%5)*3+"s"}}/>)}</div></>;
}
export function Assistant({products}:{products:P[]}){
 const [open,setOpen]=useState(false);const [q,setQ]=useState("");
 const [chat,setChat]=useState<{me?:boolean;text:string;items?:P[]}[]>([{text:"Hi! Try “dress under 2000”, “serum” or “return”."}]);
 const ask=()=>{const t=q.toLowerCase().trim();if(!t)return;const max=Number(t.match(/\d{3,}/)?.[0]||1e9);
  const help=/return|refund/.test(t)?"This is a demo store, so there are no real returns. See the Help Centre.":/pay|upi/.test(t)?"Checkout is a demo. No money is taken.":/order|track/.test(t)?"Open My Orders to track your demo order.":/size/.test(t)?"Clothing comes in XS to 6XL.":"";
  const words=t.replace(/under|below|\d+|rs|₹/g," ").split(/\s+/).filter(w=>w.length>2);
  const items=help?[]:products.filter(p=>p.price<=max&&(!words.length||words.some(w=>(p.name+" "+p.category+" "+p.sub).toLowerCase().includes(w.replace(/(es|s)$/,""))))).slice(0,4);
  setChat(c=>[...c,{me:true,text:q},{text:help||(items.length?"Here are some picks:":"Nothing matched. Try “bag” or “lipstick under 1000”."),items}]);setQ("")};
 return <div className="bot">{open&&<div className="bot-box"><div className="bot-log">{chat.map((m,i)=><div key={i} className={m.me?"me":""}>{m.text}{m.items?.map(p=><a key={p.id} href={"/product/"+p.id}>{p.name}, ₹{p.price}</a>)}</div>)}</div><form onSubmit={e=>{e.preventDefault();ask()}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Ask me anything"/><button>Send</button></form></div>}<button className="bot-btn" onClick={()=>setOpen(!open)}>{open?"Close":"✦ Edit Assistant"}</button></div>;
}
export function Checkout({total,items,onDone}:{total:number;items:string[];onDone:()=>void}){
 const [pay,setPay]=useState("UPI");
 if(!items.length)return <section className="panel"><h1>Your bag is empty</h1><a href="/">Continue shopping</a></section>;
 return <form className="panel" onSubmit={e=>{e.preventDefault();const id="ED"+Date.now().toString().slice(-7);try{const old=JSON.parse(localStorage.getItem("edit-orders")||"[]");localStorage.setItem("edit-orders",JSON.stringify([{id,total,pay,items,at:new Date().toLocaleDateString("en-IN")},...old]))}catch{}onDone();window.dispatchEvent(new CustomEvent("edit-go",{detail:"/orders?new="+id}))}}>
  <h1>Checkout</h1><p>Demo store: use made-up details. No money is taken.</p><input required placeholder="Name"/><input required placeholder="City"/><input required placeholder="PIN code" pattern="\d{6}"/>
  {["UPI","Card","Cash on delivery"].map(m=><label key={m}><input type="radio" checked={pay===m} onChange={()=>setPay(m)}/> {m}</label>)}
  {pay==="UPI"&&<p>Demo UPI: a real store would open your UPI app here. Never type your UPI PIN on a demo site.</p>}{pay==="Card"&&<p>Card entry is switched off in this demo.</p>}
  <button className="dark-btn wide">Place demo order · ₹{total}</button></form>;
}
export function Orders(){
 const [list,setList]=useState<any[]>([]);const [fresh,setFresh]=useState("");
 useEffect(()=>{try{setList(JSON.parse(localStorage.getItem("edit-orders")||"[]"))}catch{}setFresh(new URLSearchParams(location.search).get("new")||"")},[]);
 return <section className="panel"><h1>{fresh?"Order placed 🎉":"My orders"}</h1>{!list.length&&<p>No orders yet. <a href="/clothing">Start shopping</a></p>}{list.map(o=><div className="order" key={o.id}><b>{o.id}</b> · ₹{o.total} · {o.pay} · {o.at}<p>{o.items.join(", ")}</p><div className="track"><span>Placed ✓</span><span>Packed</span><span>Shipped</span><span>Delivered</span></div></div>)}</section>;
}
export function Help(){return <section className="panel"><h1>Help Centre</h1>{[["Is this a real store?","It is a demo. Nothing is charged or shipped."],["Which sizes do you have?","XS to 6XL in clothing."],["How do I track an order?","Open My Orders from the footer."],["Can I return something?","Demo orders are not shipped, so there is nothing to return."],["Where is my bag saved?","In this browser, on this device."]].map(([a,b])=><details key={a}><summary>{a}</summary><p>{b}</p></details>)}<p>Still stuck? Use the Edit Assistant.</p></section>}
export function Spotlight(){
 const [d,setD]=useState(0);const info=[["The silhouette","Chunky, easy to style."],["The sole","A raised, cushioned look."],["The finish","Clean white that goes with everything."]];
 return <section className="spot"><div className="spot-img" onMouseMove={e=>{const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*16}deg)`}} onMouseLeave={e=>{e.currentTarget.style.transform=""}}><img src="/products/526.jpg" alt="White sneakers" style={{transform:`scale(${1+d*.35})`}} onError={e=>{e.currentTarget.style.visibility="hidden"}}/></div><div><h2>Up close</h2>{info.map(([a,b],i)=><button key={a} className={d===i?"on":""} onClick={()=>setD(i)}><b>{a}</b><span>{b}</span></button>)}<a className="dark-btn" href="/product/526">View sneakers</a></div></section>;
}
