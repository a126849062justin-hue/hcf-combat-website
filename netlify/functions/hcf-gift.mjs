import {getStore} from '@netlify/blobs';
import {randomInt,createHash,verify,createPublicKey,timingSafeEqual} from 'node:crypto';
import {publicKey,deskKey} from '../gift/public.mjs';
import {shell,page} from '../gift/page.mjs';

export const config={path:'/gift'};
const teachers=[publicKey,deskKey].map(value=>createPublicKey({key:Buffer.from(value,'base64'),format:'der',type:'spki'}));
const fixed={
 'Cache-Control':'private, no-store, max-age=0','Netlify-CDN-Cache-Control':'no-store',
 'X-Robots-Tag':'noindex, nofollow, noarchive, nosnippet, noimageindex',
 'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
 'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
 'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type, X-HCF-Signature'
};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{...fixed,'Content-Type':'application/json; charset=utf-8'}});
const fail=(status=404)=>json({error:status},status);
const digest=s=>createHash('sha256').update(s).digest('hex');
const validCode=s=>typeof s==='string'&&/^[A-F0-9]{12}$/.test(s);
function isAdmin(req,body,msg){
 const signature=req.headers.get('X-HCF-Signature')||'';
 if(signature.length!==88||!Number.isSafeInteger(msg.at)||Math.abs(Date.now()-msg.at)>300000)return false;
 return teachers.some(key=>verify('sha256',Buffer.from(body),{key,dsaEncoding:'ieee-p1363'},Buffer.from(signature,'base64')));
}
function expose(row,staff=false){
 const {kind,who,weights,prize,serial,issued,drawn,redeemed,voided}=row;
 return {kind,who,weights,prize,serial,issued,drawn,redeemed,voided,proof:(!staff&&!redeemed)?row.proof:undefined};
}
function draw(weights){
 let n=randomInt(weights.reduce((a,b)=>a+b,0));
 for(let i=0;i<weights.length;i++)if((n-=weights[i])<0)return i;
 throw new Error('bad weight');
}
export default async function handler(req,ctx){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:fixed});
 if(req.method==='GET'||req.method==='HEAD')return new Response(req.method==='HEAD'?null:shell,{headers:{...fixed,'Content-Type':'text/html; charset=utf-8'}});
 if(req.method!=='POST')return fail(405);
 if(Number(req.headers.get('content-length')||0)>2500)return fail(413);
 const raw=await req.text();
 if(raw.length>2400)return fail(413);
 let m;try{m=JSON.parse(raw)}catch{return fail(400)}
 if(!m||typeof m.action!=='string')return fail(400);
 const {action,token}=m;
 const student=action==='open'||action==='spin'||action==='status';
 if(student){
   if(typeof token!=='string'||!/^[A-F0-9]{12}-[A-Za-z0-9_-]{32}$/.test(token))return fail();
 }else if(!isAdmin(req,raw,m))return fail(403);
 const id=student?token.slice(0,12):m.id;
 if(action==='batch'){
   if(!Array.isArray(m.ids)||!m.ids.length||m.ids.length>25||!m.ids.every(validCode))return fail(400);
 }else if(!validCode(id))return fail();
 // Keep previews and production separate. The same production store survives subsequent releases.
 try{
  const name=new URL(req.url).hostname==='www.hsinchucombat.com'?'hcf-prize-live-v1':'hcf-prize-stage-v1';
  const store=getStore({name,consistency:'strong'});
  // Only authenticated desks may read the latest status. Neither proof nor link is returned.
  if(action==='batch'){
    const tickets=await Promise.all(m.ids.map(async code=>{
      const row=await store.get('ticket/'+code,{type:'json'});
      return row?expose(row,true):null;
    }));
    return json({tickets});
  }
  const key='ticket/'+id;
  if(action==='issue'){
    const {kind,who,weights,hash}=m;
    if(!['birthday','spend'].includes(kind)||typeof who!=='string'||who.length>32||/[\x00-\x1f\x7f]/.test(who)
      ||!Array.isArray(weights)||weights.length!==6||!weights.every(n=>Number.isInteger(n)&&n>=0&&n<=999)||!weights.some(Boolean)
      ||typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash))return fail(400);
    const row={kind,who:who.trim(),weights,hash,issued:Date.now(),serial:'HCF-'+id.match(/.{4}/g).join('-')};
    const result=await store.setJSON(key,row,{onlyIfNew:true});
    return result.modified?json({ticket:expose(row,true)}):fail(409);
  }
  let entry=await store.getWithMetadata(key,{type:'json'});
  if(!entry)return fail();
  let row=entry.data;
  if(student&&(!timingSafeEqual(Buffer.from(digest(token)),Buffer.from(row.hash))||row.voided))return fail();
  if(action==='open')return json({ticket:expose(row),page});
  if(action==='status')return json({ticket:expose(row)});
  if(action==='lookup')return json({ticket:expose(row,true)});
  if(!entry.etag)return fail(503);
  if(action==='spin'){
   if(!row.drawn){
    const next={...row,drawn:Date.now(),prize:draw(row.weights),proof:String(randomInt(100000,1000000))};
    const {modified}=await store.setJSON(key,next,{onlyIfMatch:entry.etag});
    // Concurrent draws and retries can only display the first committed prize.
    row=modified?next:await store.get(key,{type:'json'});
    if(!row||row.voided||!row.drawn)return fail(409);
   }
   return json({ticket:expose(row)});
  }
  if(action==='cancel'){
    if(row.drawn||row.voided)return fail(409);
    row={...row,voided:Date.now()};
  }else if(action==='check'||action==='redeem'){
    if(!row.drawn||row.voided||row.redeemed)return fail(409);
    if(!/^[0-9]{6}$/.test(m.proof)||m.proof!==row.proof)return fail(422);
    if(action==='check')return json({ticket:expose(row,true)});
    row={...row,redeemed:Date.now()};
  }else return fail(400);
  const {modified}=await store.setJSON(key,row,{onlyIfMatch:entry.etag});
  return modified?json({ticket:expose(row,true)}):fail(409);
 }catch{return fail(503)}
}
