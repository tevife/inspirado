import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const out = path.join(root, "data", "seed.json");

const users = [
  { id:"u1", name:"Ana", username:"ana", avatar:"https://i.pravatar.cc/150?img=1" },
  { id:"u2", name:"Bruno", username:"bruno", avatar:"https://i.pravatar.cc/150?img=2" },
  { id:"u3", name:"Clara", username:"clara", avatar:"https://i.pravatar.cc/150?img=3" },
  { id:"u4", name:"Diego", username:"diego", avatar:"https://i.pravatar.cc/150?img=4" },
  { id:"u5", name:"Eva", username:"eva", avatar:"https://i.pravatar.cc/150?img=5" }
];
const tags = ["design","cores","interiores","minimal","setup","homeoffice","receita","comida","café","viagem","paisagem","cidade","noite","natureza","tipografia","poster","fotografia","arte","ilustração","brand","yoga","fitness","bem-estar"];
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
const pins=[]; for(let i=1;i<=500;i++){ const u=users[(i-1)%users.length]; const t=shuffle([...tags]).slice(0,3); pins.push({ id:`p${i}`, authorId:u.id, title:`Imagem ${i} — ${t.join(" / ")}`, tags:t, imageUrl:`https://picsum.photos/seed/p${i}/1200/800` }); }
const ads=[]; for(let i=1;i<=50;i++){ ads.push({ id:`ad${i}`, name:`Ad #${i} — Promo Especial`, imageUrl:`https://picsum.photos/seed/ad${i}/1200/800`, targetUrl:`https://example.com/campanha/${i}` }); }
fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out, JSON.stringify({users,pins,ads},null,2),"utf-8");
console.log("Seed gravado em", out);
