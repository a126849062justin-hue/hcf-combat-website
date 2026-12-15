export const shell=`<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer">
<title>HCF 新竹格鬥</title>
<style id="waitStyle">body{margin:0;background:#0d0c10;color:#fff9ef;font:17px system-ui;text-align:center}main{display:grid;place-content:center;min-height:100svh;padding:0 18px}b{font:bold italic 40px Arial;color:#ff4845}p{line-height:1.8}button{color:white;background:#c81015;border:0;border-radius:8px;padding:12px;font-size:16px;cursor:pointer}</style>
</head><body><main><b>HCF</b><p id="notice">請從教練傳給你的專屬連結進入</p><button hidden id="again">重新讀取</button></main>
<script>
(async function(){
 const token=location.hash.slice(1);
 addEventListener('hashchange',()=>location.reload());
 if(!/^[A-F0-9]{12}-[A-Za-z0-9_-]{32}$/.test(token))return;
 const notice=document.getElementById('notice')
 notice.textContent='正在確認邀請'
 const api=async action=>{
  const result=await fetch('/gift',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token}),cache:'no-store',signal:AbortSignal.timeout(18000)});
  if(!result.ok)throw Error(String(result.status));
  return result.json()
 }
 try{
   const {ticket,page}=await api('open');
   window.prizeSession={ticket,api};
   document.getElementById('waitStyle').textContent=page.css;
   document.body.innerHTML=page.body;
   const script=document.createElement('script');
   script.textContent=page.js;
   document.body.append(script)
 }catch(err){
   notice.textContent=err.message==='404'?'連結無效或已取消　請聯絡教練':'暫時無法確認邀請　請稍後重試';
   const btn=document.getElementById('again');btn.hidden=err.message==='404';btn.onclick=()=>location.reload()
 }
})()
</script></body></html>
`;
export const page={
 body:`
<svg style="position:absolute;width:0;height:0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
<symbol id="sound" viewBox="0 0 24 24"><path d="M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 4.5q8 7.5 0 15"/></symbol>
<symbol id="mute" viewBox="0 0 24 24"><path d="M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6"/></symbol>
<symbol id="expand" viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></symbol>
<symbol id="shrink" viewBox="0 0 24 24"><path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/></symbol>
<symbol id="clock" viewBox="0 0 24 24"><path d="M3.2 9a9.1 9.1 0 1 1 .3 7 M2 4.2V10h5.8 M12 7v5l3.4 2.1"/></symbol>
<symbol id="tune" viewBox="0 0 24 24"><g><path d="M3 6h5m5 0h8M3 18h9m5 0h4M3 12h10m5 0h3"/><circle cx="10.5" cy="6" r="2.3"/><circle cx="15.5" cy="12" r="2.3"/><circle cx="14.5" cy="18" r="2.3"/></g></symbol>
<symbol id="gear" viewBox="0 0 24 24"><path d="M9.4 4.2 10.5 2h3l1.1 2.2 2.1.9 2.4-.8 2.1 2.2-.8 2.3.9 2.1 1.2.6v2.3l-1.7.9-.9 2 .5 2.1-2.1 2-2.1-.7-2 .8-.7 1.1h-3l-1.1-2.2-2.1-.9-2.4.8-2.1-2.2.8-2.3-.9-2.1-1.2-.6v-2.3l1.7-.9.9-2-.5-2.1 2.1-2 2.1.7Z"/><circle cx="12" cy="12" r="3.45"/></symbol>
<symbol id="cross" viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></symbol>
<symbol id="list" viewBox="0 0 24 24"><path d="M3 10v-3h18v3M4.5 11v10h15V11M12 7v14 M3 11h18M12 7s-.6-5-4-5C4 2 5 7 8 7zM12 7s.6-5 4-5c4 0 3 5 0 5z"/></symbol>
<symbol id="down" viewBox="0 0 24 24"><path d="M12 2v14M6.8 11l5.2 5.2 5.2-5.2M3 16v5h18v-5"/></symbol>
<symbol id="arrow" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
<symbol id="info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v5M12 7.3v.2"/></symbol>
</defs></svg>
<div class="venue" aria-hidden="true"><div id="stadium"></div><div class="dust"></div><div id="festive"></div></div>
<div class="page">
<header>
  <div class="brand" aria-label="HCF 新竹格鬥"><svg viewBox="0 0 204 57" aria-hidden="true">
     <path fill="#fff" d="M15 2h19L28 22h24l6-20h19L61 55H42l6-20H24l-6 20H0Z"/>
     <path fill="#f12a32" d="M141 2h-32Q81 2 74.7 27Q67 55 96 55h30l4-13H101Q90 42 94 28Q97 15 110 15h27ZM148 2h56l-13 13h-28l-2.8 9h28l-12.5 13H156l-5 18h-19Z"/>
  </svg><span>新竹格鬥</span></div>
  <nav aria-label="活動工具">

    <button type="button" id="audio" aria-label="音效" aria-pressed="true" title="關閉音效"><svg class="ic"><use href="#sound"/></svg></button>
    <button type="button" id="fullscreen" title="全螢幕" aria-label="全螢幕"><svg class="ic"><use href="#expand"/></svg></button>
  </nav>
</header>
<main>
  <div class="intro">
    <div id="guestName"></div>
    <div class="kicker" lang="en"><i></i><span id="eventTitle">HAPPY BIRTHDAY</span><i></i></div>
    <h1 aria-live="polite"><b id="eventPrefix">生日</b><span>幸運轉盤</span></h1>
    <div class="tag"><b></b><span id="promise"><em id="topLabel">頭獎</em><span id="topPrize">私人課一堂</span></span><b></b></div>
  </div>
  <button class="machine" id="wheel" aria-label="轉動壽星專屬轉盤抽生日好禮" type="button" tabindex="-1">
    <div class="halo"></div>
    <div id="brass"></div>
    <div id="disc"></div>
    <div id="lamps"></div>
    <div class="medal"><img alt="" draggable="false" src="/assets/final-logo.png"></div>
    <div id="pointer"></div>
  </button>
  <div class="action">
    <button class="go" id="go" type="button" title="也可按空白鍵抽生日禮"><i></i><strong id="goText">抽生日好禮</strong><i></i></button>
    <div class="help"><small id="limitText">每張邀請限抽一次</small><i class="split"></i><button id="odds" type="button">獎項與機率</button></div>
    <div id="noticeText">中獎後請儲存兌獎截圖</div>
  </div>
</main>
<footer aria-hidden="true"><b></b>HONOR<i></i>COURAGE<i></i>FAITH<b></b></footer>
</div>
<canvas id="confetti" aria-hidden="true"></canvas>
<div id="toast" role="status"></div>
<dialog id="popup" aria-labelledby="panelTitle">
  <div class="panel">
    <button type="button" id="close" class="close" aria-label="關閉"><svg class="ic"><use href="#cross"/></svg></button>
    <div id="panelContent"></div>
  </div>
</dialog>
`,
 css:`*{box-sizing:border-box}
:root{color-scheme:dark;--fg:#fff8ed;--warm:#f8d087;--frame:clamp(62px,9svh,90px);--bottom:clamp(36px,6svh,70px);--s:min(52vw,calc(100svh - var(--frame) - var(--bottom) - 52px),840px);--ink:#0b0b10;--red:#ed272a;--gold:linear-gradient(#fffee3 0%,#ffeca0 30%,#f3bd58 70%,#e3952a 100%);font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}
html,body{padding:0;margin:0;background:#08080c;color:var(--fg);-webkit-font-smoothing:antialiased}
body{overflow-x:clip;isolation:isolate;position:relative;min-width:295px}
body:fullscreen{overflow:auto}
button,input{font:inherit;color:inherit;touch-action:manipulation}
button{border:0;background:transparent;cursor:pointer;padding:0;user-select:none;-webkit-user-select:none;transition:color .18s,background-color .18s,transform .18s,filter .18s; -webkit-tap-highlight-color:transparent}
button[disabled]{cursor:default}button:focus-visible,input:focus-visible{outline:3px solid #ffda89;outline-offset:4px}
svg{display:block}.ic{display:block;fill:none;width:21px;height:21px;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.85}
.venue{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:
radial-gradient(ellipse at 23% 55%,#9c131d85,transparent 43%),
radial-gradient(ellipse at 102% 59%,#ab1b1540,transparent 34%),
radial-gradient(ellipse at 56% 11%,#22222b77,transparent 65%),
linear-gradient(#090a0e,#09090c 76%,#11080a)}
.venue:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#08070aec,transparent 22%,transparent 72%,#03050a30),radial-gradient(ellipse at 72% 55%,#09090cca,transparent 40%)}
#stadium{position:absolute;inset:var(--frame) 0 0;opacity:.93}
.dust{position:absolute;inset:0;opacity:.075;background-image:url('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="146" height="146"%3E%3Cfilter id="n"%3E%3CfeTurbulence type="fractalNoise" baseFrequency=".91" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23n)" opacity=".9"/%3E%3C/svg%3E')}
.page{min-height:100svh;display:grid;grid-template-rows:var(--frame) 1fr var(--bottom);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
header,nav,.brand,nav button,footer,.kicker,.tag,.help,.help button,.status,.status button,.keyboard,.go,.flex,.btn,.close,.row{display:flex;align-items:center;justify-content:center}
header{justify-content:space-between;padding:0 max(4.5vw,env(safe-area-inset-right),24px);background:#09090de6;border-bottom:1px solid #ffffff19}
.brand{gap:clamp(12px,1.3vw,22px);font-weight:900;letter-spacing:.13em;white-space:nowrap;transform:skew(-6deg);color:#fff;font-size:clamp(18px,1.6vw,29px);-webkit-text-stroke:.025em}
.brand svg{width:clamp(96px,8.7vw,165px);transform:skew(6deg)}
nav{gap:7px;font-size:15px;font-weight:600;color:#f5f2ef;letter-spacing:.05em}
nav button{gap:9px;padding:0 12px;min-width:42px;height:44px;border-radius:9px}nav button:disabled{opacity:.5}
nav button:enabled:hover,.close:hover{background:#ffffff10;color:#ffdb94}
.navline{height:20px;width:1px;background:#ffffff36;margin:0 11px}
nav button[hidden],*[hidden]{display:none!important}
main{display:grid;width:min(93vw,1670px);margin:auto;grid-template-columns:var(--s) minmax(400px,min(36vw,580px));grid-template-rows:auto auto;grid-template-areas:"wheel intro" "wheel action";justify-content:center;align-content:center;gap:0 clamp(28px,5vw,97px);padding:28px 0 12px}
.machine{grid-area:wheel;isolation:isolate;position:relative;display:block;width:var(--s);height:var(--s);align-self:center;justify-self:center;border-radius:50%;box-shadow:0 20px 32px #000b,0 3px 8px 1px #000,0 0 68px #fb32091c;touch-action:manipulation}
.machine>*{position:absolute;inset:0;pointer-events:none}
.machine svg{width:100%;height:100%;overflow:visible}
.halo{border-radius:50%;background:radial-gradient(closest-side,transparent 70%,#e32014a6 88%,transparent 100%);inset:-6%;opacity:.55;z-index:-1}
#disc{transform-origin:50% 50%}.upright{position:absolute;width:28%;height:28%;transform-origin:50% 50%}.spinning #disc,.spinning .upright{will-change:transform}
.award{font-weight:900;filter:drop-shadow(0 4px 2px #0009)}
.award.out{opacity:.36}
.points{font:900 70px "Arial Black","Helvetica Neue",Arial,sans-serif;letter-spacing:-1.5px;font-variant-numeric:tabular-nums}
.unit{font:900 36px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;letter-spacing:0}
.glow{animation:lamp 1.74s ease-in-out infinite}
@keyframes lamp{0%,27%,100%{opacity:1}55%,80%{opacity:.15}}
.spinning .glow{animation-duration:.39s}
.medal{display:grid;place-items:center;background:conic-gradient(#fffac3,#b86b1d,#fff7b5,#df8724,#ffec96,#965412,#ffdf80,#a35b0d,#fffac3);border-radius:50%;inset:36.2%;border:2px solid #8f521a;box-shadow:0 5px 9px #0009,0 -1px 1px #fff8dd,0 0 0 2px #2f1406}
.medal:before{content:"";background:radial-gradient(circle at 42% 15%,#45444b,#101116 58%,#07070a);border-radius:50%;position:absolute;inset:5%;border:1.4px solid #ffdf8e;box-shadow:inset 0 0 0 2px #452708,0 1px 4px #743800}
.medal img{position:relative;width:89%;height:auto;transform:translateY(1.7%);filter:drop-shadow(0 2px 2px #000);transition:transform .28s}
@media(hover:hover){.machine:hover:enabled .medal img{transform:scale(1.045)}}
#pointer{inset:-3.6% auto auto 44.8%;width:10.4%;height:14.144%;filter:drop-shadow(0 4px 3px #2c0706ae);transform-origin:50% 28%}
.intro{grid-area:intro;text-align:center;align-self:end}.action{grid-area:action;align-self:start;text-align:center}
.kicker{font:900 italic clamp(16px,1.4vw,25px)/1 "Helvetica Neue",Arial,sans-serif;color:var(--warm);letter-spacing:.19em;gap:18px;white-space:nowrap}
.kicker i,.go i{height:.84em;width:1.42em;transform:skew(-27deg);background:linear-gradient(90deg,#ef2c30 0% 22%,transparent 22% 38%,#ef2c30 38% 60%,transparent 60% 76%,#ef2c30 76%)}
h1{font-size:clamp(84px,7.8vw,128px);line-height:1.25;letter-spacing:.01em;text-align:center;white-space:nowrap;font-weight:1000;margin:.115em 0 .16em;transform:skew(-9deg);-webkit-text-stroke:.028em #fff;filter:drop-shadow(0 .057em 0 #471819) drop-shadow(0 .08em .12em #0007);color:white}
h1 span,.gold{color:#ffdb8b;background:var(--gold);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:.02em #fad076}
.tag{font-size:clamp(17px,1.55vw,27px);gap:.9em;color:#f8eeda;letter-spacing:.17em;font-weight:650;white-space:nowrap}.tag span{margin-right:-.17em}
.tag b{position:relative;width:13%;height:1px;background:linear-gradient(90deg,transparent,#d3a565)}.tag b:last-child{transform:scaleX(-1)}
.tag b:after{content:"";width:6px;height:6px;right:0;top:-2.5px;background:#ffd377;position:absolute;transform:rotate(45deg)}
.go{--cut:polygon(6% 0,100% 0,94% 100%,0 100%);isolation:isolate;overflow:hidden;position:relative;background:linear-gradient(160deg,#ffb587,#fa4137 25%,#b20d19 57%,#f65d44 85%,#ffbb84);width:94%;height:clamp(82px,7.2vw,115px);margin:clamp(35px,5.1vh,70px) auto 0;clip-path:var(--cut);gap:8%;font-size:clamp(33px,3vw,52px);font-weight:1000;letter-spacing:.14em;color:white;line-height:1;white-space:nowrap}
.go:before,.go:after{content:"";position:absolute;inset:2px;clip-path:var(--cut);z-index:-1;background:linear-gradient(178deg,#ff473d 0%,#ed2027 36%,#d60c17 68%,#ac0511 91%,#700510 92%);box-shadow:inset 0 2px 1px #ff9c84}
.go:after{clip-path:none;inset:0;transform:translateX(-89%) skew(-32deg);background:linear-gradient(90deg,transparent 25%,#fff2 50%,transparent 65%);animation:sweep 5s infinite}
.go strong{transform:skew(-9deg);text-shadow:0 .055em .025em #88051a;-webkit-text-stroke:.02em;margin-right:-.14em}
.go i{height:.58em;width:.93em;background:linear-gradient(90deg,#ffffff2e 22%,transparent 22% 38%,#fff8 38% 60%,transparent 60% 76%,#fffe 76%)}.go i:last-child{transform:skew(-27deg) scaleX(-1)}
.go:enabled:hover{filter:brightness(1.13);transform:translateY(-2px)}.go:active,.go[disabled]{transform:translateY(3px);filter:brightness(.88)}
.go:focus-visible{background:white}.go:focus-visible:before{inset:5px}
@keyframes sweep{0%,58%{transform:translateX(-80%) skew(-32deg)}92%,100%{transform:translateX(85%) skew(-32deg)}}
.help{gap:1.1em;margin:clamp(14px,2vh,26px) auto 0;color:#cfcbcf;font-size:clamp(14px,1.05vw,18px);font-weight:500;letter-spacing:.025em}
.help button{color:#f2d39b;gap:.35em;min-height:38px;letter-spacing:.04em}.help button:enabled:hover{color:white}
.help .ic{width:1.2em;height:1.2em}.help .ic:last-child{width:1em;height:1em}.keyboard{gap:.55em}.keyboard:after{content:"";margin-left:.6em;width:1px;height:1em;background:#ffffff40}
kbd{font:inherit;font-size:.89em;background:#141319;border:1px solid #646166;border-bottom-width:2px;border-radius:5px;padding:3px 8px;line-height:1.2}
.status{gap:14px;color:#cfc6bc;margin-top:clamp(16px,3.8vh,48px);font-size:clamp(14px,1.08vw,18px);font-variant-numeric:tabular-nums}
.status button{gap:.65em;min-height:38px;letter-spacing:.08em}.status button:enabled:hover{color:#fff}
.tinyLight{display:inline-block;width:6px;height:6px;background:#ffbe59;box-shadow:0 0 8px #ffac32b8;border-radius:50%}
.statusLine{width:15%;height:1px;background:linear-gradient(90deg,transparent,#fff3)}.statusLine:last-child{transform:rotate(180deg)}
footer{gap:1.25em;font:700 clamp(10px,.82vw,15px) "Helvetica Neue",sans-serif;letter-spacing:.3em;color:#c8bab1aa}
footer i{width:4px;height:4px;background:#d43e31;transform:rotate(45deg)}
footer b{width:6vw;height:1px;background:#b3a59c40}
@media (min-width:881px) and (max-width:1160px){
 :root{--s:min(50vw,calc(100svh - var(--frame) - var(--bottom) - 50px))}
 main{width:96%;grid-template-columns:var(--s) 39vw;column-gap:4vw}h1{font-size:8.6vw}.go{margin-top:3.5vw;height:8vw;font-size:3.55vw}.help{gap:.75em}.status{margin-top:1.5vw}
}
@media (min-width:881px) and (max-height:665px){
 :root{--frame:56px;--bottom:22px;--s:min(49vw,max(380px,calc(100svh - 120px)))}
 main{grid-template-columns:var(--s) min(40vw,465px);padding-top:22px}
 .go{margin-top:22px;height:76px;font-size:32px}.status{margin-top:6px}.help{margin-top:5px}
 .kicker{font-size:16px}h1{font-size:min(8vw,86px)}.tag{font-size:17px}footer{font-size:9px}
}
@media(max-width:880px),(max-aspect-ratio:10/11){
 :root{--frame:clamp(54px,7.4svh,72px);--s:min(91vw,52svh,610px);--bottom:0px}
 .page{grid-template-rows:var(--frame) 1fr}header{padding:0 3.5vw}
 .brand{font-size:clamp(14px,3.7vw,21px);gap:2vw;letter-spacing:.07em}.brand svg{width:clamp(66px,19vw,101px)}
 nav{gap:1px}nav button{min-width:39px;padding:0 8px}.navline{margin:0 5px;height:16px}
 nav .ic{width:19px;height:19px}
 #stadium{inset:var(--frame) -15% 0}
 .venue{background:radial-gradient(ellipse at 40% 49%,#751616 0%,#330b11 41%,transparent 72%),#0a090e}
 .venue:after{background:linear-gradient(0deg,#070709ef,transparent 27%,transparent 80%,#0b07095c)}
 main{width:100%;grid-template-areas:"intro" "wheel" "action";grid-template-columns:100%;grid-template-rows:auto var(--s) auto;padding:clamp(12px,2.5svh,32px) 0 max(10px,1.4svh);gap:clamp(18px,3svh,32px)}
 .kicker{font-size:clamp(12px,min(3.65vw,2svh),21px);gap:12px}
 h1{font-size:clamp(41px,min(14.6vw,7.3svh),84px);margin:.11em 0;line-height:1.2}
 .tag{font-size:clamp(14px,min(3.9vw,2svh),22px);letter-spacing:.125em}.tag b{width:10%}
 .go{margin:0 auto;height:clamp(58px,8.5svh,86px);width:min(84vw,430px);font-size:clamp(27px,3.65svh,39px)}
 .help,.status{display:inline-flex;vertical-align:middle;margin-top:9px;font-size:clamp(13px,3.6vw,16px)}
 .status{margin-left:11px;gap:0}.status button{letter-spacing:.025em}.statusLine:first-child{width:1px;height:1em;background:#fff3;margin-right:15px}.statusLine:last-child,.keyboard,footer{display:none}
 .status button,.help button{min-height:40px}
}
@media(max-width:600px){nav button span{display:none}.navline{display:none}}
@media(max-width:355px){nav button{min-width:34px;padding:0 6px}.brand svg{width:59px}.brand{font-size:13px}.help,.status{font-size:12px}.status{margin-left:5px}.statusLine:first-child{margin-right:7px}}
@media(max-width:880px) and (max-height:730px){
 :root{--s:min(88vw,52svh)}main{padding:10px 0 6px;gap:2.65svh}.help,.status{margin-top:5px}
}
@media(max-width:880px) and (orientation:landscape) and (max-height:550px){
 :root{--frame:46px;--s:min(43vw,100svh - 80px)}
 .page{grid-template-rows:var(--frame) 1fr}header{padding:0 3%}
 nav button span{display:none}main{grid-template-columns:var(--s) 48vw;grid-template-areas:"wheel intro" "wheel action";gap:0 4vw;grid-template-rows:auto auto;padding:15px 0 6px}
 h1{font-size:min(9vw,14svh)}.tag{font-size:13px}.go{width:91%;height:14svh;font-size:6svh;margin-top:4svh}.status,.help{margin:6px 0 0;font-size:12px}.tinyLight,.statusLine{display:none}.status{margin-left:8px}.brand svg{width:76px}.brand{font-size:16px;gap:10px}
}
#confetti{position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}
#toast{display:none;position:fixed;bottom:calc(24px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#fff9ee;color:#271b15;padding:12px 20px;box-shadow:0 6px 25px #0007;border-radius:12px;width:max-content;max-width:92%;font-size:15px;text-align:center;font-weight:600;z-index:10}
#toast.show{display:block}
#popup{padding:0;border-radius:22px;width:min(92vw,490px);max-width:100%;max-height:92svh;margin:auto;border:1px solid #ffffff2b;background:#14141b;color:#fefcf7;box-shadow:0 30px 130px #000c;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#63595e transparent;overflow-x:hidden}
#popup::backdrop{background:#05050bc9;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
#popup[open]{animation:pop .22s ease-out both}
@keyframes pop{0%{opacity:.1;transform:translateY(8px) scale(.95)}100%{opacity:1;transform:none}}
body:has(dialog[open]){overflow:hidden}
.panel{padding:32px;position:relative}
.close{position:absolute;right:14px;top:14px;border-radius:50%;width:39px;height:39px;color:#d2cace;z-index:2}
.cap{font:italic 800 12px/1.3 'Helvetica Neue',Arial,sans-serif;letter-spacing:.21em;color:var(--warm);margin-bottom:5px}
h2{font-size:28px;letter-spacing:.045em;margin:0 0 14px;font-weight:850}
p{font-size:15px;line-height:1.72;color:#d2cdd3;margin:0 0 16px}p.small,.small{font-size:13px;color:#ada8b5}
.row{gap:10px;justify-content:space-between;padding:11px 0;border-bottom:1px solid #ffffff12;font-variant-numeric:tabular-nums}
.row.meta{color:#b7b1be;font-size:13px;letter-spacing:.09em}
.row span:first-child{flex:1}
.row strong{font-weight:650}
.pct{color:var(--warm);text-align:right;width:78px;font-weight:600}
input{font-size:16px;padding:9px 10px;background:#0b0b11;border:1px solid #55515a;border-radius:8px;min-width:0;width:100%;font-variant-numeric:tabular-nums}
input::placeholder{color:#aea8b0}input[type=number]{width:78px;height:37px;text-align:center;padding:4px 5px}
.row .mid{width:78px;text-align:center}
.row.edit{padding:7px 0}
.flex{gap:12px;justify-content:space-between;margin-top:22px}.btn{gap:7px;min-height:47px;padding:0 14px;border-radius:10px;background:#ffffff0c;color:#fff9f0;border:1px solid #ffffff27;font-size:16px;line-height:1.35;font-weight:650;letter-spacing:.04em}
.btn:enabled:hover{filter:brightness(1.15);border-color:#ffffff5c}.btn:active{transform:translateY(1px)}.btn:disabled{opacity:.44}
.btn.main{flex:1;background:linear-gradient(#ed3133,#c8101a);border-color:#f44141;box-shadow:0 5px 17px #cf121728}
.btn.full{width:100%;margin-top:20px}
.btn .ic{width:18px;height:18px}
.danger{color:#ffa5a1}
#summary{font-size:14px;color:#eed6ae;margin:12px 0 0;min-height:20px}
.clocklist{max-height:min(48svh,370px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:0 3px}
.record{width:100%;text-align:left;gap:11px;padding:14px 0}.record:hover{color:var(--warm)}.record .index{font-size:14px;flex:0 0 auto!important;color:var(--warm);font-weight:700;min-width:34px}
.record>span:nth-child(2){flex:1;display:grid;gap:3px;font-size:17px;word-break:break-word}.record .small{font-size:12px;line-height:1.5}.record .ic{width:15px;color:#aba6b0}
.empty{padding:23px 0 25px;color:#bab5bf;text-align:center;line-height:1.6}
.empty .ic{width:36px;height:36px;margin:0 auto 12px;color:var(--warm)}
#popup.win{border:1px solid #edc475;width:min(89vw,458px);text-align:center;background:radial-gradient(ellipse at 50% 20%,#6b161b,#220f15 54%,#110e13 90%)}
#popup.win::backdrop{background:#05030994;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
#popup.win .panel{padding:37px 32px 29px;isolation:isolate;overflow:hidden}
#popup.win .panel:before{content:"";position:absolute;inset:-120%;background:repeating-conic-gradient(#ffbb5711 0deg 8deg,transparent 8deg 20deg);mask-image:radial-gradient(closest-side at center,#000,transparent 56%);z-index:-1;animation:beam 40s linear infinite}
@keyframes beam{to{transform:rotate(360deg)}}
.win .kicker{font:800 italic 14px/1.3 "Helvetica Neue",Arial,sans-serif;gap:14px;margin-bottom:16px}
.win h2{margin:0;font-size:26px;letter-spacing:.14em}.win .gold{font-size:clamp(40px,10.5vw,62px);font-weight:950;transform:skew(-6deg);filter:drop-shadow(0 4px 1px #420a0b);line-height:1.4;letter-spacing:.025em}
.win .awardIcon{width:124px;margin:2px auto 3px;filter:drop-shadow(0 9px 12px #fa990730)}
.win .small{color:#eee2d5;font-size:14px;letter-spacing:.07em}
.win .main{font-size:19px;min-height:52px;letter-spacing:.16em}.win #guest,.win #guestForm{margin:16px 0 0}.win #guest{font-size:14px;color:#ebc988;padding:5px 9px}.win #guestForm{display:flex;gap:9px}.win #guestForm input{flex:1}.win #guestForm .btn{font-size:15px;min-height:42px}
#popup #confetti{position:absolute;width:100%;height:100%;z-index:0;border-radius:inherit}
#popup.win .panel{z-index:1}
@media(max-width:480px),(max-height:730px){
 .panel,#popup.win .panel{padding:25px 21px 22px}h2{font-size:23px;margin-bottom:10px}.close{right:9px;top:10px}
 .btn{font-size:15px;padding:0 11px}.row{font-size:15px}.row.edit{padding:6px 0}
 p{font-size:14px;line-height:1.6;margin-bottom:9px}.flex{margin-top:16px}.win .awardIcon{width:98px}
}
@media(max-height:525px) and (orientation:landscape){
 #popup.win .panel{padding:15px 24px}.win .kicker{margin-bottom:5px}.win h2{font-size:19px}.win .gold{font-size:38px}.win .awardIcon{width:68px}
 .win .main{margin-top:8px;min-height:40px}.win #guest,.win #guestForm{margin-top:6px}
}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
.page{overflow:clip}
@media(max-width:880px),(max-aspect-ratio:10/11){.status button{letter-spacing:0}.status{font-size:clamp(12px,3.45vw,16px)}}
@media(max-height:596px) and (orientation:portrait){:root{--s:min(86vw,49svh)}main{gap:2.4svh} .tag{font-size:12px}.go{height:54px}}
@media(max-width:880px) and (orientation:landscape) and (max-height:550px){:root{--s:min(43vw,100svh - 90px)}.status{font-size:12px}}
.record strong em{font-style:normal;display:inline-block;color:#f8d087;font-size:14px;margin-left:12px;overflow-wrap:anywhere;max-width:100%}
#festive{position:absolute;z-index:1;inset:var(--frame) 0 0;overflow:hidden}
.bunch{width:min(14vw,23vh);position:absolute;filter:drop-shadow(0 7px 14px #0006);top:1%;right:-2.5%;transform:rotate(11deg)}
.bunch.left{right:auto;left:-2.8%;top:7%;width:min(11.5vw,20vh);transform:scaleX(-1) rotate(4deg)}
.bunch svg{width:100%;overflow:visible;animation:float 5s ease-in-out infinite alternate}
.bunch.left svg{animation-delay:-4s}
@keyframes float{to{transform:translateY(-2.7%) rotate(-3deg)}}
.intro h1{font-size:min(5.39vw,86px);margin:.24em 0;letter-spacing:.002em}
.intro .kicker{font-size:clamp(15px,1.47vw,26px)}
.tag{font-size:clamp(18px,1.63vw,29px);font-weight:800}
#promise,#topLabel,.grandTag{display:inline-flex;align-items:center;justify-content:center}
#topLabel,.grandTag{font-size:.86em;letter-spacing:.08em;padding:.12em .48em .12em .59em;border-radius:.2em;background:linear-gradient(170deg,#ffeda8,#fdbd44);color:#4a1609;font-weight:900;transform:skew(-6deg);box-shadow:0 1px 0 1px #7c451a}
#topPrize{margin-left:.6em;letter-spacing:.12em;color:#fff5db}
.grandTag{font-size:12px;margin-left:8px;vertical-align:middle;padding:.11em .39em;border-radius:3px}
.go{margin-top:min(4.7svh,56px);gap:6%}
.help .split{height:1.1em;width:1px;background:#ffffff33}
#person{color:#fff4e4}
#person:hover{color:#ffeeae}
#guestLabel{max-width:8.4em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.status{margin-top:clamp(12px,2.6vh,38px)}
#popup.win.grand{background:radial-gradient(ellipse at 50% 22%,#a02711,#4c0c0a 47%,#190909 91%);box-shadow:0 0 0 4px #602b15,0 0 0 5px #eaab55,0 0 95px #fe8d1e60,0 30px 100px #040209c9}
#popup.win .panel{padding-top:32px}
.win h2{font-size:clamp(23px,6.8vw,31px);letter-spacing:.08em;overflow-wrap:anywhere;text-wrap:balance}
.win .awardIcon{width:105px;margin:7px auto 0}.win.grand .awardIcon{width:125px;margin-bottom:-8px;filter:drop-shadow(0 5px 12px #ffcb4680)}
.win .prizeCaption{font-weight:700;color:#ffde8c;font-size:18px;letter-spacing:.19em}
.win.grand .prizeCaption{background:linear-gradient(160deg,#fff7ce,#ffbd48);color:#681506;padding:.14em .85em;font-weight:900;display:inline-block;transform:skew(-7deg);letter-spacing:.12em;border-radius:4px}
.win .gold{font-size:clamp(36px,10.5vw,59px);line-height:1.33;margin:6px 0}
.win .wish{font-size:16px;letter-spacing:.07em;color:#fff4e7;margin:0 auto 20px;padding-bottom:18px;border-bottom:1px solid #ffde982f}
.win #guest{margin-top:6px}.win .main{margin-top:15px}.win .small{color:#dac7b9}
@media(min-width:881px) and (max-width:1160px){
 .intro h1{font-size:5.8vw}.bunch{width:12vw}.bunch.left{top:1%}.help{font-size:14px}
}
@media(max-width:880px),(max-aspect-ratio:10/11){
 .intro h1{font-size:clamp(36px,min(10.9vw,5.5svh),66px);margin:.14em 0 .19em}
 .intro .kicker{font-size:clamp(12px,min(3.5vw,1.87svh),23px)}
 .tag{font-size:clamp(15px,min(4.1vw,2svh),23px);letter-spacing:.06em;gap:.66em}
 .go{margin:0 auto}
 .help,.status{display:flex}
 .help{gap:1.1em;margin-top:9px;width:100%;font-size:clamp(14px,3.68vw,18px)}
 .status{margin:0;font-size:13px}.status button{min-height:28px}.statusLine:first-child{display:none}
 .bunch,.bunch.left{width:min(20vw,10.8svh);top:0;right:-3.8%}.bunch.left{right:auto;left:-3.6%}
 .bunch.right{transform:rotate(-8deg)}
 main{gap:clamp(16px,2.7svh,31px);padding-top:max(12px,1.8svh);padding-bottom:max(8px,1.3svh)}
 :root{--s:min(91vw,51svh,620px)}
}
@media(max-width:880px) and (max-height:740px){
 .status{display:none}
 main{gap:2.6svh;padding:10px 0 5px}.help{margin-top:3px}
 .intro h1{font-size:min(10.5vw,6svh)}
 :root{--s:min(89vw,51svh)}
}
@media(max-width:880px) and (max-height:600px){
 :root{--s:min(89vw,48svh)}.go{height:53px}.tag{font-size:13px}.help{font-size:13px}
}
@media(max-height:680px){
 .win .awardIcon,.win.grand .awardIcon{width:83px}.win .wish{margin-bottom:11px;padding-bottom:11px;font-size:14px}
 .win .kicker{font-size:13px;margin-bottom:9px}.win .prizeCaption{font-size:16px}
 .win .gold{font-size:36px}.win .main{min-height:42px;margin-top:9px}
}
@media(max-width:880px) and (orientation:landscape) and (max-height:550px){
 :root{--s:min(43vw,100svh - 88px)}
 main{gap:0 4vw;padding:17px 0 6px}
 .intro h1{font-size:min(6.55vw,11.6svh)}.intro .kicker{font-size:12px}
 .go{height:14svh;font-size:6svh;margin-top:4svh}.help{font-size:12px;gap:7px}
 .bunch,.bunch.left{width:12vw;top:0}
 #popup.win .panel{padding:14px 24px}.win .awardIcon,.win.grand .awardIcon{width:54px}.win h2{font-size:18px}.win .wish{margin-bottom:6px;padding-bottom:6px}.win .small{font-size:11px}.win .prizeCaption{font-size:13px}.win .gold{font-size:28px;margin:4px 0}.win .kicker{margin-bottom:5px}.win #guest{margin-top:2px}
}
/* Activity selection */
.modes{display:flex;width:88%;max-width:410px;padding:4px;border:1px solid #eaca8d6e;box-shadow:0 4px 18px #0005,inset 0 0 0 1px #0007;border-radius:32px;background:#141216f5;align-items:center;justify-content:center;gap:3px;margin:0 auto clamp(22px,3.85svh,46px);font-size:clamp(16px,1.25vw,21px);letter-spacing:.035em}
.modes button{border-radius:28px;flex:1.28;letter-spacing:inherit;min-height:clamp(41px,5.25svh,54px);white-space:nowrap;color:#f9e7c7;font-weight:650;position:relative}
.modes button:first-child{flex:1}
.modes button[aria-pressed=true]{color:#35180a;background:linear-gradient(#ffebae,#efba63);box-shadow:inset 0 1px 0 #fff3c0,0 2px 6px #0008;font-weight:850}
.modes button[aria-pressed=false]:enabled:hover{background:#ffffff12}
.modes button:disabled{opacity:.78}
.intro h1 b{font-weight:inherit}
#person .ic:nth-of-type(2),.spend #person .ic:first-child,.spend .bunch{display:none}
.spend #person .ic:nth-of-type(2){display:block}
.field{font-size:15px;font-weight:600;letter-spacing:.045em;display:block;color:#ffefdb;margin:18px 0 8px}
.field small{margin-left:8px;color:#aca8ad}
.money{position:relative}
.money span{position:absolute;left:14px;top:50%;transform:translateY(-50%);font:600 17px Arial;color:var(--warm)}
#amount{padding:13px 12px 13px 59px;font-size:22px;font-weight:650;letter-spacing:.04em}
#amount::placeholder{font-size:17px;font-weight:400}
#checkAmount{font-size:14px;margin:10px 0;color:#bdb8be}
#checkAmount.valid{color:#9ce3bb}#checkAmount.invalid{color:#ffaba7}
#amountForm strong{color:var(--warm)}
@media(min-width:881px) and (max-height:700px){
 .modes{margin-bottom:16px}.go{margin-top:22px}.status{margin-top:4px}.intro h1{margin:.14em 0}
}
@media(max-width:880px),(max-aspect-ratio:10/11){
 .modes{width:70vw;max-width:420px;margin-bottom:clamp(12px,1.9svh,24px);font-size:clamp(14px,3.7vw,19px);padding:3px;gap:2px;letter-spacing:0}
 .modes button{min-height:clamp(36px,4.7svh,48px)}
 .help{margin-top:6px}.bunch,.bunch.left{width:min(18.7vw,10svh)}
 main{gap:clamp(16px,2.65svh,28px);padding:1.5svh 0 1svh}
 :root{--s:min(91vw,49svh,600px)}
}
@media(max-width:880px) and (max-height:780px){
 .intro .kicker,.status{display:none}
 .modes{margin-bottom:7px}
 main{gap:2.6svh;padding:1.3svh 0 .45svh}
 .help{margin-top:3px}
 :root{--s:min(89vw,47svh)}
}
@media(max-width:880px) and (max-height:610px) and (orientation:portrait){
 .modes{font-size:13px;width:72vw}.modes button{min-height:33px}
 :root{--s:min(86vw,45svh)}
 .go{height:49px}
}
@media(max-width:880px) and (max-height:550px) and (orientation:landscape){
 :root{--s:min(43vw,100svh - 88px)}
 main{gap:0 4vw;padding:17px 0 6px}
 .modes{font-size:clamp(12px,1.75vw,16px);width:93%;max-width:330px;margin-bottom:1.9svh}
 .modes button{min-height:9svh}
 .go{margin-top:3.3svh}
}

#guestName{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:90%;display:block;margin:0 auto .9em;font-size:clamp(17px,1.6vw,23px);font-weight:700;letter-spacing:.08em;color:#fff0ce}
#guestName:empty{display:none}
.help{display:flex;flex-wrap:wrap;gap:10px;font-size:15px}
.help button{min-height:40px}
.help small{color:#eadfd3;font-size:14px;letter-spacing:.045em}
#noticeText{line-height:1.55;text-align:center;color:#e1c28d;font-size:14px;margin-top:.7rem}
#popup.win{width:min(92vw,49svh,450px);min-width:min(315px,92vw);border-color:#b77f48;background:#140e11}
#popup.win .panel{padding:0 0 15px}
#popup.win .close{background:#130c0d98;top:9px;right:8px;color:#fff}
.win .panel:before{display:none}
#voucher{display:block;position:relative;z-index:1;margin:auto;width:100%;height:auto;-webkit-touch-callout:default;user-select:auto}
#popup.win #confetti{z-index:1;height:48%}
.win .save{display:flex;gap:10px;margin:12px 15px 6px}
.win .save .btn{margin:0;min-height:45px;padding:0 12px;font-size:16px;letter-spacing:.05em;flex:1;text-decoration:none;white-space:nowrap}
.win .save #share{flex:0}
#saveHint{font-size:13px;margin:10px 8px 0;color:#eadcc9}
#popup.win .close{z-index:4}.win .panel{isolation:auto}
#popup.win.grand{background:#200b09}
@media(max-width:880px),(max-aspect-ratio:10/11){
 #guestName{font-size:16px;line-height:1.25;margin-bottom:10px}
 .help{font-size:14px;gap:6px}.help small{font-size:13px}
 #noticeText{margin-top:0;font-size:13px}
}
@media(max-width:880px) and (max-height:780px){.help small{font-size:12px}#noticeText{display:none}}
@media(max-width:880px) and (orientation:landscape) and (max-height:550px){
 #popup.win{width:min(710px,94vw)}
 #popup.win .panel{padding:0}#popup.win #panelContent{display:grid;align-items:center;grid-template-columns:45% 55%;grid-template-rows:auto auto}
 #voucher{grid-row:1/3;max-height:91svh;width:auto;max-width:100%}
 .win .save{align-self:end;flex-flow:column}#saveHint{align-self:start}
 .help{gap:2px}#guestName{margin-bottom:4px;font-size:14px}
}
`,
 js:`'use strict';
const $=s=>document.querySelector(s)
const prizes=[
 {name:"私人課",unit:"一堂",art:"crown"},
 {name:"100",unit:"點",art:"coin"},
 {name:"500",unit:"點",art:"coin"},
 {name:"打靶課",unit:"一堂",art:"pad"},
 {name:"50",unit:"點",art:"coin"},
 {name:"200",unit:"點",art:"coin"}
];
const fullName=k=>prizes[k].name+prizes[k].unit;
const rad=Math.PI/180
const point=(a,r)=>[400+r*Math.sin(a*rad),400-r*Math.cos(a*rad)].map(n=>+n.toFixed(3));
const svg=(s,v='0 0 800 800')=>'<svg viewBox="'+v+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>'
const ring=(r,c,w=0,st='',a='')=>'<circle cx="400" cy="400" r="'+r+'" fill="'+c+'" '+(w?'stroke="'+st+'" stroke-width="'+w+'" ':'')+a+'/>'
const mult=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('')
const grad=(id,cols,h='x1="0" y1="0" x2=".35" y2="1"',type='linearGradient')=>'<'+type+' id="'+id+'" '+h+'>'+cols.split(' ').map((x,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+x+'"/>').join('')+'</'+type+'>'
const gold='fff6b1 eeb952 a56521 ffd977 fff4bc e1a145 8a5118 fdd884', face='fff8c7 ffd676 d69332 ffe799'
const shaders=grad('ruby','ff9935 f84920 d81317 a6060c 62020c','cx=".5" cy=".5" r=".5"','radialGradient')+grad('bevel',gold)+grad('bronze','a36227 5c2a0c f3c166 854414 401606 9a5821 49210a')+grad('light','fffbd5 eab84c ffeaaa fef5ab a3550f')+grad('rail','5f270b 2d1207 482314 180d0c 663507')+grad('satin','f45244 cd161f 970b16 64020a','cx=".5" cy=".5" r=".5"','radialGradient')+grad('onyx','3f424e 262734 1a1a23 0b0b11','cx=".5" cy=".5" r=".5"','radialGradient')+grad('shine','fff8ce fff4bf f3b94f')+grad('medallic',face)+grad('classGold','fffbcc ffd771 e29736 8f4110')+grad('paperGold','fffce1 ffedb0 ffcb5b')+grad('coinEdge','995015 f2ac32 9a4a0c f8b239 8e440f')+grad('cherry','ff6852 ef1a29 b4071a 620713')
const coinArt=\`<g id="coin">
  <g transform="rotate(13)">
   <circle cy="3.5" r="34" fill="#391503" stroke="#250f06" stroke-width="2"/>
   <circle cy="2" r="34" fill="url(#coinEdge)"/>
   <circle r="33" fill="url(#classGold)" stroke="#ffda73" stroke-width="1.6"/>
   <circle r="26" fill="url(#coinEdge)" stroke="#fff4a0" stroke-width="1.2"/>
   <circle r="23" fill="url(#medallic)" stroke="#a3540d" stroke-width="1.8"/>
   <path d="M0-19 5-6 19-6 8 3 12 16 0 9-12 16-8 3-19-6-5-6Z" fill="#b86610" stroke="#ffef98" stroke-width="1.5" transform="translate(0 1)"/>
   <path d="M0-18 5-6 17-6 8 2 11 14 0 7-11 14-8 2-17-6-5-6Z" fill="#8b460d"/>
   <path d="M-23-19Q-10-36 13-27" fill="none" stroke="#fffddd" stroke-linecap="round" stroke-width="2"/>
  </g>
  <path d="M33-37 35-29 43-27 35-25 33-17 31-25 23-27 31-29Z M-35 9 -33 16 -27 18 -33 20 -35 26 -37 20 -43 18 -37 16Z" fill="#fff4bf"/>
</g>\`;
const lessonArt=\`
<g id="crown" stroke-linejoin="round">
  <path d="M-46-25 -21-7 0-36 21-7 46-25 33 20H-33Z" fill="url(#classGold)" stroke="#7c3100" stroke-width="4"/>
  <path d="M-46-25 -21-7 0-36 21-7 46-25 33 20H-33Z" stroke="#ffed9a" fill="url(#medallic)" stroke-width="2"/>
  <path d="M-42-19 -20-2 -31 15Z M42-19 20-2 31 15Z M0-31 0 14H18Z" fill="#fff7c6" opacity=".7"/>
  <path d="M0-14 9-2 0 10-9-2Z" fill="url(#cherry)" stroke="#9b4908" stroke-width="2"/>
  <path d="M0-11 0-4 -6-2Z" fill="#ffcf96"/>
  <rect x="-35" y="18" width="70" height="11" rx="4.5" fill="url(#light)" stroke="#ac5711" stroke-width="2"/>
  <g fill="url(#bulb)" stroke="#ce7a16" stroke-width="1.5">
    <circle cy="-36" r="6"/><circle cx="-45" cy="-25" r="6"/><circle cx="45" cy="-25" r="6"/>
  </g>
</g>
<g id="winnerSeal">
 <path d="M-54-59H-98L-84-40 -98-23H-55L-44-38H44L55-23H98L84-40 98-59H54Z" fill="url(#coinEdge)" stroke="#8b3f09" stroke-width="2"/>
 <path d="M-61-30 -51-22 -51-35H51V-22L61-30Z" fill="#702209"/>
 <use href="#crown" transform="translate(0 -68) scale(.6)"/>
 <rect x="-61" y="-68" width="122" height="48" rx="5" fill="url(#medallic)" stroke="#fff0bb" stroke-width="2.5"/>
 <text text-anchor="middle" y="-31" x="1" font-size="37" letter-spacing="3" stroke="#631606" stroke-width=".8" fill="#631606">頭獎</text>
</g>
<g id="glove" transform="rotate(-15)" stroke="#51200e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
 <path fill="url(#classGold)" d="M-30 0Q-36-9-33-22Q-30-38-12-40Q11-43 19-29Q26-21 21-6Q30-15 36-7Q43 0 34 11L19 23L-22 21Z"/>
 <path d="M-30-11Q-31-32-13-34M-9-35L-4-35" stroke="#fff8ca" stroke-width="4" fill="none"/>
 <path fill="#98450f" d="M-28 4Q-13 10 0 4L16 14 17 21-21 19Z"/>
 <path d="M17-14Q19-4 11 1Q3 6 9 13Q13 18 28 11M-17 2Q-10-5 1 1M-23-6Q-13-12-2-8" fill="none"/>
 <rect x="-24" y="14" width="45" height="24" rx="5" fill="url(#medallic)"/>
 <path d="M-20 32H15M-18 20H3" stroke="#fff8cc" stroke-width="2"/>
 <path d="M-3 19h5l-4 11h-5zM5 19h5L6 30H1zM13 19h4l-4 11H9z" fill="#622b0b" stroke="none"/>
</g>
<g id="pad" transform="rotate(21)" stroke="#502512" stroke-width="2.6" stroke-linejoin="round">
 <rect x="-30" y="-38" width="62" height="78" rx="20" fill="url(#coinEdge)"/>
 <rect x="-33" y="-40" width="57" height="77" rx="18" fill="url(#medallic)"/>
 <rect x="-28" y="-35" width="47" height="67" rx="15" fill="#3f2522" stroke="#fff5be" stroke-width="1.8"/>
 <circle cx="-4.5" cy="-4" r="15" fill="url(#classGold)" stroke="none"/>
 <circle cx="-4.5" cy="-4" r="10" fill="#542418" stroke="none"/>
 <circle cx="-4.5" cy="-4" r="5" fill="#ffdf87" stroke="none"/>
 <path d="M-11 21H2M27-12v20" stroke="#ffdf87" stroke-linecap="round" stroke-width="3.5"/>
</g>\`
function art(){
 $('#brass').innerHTML=svg('<defs>'+shaders+coinArt+lessonArt+'</defs>'+
 ring(397,'#21130c',3,'#160b05')+ring(394,'url(#bronze)',2,'url(#light)')+ring(389,'url(#bevel)',2,'#56250f')+ring(383,'url(#rail)',2,'#fff1a0')+ring(379,'none',2,'#441906')+ring(358,'url(#bevel)',2,'#461a08')+ring(351,'#0c0c12',2,'#fff3ab')+ring(348,'#251411',2,'#622e0d'))
 const sectors=mult(6,k=>\`<path d="M400 400L\${point(k*60-30,347)}A347 347 0 0 1 \${point(k*60+30,347)}Z" fill="url(#\${!k?'ruby':k%2?'onyx':'satin'})"/>\`)
 const seams=mult(6,k=>\`<path d="M400 400L\${point(k*60-30,348)}" fill="none" stroke="#f2bb69" stroke-width="3"/>\`)
 const marks=mult(6,k=>\`<g transform="rotate(\${60*k} 400 400)"><path d="M250 107A330 330 0 0 1 550 107" stroke="#ffd38a" stroke-opacity=".36" stroke-width="1.6" fill="none"/><path d="M396 70l4-6 4 6-4 6z" fill="#ffe4a1" opacity=".94"/></g>\`)
 const labels=prizes.map(({name,art},k)=>{
   const [x,y]=point(k*60,230)
   let classes=art!='coin'
   const label=classes?\`<text y="38" font-size="52" letter-spacing="3" stroke="#fff5df" stroke-width="1.2" fill="#fff5df">\${name}</text><text y="80" font-size="35" fill="url(#paperGold)" letter-spacing="4">一堂</text><path d="M-73 67h22m99 0h22" fill="none" stroke="#f7ce86" stroke-width="2"/>\`:\`<text y="49" class="points" fill="url(#paperGold)" stroke="#ffe294" stroke-width="1.3">\${name}<tspan class="unit" dx="6" fill="#fff5df" stroke="#fff5df" stroke-width="0.6">點</tspan></text>\`
   const symbol=k===0?'<use href="#winnerSeal"/>':\`<use href="#\${art}" transform="translate(0 \${classes?-48:-44}) scale(\${classes?.92:1})"/>\`
   return \`<div class="upright" style="left:\${x/8-14}%;top:\${y/8-14}%"><svg aria-hidden="true" viewBox="-112 -112 224 224"><g class="award" id="sector\${k}" text-anchor="middle">\${symbol}\${label}</g></svg></div>\`
 }).join('')
 $('#disc').innerHTML=svg(sectors+seams+marks)+labels
 $('#lamps').innerHTML=svg('<defs>'+grad('bulb','ffffff ffffe4 ffeead f7b93d b8590c','cx=".38" cy=".36" r=".66"','radialGradient')+grad('bloom','ffffb8 ffc84dff ffb12d48 ff8d0300','cx=".5" cy=".5" r=".5"','radialGradient')+'</defs>'+mult(36,k=>{
   let [x,y]=point(k*10,370)
   return \`<g transform="translate(\${x} \${y})"><circle r="10.2" fill="#452007" stroke="url(#bevel)" stroke-width="1.6"/><circle r="8" fill="url(#bulb)"/><g class="glow" style="animation-delay:-\${(36-k)*.145}s"><circle r="24" fill="url(#bloom)" opacity=".52"/><circle r="6.7" fill="#ffffde"/></g></g>\`
 }))
 $('#pointer').innerHTML=svg(\`<path d="M10 58Q-4 31 15 13Q28 1 50 2Q80 2 91 25Q97 41 89 58L54 128Q50 136 46 128Z" fill="url(#bevel)" stroke="#5b270b" stroke-width="3"/>
 <path d="M18 54Q6 30 25 16Q50 0 74 16Q94 30 82 54L50 114Z" fill="url(#cherry)" stroke="#91250e" stroke-width="2"/>
 <path d="M18 55 50 109V69Q21 65 14 39" fill="#ff5343"/>
 <path d="M82 55 50 109V69Q79 65 86 39" fill="#940119"/>
 <circle cx="50" cy="38" r="23" fill="url(#bevel)" stroke="#6c250a" stroke-width="2"/><circle cx="50" cy="38" r="15" fill="url(#bulb)" stroke="#fff5b4" stroke-width="1.5"/>\`,'0 0 100 136')
}
art()
// Stadium lights, rope lines and flecks of light are drawn locally.
function hall(){
 const lights=mult(3,i=>mult(9,j=>\`<g transform="translate(\${j*35} \${i*30})"><ellipse rx="13" ry="10" fill="#ffead5" opacity=".32"/><ellipse rx="10" ry="8" fill="#fff" opacity=".52"/><circle r="27" fill="url(#haze)"/></g>\`))
 const stands=mult(3,i=>\`<path d="M-125 \${523+i*120}Q320 \${740+i*61} 1080 \${768+i*47}T1920 \${530+i*112}" fill="none" stroke="url(#rope)" stroke-width="12" opacity="\${i==0?.8:.48}"/>\`)
 let seed=6317; const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const dust=mult(420,k=>{
   let x=rand()*1800,y=rand()*1040,d=rand()**5*2.9+.5
   return \`<ellipse cx="\${x}" cy="\${y}" rx="\${d}" ry="\${d*.62}" transform="rotate(-40 \${x} \${y})" fill="\${k%4?'#ffb15a':'#ff3021'}" opacity="\${rand()*.72}"/>\`
 })
 $('#stadium').innerHTML=\`<svg width="100%" height="100%" viewBox="0 0 1800 1040" preserveAspectRatio="none"><defs>
  \${grad('haze','fff8d477 ffe3d422 ffdccb00','cx=".5" cy=".5" r=".5"','radialGradient')}
  \${grad('rope','b62d21 470c0c 120a0b 080708 2e0a0a a8201a','x1="0" x2="1" y1="0" y2="0"')}
  <linearGradient id="lightCone" x1=".1" y1="0" x2=".43" y2=".9"><stop stop-color="#ffe4d3" stop-opacity=".27"/><stop offset="1" stop-color="#ff9393" stop-opacity="0"/></linearGradient>
  <filter id="mist"><feGaussianBlur stdDeviation="15"/></filter>
  <filter id="blur"><feGaussianBlur stdDeviation="3.5"/></filter>
  <g id="blaze">
  <g fill="url(#lightCone)" filter="url(#mist)"><path d="M4 35 147 8 661 681-50 642Z"/><path d="M135 27 194 22 910 542 583 563Z"/><path d="M9 79 66 13 286 547 40 594Z"/></g>
  <g transform="translate(-82 53) rotate(-17)" filter="url(#blur)">\${lights}</g>
  <g opacity=".52" transform="translate(355 -28) rotate(-9) scale(.57)" filter="url(#blur)">\${lights}</g></g>
  </defs>
  <use href="#blaze" opacity=".88"/><use href="#blaze" transform="translate(1800 0) scale(-1 1)" opacity=".68"/>
  <g filter="url(#blur)">\${stands}</g><g opacity=".64">\${dust}</g>
  </svg>\`
}
hall()

// Two clusters of metallic party balloons and fine curled ribbons frame the birthday draw.
function partyDecor(){
 const balloon=(x,y,r,s,fill)=>\`<g transform="translate(\${x} \${y}) rotate(\${r}) scale(\${s})">
  <path d="M0 65C-2 88 18 103 4 129S-4 179 20 214" fill="none" stroke="#deb669" stroke-width="1.4" opacity=".8"/>
  <path d="M0 62 -5 73 6 72Z" fill="url(#\${fill})"/>
  <path d="M0 66C-18 58-52 27-52-8C-52-39-32-62 0-62C31-62 52-39 52-8C52 27 18 58 0 66Z" fill="url(#\${fill})"/>
  <path d="M-44-15Q-40-53 0-54Q-26-46-32-21Z" fill="#fff" opacity=".34"/>
  <path d="M-45-8 -34-13 -34-3 -44 1Z" fill="#fff" opacity=".26"/>
  <path d="M43-30Q65 9 8 58Q52 15 43-30Z" fill="#ffedbd" opacity=".47"/>
  <path d="M-6 65L5 64" stroke="#ffce79" stroke-width="2"/>
 </g>\`
 const shine=(x,y,d)=>\`<path fill="#fff0b2" transform="translate(\${x} \${y}) scale(\${d})" d="M0-15Q2-1 11 0 2 1 0 15-2 1-11 0-2-1 0-15Z"/>\`
 const cluster=svg(
 balloon(64,55,-21,.76,'foilRed')+balloon(125,73,12,.81,'foilGold')+balloon(83,118,-12,1,'foilRed')+shine(123,119,.67)+shine(177,54,.48)+shine(23,191,.6)+
 \`<path d="M134 187q45 26 17 32t12 31" stroke="url(#foilGold)" stroke-width="5" fill="none"/>\`,
 '0 -30 185 347')
 let n=87246;const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const scraps=mult(88,i=>{
   const x=rand()*1600,y=rand()*900,gap=x>190&&x<1420&&y>136&&y<770
   if(gap)return ''
   return i%6===0?shine(x,y,.35+.3*rand()):\`<path d="M0 0Q3 3 8 0L8 15Q4 17 0 15Z" fill="url(#\${i%2?'foilGold':'foilRed'})" transform="translate(\${x} \${y}) rotate(\${360*rand()}) scale(\${.42+.67*rand()})" opacity="\${.52+.4*rand()}"/>\`
 })
 $('#festive').innerHTML=\`<svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="none"><defs>
 \${grad('foilGold','fffccd ffdd6e eca528 a35a07 6d2706 ffb32e','cx=".34" cy=".27" r=".76"','radialGradient')}
 \${grad('foilRed','ff6c53 f21a23 cc0518 850113 380314 de1923','cx=".34" cy=".27" r=".76"','radialGradient')}
 </defs>\${scraps}</svg><div class="bunch left">\${cluster}</div><div class="bunch right">\${cluster}</div>\`
}
partyDecor()

const {api,ticket:initial}=window.prizeSession
let ticket=initial
const spendMode=initial.kind==='spend',key='hcf.gift.sound',order=[0,3,4,1,5,2]
const state={weights:initial.weights,sound:true}
try{state.sound=localStorage.getItem(key)!=='off'}catch{}
function write(){try{localStorage.setItem(key,state.sound?'on':'off')}catch{}}
const total=w=>w.reduce((sum,n)=>sum+n,0)
let busy=false,angle=0,previousFocus,toastTimer,context,confettiID
const pop=$('#popup'), content=$('#panelContent'), go=$('#go'), wheel=$('#wheel')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const upright=Array.from(document.querySelectorAll('.upright'))
const norm=a=>(a%360+360)%360
const slot=k=>norm(-k*60)
function flash(msg){
 clearTimeout(toastTimer);const toast=$('#toast');toast.textContent=msg;toast.classList.add('show')
 toastTimer=setTimeout(()=>toast.classList.remove('show'),3000)
}
function icon(id){return '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>'}
function setAudio(){
 let el=$('#audio');el.setAttribute('aria-pressed',String(state.sound))
 el.title=state.sound?'關閉音效':'開啟音效';el.innerHTML=icon(state.sound?'sound':'mute')
}
function paint(deg){
 $('#disc').style.transform='rotate('+deg+'deg)'
 upright.forEach(el=>el.style.transform='rotate('+(-deg)+'deg)')
}

function refresh(){
 document.title='HCF 新竹格鬥 '+(spendMode?'滿額':'生日')+'幸運轉盤'
 document.body.classList.toggle('spend',spendMode)
 $('#eventTitle').textContent=spendMode?'HCF LUCKY DRAW':'HAPPY BIRTHDAY'
 $('#eventPrefix').textContent=spendMode?'滿額':'生日'
 $('#guestName').textContent=ticket.who||''
 $('#topLabel').textContent=state.weights[0]?'頭獎':'好禮'
 $('#topPrize').textContent=state.weights[0]?'私人課一堂':'每轉必中'
 const label=ticket.drawn?(ticket.redeemed?'已兌換':'查看兌獎券'):spendMode?'抽滿額好禮':'抽生日好禮'
 go.title=label
 wheel.setAttribute('aria-label',label)
 $('#goText').textContent=busy?'抽獎中':label
 $('#limitText').textContent=ticket.drawn?'已完成抽獎':'每張邀請限抽一次'
 $('#noticeText').textContent=ticket.redeemed?'本券已使用':ticket.drawn?'請出示完整截圖和序號兌獎':'中獎後請儲存兌獎截圖'
 state.weights.forEach((n,i)=>$('#sector'+i).classList.toggle('out',n===0))
 setAudio()
}
function lock(v){
 busy=v;wheel.disabled=go.disabled=$('#odds').disabled=v
 document.body.classList.toggle('spinning',v)
 refresh()
}
function startSound(){
 if(!state.sound)return
 try{
   if(!context)context=new (window.AudioContext||window.webkitAudioContext)()
   if(context.state==='suspended')context.resume().catch(()=>{})
 }catch{}
}
function tone(freq,duration,vol=0.05,type='sine',delay=0,tail=freq){
 if(!state.sound||!context||context.state!=='running')return
 try{
   const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime+delay
   osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(tail,t+duration)
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.005);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
   osc.connect(gain);gain.connect(context.destination);osc.start(t);osc.stop(t+duration+.01)
 }catch{}
}
function flourish(){
 ;[523.25,659.25,783.99,1046.5,1318.51,1567.98].forEach((n,i)=>{
 tone(n,.76,.105,'sine',.085*i);tone(n*2.001,.45,.019,'triangle',.085*i+.004)
 })
}
$('#audio').onclick=()=>{
 state.sound=!state.sound;setAudio();write()
 if(state.sound){startSound();tone(760,.3);flash('音效已開啟')}
 else{if(context)context.suspend().catch(()=>{});flash('音效已關閉')}
}
const fs=$('#fullscreen')
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)fs.hidden=true
const isFull=()=>document.fullscreenElement||document.webkitFullscreenElement
fs.onclick=async()=>{
 try{
  const root=document.documentElement
  if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{flash('目前瀏覽器無法切換全螢幕')}
}
function fullSync(){fs.innerHTML=icon(isFull()?'shrink':'expand');fs.title=isFull()?'離開全螢幕':'全螢幕';fs.setAttribute('aria-label',fs.title)}
document.addEventListener('fullscreenchange',fullSync)
document.addEventListener('webkitfullscreenchange',fullSync)

async function spin(){
 if(busy||pop.open||document.hidden)return
 const done=!!ticket.drawn
 lock(true);startSound()
 try{
  const result=await api(done?'status':'spin')
  ticket=result.ticket
 }catch(err){
  lock(false)
  if(err.message==='404')location.reload()
  else flash('連線中斷　請重試以取得同一份結果')
  return
 }
 const prize=ticket.prize
 if(done||ticket.redeemed){
  lock(false);paint(angle=slot(prize));receipt();return
 }
 const target=slot(prize),turn=norm(target-angle)
 const brief=reduce.matches, duration=brief?480:4850
 const dist=brief?0:360*6+turn
 let start=performance.now(),notch=Math.floor((angle+7.5)/15),lastTick=-100
 const arrow=$('#pointer')
 function finish(){
  arrow.style.transform='';angle=target;paint(angle);lock(false);refresh();flourish()
  if(prize===0)[1046.5,1318.51,1567.98,2093].forEach((freq,i)=>tone(freq,1.35,.096,'sine',.74+i*.115))
  receipt(true)
 }
 // Brief acceleration then a long smooth deceleration
 const t0=.13,velocity=2/(t0+2*(1-t0)/3),lead=.5*velocity*t0
 function tick(now){
  const ms=Math.max(0,now-start),t=Math.min(ms/duration,1)
  if(t===1){finish();return}
  const f=t<t0?lead*(t/t0)**2:1-(1-lead)*((1-t)/(1-t0))**3
  let pos=angle+f*dist
  if(!brief){
   paint(pos)
   const step=Math.floor((pos+7.5)/15)
   if(step!==notch&&ms-lastTick>39){
    lastTick=ms;tone(1240,.054,.043,'triangle',0,490)
   }
   notch=step
   const u=(ms-lastTick)/68
   arrow.style.transform='rotate('+(u<1?Math.sin(u*Math.PI)*-7:0)+'deg)'
  }
  requestAnimationFrame(tick)
 }
 tone(305,.26,.072,'triangle',0,610)
 requestAnimationFrame(tick)
}
go.onclick=wheel.onclick=spin
document.querySelector('nav').addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(e.detail&&b&&b===document.activeElement&&!pop.open)b.blur()
})
document.addEventListener('keydown',e=>{
 if(e.code!=='Space'||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return
 if(e.repeat){e.preventDefault();return}
 if(pop.open)return
 if(e.target.closest('button')&&![wheel,go].includes(e.target.closest('button')))return
 e.preventDefault();spin()
})
function panel(markup,win=false){
 if(!pop.open)previousFocus=document.activeElement.matches(":focus-visible")?document.activeElement:go
 if(!win)pop.classList.remove('grand')
 pop.classList.toggle('win',win)
 content.innerHTML=markup
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
 $('#close').focus({preventScroll:true})
}
function dismiss(){
 
 stopParty()
 pop.close()
 if(previousFocus instanceof HTMLElement&&previousFocus!==document.body)previousFocus.focus({preventScroll:true})
 else if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
}
$('#close').onclick=dismiss
pop.oncancel=e=>{e.preventDefault();dismiss()}
pop.onclick=e=>{if(e.target!==pop||pop.classList.contains('win'))return
 let b=pop.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
}
const title=(en,zh)=>'<div class="cap">'+en+'</div><h2 id="panelTitle">'+zh+'</h2>'
const prizeText=k=>fullName(k)+(k===0?'<small class="grandTag">頭獎</small>':'')
const pct=(n,sum)=>n===0?'0%':sum===n?'100%':(100*n/sum).toFixed(2).replace(/\\.00$/,'')+'%'
function odds(){
 const w=state.weights,same=w.every(n=>n===w[0])
 panel(title('PRIZE LIST','獎項與機率')+
 '<p>'+(same?'六個獎項機會相同　每項機率為六分之一':'本場採用自訂機率　格子大小不代表中獎機率')+'</p>'+
 order.map(i=>'<div class="row"><span>'+prizeText(i)+'</span><strong class="pct">'+pct(w[i],total(w))+'</strong></div>').join('')+
 '<p class="small" style="margin-top:14px">這張邀請只能抽一次　重開連結可查看同一份兌獎券<br>百分比四捨五入至小數點後兩位</p><button class="btn main full" id="done">回到轉盤</button>')
 $('#done').onclick=dismiss
}
const canvas=$('#confetti')
function stopParty(){
 cancelAnimationFrame(confettiID)
 canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height)
 if(canvas.parentNode===pop)document.body.append(canvas)
}
function party(grand){
 if(reduce.matches)return
 pop.prepend(canvas)
 const ctx=canvas.getContext('2d');if(!ctx)return
 let w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2)
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
 let dots=Array.from({length:grand?184:104},(_,i)=>({x:Math.random()*w,y:-Math.random()*h*.96,r:Math.random()*4+3,s:h*(.38+Math.random()*.64),a:Math.random()*6,c:(grand?['#ffb32e','#ffe59b','#fff7d0','#f99614']:['#f8353e','#ffca4e','#fff2bd','#f78729'])[i%4]}))
 let start=performance.now()
 function f(now){
  let t=(now-start)/1000
  ctx.clearRect(0,0,w,h)
  for(let a of dots){
   let x=a.x+Math.sin(a.a+t*4)*35,y=a.y+a.s*t+46*t*t
   if(y<0||y>h)continue
   ctx.save();ctx.translate(x,y);ctx.rotate(a.a+t*3);ctx.globalAlpha=x<w*.21||x>w*.79?.89:.32
   ctx.fillStyle=a.c;ctx.fillRect(0,0,a.r*Math.cos(a.a+7*t),a.r*1.64);ctx.restore()
  }
  if(t<4)confettiID=requestAnimationFrame(f)
  else stopParty()
 }
 confettiID=requestAnimationFrame(f)
}
function clock(time){
 const date=new Date(time+8*3600000)
 return date.toISOString().slice(0,16).replace('T','  ').replaceAll('-','/')
}
function voucher(t){
 const c=document.createElement('canvas'),w=c.width=1080,h=c.height=1340,x=c.getContext('2d');
 const grand=t.prize===0,born=t.kind==='birthday',used=!!t.redeemed
 const cream='#fff1cd'
 const grad=(colors,y1=0,y2=h)=>{
  const g=x.createLinearGradient(0,y1,0,y2);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 const gold=grad(['#ffefbd','#edb04c','#fffac3','#c38832'],0,h)
 const box=(a,b,d,e,f,r=0)=>{x.fillStyle=f;x.beginPath();if(x.roundRect)x.roundRect(a,b,d,e,r);else x.rect(a,b,d,e);x.fill()}
 const say=(s,y,size,fill='#fff',weight=800,width=930,face='"PingFang TC","Microsoft JhengHei",sans-serif')=>{
   x.font=weight+' '+size+'px '+face;x.textAlign='center';x.textBaseline='middle';x.fillStyle=fill;x.fillText(s,540,y,width)
 }
 box(0,0,w,h,grad(grand?['#350909','#870f0c','#39080d','#130b0f']:['#180e15','#51101b','#270a13','#0c0c13']))
 for(let i=0;i<28;i++){
   x.save();x.translate(540,450);x.rotate(i*Math.PI/14);x.fillStyle='#ffd8880b';x.beginPath();x.moveTo(0,0);x.lineTo(90,-960);x.lineTo(0,-960);x.fill();x.restore()
 }
 x.strokeStyle=gold;x.lineWidth=4;x.strokeRect(24,24,w-48,h-48)
 say('H C F    新 竹 格 鬥',94,43,cream)
 const logo=$('.medal img')
 if(logo.complete&&logo.naturalWidth)x.drawImage(logo,397,132,286,286)
 else say('HCF',270,135,cream)
 say((t.who?t.who+'　':'')+(born?'生日快樂':'恭喜中獎'),468,64,'#fff',800,888)
 box(296,539,488,86,gold,12)
 say(grand?'恭喜抽中頭獎':born?'生日好禮':'消費滿額好禮',585,49,'#521411',900)
 say(fullName(t.prize),723,125,grad(['#fff9dd','#ffce68'],657,770),950,882)
 say(born?'新的一歲　繼續為自己出拳':'謝謝你和我們一起練拳',826,42,cream,600)
 box(64,905,952,343,'#fff4da',28)
 say('兌 獎 序 號',968,37,'#624126',700)
 say(t.serial,1046,69,'#1f1412',800,878,'Menlo,Consolas,monospace')
 box(114,1104,852,2,'#dec393')
 say(used?'已兌換':'截圖驗證碼　'+t.proof,1174,58,'#af0e18',900)
 say((used?'兌換時間　':'中獎時間　')+clock(used?t.redeemed:t.drawn),1285,32,cream,600)
 return c
}
function receipt(celebrate=false){
 const t=ticket,used=!!t.redeemed
 pop.classList.toggle('grand',t.prize===0&&!used)
 panel('<h2 id="panelTitle" class="visuallyHidden" style="position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden">兌獎憑證</h2><img id="voucher" alt="兌獎截圖">'+
 (used?'':'<div class="save"><a id="saveVoucher" class="btn main" download>儲存兌獎截圖</a><button class="btn" id="share" type="button" hidden>分享圖片</button></div>')+
 '<p id="saveHint">'+(used?'獎品已兌換　這組序號無法重複使用':'請出示完整截圖和序號兌獎<br>手機也可長按上圖儲存')+'</p>',true)
 const c=voucher(t),image=$('#voucher')
 image.src=c.toDataURL('image/png')
 image.alt=[t.who,fullName(t.prize),'兌獎序號',t.serial,used?'已兌換':'截圖驗證碼 '+t.proof].join(' ')
 if(used)return
 const save=$('#saveVoucher'),filename=t.serial+'.png',share=$('#share')
 save.href=image.src;save.download=filename
 if(navigator.canShare&&navigator.share)c.toBlob(blob=>{
   if(!blob)return
   const files=[new File([blob],filename,{type:'image/png'})]
   if(navigator.canShare({files})){
    share.hidden=false
    share.onclick=async()=>{try{await navigator.share({files})}catch{}}
   }
 },'image/png')
 if(celebrate)party(t.prize===0)
}

$('#odds').onclick=odds
paint(angle=ticket.drawn?slot(ticket.prize):0)
refresh()
if(ticket.drawn){
 const logo=$('.medal img')
 if(logo.complete)receipt()
 else {logo.onload=logo.onerror=()=>{if(!pop.open)receipt()}}
}
`
};
