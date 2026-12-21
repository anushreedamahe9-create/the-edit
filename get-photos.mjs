// Run: node get-photos.mjs YOUR_KEY          (only missing photos)
//      node get-photos.mjs YOUR_KEY 101 106  (replace these ids)
import fs from "node:fs";
const [key, ...ids] = process.argv.slice(2);
if (!key) throw new Error("Add your Pixabay key: node get-photos.mjs YOUR_KEY");
const code = fs.readFileSync("app/storefront.tsx", "utf8");
const list = [...code.matchAll(/id:"(\d+)",name:"([^"]+)",category:"([^"]+)"/g)];
const models = ["indian woman", "black woman", "plus size woman", "asian woman", "older woman", "woman"];
fs.mkdirSync("public/products", { recursive: true });
const search = async q => {
  const r = await fetch(`https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(q)}&image_type=photo&orientation=vertical&safesearch=true&per_page=10`);
  if (!r.ok) throw new Error(await r.text());
  await new Promise(ok => setTimeout(ok, 1500));
  return (await r.json()).hits;
};
let n = 0;
for (const [, id, name, cat] of list) {
  const file = `public/products/${id}.jpg`;
  if (ids.length ? !ids.includes(id) : fs.existsSync(file)) continue;
  const item = name.replace(/^(The|Men|Everyday|Classic|Minimal|Soft|Budget|Luxe|Designer) /, "").split(" ").slice(-2).join(" ").toLowerCase();
  const who = cat === "Men" ? "man " : cat === "Clothing" ? models[n++ % models.length] + " " : "";
  let hits = await search(who + item);
  if (!hits.length) hits = await search(item.split(" ").pop());
  if (!hits.length) { console.log("Not found:", id, name); continue; }
  const hit = hits[ids.length ? Math.floor(Math.random() * hits.length) : 0];
  const img = await fetch(hit.largeImageURL);
  if (!img.ok) { console.log("Failed:", id, name); continue; }
  fs.writeFileSync(file, Buffer.from(await img.arrayBuffer()));
  console.log("Saved", id, name);
}
