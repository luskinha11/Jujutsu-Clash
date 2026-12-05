(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],W=1280,H=720,GY=650,cv=$('#cv'),MC=cv.getContext('2d');let c=MC;
const FN='Impact,"Arial Black",sans-serif',cl=(v,a,b)=>Math.min(b,Math.max(a,v));
let set={dif:1,time:99,rnd:2,vol:.6,shk:1,mus:1};try{Object.assign(set,JSON.parse(localStorage.jjk||'{}'))}catch(e){}
const save=()=>{try{localStorage.jjk=JSON.stringify(set)}catch(e){}};
/* ===== PERSONAGENS (S=técnica especial [nome,tipo]; U=suprema [nome,cor]; m=mapa de animações) ===== */
const BB={yuji:{top:61,bot:360,cx:128},megumi:{top:23,bot:223,cx:127},nobara:{top:24,bot:196,cx:177},gojo:{top:69,bot:218,cx:140},sukuna:{top:10,bot:199,cx:172},todo:{top:11,bot:198,cx:175},toji:{top:19,bot:198,cx:172},yuta:{top:19,bot:197,cx:167},geto:{top:14,bot:198,cx:173},maki:{top:8,bot:198,cx:163},choso:{top:7,bot:196,cx:168},mahito:{top:12,bot:208,cx:156}};
const A4=['idle','walk','dash','attack'],D=(id,n,t,col,hp,sp,pw,S,U,x={})=>Object.assign({id,n,t,col,hp,sp,pw,S,U,fw:312,fh:208,s:1,f:A4,m:{}},x,BB[id]);
const CH=[
D('yuji','YUJI ITADORI','Recipiente de Sukuna','#ff8a3c',105,1.05,1.05,['Punho Divergente','lunge'],['Flash Negro','#ff3b2e'],{fw:256,fh:426,f:['idle']}),
D('megumi','MEGUMI FUSHIGURO','Dez Sombras','#6a7bff',95,1,.95,['Cão Divino','twin'],['Jardim das Sombras','#6a5bff'],{fw:256,fh:256,f:['idle','walk','jump','dash','special','domain'],m:{ul:'domain'}}),
D('nobara','NOBARA KUGISAKI','Ressonância','#ff6fae',92,1.05,1,['Pregos Ressonantes','multi'],['Hairpin','#ff9ccc']),
D('gojo','SATORU GOJO','O Mais Forte','#4aa3ff',100,1,1.1,['Azul: Lapso','pull'],['Roxo Imaginário','#b86bff'],{fw:256,fh:256,s:1,f:['idle','walk','jump'],m:{}}),
D('sukuna','RYOMEN SUKUNA','Rei das Maldições','#ff2a3a',110,1,1.2,['Desmantelar','slash3'],['Santuário Malevolente','#ff2a3a']),
D('todo','AOI TODO','Boogie Woogie','#ffd24a',120,.9,1.15,['Boogie Woogie','tp'],['Black Flash','#ffd24a'],{s:1.1}),
D('toji','TOJI FUSHIGURO','Assassino de Feiticeiros','#cfd8e3',125,1.3,1.1,['Lança Invertida','hook'],['Corrente Infinita','#cfd8e3'],{s:1.04}),
D('yuta','YUTA OKKOTSU','Rika','#7fe3ff',100,1.05,1.05,['Corte de Rika','rikaWave'],['Amor Verdadeiro','#7fe3ff']),
D('geto','SUGURU GETO','Manipulação de Maldições','#8e63ff',100,1,1,['Dragão Uzumaki','aoe'],['Uzumaki','#8e63ff']),
D('maki','MAKI ZENIN','Restrição Celestial','#7bd88f',115,1.2,1.1,['Golpe Celestial','impactRush'],['Golpe Final','#7bd88f']),
D('choso','CHOSO','Sangue Perfurante','#ff2438',100,1,1.05,['Piercing Blood','piercing'],['Supernova','#ff2438']),
D('mahito','MAHITO','Espírito Amaldiçoado · Transfiguração','#9ac4d5',100,1.02,1.12,['Transfiguração Ociosa','transfig'],['Autoencarnação da Perfeição','#9b80cf'],{f:[]})];
const CLS={toji:'rc',maki:'rc',yuji:'cb',todo:'cb'},CLN={ce:'FEITICEIRO · usa energia amaldiçoada',rc:'RESTRIÇÃO CELESTIAL · sem energia amaldiçoada',cb:'COMBATENTE · Black Flash'},PS={gojo:'Infinito: defender anula o dano (gasta energia). Só Restrição Celestial atravessa.',toji:'Fúria no lugar de energia, especial por recarga, resiste 20% a projéteis e ignora o Azul.',maki:'Fúria no lugar de energia, especial por recarga, resiste 20% a projéteis e ignora o Azul.',yuji:'Black Flash: golpes fortes têm chance de crítico x2.6.',todo:'Black Flash: golpes fortes têm chance de crítico x2.6.'};
CH.forEach(h=>{h.k=CLS[h.id]||'ce'});
const IM={};let loaded=0,total=0;
CH.forEach(h=>h.f.forEach(f=>{total++;const i=new Image();i.onload=()=>loaded++;i.onerror=()=>{i.bad=1;loaded++};i.src=`assets/sprites/${h.id}/${f}.png`;IM[h.id+f]=i}));
const ok=i=>i&&i.complete&&!i.bad&&i.naturalWidth;
const FB={idle:[],walk:['walk'],jump:['jump'],dash:['dash','walk'],light:['light','attack','special','dash'],heavy:['heavy','attack','special','dash'],sp:['sp','special','attack','dash'],ul:['ul','ultimate','attack','special','dash'],hurt:['hurt'],block:['block','crouch'],ko:['ko','hurt']};
const pickIm=(h,a)=>{for(const n of [h.m[a],...(FB[a]||[]),'idle']){const i=IM[h.id+n];if(ok(i))return i}return null};
/* ===== ÁUDIO (sintetizado, sem arquivos) ===== */
let AC;const ac=()=>AC||(AC=new(window.AudioContext||window.webkitAudioContext)());
function tn(a,b,d,ty='sine',v=.2){if(!set.vol)return;const x=ac(),o=x.createOscillator(),g=x.createGain(),t=x.currentTime;o.type=ty;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(v*set.vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(x.destination);o.start();o.stop(t+d)}
function nz(d,v,fq){if(!set.vol)return;const x=ac(),n=x.sampleRate*d|0,b=x.createBuffer(1,n,x.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n);const s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();s.buffer=b;f.frequency.value=fq;g.gain.value=v*set.vol;s.connect(f).connect(g).connect(x.destination);s.start()}
const SN={hit:()=>{nz(.12,.6,2200);tn(170,50,.12,'square',.15)},hv:()=>{nz(.25,.9,900);tn(120,35,.25,'sawtooth',.25)},blk:()=>{tn(900,500,.06,'square',.12)},sw:()=>nz(.1,.25,5000),jp:()=>tn(250,600,.15,'sine',.12),sp:()=>{tn(180,1100,.35,'sawtooth',.14);nz(.3,.3,3000)},ul:()=>{tn(60,30,1,'sawtooth',.4);tn(200,1600,.8,'square',.1);nz(.8,.5,1200)},ko:()=>{tn(200,30,.9,'sawtooth',.3);nz(.6,.7,600)},ok:()=>{tn(500,900,.15,'triangle',.2)},ui:()=>tn(700,900,.05,'square',.08)};
const snd=n=>{try{SN[n]&&SN[n]()}catch(e){}};let mi=0;
setInterval(()=>{if(!set.mus||!set.vol||!AC||document.hidden)return;const n=[55,55,65.4,55,73.4,55,65.4,49][mi++%8];tn(n,n,.5,'triangle',.22);if(mi%8==1)tn(n*4,n*4,2,'sine',.04)},260);
/* ===== MAPAS (todos desenhados no canvas, com parallax animado) ===== */
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const BL=(sd,a,b,wa,wb)=>{const r=rnd(sd),o=[];let x=0;while(x<1900){const w=wa+r()*(wb-wa);o.push({x,w,h:a+r()*(b-a),k:r()*99|0});x+=w+r()*14}return o};
const sky=cs=>{const g=c.createLinearGradient(0,0,0,H);cs.forEach((q,i)=>g.addColorStop(i/(cs.length-1),q));c.fillStyle=g;c.fillRect(0,0,W,H)};
const glow=(x,y,r,col,a=1)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
function row(a,col,base,off,win){c.fillStyle=col;for(const b of a){const x=((b.x-off)%1900+1900)%1900-300;c.fillRect(x,base-b.h,b.w,b.h+H);if(win)for(let j=0;j*22+14<b.h-20;j++)for(let i=0;i*16+8<b.w-12;i++)if((i*7+j*13+b.k)%11<3){c.fillStyle=win;c.globalAlpha=.55;c.fillRect(x+8+i*16,base-b.h+14+j*22,7,10);c.globalAlpha=1;c.fillStyle=col}}}
function gnd(a,b,l){const g=c.createLinearGradient(0,GY-10,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,GY-10,W,H);c.fillStyle=l;c.fillRect(0,GY-10,W,3)}
const B0=BL(1,160,360,70,130),B1=BL(2,90,260,90,170),B2=BL(3,200,480,40,80),B3=BL(4,60,150,120,220);
const ST=[
{n:'SHIBUYA',s:'Incidente de Shibuya · noite',d:(t,o)=>{sky(['#0a0620','#2a0c4a','#8c1f5e']);glow(900-o*.05,170,230,'#ffd9f0',.45);disc(900-o*.05,170,46,'#fff3f8');row(B0,'#150b2b',600,o*.15,'#ff6fb5');row(B1,'#0b0616',660,o*.35,'#ffd27a');c.globalAlpha=.5+.3*Math.sin(t/9);c.fillStyle='#ff2d7a';c.fillRect(300-o*.35,380,10,120);c.fillStyle='#2dd8ff';c.fillRect(840-o*.35,330,90,12);c.globalAlpha=1;gnd('#17101f','#07040c','#ff3d8a');c.strokeStyle='#8cf4';c.lineWidth=1.5;for(let i=0;i<70;i++){const x=(i*97+t*5)%W,y=(i*53+t*17)%H;c.beginPath();c.moveTo(x,y);c.lineTo(x-4,y+14);c.stroke()}}},
{n:'ESCOLA JUJUTSU',s:'Colégio de Tóquio · pôr do sol',d:(t,o)=>{sky(['#2b1740','#c2415a','#ffb066']);glow(640-o*.03,430,380,'#ffd08a',.7);disc(640-o*.03,430,120,'#fff0c4');c.fillStyle='#3a1c3f';for(let k=0;k<2;k++){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=40)c.lineTo(x,470+k*70-Math.abs(Math.sin(x*.004+k*2))*(150-k*50)-o*0);c.lineTo(W,H);c.fill();c.fillStyle='#24102c'}c.fillStyle='#8a1530';const gx=250-o*.2;c.fillRect(gx,300,16,360);c.fillRect(gx+240,300,16,360);c.fillRect(gx-30,296,316,18);c.fillRect(gx-10,335,276,10);const px=1000-o*.25;c.fillStyle='#1a0a22';[[0,520,160],[20,470,120],[40,430,80]].forEach(([a,y,w])=>{c.beginPath();c.moveTo(px-w/2-30,y+50);c.lineTo(px-w/2,y);c.lineTo(px+w/2,y);c.lineTo(px+w/2+30,y+50);c.fill()});c.fillRect(px-30,430,60,200);gnd('#3a2a3a','#140c18','#ffb0a0');c.fillStyle='#ffc2d6';for(let i=0;i<40;i++){const x=(i*131+t*(1+i%3*.5))%W,y=(i*71+t*(.8+i%4*.3))%H;c.beginPath();c.ellipse(x,y,5,3,t/20+i,0,7);c.fill()}}},
{n:'COLÔNIA',s:'Jogo do Abate · ruínas rubras',d:(t,o)=>{sky(['#12030a','#4a0a16','#a8281f']);glow(640-o*.04,230,300,'#ff4a2a',.55);disc(640-o*.04,230,110,'#d02a22');c.strokeStyle='#4a0a10';c.lineWidth=3;c.beginPath();c.moveTo(580-o*.04,150);c.lineTo(640-o*.04,230);c.lineTo(610-o*.04,320);c.moveTo(640-o*.04,230);c.lineTo(720-o*.04,250);c.stroke();row(B2,'#1b0509',640,o*.2);row(B3,'#0d0204',680,o*.45);gnd('#2a0d10','#0a0204','#ff3a2a');c.fillStyle='#ff7a3a';for(let i=0;i<50;i++){const x=(i*113+Math.sin(t/40+i)*30)%W,y=H-((i*47+t*(.8+i%4*.4))%H);c.globalAlpha=.7;c.fillRect(x,y,3,3)}c.globalAlpha=1}},
{n:'SANTUÁRIO',s:'Santuário Malevolente',d:(t,o)=>{sky(['#000','#1a0206','#4a060e']);glow(640-o*.05,380,420,'#ff1f3a',.35);c.fillStyle='#0a0003';const x=640-o*.1;[[500,430,40],[400,300,60],[300,190,80]].forEach(([w,y,h],i)=>{c.beginPath();c.moveTo(x-w,y+h);c.lineTo(x-w*.6,y);c.lineTo(x+w*.6,y);c.lineTo(x+w,y+h);c.fill()});c.fillRect(x-170,430,340,230);c.fillStyle='#ddd';for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(x+i*60,500,12,16,0,0,7);c.fill()}c.fillStyle='#ff1f3a';[x-60,x+60].forEach(q=>c.fillRect(q-6,495,12,6));c.strokeStyle='#e9e0d0';c.lineWidth=14;[-1,1].forEach(s=>{c.beginPath();c.arc(640+s*620-o*.3,H,330,s>0?Math.PI*1.1:Math.PI*1.9,s>0?Math.PI*1.6:Math.PI*2.4,s<0);c.stroke()});gnd('#1a0508','#050001','#ff1f3a');c.strokeStyle='#ff1f3a55';c.lineWidth=2;for(let i=0;i<8;i++){const y=GY+14+i*9;c.beginPath();c.moveTo(0,y);for(let q=0;q<=W;q+=40)c.lineTo(q,y+Math.sin(q*.02+t/20+i)*2);c.stroke()}if(t%140<5){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(200+(t*7)%800,0);c.lineTo(900-(t*5)%600,GY);c.stroke()}}},
{n:'VAZIO INFINITO',s:'Domínio · Vazio Ilimitado',d:(t,o)=>{c.fillStyle='#02000a';c.fillRect(0,0,W,H);glow(640,320,520,'#4a2bd8',.5);for(let i=0;i<130;i++){const a=i*2.399,r=((t*(1.5+i%5)+i*37)%760),l=20+r*.12;c.strokeStyle=i%3?'#bfd0ff':'#d9a8ff';c.globalAlpha=Math.min(1,r/300);c.lineWidth=1+r/300;c.beginPath();c.moveTo(640+Math.cos(a)*r,320+Math.sin(a)*r);c.lineTo(640+Math.cos(a)*(r+l),320+Math.sin(a)*(r+l));c.stroke()}c.globalAlpha=1;disc(640,320,26,'#fff');glow(640,320,120,'#fff',.8);gnd('#0e0a2c','#000','#9ab4ff');c.strokeStyle='#6a7fff55';c.lineWidth=1;for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(640+i*30,GY);c.lineTo(640+i*140-o*.3,H);c.stroke()}for(let i=0;i<5;i++){const y=GY+(((i*30+t*.8)%70)**1.3)/2;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}if(t%90<4){c.fillStyle='#8ff3';c.fillRect(0,(t*37)%H,W,6)}}}];
const SIMG=ST.map((s,i)=>{const im=new Image();im.onload=()=>{im.ok=1;const t=document.querySelectorAll('.sc canvas')[i];t&&thumb(t,i)};im.src=`assets/stages/stage-${i+1}.png`;return im});
const bg=(i,t,o)=>{const im=SIMG[i];if(im.ok){const k=Math.max(W/im.width,H/im.height)*1.08,w=im.width*k,h=im.height*k;c.drawImage(im,(W-w)/2-o*.06,(H-h)/2,w,h);const g=c.createLinearGradient(0,GY-10,0,H);g.addColorStop(0,'#0000');g.addColorStop(1,'#000a');c.fillStyle=g;c.fillRect(0,GY-10,W,H)}else ST[i].d(t,o)};
const thumb=(cv2,i)=>{const o=c;c=cv2.getContext('2d');c.save();c.scale(cv2.width/W,cv2.height/H);bg(i,0,0);c.restore();c=o};
/* ===== GOLPES ===== */
const M={light:{d:20,a:6,b:11,dmg:6,r:95,kb:4,st:15,en:5},heavy:{d:40,a:13,b:19,dmg:13,r:125,kb:8,st:28,en:9,lau:1},sp:{d:44,cost:30,dmg:14,st:24,kb:8,en:0},ul:{d:84,cost:100,dmg:34,st:40,kb:14,en:0,lau:1}};
const K1={l:'KeyA',r:'KeyD',u:'Space',d:'KeyS',L:'Mouse0',H:'Mouse2',S:'KeyE',U:'KeyQ',D:'ControlLeft'},K2={l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',L:'KeyN',H:'KeyM',S:'Comma',U:'Period',D:'Slash'};
const keys={},pr={};let G=null,flow={mode:'vs',p1:null,p2:null,step:0},T={},bgt=0,raf=0,last=0,acc=0;
const inp=B=>({l:!!keys[B.l],r:!!keys[B.r],d:!!keys[B.d],charge:B===K1&&!!(keys.ShiftLeft||keys.ShiftRight)});
const TUT=[['Mova-se com A e D','walk',120],['Pule com Espaço','jump',2],['Defenda: segure S','block',70],['Dash: aperte Ctrl','dash',2],['Carregue energia: segure Shift','charge',45],['Ataque rápido: mouse esquerdo','light',3],['Ataque forte: mouse direito','heavy',2],['Técnica especial: E','sp',1],['Técnica suprema: Q','ul',1],['Tutorial concluído! Esc para sair','end',1]];
const mk=(h,x,face)=>({ch:h,x,y:0,vx:0,vy:0,face,hp:h.hp,mh:h.hp,chip:h.hp,en:20,st:'idle',t:0,at:0,hit:0,cb:0,inv:0,dc:0,hs:0,w:0,ait:0,rg:0,am:'',mv:'',k:h.k,bf:{},n:0,scd:0});
function start(){for(const k in pr)pr[k]=0;const m=flow.mode,tr=m==='tr'||m==='tu';T={walk:0,jump:0,block:0,dash:0,charge:0,light:0,heavy:0,sp:0,ul:0,end:0};
 G={mode:m,tr,a:mk(flow.p1,380,1),b:mk(flow.p2,900,-1),sg:flow.stage,pr:[],pa:[],rg:[],fx:[],fr:0,hs:0,stop:0,slow:0,sh:0,ph:'intro',pt:0,rd:1,tm:set.time||99,f60:0,cbT:0,paused:false,dm:0,ti:0,tb:0,last:0,mx:0,ban:null};
 $$('.scr,.ov').forEach(s=>s.classList.remove('on'));snd('ok')}
function reset(){const g=G;[g.a,g.b].forEach((f,i)=>{Object.assign(f,{x:i?900:380,y:0,vx:0,vy:0,face:i?-1:1,hp:f.mh,chip:f.mh,en:20,st:'idle',t:0,at:0,hit:0,cb:0,inv:0,hs:0,n:0,scd:0,ultFx:0,bf:{}});});g.pr=[];g.pa=[];g.rg=[];g.fx=[];g.ph='intro';g.pt=0;g.tm=set.time||99;g.slow=0}
const canSp=f=>f.k==='rc'?f.scd<=0:f.en>=30,canUl=f=>f.en>=100,gn=(f,v)=>{f.en=Math.min(100,f.en+v*(f.k==='rc'?1.6:f.k==='cb'?1.3:1))};
function begin(f,m){if(m==='ul')f.en=0;else if(m==='sp'){if(f.k==='rc')f.scd=200;else f.en-=30}
 f.n=m==='light'&&f.st==='light'&&f.hit?f.n+1:0;f.bf.L=f.bf.H=f.bf.S=f.bf.U=0;f.st=m;f.t=0;f.hit=0;f.vx=0;f.mv=m;f.ultFx=0;
 if(m==='ul'){snd('ul');G.stop=64;G.ban=[f.ch.U[0],f.ch.U[1]]}else snd(m==='sp'?'sp':m==='heavy'?'hv':'sw');if(f===G.a&&(m==='sp'||m==='ul'))T[m]++}
const near=(f,o,r)=>{const d=(o.x-f.x)*f.face;return d>-25&&d<r+35&&Math.abs(o.y-f.y)<130};
function shot(f,p){G.pr.push(Object.assign({x:f.x+f.face*60,vx:12,own:f,col:f.ch.col,l:90,hit:0,cd:0},p,{vx:(p.vx||12)*f.face,y:f.y+95+(p.dy||0)}))}
function spark(x,y,col,n=10,sp=9){for(let i=0;i<n;i++)G.pa.push({x,y,vx:(Math.random()-.5)*sp,vy:(Math.random()-.7)*sp,l:18+Math.random()*16,c:col,s:2+Math.random()*4})}
function dmg(a,d,m,dm){const g=G;if(d.inv>0||d.st==='ko'||g.ph!=='fight')return;const dir=d.x>=a.x?1:-1,blk=d.st==='block'&&d.y<=0&&d.face===-dir;let v=(dm||m.dmg)*a.ch.pw*Math.max(.45,1-.08*a.cb),bfl=0;
 if(blk){if(d.ch.id==='gojo'&&d.en>=8&&a.k!=='rc'){d.en-=8;spark(d.x-dir*40,d.y+110,'#6fc3ff',12);snd('blk');g.hs=3;g.txt=['INFINITO',45];return}
  v*=a.st==='ul'?.45:.12;d.hp-=Math.min(v,Math.max(0,d.hp-1));d.vx=dir*5;gn(d,3);gn(a,2);spark(d.x-dir*30,d.y+110,'#fff',6);snd('blk');g.hs=3;return}
 if(a.k==='cb'&&(a.st==='light'||a.st==='heavy')&&Math.random()<(a.st==='heavy'?.22:.08)){v*=2.6;bfl=1}
 d.hp-=v;G.fx.push({kind:'impact',x:d.x-dir*18,y:d.y+100,face:dir,t:0,dur:18,color:a.ch.col,owner:a});d.st='hurt';d.t=0;d.hs=m.st||18;d.vx=dir*(m.kb??6);if(m.lau){d.vy=11;d.y=1}a.cb++;g.cbT=100;gn(a,m.en||3);gn(d,4);g.hs=m.lau?9:5;g.sh=set.shk?(m.lau?16:6):0;spark(d.x,d.y+110,a.ch.col,m.lau?20:12);snd(m.lau?'hv':'hit');
 if(bfl){g.txt=['BLACK FLASH',70];g.hs=16;g.sh=set.shk?26:0;spark(d.x,d.y+110,'#111',16,14);spark(d.x,d.y+110,'#ff2a2a',16,14)}
 if(a===g.a){g.last=Math.round(v);g.mx=Math.max(g.mx,a.cb);if(a.st==='light'||a.st==='heavy')T[a.st]++}
 if(d.hp<=0){if(g.tr)d.hp=1;else{d.hp=0;d.st='ko';d.t=0;d.vy=12;d.y=1;d.vx=dir*9;endRound(a);snd('ko');g.slow=80;g.sh=set.shk?24:0}}}
function endRound(w){const g=G;if(w)w.w++;else{g.a.w++;g.b.w++}g.win=w;g.ph='ko';g.pt=0}
const SK={
 proj:(f,o,t)=>{if(t===14)shot(f,{vx:12,w:130,h:60,dmg:12,style:"energy"})},
 twin:(f,o,t)=>{if(t===12)shot(f,{vx:13,w:110,h:50,dmg:9,dy:-60,style:"shadow"});if(t===20)shot(f,{vx:14,w:110,h:50,dmg:9,dy:10,style:"shadow"})},
 multi:(f,o,t)=>{if(t===10||t===16||t===22)shot(f,{vx:24,w:90,h:24,dmg:6,dy:-50+(t-10)*5,l:60,style:"resonance"})},
 beam:(f,o,t)=>{if(t===14)shot(f,{vx:30,w:380,h:46,dmg:14,l:50,style:"beam"})},
 slash3:(f,o,t)=>{if(t===10||t===18||t===26)shot(f,{vx:30,w:260,h:34,dmg:7,dy:(t-18)*5,l:45,style:"slash"})},
 pull:(f,o,t)=>{if(t===14){G.fx.push({kind:"bluePull",x:f.x+f.face*75,y:f.y+120,face:f.face,t:0,dur:42,color:"#56baff"});shot(f,{vx:5,w:150,h:120,dmg:4,pull:1,rep:9,m:{kb:0,st:12},l:75,style:"blue"})}},
 hook:(f,o,t)=>{if(t===10)shot(f,{vx:28,w:300,h:30,dmg:6,grab:1,l:22,m:{kb:0,st:30},style:"silver"})},
 lunge:(f,o,t,m)=>{if(t>=7&&t<=22){f.vx+=(f.face*14-f.vx)*.48;if(!f.hit&&near(f,o,115)){f.hit=1;dmg(f,o,m,16)}}},
 aoe:(f,o,t,m)=>{if(t===8)G.fx.push({kind:"spiritSwarm",x:f.x+f.face*100,y:f.y+100,face:f.face,t:0,dur:48,color:f.ch.col});if(t===16){G.rg.push({x:f.x,y:f.y,r:10,c:f.ch.col});if(Math.abs(o.x-f.x)<220&&Math.abs(o.y-f.y)<130)dmg(f,o,m,15)}},
 tp:(f,o,t,m)=>{if(t===10){G.fx.push({kind:"boogie",x:f.x,y:f.y+100,face:f.face,t:0,dur:28,color:"#e5b7ff"});spark(f.x,f.y+100,f.ch.col,18);f.x=cl(o.x+(o.x>f.x?1:-1)*90,60,W-60);f.face=o.x>f.x?1:-1;spark(f.x,f.y+100,f.ch.col,18)}if(t>=12&&t<=20&&!f.hit&&near(f,o,120)){f.hit=1;dmg(f,o,m,17)}},
 rikaWave:(f,o,t)=>{if(t===8)G.fx.push({kind:"rika",x:f.x+f.face*75,y:f.y+120,face:f.face,t:0,dur:42,color:"#8deaff"});if(t===13||t===21)shot(f,{vx:19,w:150,h:72,dmg:9,dy:10-(t-13)*3,l:58,style:"rika"})},
 impactRush:(f,o,t,m)=>{if(t>=7&&t<=19){f.vx+=(f.face*12-f.vx)*.4;if(t===12)G.fx.push({kind:"celestial",x:f.x+f.face*44,y:f.y+45,face:f.face,t:0,dur:25,color:"#8ef0b6"});if(!f.hit&&near(f,o,150)){f.hit=1;dmg(f,o,m,18)}}},
 piercing:(f,o,t)=>{if(t===14){G.fx.push({kind:"bloodCharge",x:f.x+f.face*52,y:f.y+128,face:f.face,t:0,dur:28,color:"#ff4b60"});shot(f,{vx:31,w:410,h:22,dmg:16,l:48,style:"blood"})}},
 transfig:(f,o,t,m)=>{if(t===9)G.fx.push({kind:"soulWave",x:(f.x+o.x)/2,y:f.y+115,face:f.face,t:0,dur:40,color:"#9ccfe1"});if(t===18&&Math.abs(o.x-f.x)<280&&!f.hit){f.hit=1;dmg(f,o,m,16)}}
};
const UL={
 yuji:{kind:"blackFlash",range:350,damage:34,kb:13,st:34,color:"#ff344d"},
 megumi:{kind:"chimera",range:450,damage:32,kb:10,st:30,color:"#7466df"},
 nobara:{kind:"resonance",range:520,damage:31,kb:11,st:28,color:"#ff72b5"},
 gojo:{kind:"purple",range:760,damage:38,kb:15,st:38,color:"#bb83ff"},
 sukuna:{kind:"shrine",range:680,damage:39,kb:15,st:38,color:"#ff3c4e"},
 todo:{kind:"boogie",range:370,damage:32,kb:12,st:28,color:"#e8c35c"},
 toji:{kind:"celestial",range:310,damage:35,kb:16,st:34,color:"#c8e6dd"},
 yuta:{kind:"rika",range:560,damage:36,kb:13,st:34,color:"#8deaff"},
 geto:{kind:"uzumaki",range:620,damage:38,kb:14,st:34,color:"#a77cff"},
 maki:{kind:"greenImpact",range:330,damage:34,kb:15,st:32,color:"#8ee7a7"},
 choso:{kind:"supernova",range:570,damage:35,kb:13,st:32,color:"#ff5266"},
 mahito:{kind:"perfection",range:500,damage:35,kb:12,st:32,color:"#9ccfe1"}
};
const UL_IDS=["yuji","megumi","nobara","gojo","sukuna","todo","toji","yuta","geto","maki","choso","mahito"];
const UL_SPRITES={};
UL_IDS.forEach(id=>{const im=new Image();im.onload=()=>{im.loadedOK=true};im.onerror=()=>{im.failed=true};im.src="assets/effects/ultimates/"+id+".png?v=1";UL_SPRITES[id]=im});
function runUltimate(f,o,t){
 const spec=UL[f.ch.id]||UL.yuji;
 if(t===8&&!f.ultFx){f.ultFx=1;const center=["shrine","chimera","uzumaki","perfection"].includes(spec.kind)?(f.x+o.x)*.5:f.x+f.face*92;G.fx.push({kind:spec.kind,x:center,y:f.y+116,face:f.face,t:0,dur:92,color:spec.color,owner:f,isUltimate:true});G.sh=set.shk?Math.max(G.sh,5):0;spark(f.x+f.face*45,f.y+100,spec.color,16,10)}
 if(t===43&&!f.hit){f.hit=1;if(Math.abs(o.x-f.x)<=spec.range&&Math.abs(o.y-f.y)<185)dmg(f,o,{dmg:spec.damage,kb:spec.kb,st:spec.st,en:0,lau:spec.kind==="blackFlash"||spec.kind==="greenImpact"},spec.damage)}
}
function drawUltimateFX(fx){
 const p=Math.min(1,fx.t/fx.dur),fade=Math.min(1,p*8,(1-p)*5),ease=1-Math.pow(1-p,3),x=fx.x,y=GY-fx.y,face=fx.face||1,col=fx.color||"#fff";
 // Optional authored sprite strips: 4 frames per character. Vector effects below remain the fallback.
 if(fx.isUltimate&&fx.owner&&UL_SPRITES[fx.owner.ch.id]){
  const im=UL_SPRITES[fx.owner.ch.id];
  if(im.complete&&im.naturalWidth>=1024&&im.naturalHeight>=128){
   const pos=Math.min(3,fx.t/12),f0=Math.floor(pos),f1=Math.min(3,f0+1),mix=Math.min(.34,(pos-f0)*.34);
   const wide=["purple","shrine","uzumaki"].includes(fx.kind),dw=wide?650:455,dh=dw/2;
   c.save();c.translate(x,y);c.globalCompositeOperation="lighter";c.globalAlpha=fade*(1-mix);
   c.drawImage(im,f0*256,0,256,128,-dw/2,-dh/2,dw,dh);
   if(mix>0){c.globalAlpha=fade*mix;c.drawImage(im,f1*256,0,256,128,-dw/2,-dh/2,dw,dh)}
   c.restore();return;
  }
 }
 c.save();c.translate(x,y);c.globalCompositeOperation="screen";c.globalAlpha=Math.max(0,fade);
 const ring=(r,w,color=col,alpha=1)=>{c.globalAlpha=fade*alpha;c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.ellipse(0,0,r*1.25,r*.42,0,0,Math.PI*2);c.stroke()};
 const ray=(a,l,w,color=col)=>{c.save();c.rotate(a);c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.stroke();c.restore()};
 switch(fx.kind){
  case "blackFlash":ring(34+ease*210,7,"#ff334d",.95);ring(22+ease*145,3,"#f7e8ff",.8);c.strokeStyle="#16101f";c.lineWidth=13;c.beginPath();c.moveTo(-18,-95);c.lineTo(15,-45);c.lineTo(-10,-8);c.lineTo(23,30);c.lineTo(-5,88);c.stroke();c.strokeStyle="#ff354b";c.lineWidth=4;c.beginPath();c.moveTo(18,-105);c.lineTo(-13,-42);c.lineTo(17,8);c.lineTo(-20,74);c.stroke();for(let i=0;i<8;i++)ray(i*Math.PI/4,70+ease*160,2.5,"#ff586d");break;
  case "chimera":c.fillStyle="#171126";c.beginPath();c.ellipse(0,42,90+ease*220,18+ease*30,0,0,Math.PI*2);c.fill();ring(45+ease*230,5,"#7160db",.9);for(let i=0;i<7;i++){const a=i*Math.PI/3.5+fx.t*.018;c.strokeStyle=i%2?"#6f64c6":"#c5baff";c.lineWidth=5;c.beginPath();c.moveTo(Math.cos(a)*30,35);c.quadraticCurveTo(Math.cos(a)*100,-65-ease*35,Math.cos(a)*145,-125-ease*25);c.stroke()}break;
  case "resonance":for(let i=0;i<4;i++)ring(18+((fx.t*4+i*43)%260),3+i%2,"#ff75b9",.9-i*.13);for(let i=0;i<12;i++)ray(i*Math.PI/6+fx.t*.025,90+ease*120,2,"#ffd5e8");break;
  case "purple":{const spread=(1-ease)*94,orb=(ox,cc)=>{c.fillStyle=cc;c.shadowColor=cc;c.shadowBlur=35;c.beginPath();c.arc(ox,0,18+ease*19,0,Math.PI*2);c.fill()};orb(-spread,"#4e8dff");orb(spread,"#fa658d");c.fillStyle="#c19aff";c.shadowColor="#b77bff";c.shadowBlur=38;c.beginPath();c.arc(0,0,12+ease*32,0,Math.PI*2);c.fill();c.strokeStyle="#d7c4ff";c.lineWidth=9;c.globalAlpha=fade*(.2+p*.8);c.beginPath();c.moveTo(-face*70,0);c.lineTo(face*(150+ease*550),0);c.stroke();c.strokeStyle="#8c57ff";c.lineWidth=22;c.beginPath();c.moveTo(-face*55,0);c.lineTo(face*(150+ease*550),0);c.stroke()}break;
  case "shrine":ring(80+ease*330,5,"#ff344a",.85);ring(45+ease*220,2,"#ffc0c7",.8);c.strokeStyle="#ff3d50";c.lineWidth=5;for(let i=0;i<9;i++){const xx=(i-4)*58;c.beginPath();c.moveTo(xx-90,-175);c.lineTo(xx+65,125);c.moveTo(xx+90,-155);c.lineTo(xx-70,120);c.stroke()}c.fillStyle="#22030c";c.fillRect(-70,-145,140,112);c.fillStyle="#8b1329";c.fillRect(-55,-132,110,12);break;
  case "boogie":for(let i=0;i<4;i++){const a=fx.t*.055+i*Math.PI/2;c.strokeStyle=i%2?"#f6d37c":"#ba8bff";c.lineWidth=4;c.beginPath();c.arc(Math.cos(a)*42,Math.sin(a)*26,28+ease*60,0,Math.PI*2);c.stroke()}ring(36+ease*210,5,"#f4d88c",.8);break;
  case "celestial":ring(32+ease*245,7,"#e9fff8",.95);ring(20+ease*180,3,"#8ee8d2",.85);for(let i=0;i<16;i++)ray(i*Math.PI/8+fx.t*.01,65+ease*165,i%3===0?5:2,"#d7fff6");break;
  case "rika":c.fillStyle="#78e5ff44";c.strokeStyle="#9cf2ff";c.lineWidth=7;c.shadowColor="#56dfff";c.shadowBlur=30;c.beginPath();c.ellipse(0,-45,58+ease*105,86+ease*75,0,0,Math.PI*2);c.fill();c.stroke();c.beginPath();c.ellipse(0,-90,25+ease*35,29+ease*26,0,0,Math.PI*2);c.stroke();ring(70+ease*245,5,"#d6fbff",.8);break;
  case "uzumaki":for(let i=0;i<5;i++){c.save();c.rotate(fx.t*.075+i*Math.PI*.4);c.strokeStyle=i%2?"#d4b4ff":"#8156d5";c.lineWidth=7-i;c.beginPath();c.ellipse(0,0,30+ease*180+i*13,16+ease*72+i*7,0,0,Math.PI*1.65);c.stroke();c.restore()}break;
  case "greenImpact":ring(30+ease*270,7,"#adffd0",.95);ring(20+ease*185,3,"#56d88e",.85);for(let i=0;i<14;i++)ray(i*Math.PI/7+fx.t*.012,70+ease*170,3,"#8df5b4");break;
  case "supernova":c.fillStyle="#ff344c";c.shadowColor="#ff4058";c.shadowBlur=36;c.beginPath();c.arc(0,-20,18+ease*65,0,Math.PI*2);c.fill();for(let i=0;i<18;i++){const a=i*Math.PI/9+fx.t*.045,r=30+ease*185;c.fillStyle=i%2?"#ff8291":"#ff334e";c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r*.5-20,3+i%3,0,Math.PI*2);c.fill()}ring(32+ease*230,4,"#ff536b",.8);break;
  case "perfection":for(let i=0;i<4;i++){c.save();c.rotate(fx.t*.012+i*.7);c.strokeStyle=i%2?"#b6d9eb":"#8d78d2";c.lineWidth=4;c.beginPath();for(let q=0;q<7;q++){const a=q*Math.PI*2/7,r=25+ease*155+i*18;c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.65)}c.closePath();c.stroke();c.restore()}c.fillStyle="#bbd8e6";c.globalAlpha=fade*.35;c.beginPath();c.arc(0,-22,18+ease*40,0,Math.PI*2);c.fill();break;
  case "spiritSwarm":for(let i=0;i<9;i++){const a=i*2.4+fx.t*.06,r=25+ease*130;c.fillStyle=col;c.globalAlpha=fade*.65;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r*.5,8+i%3*3,0,Math.PI*2);c.fill()}break;
  case "bluePull":ring(25+ease*190,6,"#6dc9ff",.9);c.strokeStyle="#e3f6ff";c.lineWidth=2;c.beginPath();c.arc(0,0,24+ease*75,0,Math.PI*2);c.stroke();break;
  case "bloodCharge":ring(18+ease*90,5,"#ff5367",.8);for(let i=0;i<8;i++)ray(i*Math.PI/4,35+ease*80,3,"#ff576d");break;
  case "impact":ring(20+ease*80,4,col,.8);for(let i=0;i<8;i++)ray(i*Math.PI/4,24+ease*50,2.5,col);break;
 }
 c.restore();
}
function busy(f,o){
 const m=M[f.st],h=f.ch,t=f.t;f.vx*=.86;
 if(f.st==='light'||f.st==='heavy'){
  const mm=f.st==='light'&&f.n>=2?{...m,lau:1,dmg:10,kb:9}:m;
  if(t>=m.a&&t<=m.b&&!f.hit&&near(f,o,m.r)){f.hit=1;dmg(f,o,mm)}
  if(f.hit&&t>=m.b-1){const nx=f.bf.S&&canSp(f)?'sp':f.bf.H&&f.st==='light'?'heavy':(f.bf.L&&f.st==='light'&&f.n<2)?'light':0;if(nx){begin(f,nx);return}}
 }else if(f.st==='sp'){(SK[h.S[1]]||SK.proj)(f,o,t,m)}
 else if(f.st==='ul'){runUltimate(f,o,t)}
 if(t>=m.d){f.st='idle';f.t=0;if(Math.abs(f.vx)<1.2)f.vx=0}
}
function upd(f,o,i){
 const h=f.ch,ground=f.y<=0&&f.vy<=0,b=f.bf;f.t++;f.at++;
 if(f.inv>0)f.inv--;if(f.dc>0)f.dc--;if(f.scd>0)f.scd--;
 f.en=Math.min(100,f.en+(f.k==='rc'?0:f.k==='cb'?.02:.035));
 for(const k in b)if(b[k]>0)b[k]--;
 if(['idle','walk','block','jump','charge'].includes(f.st)){
  const dir=(i.r?1:0)-(i.l?1:0);
  if(ground){
   if(Math.abs(o.x-f.x)>12)f.face=o.x>f.x?1:-1;
   if(b.D&&!f.dc){b.D=0;f.st='dash';f.t=0;f.vx=dir?dir*16:-f.face*13;f.inv=9;f.dc=32;snd('sw');if(f===G.a)T.dash++}
   else if(b.U&&canUl(f))begin(f,'ul');
   else if(b.S&&canSp(f))begin(f,'sp');
   else if(b.H)begin(f,'heavy');
   else if(b.L)begin(f,'light');
   else if(b.u){b.u=0;f.vy=16.2;f.y=1;f.st='jump';f.t=0;f.vx=dir*4.2*h.sp;snd('jp');if(f===G.a)T.jump++}
   else if(i.d){f.st='block';f.vx*=.68;if(f===G.a)T.block++}
   else if(i.charge&&f.k!=='rc'){
    f.st='charge';f.vx*=.72;f.en=Math.min(100,f.en+.48);if(f===G.a)T.charge++;
    if(f.en>=100&&f.t%12===0)spark(f.x+(Math.random()-.5)*35,f.y+115,h.col,2,3);
   }else{
    if(dir){
     const target=dir*5.1*h.sp;
     const accel=f.vx*dir<-.1?.30:.22;
     f.vx+=(target-f.vx)*accel;
    }else{
     f.vx*=.66;
     if(Math.abs(f.vx)<.035)f.vx=0;
    }
    f.st=dir?'walk':'idle';if(dir&&f===G.a)T.walk++;
   }
  }else{
   if(dir)f.vx=cl(f.vx+dir*.14,-5.8*h.sp,5.8*h.sp);
   else f.vx*=.994;
  }
 }else if(f.st==='dash'){
  f.vx*=.94;if(f.t>9&&(b.H||b.L))begin(f,b.H?'heavy':'light');else if(f.t>=18){f.st='idle';f.t=0}
 }else if(f.st==='hurt'){
  f.vx*=.88;if(f.t>=f.hs&&f.y<=0){f.st='idle';f.t=0}
 }else if(f.st==='ko')f.vx*=.92;
 else busy(f,o);
 if(f.y>0||f.vy>0){f.vy-=.82;f.y+=f.vy;if(f.y<=0){f.y=0;f.vy=0;if(f.st==='jump'){f.st='idle';f.t=0}}}
 f.x=cl(f.x+f.vx,60,W-60);f.chip+=(f.hp-f.chip)*.04;if(f.chip<f.hp)f.chip=f.hp;
}
function ai(f,o){const i={},lv=set.dif,dx=o.x-f.x,ad=Math.abs(dx),dr=dx>0?'r':'l',bk=dx>0?'l':'r';
 if(--f.ait<=0){const r=Math.random(),at=['light','heavy','sp','ul'].includes(o.st);f.ait=([22,13,7][lv]+Math.random()*10)|0;let m;
  if(at&&ad<190&&r<[.25,.5,.75][lv])m='bl';else if(canUl(f)&&r<.5)m='U';
  else if(ad>330)m=(r<[.15,.3,.45][lv]&&canSp(f))?'S':r<.6?'ap':'D';
  else if(ad>130)m=r<.7?'ap':(r<.85&&canSp(f)?'S':'L');else m=r<.45?'L':r<.65?'H':r<.8?'bl':r<.9?'rt':'S';f.am=m}
 const m=f.am;if(m==='ap')i[dr]=1;else if(m==='rt')i[bk]=1;else if(m==='bl')i.d=1;else if(m==='D'){i.D=1;i[dr]=1}else if(m)i[m]=1;
 if(Math.random()<.004*(lv+1)&&ad<250)i.u=1;return i}
