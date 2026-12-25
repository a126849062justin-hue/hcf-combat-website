// Local-only New Year greetings. No reward, booking or audio is triggered.
const copy = {
  zh: ['新年紅包','打開新年紅包','再抽一句','關閉','煙火特效','開','關',
    ['第一回合從今天開始','第一次走進拳館也好 隔了一陣子再來也好\n新的一年 我們陪你從第一拳開始'],
    ['為自己留一點時間','願你在忙碌的日子裡\n還有一個小時能專心做喜歡的事'],
    ['把每一次進步算進去','多撐完一個回合 把步伐站得更穩\n那些只有你知道的進步也值得慶祝'],
    ['新的一年有人陪練','願你有一起流汗的夥伴\n練完坐在擂台邊 還有說不完的笑話']],
  en: ['New Year','Open a New Year greeting','Draw another','Close','Fireworks','On','Off',
    ['Your first round starts today','New to the gym or coming back after a break? We’re here for that first punch.'],
    ['Make time for yourself','Even on your busiest days, may you find an hour to do something you love.'],
    ['Count every step','An extra round, a steadier stance. Celebrate the progress only you can see.'],
    ['A partner in your corner','Here’s to teammates who train hard with you and keep you laughing at ringside.']],
  ja: ['お年玉','新年のメッセージを開く','もう一枚引く','閉じる','花火','オン','オフ',
    ['今日が最初のラウンド','初めての人も、久しぶりの人も。今年も最初の一打から一緒に練習しましょう。'],
    ['自分のための時間を','忙しい日にも、好きなことに夢中になれる一時間がありますように。'],
    ['小さな前進に拍手を','もう一ラウンド、より安定した足元。自分だけが知る成長もお祝いしましょう。'],
    ['今年も仲間と一緒に','一緒に汗を流し、練習の後はリングサイドで笑い合える仲間に出会えますように。']],
  ko: ['새해 복주머니','새해 덕담 열기','다시 뽑기','닫기','불꽃놀이','켜짐','꺼짐',
    ['오늘 시작하는 첫 라운드','처음이든 오랜만이든 새해 첫 펀치부터 함께할게요.'],
    ['나만의 시간을 만들어요','바쁜 하루에도 좋아하는 일에 집중할 한 시간이 있기를 바라요.'],
    ['작은 변화도 축하해요','한 라운드 더 버티고 발걸음이 안정된 것처럼 나만 아는 성장도 축하해요.'],
    ['새해에도 함께','함께 땀 흘리고 훈련이 끝나면 링 옆에서 함께 웃을 친구가 있길 바라요.']],
  th: ['อั่งเปาปีใหม่','เปิดคำอวยพรปีใหม่','สุ่มอีกครั้ง','ปิด','พลุ','เปิด','ปิด',
    ['ยกแรกเริ่มวันนี้','ไม่ว่าจะมาครั้งแรกหรือกลับมาหลังพักไปนาน เราพร้อมอยู่ข้างคุณตั้งแต่หมัดแรก'],
    ['ให้เวลากับตัวเอง','แม้ในวันที่ยุ่งที่สุด ขอให้คุณมีเวลาหนึ่งชั่วโมงเพื่อทำสิ่งที่รัก'],
    ['ฉลองทุกก้าวเล็ก ๆ','ยืนได้มั่นคงขึ้นหรือชกได้นานขึ้นอีกยก ทุกความก้าวหน้าที่คุณเห็นมีค่าเสมอ'],
    ['ปีนี้มีเพื่อนซ้อม','ขอให้ได้เจอเพื่อนที่ซ้อมด้วยกันและนั่งหัวเราะกันข้างเวทีหลังซ้อม']]
};

const lantern = `<i class="ny-lamp"><i class="ny-silk"><b>福</b></i><i class="ny-fringe"></i></i>`;
const packet = `<svg viewBox="0 0 52 56" aria-hidden="true">
  <g transform="rotate(-10 26 28)" stroke="#ffda82" stroke-width="1.5">
    <rect x="7" y="3" width="38" height="50" rx="4" fill="#b20612"/>
    <path d="M7 9v11Q26 39 45 20V9" fill="#ea2924"/>
    <path d="M11 36v12h7m23-12v12h-7" fill="none"/>
    <circle cx="26" cy="27" r="9" fill="#ffcf66" stroke="#b66814"/>
    <path d="M26 20q0 7 6 7-6 0-6 7 0-7-6-7 6 0 6-7" fill="#a10a0c" stroke="none"/>
  </g>
</svg>`;

