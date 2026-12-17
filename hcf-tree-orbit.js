// Project a rotating fir onto the backdrop. Photos, lamps and the star stay
// native DOM controls, independent of the tree's far side.
const TAU = Math.PI * 2;
const {sin, cos} = Math;
const surface = (width, height) => {
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  return el;
};

function bough(random, shade) {
  // Cache the needles. A frame only has to project each branch once.
  const texture = surface(480, 236);
  const ctx = texture.getContext('2d');
  ctx.translate(8, 115);
  const colors = [
    ['#021f1c','#053128','#0a4336','#215a42','#326e51'],
    ['#03261f','#063e31','#175840','#336f55','#58906a'],
    ['#082e27','#124532','#256342','#487d51','#91b478']
  ][shade];
  function line(x,y,u,v,width,color) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  }
  const curve = t => sin(t*Math.PI)*26 - t*t*22;
  for (let i=0;i<23;i++) {
    const t=i/23;
    const t1=(i+1)/23;
    line(410*t,curve(t),410*t1,curve(t1),8-6*t,colors[0]);
  }
  for (const side of [1,-1]) {
    for (let i=0;i<19;i++) {
      const t=i/19;
      const x=410*t, y=curve(t);
      const dx=(55+random()*48)*(1-t*.55);
      const dy=side*(50+random()*23)*(1-t*.62) - 10*t;
      line(x,y,x+dx,y+dy,3,colors[0]);
      for (let j=0;j<38;j++) {
        const a=j/38;
        const start=x+dx*a, base=y+dy*a;
        const length=(17+random()*24)*(1-.54*a);
        const angle=Math.atan2(dy,dx)+(j%2?1:-1)*(.35+.7*random());
        const light=random()*.68+.28*a+.15*t;
        line(start,base,start+length*cos(angle),base+length*sin(angle),1.2+random()*2.1,colors[Math.min(4,Math.floor(light*4))]);
      }
    }
  }
  return texture;
}

function ornament(red) {
  const image = surface(96,112), ctx = image.getContext('2d');
  ctx.fillStyle='#cc903f';
  ctx.fillRect(39,8,18,20);
  ctx.fillStyle='#ffe2a0';
  ctx.fillRect(42,8,5,16);
  const gradient=ctx.createRadialGradient(31,35,1,45,52,48);
  const colors=red?['#ffe6ab','#ff8f59','#cd2419','#670611','#e9441d']:['#fffcea','#ffed96','#e49629','#995515','#ffe89e'];
  [0,.17,.48,.81,1].forEach((n,i)=>gradient.addColorStop(n,colors[i]));
  ctx.fillStyle=gradient;
  ctx.beginPath();ctx.arc(48,58,42,0,TAU);ctx.fill();
  ctx.fillStyle='#fffad7';
  ctx.beginPath();ctx.ellipse(31,35,10,5,-.65,0,TAU);ctx.fill();
  return image;
}