function dummy(b,a){const g=G;if(g.mode==='tu'||g.dm===0)return{};if(g.dm===1)return{d:1};if(g.dm===2)return{u:g.fr%90===0};return ai(b,a)}
function timeUp(){const g=G,r=g.a.hp/g.a.mh-g.b.hp/g.b.mh;endRound(r>0?g.a:r<0?g.b:null);g.to=1}
function nextRound(){const g=G;if(g.a.w>=set.rnd||g.b.w>=set.rnd){g.ph='over';const w=g.a.w>g.b.w?g.a:g.b.w>g.a.w?g.b:null;$('#rt').textContent=!w?'EMPATE':g.mode==='vs'?(w===g.a?'VITÓRIA!':'DERROTA'):'VITÓRIA: '+w.ch.n;$('#rs').classList.add('on')}else{g.rd++;g.to=0;reset()}}
function step(){const g=G,a=g.a,b=g.b;g.fr++;g.fx.forEach(fx=>fx.t++);g.fx=g.fx.filter(fx=>fx.t<fx.dur);if(g.stop>0){g.stop--;return}if(g.hs>0){g.hs--;return}if(g.slow>0){g.slow--;if(g.fr&1)return}
 g.pa.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.l--});g.pa=g.pa.filter(p=>p.l>0);g.rg.forEach(r=>r.r+=18);g.rg=g.rg.filter(r=>r.r<260);if(g.cbT>0)g.cbT--;
 if(g.ph==='over')return;
 if(g.ph==='intro'){g.pt++;a.at++;b.at++;if(g.pt>=110)g.ph='fight';return}
 const z={},fi=g.ph==='fight',feed=(f,B,i)=>{for(const k of 'LHSUDu'){if(B&&pr[B[k]]){f.bf[k]=9;pr[B[k]]=0}else if(i[k])f.bf[k]=9}},i1=fi?inp(K1):z,i2=fi?(g.mode==='2p'?inp(K2):dummy(b,a)):z;feed(a,K1,i1);feed(b,g.mode==='2p'?K2:null,i2);upd(a,b,i1);upd(b,a,i2);
 const d=a.x-b.x;if(Math.abs(d)<62&&a.y<60&&b.y<60){const p=(62-Math.abs(d))/2*(d>=0?1:-1);a.x=cl(a.x+p,60,W-60);b.x=cl(b.x-p,60,W-60)}
 for(const p of g.pr){p.x+=p.vx;p.l--;p.cd>0&&p.cd--;const t=p.own===a?b:a,on=Math.abs(p.x-t.x)<p.w*.25+34&&Math.abs(t.y+90-p.y)<p.h*.8+60;
  if(p.pull&&t.k!=='rc'&&Math.abs(p.x-t.x)<340&&g.ph==='fight')t.x+=(p.x-t.x)*.07;
  if(on&&!p.hit&&p.cd<=0){dmg(p.own,t,p.ul?M.ul:p.m?{...M.sp,...p.m}:M.sp,p.dmg*(t.k==='rc'?.8:1));if(p.grab&&t.st==='hurt'){t.x=cl(p.own.x+p.own.face*85,60,W-60);t.vx=0;p.l=0}if(p.rep)p.cd=p.rep;else if(p.pierce)p.hit=1;else p.l=0}}
 g.pr=g.pr.filter(p=>p.l>0&&p.x>-500&&p.x<W+500);
 if(a.st!=='hurt'&&a.st!=='ko')b.cb=0;if(b.st!=='hurt'&&b.st!=='ko')a.cb=0;
 if(g.tr){if(b.st!=='hurt'&&b.hp<b.mh&&++b.rg>70){b.hp=b.mh;b.rg=0}a.hp=a.mh;if(g.mode==='tu'){const k=TUT[g.ti][1];if(k==='sp'||k==='ul'){a.en=100;a.scd=0}if(g.ti<TUT.length-1&&T[k]-g.tb>=TUT[g.ti][2]){g.ti++;g.tb=T[TUT[g.ti][1]];snd('ok')}}else{a.en=Math.max(a.en,60);a.scd=0}}
 if(g.ph==='fight'&&!g.tr&&set.time&&++g.f60>=60){g.f60=0;if(--g.tm<=0)timeUp()}
 if(g.ph==='ko'){g.pt++;if(g.pt>170)nextRound()}}