// Draw only during a short burst. The layer never receives a pointer event.
function fireworks(canvas) {
  const ctx = canvas.getContext('2d');
  let sparks = [], frameId, last = -Infinity;
  function clear() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    sparks = [];
    canvas.width = canvas.height = 1;
  }
  function frame(now) {
    ctx.clearRect(0,0,innerWidth,innerHeight);
    sparks = sparks.filter(s => {
      const t = Math.max(0,(now - s.start) / 1000);
      if (t >= s.life) return false;
      const d = 1 - Math.exp(-3.3 * t);
      const x = s.x + s.dx*d, y = s.y + s.dy*d + 50*t*t;
      const tail = .19*(1-d)+.018;
      ctx.globalAlpha = (1 - t/s.life) ** 1.4;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(x - s.dx*tail, y - s.dy*tail - 3*t);
      ctx.lineTo(x,y);
      ctx.stroke();
      ctx.fillStyle = '#fff1b1';
      ctx.fillRect(x-1,y-1,2,2);
      return true;
    });
    if (sparks.length) frameId = requestAnimationFrame(frame);
    else clear();
  }
  function burst(x,y) {
    const start = performance.now();
    if (!ctx || start-last < 150 || sparks.length > 350) return;
    last = start;
    const small = innerWidth < 720, count = small ? 42 : 72;
    if (!frameId) {
      const ratio = Math.min(devicePixelRatio,1.5);
      canvas.width = innerWidth * ratio;
      canvas.height = innerHeight * ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.lineCap = 'round';
      frameId = requestAnimationFrame(frame);
    }
    for (let i=0; i<count; i++) {
      const angle = i*2*Math.PI/count + Math.random()*.035;
      const r = (small ? 94 : 158) * (.8 + Math.random()*.4) * (i%2 ? 1 : .56);
      sparks.push({x,y,start,dx:r*Math.cos(angle),dy:r*Math.sin(angle),
        life:.75+Math.random()*.65, size:1.6+Math.random()*1.7,
        color:['#ff553e','#ffc552','#ff9c39','#fff1a5'][i%4]});
    }
  }
  return {burst,clear};
}

