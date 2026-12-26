'use strict'
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q))
const invite=location.hash.slice(1)
const valid=s=>/^[0-9a-f]{48}$/.test(s)
const endpoint='https://beamish-basbousa-cb3585.netlify.app/.netlify/functions/fighter-weekend'
const key='hcf.weekend.poll.edit.v1'
let edit=''
function identity(){
  try{
    const existing=localStorage.getItem(key)
    if(valid(existing))return existing
  }catch{}
  const newId=Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('')
  try{localStorage.setItem(key,newId)}catch{}
  return newId
}
async function call(action,params={}){
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),18000)
  try{
    const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
      credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify({invite,edit,action,...params}),signal:controller.signal})
    if(!r.ok)throw r.status
    return await r.json()
  }finally{clearTimeout(timeout)}
}
function lock(code){
  $('#content').replaceChildren()
  $('#content').hidden=true
  $('#gate').hidden=false
  const retry=code!==403&&code!==410
  $('#access').textContent=code===410?'本次調查已暫停收件':retry?'暫時無法連線':'這是專屬邀請'
  $('#help').textContent=code===410?'請洽教練確認開放時間':retry?'請確認網路後再試一次':'請使用教練提供的完整連結開啟'
  $('#retry').hidden=!retry
}
window.addEventListener('hashchange',()=>location.reload())
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
$('#retry').onclick=()=>location.reload()
async function start(){
  if(!valid(invite))return lock(403)
  try{
    edit=identity()
    const response=await call('open')
    mount(response)
    document.title='選手班週末時段調查 HCF 新竹格鬥'
    $('#gate').hidden=true
    $('#content').hidden=false
  }catch(e){lock(e)}
}
start()

