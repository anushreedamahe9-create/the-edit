// Run: node choose-photos.mjs YOUR_KEY  then open http://localhost:4000 and click the photo you like
import fs from "node:fs"; import http from "node:http";
const key=process.argv[2]; if(!key) throw new Error("Add your Pixabay key");
const list=[...fs.readFileSync("app/storefront.tsx","utf8").matchAll(/id:"(\d+)",name:"([^"]+)"/g)];
fs.mkdirSync("public/products",{recursive:true});
http.createServer(async(req,res)=>{const u=new URL(req.url,"http://x");const id=u.searchParams.get("id")||list[0][1];const i=list.findIndex(m=>m[1]===id);const pick=u.searchParams.get("pick");
 try{if(pick&&new URL(pick).hostname.endsWith("pixabay.com")){fs.writeFileSync(`public/products/${id}.jpg`,Buffer.from(await(await fetch(pick)).arrayBuffer()));res.writeHead(302,{Location:"/?id="+(list[i+1]?.[1]||id)});return res.end()}
 const q=u.searchParams.get("q")||list[i][2];const d=await(await fetch(`https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(q)}&image_type=photo&safesearch=true&per_page=12`)).json();
 res.writeHead(200,{"content-type":"text/html; charset=utf-8"});res.end(`<h2>${list[i][2]} (${i+1}/${list.length})</h2><form><input type=hidden name=id value=${id}><input name=q placeholder="search other words"><button>Search</button></form><p><a href="/?id=${list[i+1]?.[1]||id}">Skip</a></p>`+d.hits.map(h=>`<a href="/?id=${id}&pick=${encodeURIComponent(h.largeImageURL)}"><img src="${h.webformatURL}" height=240 hspace=4></a>`).join(""))}
 catch(e){res.end("Error: check your key and internet, then refresh.")}}).listen(4000,"127.0.0.1",()=>console.log("Open http://localhost:4000"));