export function createPine(world) {
  const canvas=surface(1,1), ctx=canvas.getContext('2d');
  if (!ctx) return null;
  canvas.className='wish-pine';
  canvas.setAttribute('aria-hidden','true');
  let seed=12252026;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const needles=[0,1,2].map(shade=>bough(random,shade));
  const balls=[ornament(false),ornament(true)];
  const glow=surface(80,80);
  const g=glow.getContext('2d');
  const light=g.createRadialGradient(40,40,0,40,40,40);
  for(const [at,c] of [[0,'#ffffff'],[.08,'#fff5be'],[.14,'#ffdf74'],[.27,'#ffad358c'],[1,'#fca82a00']]) light.addColorStop(at,c);
  g.fillStyle=light;
  g.fillRect(0,0,80,80);

  const radius=t=>16+425*Math.pow(t,.89);
  const layers=[];
  for(let i=0;i<32;i++) {
    const t=(i+1)/32;
    const row=[], count=9+Math.floor(15*t);
    const r=radius(t)*(1-.048*((31-i)%4));
    for(let j=0;j<count;j++){
      row.push({
        phase:TAU*(j+random()*.42)/count+i*2.4,
        length:r*(.92+.13*random()),drop:random()*22,
        bauble:i>1 && (j+i)%4===0 ? balls[random()<.55?1:0] : null,
        size:13+random()*13,glint:random()
      });
    }
    layers.push({row,t,r});
  }
  const lamps=Array.from({length:460},(_,i)=>({
    t:(i+.5)/460,
    phase:i*TAU*12/460,
    size:14+random()*26
  }));
  let width=0,height=0,lastTurn=null,scale=1;
  function draw(turn, w, h) {
    if (width===w && height===h && turn===lastTurn) return;
    if (!w || !h) return;
    if (width!==w || height!==h) {
      width=w;height=h;
      const density=Math.min(1.5,window.devicePixelRatio||1,1660/w,3930/h);
      canvas.width=Math.round(w*density);
      canvas.height=Math.round(h*density);
      scale=canvas.width/1000;
    }
    lastTurn=turn;
    const H=canvas.height/scale;
    const theta=turn*TAU;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,1000,H);
    // A dark core behind the needles. Positive Z points towards the viewer.
    const core=ctx.createLinearGradient(110,0,890,0);
    core.addColorStop(0,'#031c16');core.addColorStop(.47,'#124530');core.addColorStop(1,'#031a16');
    ctx.fillStyle=core;
    ctx.beginPath();ctx.moveTo(500,H*.043);ctx.lineTo(888,H*.915);
    ctx.quadraticCurveTo(500,H*.99,112,H*.915);ctx.fill();
    const front=[];
    for (let i=layers.length-1;i>=0;i--) {
      const {row,t,r}=layers[i];
      const y=H*(.059+t*.872);
      for(const b of row) {
        b.x=sin(b.phase+theta);
        b.z=cos(b.phase+theta);
      }
      row.sort((a,b)=>a.z-b.z);
      for(const b of row) {
        const x=b.length*b.x, z=b.length*b.z;
        const dx=x*.58, dy=60+r*.12+b.drop+z*.065;
        const length=Math.hypot(dx,dy);
        const endY=y+z*.105+b.drop;
        const thickness=(.43+.47*t)*(1+.08*b.z);
        const tint=b.z<-.15?0:b.z-b.x*.46+b.glint*.4>1.05?2:1;
        ctx.setTransform(scale*dx/425,scale*dy/425,-scale*dy/length*thickness,scale*dx/length*thickness,scale*(500+x-dx),scale*(endY-dy));
        ctx.drawImage(needles[tint],-8,-115);
        if(b.bauble && b.z>0)front.push([b,500+x*.94,endY+4]);
      }
    }
    ctx.setTransform(scale,0,0,scale,0,0);
    for (const [b,x,y] of front) {
      const size=b.size*(.73+.27*b.z);
      ctx.globalAlpha=Math.min(1,b.z*5);
      ctx.fillStyle='#d6ad62';ctx.fillRect(x-.6,y-10,1.2,15);
      ctx.drawImage(b.bauble,x-size/2,y,size,size*1.17);
    }
    ctx.globalAlpha=1;
    // A helical string slips behind the trunk once per winding.
    ctx.lineWidth=1.1;ctx.strokeStyle='#e3b7559c';
    ctx.beginPath();
    let connected=false;
    for(const lamp of lamps) {
      const z=cos(lamp.phase+theta);
      if(z<0){connected=false;continue;}
      const r=radius(lamp.t)+12;
      const x=500+sin(lamp.phase+theta)*r;
      const y=H*(.062+.877*lamp.t)+z*r*.123;
      if(connected)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      connected=true;
      const size=lamp.size*(.75+.4*z);
      ctx.drawImage(glow,x-size/2,y-size/2,size,size);
    }
    ctx.stroke();
  }
  world.prepend(canvas);
  return {draw,remove:()=>canvas.remove()};
}
