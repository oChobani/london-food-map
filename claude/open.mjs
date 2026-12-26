// open.mjs : opens a page in hidden Chromium and gives back every JSON answer the page itself loads. No logins, no tricks to hide what it is.
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,readdirSync,existsSync,mkdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';import {createHash} from 'node:crypto';import {tmpdir,homedir} from 'node:os';import {join} from 'node:path';
function chromium(){if(process.env.CHROME)return process.env.CHROME;const c=join(homedir(),'Library/Caches/ms-playwright');for(const d of readdirSync(c).filter(x=>x.startsWith('chromium_headless_shell-')).sort().reverse())for(const s of readdirSync(join(c,d)))for(const n of['chrome-headless-shell','headless_shell']){const p=join(c,d,s,n);if(existsSync(p))return p}throw Error('no Chromium found')}
async function visit(urls,{match,wait=9000,scrolls=2}={}){
 const dir=mkdtempSync(join(tmpdir(),'live-')),p=spawn(chromium(),['--headless','--use-mock-keychain','--password-store=basic','--remote-debugging-port=0','--user-data-dir='+dir,'--window-size=1280,1600','--lang=en-GB','about:blank'],{stdio:['ignore','ignore','pipe']});
 try{
  const ws=await new Promise((ok,no)=>{let b='';p.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)ok(m[0])});p.on('exit',()=>no(Error('browser closed')));setTimeout(()=>no(Error('browser did not start')),15000)});
  const s=new WebSocket(ws);await new Promise((ok,no)=>{s.onopen=ok;s.onerror=no});let n=0;const w=new Map(),subs=[];
  s.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const f=w.get(m.id);w.delete(m.id);m.error?f[1](Error(m.error.message)):f[0](m.result)}else for(const f of subs)f(m)};
  const cmd=(method,params={},sessionId)=>new Promise((ok,no)=>{const id=++n;w.set(id,[ok,no]);s.send(JSON.stringify({id,method,params,sessionId}))});
  const sleep=t=>new Promise(r=>setTimeout(r,t)),out=[];
  for(const url of urls){
   const{targetId}=await cmd('Target.createTarget',{url:'about:blank'}),{sessionId:q}=await cmd('Target.attachToTarget',{targetId,flatten:true}),r={url,title:'',blocked:false,json:[]},want=new Map(),jobs=[];
   const on=m=>{if(m.sessionId!==q)return;if(m.method==='Network.responseReceived'&&match.test(m.params.response.url))want.set(m.params.requestId,m.params.response);
    if(m.method==='Network.loadingFinished'&&want.has(m.params.requestId)){const x=want.get(m.params.requestId);jobs.push(cmd('Network.getResponseBody',{requestId:m.params.requestId},q).then(b=>{const t=b.base64Encoded?Buffer.from(b.body,'base64').toString():b.body;try{r.json.push({url:x.url,status:x.status,data:JSON.parse(t)})}catch{r.json.push({url:x.url,status:x.status,data:null,size:t.length})}}).catch(()=>{}))}};
   subs.push(on);await cmd('Network.enable',{},q);await cmd('Page.enable',{},q);await cmd('Page.navigate',{url},q);await sleep(wait);
   for(let i=0;i<scrolls;i++){await cmd('Runtime.evaluate',{expression:'scrollTo(0,document.body.scrollHeight)'},q);await sleep(2000)}
   const v=await cmd('Runtime.evaluate',{returnByValue:true,expression:`({t:document.title,c:!!document.querySelector('.captcha-verify-container,#captcha-verify-container,[class*="captcha_verify"]')})`},q);
   /* what each video card on the page says, and TikTok's own description of its picture */
   const k=await cmd('Runtime.evaluate',{returnByValue:true,expression:`[...document.querySelectorAll('a[href*="/video/"]')].map(a=>{let c=a;while(c.parentElement&&c.parentElement.querySelectorAll('a[href*="/video/"]').length<2)c=c.parentElement;const m=a.href.match(/@([\\w.]+)\\/video\\/(\\d+)/);return m&&{id:m[2],creator:m[1],alt:(a.querySelector('img')?.alt||'').slice(0,600),text:c.innerText.slice(0,900)}}).filter(Boolean)`},q);r.cards=k.result.value||[];
   r.title=v.result.value?.t;r.blocked=!!v.result.value?.c;await Promise.all(jobs);subs.splice(subs.indexOf(on),1);await cmd('Target.closeTarget',{targetId});out.push(r)}
  s.close();return out
 }finally{p.kill();await new Promise(r=>setTimeout(r,500));try{rmSync(dir,{recursive:true,force:true})}catch{}}}

// Several maps share one visit: an answer is reused for 10 minutes, so TikTok is only asked once.
export async function openPages(urls,opt={}){
 const box=join(tmpdir(),'london-live-cache');mkdirSync(box,{recursive:true});const file=u=>join(box,createHash('sha1').update(u+opt.match).digest('hex')+'.json'),fresh=u=>existsSync(file(u))&&Date.now()-statSync(file(u)).mtimeMs<6e5;
 const need=urls.filter(u=>!fresh(u));if(need.length)for(const r of await visit(need,opt))if(r.blocked||!r.json.length)(opt.bad??=[]).push(r);else writeFileSync(file(r.url),JSON.stringify(r));
 return urls.map(u=>fresh(u)?JSON.parse(readFileSync(file(u),'utf8')):(opt.bad||[]).find(r=>r.url===u)||{url:u,title:'',blocked:false,json:[]})}