/* ===== DESENHO ===== */
function drawMahito(f){
 const moving=f.st==='walk'||f.st==='dash',attacking=f.st==='light'||f.st==='heavy'||f.st==='sp'||f.st==='ul';
 const phase=f.at*.34,step=moving?Math.sin(phase)*11:0;
 const bob=moving?Math.abs(Math.sin(phase))*-2:f.st==='idle'?Math.sin(f.at*.075)*1.5:0;
 c.save();c.translate(f.x,GY-f.y+bob);c.scale(f.face,1);
 if(attacking)c.translate(5+Math.sin(f.t*.18)*7,0);
 if(f.st==='hurt')c.rotate(-.12);if(f.st==='ko')c.rotate(-Math.min(1.2,f.t*.06));
 // Sombra e pernas
 c.fillStyle='#0008';c.beginPath();c.ellipse(0,4,34,8,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#161323';c.lineWidth=13;c.lineCap='round';
 c.beginPath();c.moveTo(-10,-82);c.lineTo(-15-step,-35);c.lineTo(-19-step,-8);
 c.moveTo(10,-82);c.lineTo(15+step,-35);c.lineTo(20+step,-8);c.stroke();
 c.fillStyle='#11101a';c.beginPath();c.ellipse(-20-step,-7,13,6,-.08,0,Math.PI*2);c.ellipse(20+step,-7,13,6,.08,0,Math.PI*2);c.fill();
 // Casaco assimétrico e torso
 c.fillStyle='#403651';c.beginPath();c.moveTo(-23,-151);c.quadraticCurveTo(-39,-140,-31,-108);c.lineTo(-24,-78);c.lineTo(24,-78);c.lineTo(31,-108);c.quadraticCurveTo(39,-140,23,-151);c.closePath();c.fill();
 c.fillStyle='#252033';c.beginPath();c.moveTo(-8,-148);c.lineTo(0,-126);c.lineTo(9,-148);c.lineTo(19,-82);c.lineTo(-18,-82);c.closePath();c.fill();
 c.strokeStyle='#9c8aa8';c.lineWidth=2;c.beginPath();c.moveTo(-20,-141);c.lineTo(-12,-121);c.lineTo(-18,-93);c.moveTo(20,-141);c.lineTo(12,-121);c.lineTo(18,-93);c.stroke();
 // Braços com mangas
 c.fillStyle='#4d4162';c.beginPath();c.moveTo(-22,-145);c.lineTo(-37,-136);c.lineTo(-44,-111);c.lineTo(-31,-105);c.lineTo(-17,-126);c.closePath();c.moveTo(22,-145);c.lineTo(37,-136);c.lineTo(44,-111);c.lineTo(31,-105);c.lineTo(17,-126);c.closePath();c.fill();
 c.fillStyle='#d8b9ac';c.beginPath();c.ellipse(-37,-106,7,9,-.2,0,Math.PI*2);c.ellipse(37,-106,7,9,.2,0,Math.PI*2);c.fill();
 // Pescoço e rosto
 c.fillStyle='#d8b9ac';c.fillRect(-7,-164,14,17);c.beginPath();c.ellipse(0,-184,22,26,0,0,Math.PI*2);c.fill();
 c.fillStyle='#272235';c.beginPath();c.moveTo(-22,-190);c.quadraticCurveTo(-18,-217,2,-214);c.quadraticCurveTo(24,-214,23,-187);c.lineTo(15,-195);c.lineTo(8,-183);c.lineTo(1,-198);c.lineTo(-8,-183);c.lineTo(-16,-196);c.closePath();c.fill();
 // Cabelo longo azul-acinzentado
 c.fillStyle='#9ba7bc';c.beginPath();c.moveTo(-18,-198);c.lineTo(-30,-185);c.lineTo(-27,-154);c.lineTo(-17,-143);c.lineTo(-18,-178);c.lineTo(-8,-188);c.lineTo(0,-176);c.lineTo(8,-190);c.lineTo(18,-178);c.lineTo(19,-146);c.lineTo(29,-158);c.lineTo(30,-190);c.lineTo(18,-211);c.lineTo(0,-220);c.lineTo(-18,-210);c.closePath();c.fill();
 c.fillStyle='#64718a';c.beginPath();c.moveTo(-18,-201);c.lineTo(-25,-225);c.lineTo(-10,-214);c.lineTo(-4,-231);c.lineTo(5,-214);c.lineTo(18,-228);c.lineTo(16,-207);c.lineTo(5,-197);c.closePath();c.fill();
 // Olhos, sorriso discreto e costuras características
 c.strokeStyle='#48343d';c.lineWidth=2;c.beginPath();c.moveTo(-14,-184);c.lineTo(-5,-182);c.moveTo(5,-182);c.lineTo(14,-184);c.moveTo(-5,-168);c.quadraticCurveTo(1,-165,7,-169);c.stroke();
 c.fillStyle='#25202b';c.fillRect(-11,-184,5,2);c.fillRect(7,-184,5,2);
 c.strokeStyle='#70505b';c.lineWidth=1.5;c.beginPath();c.moveTo(-19,-178);c.lineTo(-12,-174);c.lineTo(-17,-168);c.moveTo(13,-174);c.lineTo(19,-179);c.moveTo(-13,-147);c.lineTo(-5,-142);c.lineTo(3,-146);c.moveTo(7,-143);c.lineTo(15,-148);c.stroke();
 // Costuras no casaco
 c.strokeStyle='#b49baa';c.lineWidth=1;c.beginPath();for(let y=-133;y<-91;y+=10){c.moveTo(-19,y);c.lineTo(-12,y+3);c.moveTo(19,y);c.lineTo(12,y+3)}c.stroke();
 c.restore();
}
function drawF(f){
 const h=f.ch;
 const action=f.st==='jump'&&f.vy<0?'jump':f.st;
 // Gojo keeps one consistent body appearance while using techniques.
 // The separate red/blue/purple sheets had different proportions and looked
 // like a second, larger skin being drawn over his normal sprite.
 const spriteAction=h.id==='gojo'&&!['walk','jump','dash'].includes(action)?'idle':action;
 const im=pickIm(h,spriteAction);
 if(!im){if(h.id==='mahito')drawMahito(f);return}

 const frameCount=Math.max(1,Math.floor(im.naturalWidth/h.fw));
 const scale=235*h.s/(h.bot-h.top),drawH=h.fh*scale,drawW=h.fw*scale;
 const rates={walk:10,dash:14,jump:12,light:16,heavy:12,sp:13,ul:10,hurt:12,block:7,charge:7};
 const looping=spriteAction==='walk'||spriteAction==='dash';
 const animated=['walk','dash','jump','light','heavy','sp','ul','hurt'].includes(spriteAction);
 const rate=rates[spriteAction]||10;
 const clock=looping?f.at:f.t;
 // Choose one complete cel only. Blending two different body poses caused
 // the duplicate/ghost character seen in the Toji recording.
 let frame=animated?Math.floor(clock*rate/60):0;
 frame=looping?frame%frameCount:Math.min(frameCount-1,frame);

 const moving=f.st==='walk';
 const dashing=f.st==='dash';
 const resting=f.st==='idle'&&f.y<=0&&Math.abs(f.vx)<.12;
 const gait=moving?f.at*.105:0;
 const bob=resting?Math.sin(f.at*.055)*.9:(moving?-Math.abs(Math.sin(gait))*1.7:0);
 const breathScale=resting?1+Math.sin(f.at*.055)*.002:1;
 const attackDuration=M[f.st]?.d||24;
 const attackMove=['light','heavy','sp','ul'].includes(f.st)
   ?Math.sin(Math.min(1,f.t/attackDuration)*Math.PI)*(f.st==='heavy'?12:8):0;

 // Ground shadow stays attached to the fighter's actual world position.
 c.fillStyle='#0008';
 c.beginPath();
 c.ellipse(f.x,GY+4,Math.max(20,52-f.y/6),10,0,0,Math.PI*2);
 c.fill();

 // Dash streak is an abstract speed effect, not a second copy of the sprite.
 if(dashing){
  c.save();
  c.globalCompositeOperation='screen';
  const trail=c.createLinearGradient(f.x-f.face*8,GY-16,f.x-f.face*82,GY-16);
  trail.addColorStop(0,h.col+'99');
  trail.addColorStop(1,'#ffffff00');
  c.strokeStyle=trail;
  c.lineWidth=5;
  c.beginPath();
  c.moveTo(f.x-f.face*8,GY-17);
  c.lineTo(f.x-f.face*82,GY-17);
  c.stroke();
  c.lineWidth=2;
  c.beginPath();
  c.moveTo(f.x-f.face*18,GY-27);
  c.lineTo(f.x-f.face*64,GY-27);
  c.stroke();
  c.restore();
 }

 c.save();
 c.translate(f.x+attackMove*f.face,GY-f.y+(drawH-h.bot*scale)+4+bob);
 if(f.st==='ko')c.rotate(-f.face*Math.min(1.45,f.t*.09));
 else if(f.st==='hurt')c.rotate(-f.face*.12);
 if(dashing)c.rotate(-f.face*.035);
 if(f.st==='block')c.scale(1,.96);
 if(moving)c.scale(1+Math.sin(gait)*.006,breathScale);
 else c.scale(1,breathScale);
 if(f.st==='hurt'&&f.t<5)c.filter='brightness(2.2)';
 if(f.en>=100&&G.ph==='fight'){c.shadowColor=f.ch.U[1];c.shadowBlur=14+6*Math.sin(f.at/5)}
 c.scale(f.face,1);
 // Exactly one drawImage call per fighter per render: no cross-fade ghost.
 c.drawImage(im,frame*h.fw,0,h.fw,h.fh,-h.cx*scale,-drawH,drawW,drawH);
 c.restore();
 c.filter='none';

 if(f.st==='charge'&&f.k!=='rc'){
  const pulse=38+Math.sin(f.at*.18)*5;
  glow(f.x,GY-f.y-112,pulse,f.ch.col,.4);
 }
 // Technique tint is an aura, not an alternate character skin.
 if(h.id==='gojo'&&['light','heavy','sp','ul'].includes(f.st)){
  const powerColor=f.st==='sp'?'#55baff':f.st==='ul'?'#ad78ff':f.st==='heavy'?'#a879ff':'#ff7488';
  const radius=f.st==='ul'?34:f.st==='sp'?27:18;
  const opacity=f.st==='ul'?.20:f.st==='sp'?.17:.11;
  glow(f.x+f.face*38,GY-f.y-126,radius,powerColor,opacity);
 }
}
function drawP(p){
 const py=GY-p.y,dir=Math.sign(p.vx)||1;c.save();c.globalCompositeOperation='lighter';
 if(p.style==='slash'){c.strokeStyle=p.col;c.lineWidth=Math.max(3,p.h*.24);c.shadowColor=p.col;c.shadowBlur=16;c.beginPath();c.moveTo(p.x-dir*p.w*.55,py+18);c.lineTo(p.x+dir*p.w*.38,py-18);c.stroke();c.globalAlpha=.45;c.beginPath();c.moveTo(p.x-dir*p.w*.35,py+30);c.lineTo(p.x+dir*p.w*.5,py-9);c.stroke()}
 else if(p.style==='resonance'){c.fillStyle=p.col;c.shadowColor=p.col;c.shadowBlur=18;for(let i=0;i<3;i++){const xx=p.x-dir*p.w*.35+i*dir*p.w*.32;c.save();c.translate(xx,py+(i-1)*6);c.rotate(dir*.65);c.fillRect(-5,-p.h*.7,10,p.h*1.4);c.restore()}}
 else if(p.style==='blood'){c.fillStyle=p.col;c.shadowColor=p.col;c.shadowBlur=22;c.fillRect(p.x-dir*p.w*.5,py-p.h*.25,p.w,p.h*.5);c.fillStyle='#fff1f3';c.fillRect(p.x-dir*p.w*.12,py-2,p.w*.35,4)}
 else if(p.style==='shadow'){c.strokeStyle=p.col;c.lineWidth=8;c.beginPath();c.ellipse(p.x,py,p.w*.48,p.h*.48,0,0,Math.PI*2);c.stroke()}
 else{const g=c.createLinearGradient(p.x,py,p.x-dir*p.w,py);g.addColorStop(0,'#fff');g.addColorStop(.25,p.col);g.addColorStop(1,'transparent');c.fillStyle=g;c.beginPath();c.ellipse(p.x-dir*p.w/2,py,p.w/2,p.h/2,0,0,7);c.fill()}
 glow(p.x,py,p.h*.9,p.col,.8);c.restore();
}
const txt=(s,x,y,sz,col,al='center')=>{c.font=`${sz}px ${FN}`;c.textAlign=al;c.lineWidth=sz/9;c.strokeStyle='#000';c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
function hud(){const g=G;[g.a,g.b].forEach((f,i)=>{const L=!i,x0=L?60:W-60,bw=520,fx=(r,y,w,hh)=>c.fillRect(L?x0:x0-w*r,y,w*r,hh);c.fillStyle='#000b';c.fillRect(L?x0-4:x0-bw-4,30,bw+8,36);c.fillStyle='#fff';fx(Math.max(0,f.chip/f.mh),34,bw,28);const q=f.hp/f.mh,gr=c.createLinearGradient(x0,0,x0+bw*(L?1:-1),0);gr.addColorStop(0,q>.3?'#ffd24a':'#ff3b3b');gr.addColorStop(1,q>.3?'#e8264b':'#a00');c.fillStyle=gr;fx(Math.max(0,q),34,bw,28);
 c.fillStyle='#000b';c.fillRect(L?x0:x0-300,70,300,12);c.fillStyle=f.en>=100?'#ffd24a':f.k==='rc'?'#ff7a2a':'#8a4dff';fx(1,72,3*f.en,8);c.fillStyle='#fff8';if(f.k!=='rc')c.fillRect(L?x0+90:x0-91,70,2,12);else{const cw=300*(1-f.scd/200);c.fillStyle=f.scd>0?'#777':'#7dff9a';c.fillRect(L?x0:x0-cw,84,cw,4)}txt(f.k==='rc'?'FÚRIA · ESPECIAL POR RECARGA':f.k==='cb'?'ENERGIA · BLACK FLASH':'ENERGIA AMALDIÇOADA',x0,102,12,'#cfc3e6',L?'left':'right');
 txt(f.ch.n,x0,24,22,'#f1e9da',L?'left':'right');if(f.en>=100)txt('SUPREMA PRONTA [Q]',x0,122,16,'#ffd24a',L?'left':'right');
 for(let k=0;k<set.rnd;k++){disc(640+(L?-1:1)*(70+k*24),84,8,k<f.w?'#ffd24a':'#fff3')}
 if(f.cb>1&&g.cbT>0)txt(f.cb+' HITS',L?160:W-160,200,46,'#ffd24a')});
 c.fillStyle='#000b';c.beginPath();c.arc(640,50,34,0,7);c.fill();txt(set.time?String(Math.max(0,g.tm)):'∞',640,66,40,g.tm<10&&set.time?'#ff5050':'#fff')}
function overlay(){const g=G;if(g.txt&&g.txt[1]>0){g.txt[1]--;const bf=g.txt[0]==='BLACK FLASH';txt(g.txt[0],640,250,bf?84:44,bf?'#ff2a2a':'#6fc3ff')}
 if(g.ph==='intro'){const s=g.pt<60?'ROUND '+g.rd:'FIGHT!',k=Math.min(1,(g.pt%60)/8);c.save();c.translate(640,330);c.scale(1+(1-k)*1.5,1+(1-k)*1.5);c.globalAlpha=k;txt(s,0,0,g.pt<60?110:140,g.pt<60?'#f1e9da':'#e8264b');c.restore()}
 if(g.ph==='ko'&&g.pt<150)txt(g.to?'TEMPO!':'K.O.',640,340,150,'#e8264b');
 if(g.stop>0&&g.ban){const p=(64-g.stop)/64;c.fillStyle='#000a';c.fillRect(0,0,W,H);c.save();c.translate(0,330);c.rotate(-.08);c.fillStyle=g.ban[1];c.globalAlpha=.85;c.fillRect(-100,-80,W+200,150);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(-100,-70,W+200,130);txt(g.ban[0].toUpperCase(),W/2+(1-Math.min(1,p*4))*500,20,86,g.ban[1]);c.restore();txt('EXPANSÃO · TÉCNICA SUPREMA',640,250,22,'#fff')}
 if(g.mode==='tu'){c.fillStyle='#000c';c.fillRect(340,118,600,64);const s=TUT[g.ti];txt(s[0],640,150,28,'#ffd24a');txt('Passo '+(g.ti+1)+'/'+TUT.length,640,174,15,'#bbb')}
 if(g.mode==='tr'){c.textAlign='left';[`TREINO · último dano: ${g.last} · combo máx: ${g.mx}`,`T: boneco = ${['parado','defende','pula','CPU'][g.dm]} · R: reiniciar posições`].forEach((s,i)=>txt(s,40,150+i*24,18,'#f1e9da','left'))}}
function draw(){c.setTransform(1,0,0,1,0,0);
 if(!G){bgt++;bg((bgt/900|0)%ST.length,bgt,Math.sin(bgt/200)*220);return}
 const g=G,o=(g.a.x+g.b.x)/2-640;c.save();if(g.sh>.5){c.translate((Math.random()-.5)*g.sh,(Math.random()-.5)*g.sh);g.sh*=.88}
 bg(g.sg,g.fr,o);[g.a,g.b].sort((p,q)=>(p.st==='hurt')-(q.st==='hurt')).forEach(drawF);g.fx.forEach(drawUltimateFX);g.pr.forEach(drawP);
 g.rg.forEach(r=>{c.strokeStyle=r.c;c.lineWidth=10;c.globalAlpha=1-r.r/260;c.beginPath();c.ellipse(r.x,GY,r.r*1.6,r.r*.4,0,0,7);c.stroke();c.globalAlpha=1});
 g.pa.forEach(p=>{c.fillStyle=p.c;c.globalAlpha=p.l/30;c.fillRect(p.x,p.y,p.s,p.s)});c.globalAlpha=1;c.restore();hud();overlay()}
function loop(ts){const dt=Math.min(100,ts-last);last=ts;if(G&&!G.paused&&G.ph!=='over'||G&&G.ph==='over'){acc+=dt;while(acc>=16.667){acc-=16.667;if(!G.paused)step()}}draw();raf=requestAnimationFrame(loop)}
/* ===== MENUS ===== */
const go=id=>{$$('.scr').forEach(s=>s.classList.toggle('on',s.id===id));$('#pz').classList.remove('on');$('#rs').classList.remove('on')};
const bar=(l,v)=>`<div class="st"><span>${l}</span><i style="width:${v*100}%"></i></div>`;
function info(h){$('#inf').innerHTML=`<h3>${h.n}</h3><small>${h.t}</small>${bar('VIDA',h.hp/125)}${bar('VELOC.',h.sp/1.3)}${bar('PODER',h.pw/1.25)}<p><b>ESPECIAL</b><br>${h.S[0]}</p><p><b>SUPREMA</b><br>${h.U[0]}</p><p><b>CLASSE</b><br>${CLN[h.k]}</p><p>${PS[h.id]||''}</p>`}
const PORTRAITS={
 yuji:"https://jujutsukaisen.jp/images/chara_thumb1.png",
 megumi:"https://jujutsukaisen.jp/images/chara_thumb2.png",
 nobara:"https://jujutsukaisen.jp/images/chara_thumb3.png",
 gojo:"https://jujutsukaisen.jp/images/chara_thumb4.png",
 sukuna:"https://jujutsukaisen.jp/images/chara_thumb5.png",
 todo:"https://jujutsukaisen.jp/images/episodes/28-6.jpg",
 toji:"https://jujutsukaisen.jp/images/chara_category6/chara_thumb12_2nd.png",
 yuta:"https://jujutsukaisen.jp/images/chara_shimetsu/chara_thumb7.png",
 geto:"https://jujutsukaisen.jp/images/chara_thumb17.png",
 maki:"https://jujutsukaisen.jp/images/chara_shimetsu/chara_thumb3.png",
 choso:"https://jujutsukaisen.jp/images/chara_thumb29.png",
 mahito:"https://jujutsukaisen.jp/images/chara_face22.jpg"
};
function buildSel(){
 const gr=$('#gr');
 CH.forEach(h=>{
  const b=document.createElement('button');
  b.className='card';
  const src=PORTRAITS[h.id];
  b.innerHTML=`<div class="card-portrait"><img src="${src||''}" alt="Retrato de ${h.n}" loading="eager" decoding="async" referrerpolicy="no-referrer"></div><span>${h.n.split(' ')[0]}</span>`;
  const portrait=b.querySelector('img');
  portrait.onerror=()=>{
   const fallback=document.createElement('div');
   fallback.className='portrait-fallback';
   const initials=h.n.split(/\\s+/).slice(0,2).map(part=>part[0]).join('');
   fallback.innerHTML=`<b>${initials}</b><small>${h.n.split(' ')[0]}</small>`;
   portrait.replaceWith(fallback);
  };
  b.onmouseenter=b.onfocus=()=>info(h);
  b.onclick=()=>pickCh(h);
  gr.appendChild(b);
  h.card=b;
 });
}
function openSel(step){flow.step=step;go('sel');$('#sh').innerHTML=step?(flow.mode==='2p'?'JOGADOR 2 · ':'ADVERSÁRIO · ')+'<em>ESCOLHA</em>':'JOGADOR 1 · <em>ESCOLHA</em>';CH.forEach(h=>h.card.classList.toggle('p1',step&&h===flow.p1));info(flow.p1&&step?flow.p1:CH[3])}
function pickCh(h){snd('ui');if(!flow.step){flow.p1=h;if(flow.mode==='tr'||flow.mode==='tu'){flow.p2=CH.find(x=>x!==h&&x.id==='sukuna')||CH[0];openStg()}else openSel(1)}else{flow.p2=h;openStg()}}
function openStg(){go('stg')}
function buildStg(){const sg=$('#sg');ST.forEach((s,i)=>{const b=document.createElement('button');b.className='sc';b.innerHTML=`<canvas width="200" height="112"></canvas><b>${s.n}</b><small>${s.s}</small>`;b.onclick=()=>{flow.stage=i;start()};sg.appendChild(b);thumb(b.firstChild,i)})}
const CF=[['Dificuldade da CPU','dif',['FÁCIL','NORMAL','DIFÍCIL'],[0,1,2]],['Tempo do round','time',['60 s','99 s','SEM LIMITE'],[60,99,0]],['Rounds para vencer','rnd',['1','2','3'],[1,2,3]],['Tremor de tela','shk',['LIGADO','DESLIGADO'],[1,0]],['Música','mus',['LIGADA','DESLIGADA'],[1,0]]];
function buildCfg(){const e=$('#st');e.innerHTML='';CF.forEach(([l,k,n,v])=>{const d=document.createElement('div'),b=document.createElement('button');d.innerHTML=`<span>${l}</span>`;b.textContent=n[v.indexOf(set[k])];b.onclick=()=>{set[k]=v[(v.indexOf(set[k])+1)%v.length];b.textContent=n[v.indexOf(set[k])];save();snd('ui')};d.appendChild(b);e.appendChild(d)});
 const d=document.createElement('div');d.innerHTML=`<span>Volume</span><input type="range" min="0" max="1" step=".05" value="${set.vol}">`;d.lastChild.oninput=ev=>{set.vol=+ev.target.value;save()};d.lastChild.onchange=()=>snd('hit');e.appendChild(d)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;try{ac().resume()}catch(_){}
 if(b.dataset.m){flow.mode=b.dataset.m;openSel(0)}
 else if(b.dataset.g){const g=b.dataset.g;if(g==='back')go('mn');else if(g==='cfg'){buildCfg();go('cfg')}else go(g);snd('ui')}});
$('#pc').onclick=()=>{G.paused=false;$('#pz').classList.remove('on')};$('#pr').onclick=()=>{$('#pz').classList.remove('on');start()};$('#pq').onclick=()=>{G=null;go('mn')};
$('#r1').onclick=()=>{$('#rs').classList.remove('on');start()};$('#r2').onclick=()=>{G=null;openSel(0)};$('#r3').onclick=()=>{G=null;go('mn')};
cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('mousedown',e=>{if(!G||G.ph!=='fight'||G.mode==='2p')return;if(e.button===0)pr.Mouse0=1;if(e.button===2)pr.Mouse2=1;e.preventDefault()});addEventListener('keydown',e=>{keys[e.code]=1;if(!e.repeat)pr[e.code]=1;try{ac().resume()}catch(_){}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Slash'].includes(e.code)&&G)e.preventDefault();
 if($('#tt').classList.contains('on')){go('mn');snd('ui');return}
 if(G&&G.ph!=='over'){if(e.code==='Escape'){G.paused=!G.paused;$('#pz').classList.toggle('on',G.paused)}
  if(G.mode==='tr'&&!e.repeat){if(e.code==='KeyT')G.dm=(G.dm+1)%4;if(e.code==='KeyR'){const a=G.a,b=G.b;a.x=380;b.x=900;a.hp=a.mh;b.hp=b.mh}}}});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;if(G&&G.ph!=='over'){G.paused=true;$('#pz').classList.add('on')}});
$('#tt').onclick=()=>{go('mn');snd('ui')};
buildSel();buildStg();requestAnimationFrame(loop);
const wt=setInterval(()=>{$('#lb').style.width=(loaded/total*100)+'%';if(loaded>=total){clearInterval(wt);setTimeout(()=>go('tt'),300)}},100);
})();
