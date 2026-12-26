import {writeFileSync} from 'node:fs';import {known} from './names.mjs';
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/&/g,'and').replace(/[^a-z0-9 ]/g,''),out={};
const H=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
const q='[out:json][timeout:150][bbox:51.28,-0.51,51.69,0.33];(nwr["amenity"~"^(restaurant|cafe|fast_food|pub|bar|ice_cream)$"]["name"];nwr["shop"~"^(bakery|pastry|confectionery|chocolate|coffee|tea|deli)$"]["name"];);out center tags;';
let E=[];for(let k=0;k<6&&!E.length;k++){try{const r=await fetch(H[k%3],{method:'POST',headers:{'User-Agent':'london-food-map/1.0','Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)});const t=await r.text();console.log(H[k%3],r.status,t.length);if(r.ok)E=JSON.parse(t).elements}catch(e){console.log(e.message)}if(!E.length)await new Promise(r=>setTimeout(r,10000))}
console.log(E.length,'places to eat');
for(const n of known){const k=norm(n);out[n]=E.filter(x=>{const y=norm(x.tags.name).replace(/^the /,''),z=k.replace(/^the /,'');return y===z||y.startsWith(z+' ')}).map(x=>({n:x.tags.name,la:x.lat??x.center.lat,lo:x.lon??x.center.lon,h:x.tags['addr:housenumber'],s:x.tags['addr:street'],p:x.tags['addr:postcode'],o:x.tags.opening_hours,hal:x.tags['diet:halal'],w:x.tags.website,a:x.tags.amenity||x.tags.shop}));console.log(n,out[n].length)}
writeFileSync('lab/osm.json',JSON.stringify(out));