function mount({slots,mine}){
 $('#content').innerHTML=`<header><img alt="HCF 新竹格鬥" src="/assets/hcf-wordmark-white.webp"><h1><span>選手班</span>週末時段調查</h1></header>
<section id="vote">
<label>姓名或暱稱<input id="who" type="text" placeholder="請填教練認得的稱呼" autocomplete="off" maxlength="24"></label>
<div class="intro"><h2>勾選每週能固定出席的時段</h2><p>每堂 90 分鐘　可複選　週六 A3 是原時段</p><p>其他時段僅調查意願　目前課表不變</p></div>
<table aria-label="週末可出席時段"><thead><tr><th>訓練時間</th><th>週六</th><th>週日</th></tr></thead><tbody></tbody></table>
<div class="alts"><label><input id="maybe" type="checkbox">時間不固定</label><label><input id="none" type="checkbox">週末都無法出席</label></div>
<label id="pickField" hidden>首選時段<select id="pick"></select></label>
<label id="otherField" class="field">其他可行時間<span class="muted">選填</span><input id="other" maxlength="80" placeholder="例如 週日上午 11 點"></label>

<p id="msg" aria-live="polite"></p>
<p class="privacy">回覆只供館長安排選手班時段<br>每個瀏覽器限填一人　再次開啟連結可修改自己的回覆</p>
<button id="copy" class="hot">送出回覆</button>
<p id="copyStatus" role="alert"></p>
</section>
<section id="saved" hidden>
<h2 tabindex="-1">已收到你的回覆</h2><p>這次只調查時段　正式課表以教練通知為準</p>
<p id="recap"></p>
<button id="modify" class="hot">修改我的回覆</button>
</section>
<footer>HONOR　<b>COURAGE</b>　FAITH</footer>`
const entries=new Map();
const days={A:'週六',B:'週日'};
for(const [index,time] of slots.entries()){
 const row=$('tbody').insertRow();row.insertCell().textContent=time;
 for(const day of ['A','B']){
   const id=day+(index+1), description=days[day]+' '+time;
   entries.set(id,description);
   const cell=row.insertCell(),label=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.value=id;box.setAttribute('aria-label',id+' '+description);
   label.append(box,id);
   if(id==='A3'){let hint=document.createElement('small');hint.textContent='原時段';label.append(hint)}
   cell.append(label);
 }
}
const nameField=$('#who'),other=$('#other'),never=$('#none'),maybe=$('#maybe'),pick=$('#pick'),statusLine=$('#copyStatus'),boxes=all('td input');
let explicitPick=false;
function update(event){
 if(event?.target===pick)explicitPick=true;
 if(event?.target===never && never.checked){for(const box of boxes)box.checked=false;maybe.checked=false;other.value=''}
 if(event?.target!==never && (boxes.some(x=>x.checked)||maybe.checked||other.value.trim()))never.checked=false;
 $('#otherField').hidden=never.checked;
 const choice=boxes.filter(b=>b.checked).map(b=>b.value).sort();
 const last=pick.value;
 pick.replaceChildren(new Option('無特別偏好',''));
 for(const id of choice)pick.add(new Option(id+'　'+entries.get(id),id));
 if(!choice.includes(last) && last)explicitPick=false;
 if(!choice.length)explicitPick=false;
 if(explicitPick && choice.includes(last))pick.value=last;
 if(!explicitPick && choice.length===1)pick.value=choice[0];
 $('#pickField').hidden=!choice.length;
 const nick=nameField.value.trim().replace(/\s+/g,' ');
 const msg=!nick?'請填寫姓名或暱稱':!(choice.length||other.value.trim()||maybe.checked||never.checked)?'請勾選能出席的時段或填寫其他時間':''
 const data={name:nick,choice,pick:pick.value,maybe:maybe.checked,none:never.checked,other:other.value.trim()}
 $('#msg').textContent=msg||summary(data)
 $('#copy').disabled=Boolean(msg)
 statusLine.textContent=''
 return data
}
function summary(v){
 return [v.name,...v.choice.map(id=>id+'　'+entries.get(id)),v.pick&&'首選　'+v.pick,v.maybe&&'時間不固定',v.none&&'週末都無法出席',v.other&&'其他　'+v.other].filter(Boolean).join('\n')
}
function done(v,existing=false){
 $('#saved h2').textContent=existing?'你已經填過這份調查':'已收到你的回覆'
 $('#recap').textContent=summary(v)
 $('#vote').hidden=true
 $('#saved').hidden=false
 $('#copy').textContent='更新我的回覆'
 if(!existing){
   window.scrollTo(0,0)
   $('#saved h2').focus({preventScroll:true})
 }
}
$('#modify').onclick=()=>{
 $('#saved').hidden=true
 $('#vote').hidden=false
 update()
 window.scrollTo(0,0)
}
$('#vote').addEventListener('input',update)
$('#vote').addEventListener('change',update)
if(mine){
 nameField.value=mine.name
 other.value=mine.other
 never.checked=mine.none
 maybe.checked=mine.maybe
 for(const box of boxes)box.checked=mine.choice.includes(box.value)
 update()
 pick.value=mine.pick
 explicitPick=true
 done(mine,true)
}else update()
try{if(localStorage.getItem(key)!==edit)throw Error()}catch{
 $('.privacy').textContent='此瀏覽器無法保留修改權限　請用一般瀏覽模式開啟再填寫'
}
$('#copy').onclick=async()=>{
 if($('#copy').disabled)return
 const vote=update()
 if($('#copy').disabled)return
 const controls=all('#vote input, #vote button, #vote select')
 for(const control of controls)control.disabled=true
 statusLine.textContent='正在儲存'
 try{
   const result=await call('submit',vote)
   if(!result.saved)throw Error()
   done(vote)
 }catch(e){
   if(e===403||e===410)return lock(e)
   statusLine.textContent=e===409?'此稱呼已使用　請用原裝置修改或加上姓氏區分':e===400?'請確認姓名和時段並移除特殊符號':e===429?'目前已額滿　請聯絡教練':'未能確認是否收到　請保留此頁再按一次送出'
 }finally{
   for(const control of controls)control.disabled=false
 }
}
}