export async function mountNewYear() {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/hcf-new-year.css?v=20261225';
  const ready = new Promise(resolve => {css.onload=()=>resolve(true);css.onerror=()=>resolve(false);});
  document.head.append(css);
  if (!await ready) {css.remove(); throw Error('New Year CSS');}
  const root = document.createElement('div');
  root.id = 'hcf-new-year';
  root.translate = false;
  root.innerHTML = `
    <div class="ny-trim" aria-hidden="true">
      <div>${lantern}${lantern}</div><div>${lantern}${lantern}</div>
    </div>
    <canvas width="1" height="1" aria-hidden="true"></canvas>
    <button type="button" class="ny-open" aria-haspopup="dialog">${packet}<span><b>2027</b><span></span></span></button>
    <dialog aria-labelledby="ny-title" aria-describedby="ny-message">
      <div class="ny-card">
        <button type="button" class="ny-close">×</button>
        <div class="ny-year" aria-hidden="true"><span>HCF</span>2027</div>
        <div class="ny-paper">
          <span class="ny-seal" aria-hidden="true">福</span>
          <h2 id="ny-title" aria-live="polite"></h2>
          <p id="ny-message"></p>
          <small>HONOR　COURAGE　FAITH</small>
        </div>
        <button type="button" class="ny-draw"></button>
        <button type="button" class="ny-toggle"></button>
      </div>
    </dialog>`;
  const $ = selector => root.querySelector(selector);
  const dialog = $('dialog'), trigger = $('.ny-open');
  const show = fireworks($('canvas'));
  const controller = new AbortController();
  const watch = (target,type,listener) => target.addEventListener(type,listener,{passive:true,signal:controller.signal});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'hcf.newYear2027.motion';
  let wish = Math.floor(Math.random()*4), enabled = true, timer;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  function render() {
    const lang = document.documentElement.lang.split('-')[0];
    const text = copy[lang] || copy.zh;
    $('.ny-open span span').textContent = text[0];
    trigger.setAttribute('aria-label','2027 '+text[1]);
    $('.ny-close').setAttribute('aria-label',text[3]);
    $('#ny-title').textContent = text[7+wish][0];
    $('#ny-message').textContent = text[7+wish][1];
    $('.ny-draw').textContent = text[2];
    const motion = enabled && !reduced.matches;
    root.classList.toggle('ny-still',!motion);
    $('.ny-toggle').disabled = reduced.matches;
    $('.ny-toggle').setAttribute('aria-pressed',String(motion));
    $('.ny-toggle').textContent = text[4]+'　'+text[motion?5:6];
    if (!motion) stop();
  }
  function stop() {clearTimeout(timer);show.clear();}
  function burst(x,y) {
    if (enabled && !reduced.matches && !document.hidden && !window.__hcfPageRetired &&
        !root.classList.contains('ny-editing') && !document.querySelector('dialog[open]')) show.burst(x,y);
  }
  function greet() {
    burst(innerWidth*.21,innerHeight*.32);
    clearTimeout(timer);
    timer = setTimeout(()=>burst(innerWidth*.79,innerHeight*.25),410);
  }
  const langObserver = new MutationObserver(render);
  langObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  watch(reduced,'change',render);
  watch(trigger,'click',()=>{stop();dialog.showModal();$('.ny-draw').focus({preventScroll:true});});
  watch($('.ny-close'),'click',()=>dialog.close());
  watch(dialog,'click',event=>{if (event.target === dialog) dialog.close();});
  watch(dialog,'close',()=>{if(root.isConnected) greet();});
  watch($('.ny-draw'),'click',()=>{
    wish = (wish+1)%4;
    render();
    if (enabled && !reduced.matches) $('.ny-paper').animate(
      [{transform:'translateY(9px)',opacity:.65},{transform:'none',opacity:1}],{duration:290,easing:'ease-out'});
  });
  watch($('.ny-toggle'),'click',()=>{
    enabled = !enabled;
    try {localStorage.setItem(key,enabled?'on':'off');} catch {}
    render();
  });
  watch(document,'click',e=>{
    if (!e.isTrusted || !e.detail || e.defaultPrevented || !(e.target instanceof Element) ||
        e.target.closest('a,button,input,select,textarea,label,summary,form,video,[contenteditable],[role="button"],dialog,header,nav,#hcf-shark-assistant,#christmas-wishes,#hcf-new-year') ||
        window.getSelection()?.toString()) return;
    burst(e.clientX,e.clientY);
  });
  function typing() {
    const editing = document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
    root.classList.toggle('ny-editing',!!editing);
    if (editing) stop();
  }
  watch(document,'focusin',typing);
  watch(document,'focusout',()=>queueMicrotask(typing));
  watch(document,'visibilitychange',()=>{if(document.hidden)stop();});
  watch(window,'pagehide',stop);
  const header = document.querySelector('body > header');
  const bars = document.querySelectorAll('#hcf-languages,header#nav,header.hd,header.site-header,.arena-header,.nav,.mcta,.stickybar');
  function layout() {
    let top = 0, bottom = 16;
    if (header && root.classList.contains('ny-form')) {
      root.style.top = getComputedStyle(header).position === 'fixed' ? header.offsetHeight+'px' : '0';
      return;
    }
    for (const bar of bars) {
      const rect = bar.getBoundingClientRect();
      if (rect.height <= 0 || rect.height > 180) continue;
      if (getComputedStyle(bar).position === 'fixed' && rect.top > innerHeight/2) {
        if (rect.bottom >= innerHeight-12) bottom = Math.max(bottom,innerHeight-rect.top+10);
      } else if (bar.id === 'hcf-languages' || bar.matches('header,.arena-header')) top += rect.height;
    }
    root.style.setProperty('--ny-top',Math.min(top,164)+'px');
    root.style.setProperty('--ny-bottom',bottom+'px');
  }
  const resize = new ResizeObserver(layout);
  bars.forEach(bar=>resize.observe(bar));
  watch(window,'resize',()=>{stop();layout();});
  render();
  if (header && document.querySelector('form,.form-column')) {
    // Reserve a strip outside the form instead of floating over inputs and controls.
    root.classList.add('ny-form');
    header.after(root);
  } else document.body.append(root);
  layout();
  typing();
  // One introduction per tab. Forms and deep links remain calm.
  try {
    if (!location.hash && !document.querySelector('form input:not([type=hidden])') && !sessionStorage.getItem('hcf.ny2027.seen')) {
      sessionStorage.setItem('hcf.ny2027.seen','1');
      greet();
    }
  } catch {}
  return () => {
    stop();
    controller.abort();
    resize.disconnect();
    langObserver.disconnect();
    if (dialog.open) dialog.close();
    root.remove();
    css.remove();
  };
}
