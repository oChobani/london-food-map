import {openPages} from '../claude/open.mjs';import {readFileSync,writeFileSync} from 'node:fs';import vm from 'node:vm';import {known} from './names.mjs';
const box={window:{}};vm.runInNewContext(readFileSync('claude/places.js','utf8'),box);
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/&/g,'and').replace(/[^a-z0-9 -]/g,'').trim().replace(/ +/g,'-'),out={};let bad=0,first=true;
for(const n of [...box.window.PLACES.map(p=>p.name),...known]){
 const url='https://www.tiktok.com/discover/'+slug(n)+(/london/i.test(n)?'':'-london');let r;
 try{[r]=await openPages([url],{match:/\/api\/seo\/kap\/video_list/,wait:6000,scrolls:1})}catch(e){console.log('ERR',e.message);r={json:[]}}
 const L=r.json.flatMap(j=>j.data?.videoList||[]),C=r.cards||[];console.log(n,'|',r.blocked?'BLOCKED':'ok','json',L.length,'cards',C.length,'|',r.title);
 if(first&&L[0]){first=false;console.log(JSON.stringify(L[0]).slice(0,2500))}
 out[n]={cards:C,json:L.map(v=>({id:v.id,u:v.author?.uniqueId,d:v.desc,n:+(v.stats?.playCount||0),l:+(v.stats?.diggCount||0),c:+(v.stats?.commentCount||0),t:v.createTime}))};
 bad=L.length||C.length?0:bad+1;if(bad>=5){console.log('five empty in a row, stopping');break}
 writeFileSync('lab/videos.json',JSON.stringify(out))}
