// Theme engine: whichever theme is worn supplies every color, picture and name in the game.
const BASE=THEMES.clocktower,HEX=/^#[0-9a-f]{6}$/i,CH='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const HALL={wall:['#3a2140',['#3a2140','#432748','#33203b','#573260']],wood:['#6b4636',['#5b3a2e','#7a4f38','#6b4636','#57372d','#855a41','#4a2e28']],brass:['#d9a441',['#d9a441','#94642a','#b98436']],moon:['#cfe9d2',['#cfe9d2','#e8f5dd']],lanterns:['#e2553d',['#e2553d']],awnings:['#4fae94',['#4fae94']]};
let LOOKS={active:'clocktower',list:{},saved:0};try{LOOKS=JSON.parse(localStorage.getItem('bellhollow-themes'))||LOOKS}catch{}
// what a theme can change about people, with what counts as sensible
const BODYS={size:[1,.6,1.5],legs:[1,.4,1.7],torso:[1,.6,1.6],belly:[1,.6,1.7],shoulders:[1,.7,1.5],arms:[1,.5,2],armlen:[1,.6,1.5],hands:[1,.4,2.4],feet:[1,.5,2.4],head:[1,.5,1.8],headw:[1,.6,1.6],headh:[1,.6,1.6],square:[0,0,1],eyes:[1,.4,2.2],nose:[1,0,3],ears:[1,.4,3],eye:[0,0,5,1],ear:[0,0,2,1],mouth:[0,0,4,1],brows:[1,0,1,1],waist:[1,.6,1.4],hips:[1,.7,1.5],bust:[0,0,1],lashes:[0,0,1,1],lips:[0,0,1,1],skinm:[6,0,6,1],clothm:[0,0,6,1]};
const PARTN={x:[0,-2,2],y:[0,-2,2],z:[0,-2,2],w:[.6,.02,3],h:[.6,.02,3],d:[.6,.02,3],rx:[0,-180,180],ry:[0,-180,180],rz:[0,-180,180]},ONS=['head','body','back','hands','feet'],HIDE=['head','hair','body','arms','legs'];
const within=(v,[d,a,b,i])=>{v=Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;return i?Math.round(v):Math.round(v*1000)/1000};
const cleanParts=l=>Array.isArray(l)?l.slice(0,30).filter(q=>q&&Goods.PART.includes(q.s)).map(q=>{const o={s:q.s,c:HEX.test(q.c)?q.c:'',m:within(q.m,[0,0,6,1]),mir:!!q.mir,...(q.tx?{tx:true}:{}),on:ONS.includes(q.on)?q.on:'body'};for(const n in PARTN)o[n]=within(q[n],PARTN[n]);return o}):[];
// the women's body starts from these instead
const FEM={shoulders:.88,torso:.9,waist:.8,hips:1.12,bust:.6,arms:.8,hands:.88,feet:.86,headw:.97,eyes:1.12,nose:.75,lashes:1,lips:1,mouth:1};
const cleanBody=(b,fem)=>{const o={hide:{},parts:cleanParts(b?.parts)};for(const n in BODYS){const[d,...r]=BODYS[n];o[n]=within(b?.[n],[fem?FEM[n]??d:d,...r])}for(const h of HIDE)if(b?.hide?.[h])o.hide[h]=1;return o};
const cleanModel=m=>{if(!m||typeof m!=='object')return null;const o={base:m.base!==false,parts:cleanParts(m.parts)};if(Goods.families.includes(m.swap))o.swap=m.swap;for(const n of['c','c2'])if(HEX.test(m[n]))o[n]=m[n];if(/^[vbschldpen]$/.test(m.fx))o.fx=m.fx;if(Number.isFinite(m.mat)&&m.mat>=0&&m.mat<=6)o.mat=Math.round(m.mat);return o};
// painted textures share one big sheet of 256 little squares
const ATLAS={c:document.createElement('canvas'),v:0,at:{},tone:{}};ATLAS.c.width=ATLAS.c.height=512;const TILE=k=>ATLAS.at[k]??null,TEXC=(k,d)=>ATLAS.tone[k]||d;let BODY=null,BODYF=null,MODELS={};const bodyOf=l=>l?.b==='f'?BODYF:BODY;
const modelOf=id=>MODELS[id]||MODELS['f:'+Goods.kind(id)]||null,texOf=id=>TILE('x:'+id)??TILE('f:'+Goods.kind(id));
// a studio change to an item's colors, finish, material or texture
function tintNow(id){const m=modelOf(id),t=texOf(id);if(!m&&t==null)return null;const o={};if(m?.c){o.c=m.c;o.c2=m.c2||undefined}if(m?.c2)o.c2=m.c2;if(m?.fx)o.fx=m.fx==='n'?undefined:m.fx;if(m?.mat!=null)o.mat=m.mat;if(t!=null)o.tile=t;return o}
function sheet3(tex){const x=ATLAS.c.getContext('2d');x.clearRect(0,0,512,512);ATLAS.at={};ATLAS.tone={};let i=0;for(const k in tex||{}){const q=tex[k];if(i>=250||!okGrid(q?.d)||!Array.isArray(q.p))continue;x.imageSmoothingEnabled=false;x.drawImage(painted(q),i%16*32,(i>>4)*32,32,32);ATLAS.at[k]=i++;const n={};for(const c of q.d)if(c!=='.')n[c]=(n[c]||0)+1;const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];if(top&&HEX.test(q.p[CH.indexOf(top)]))ATLAS.tone[k]=q.p[CH.indexOf(top)]}ATLAS.v++}
// finishes: striped, banded, spotted, checked, half and half, polished, deep, patched, edged
function PAT(k,x,y,i,j,w,h,on){switch(k){case'v':return x%4===1;case'b':return y%4===1;case's':return(x%4===1&&y%4===1)||(x%4===3&&y%4===3);case'c':return((x>>1)+(y>>1))%2===1;case'h':return on?x>=12:i>=w/2;case'l':return(x+y)%7<2;case'd':return true;case'p':return((x>>2)+(y>>2)*2)%5===0;case'e':return on?!on(x-1,y)||!on(x+1,y)||!on(x,y-1)||!on(x,y+1):j===h-1}return false}
const tones={};let pumping=false,T=BASE,hues={};const pics={},HALLBG=document.createElement('canvas');HALLBG.width=240;HALLBG.height=128;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const tinted=c=>({set fillStyle(v){c.fillStyle=hues[v]||v},fillRect:(...a)=>c.fillRect(...a)});
function dress(){const c=LOOKS.list[LOOKS.active]||{},items={};for(const k in BASE.items)items[k]=[(c.names?.[k]||'').replace(/[<>&"]/g,'').trim().slice(0,60)||BASE.items[k][0],(c.desc?.[k]||'').replace(/[<>&"]/g,'').trim().slice(0,120)||BASE.items[k][1]];
 T={...BASE,items,pix:c.pix||{},css:{...BASE.css}};for(const k in T.css)if(HEX.test(c.css?.[k]))T.css[k]=c.css[k];for(const k in T.css)document.documentElement.style.setProperty('--'+k,T.css[k]);
 hues={};for(const k in HALL){const to=c.hall?.[k];if(!HEX.test(to))continue;const b=rgb(HALL[k][0]),n=rgb(to);for(const h of HALL[k][1]){const f=rgb(h).reduce((a,v)=>a+v)/b.reduce((a,v)=>a+v);hues[h]=hex(n.map(v=>f>1?v+(255-v)*Math.min(1,(f-1)*.6):v*f))}}
 BODY=cleanBody(c.body);BODYF=cleanBody(c.bodyf,1);MODELS={};for(const k in c.models||{}){const m=cleanModel(c.models[k]);if(m)MODELS[k]=m}sheet3(c.tex);for(const k in pics)delete pics[k];for(const k in tones)delete tones[k];if(typeof Words!=='undefined')Words.wear(c.words,c.swaps);BASE.scene(tinted(HALLBG.getContext('2d')));document.querySelectorAll('img[data-pic]').forEach(i=>{i.setAttribute('data-wait','')});if(!pumping){pumping=true;requestAnimationFrame(pump)}dispatchEvent(new Event('dress'))}
function drawn(id){let ink;const N=24,g=Array(N*N).fill(''),P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<N)g[y*N+x]=c};
 const[ops,lt,tone,fx]=T.icons[id].split(/[@#]/);ink=lt?{...T.ink,[lt]:'#'+tone}:T.ink;for(const op of ops.split(';')){const[k,c,...a]=op.split(' '),v=a.map(Number);
  if(k==='r')for(let y=0;y<v[3];y++)for(let x=0;x<v[2];x++)P(v[0]+x,v[1]+y,c);
  if(k==='e')for(let y=-v[3];y<=v[3];y++)for(let x=-v[2];x<=v[2];x++)if((x/(v[2]+.4))**2+(y/(v[3]+.4))**2<=1)P(v[0]+x,v[1]+y,c);
  if(k==='l'){const[x,y,X,Y,w]=v,n=Math.max(Math.abs(X-x),Math.abs(Y-y))||1;for(let i=0;i<=n;i++)for(let a=0;a<w;a++)for(let b=0;b<w;b++)P(x+(X-x)*i/n+a-(w>1),y+(Y-y)*i/n+b-(w>1),c)}
  if(k==='p')for(let y=0;y<N;y++)for(let x=0;x<N;x++){let q=false;for(let i=0,j=v.length-2;i<v.length;j=i,i+=2)if(v[i+1]>y!==v[j+1]>y&&x<(v[j]-v[i])*(y-v[i+1])/(v[j+1]-v[i+1])+v[i])q=!q;if(q)P(x,y,c)}}
 if(fx){const m=fx[0],k=fx[1],was=[...g],on=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&was[y*N+x]===m,c0=rgb(ink[m]),dark=c0[0]*.3+c0[1]*.6+c0[2]*.1<120;ink.X=k==='e'?'#f0c64a':k==='d'?hex(c0.map(v=>v*.6)):k==='l'?hex(c0.map(v=>v+(255-v)*.5)):dark?hex(c0.map(v=>v+(255-v)*.55)):hex(c0.map(v=>v*.55));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(on(x,y)&&PAT(k,x,y,x,y,0,0,on))g[y*N+x]='X'}
 const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),at=(i,j)=>i<0||j<0||i>=N||j>=N?'':g[j*N+i];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const f=at(i,j);if(f){x.fillStyle=ink[f];x.fillRect(i,j,1,1);if(!at(i+1,j)||!at(i,j+1)){x.fillStyle='#0005';x.fillRect(i,j,1,1)}else if(!at(i-1,j)||!at(i,j-1)){x.fillStyle='#fff5';x.fillRect(i,j,1,1)}}else if(at(i+1,j)||at(i-1,j)||at(i,j+1)||at(i,j-1)){x.fillStyle='#1b1220';x.fillRect(i,j,1,1)}}
 return c}
// A hand-painted picture is a list of colors and a square grid, 48 by 48 now or 24 by 24 from older themes.
function okGrid(d){return typeof d==='string'&&(d.length===576||d.length===1024||d.length===2304)}function painted(p){const n=Math.sqrt(p.d.length),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');for(let i=0;i<n*n;i++){const f=p.p[CH.indexOf(p.d[i])];if(HEX.test(f)){x.fillStyle=f;x.fillRect(i%n,i/n|0,1,1)}}return c}
const hand=id=>okGrid(T.pix[id]?.d)&&Array.isArray(T.pix[id].p),shot3=()=>typeof Art!=='undefined'&&Art.ok,big=(c,n,soft)=>{const o=document.createElement('canvas');o.width=o.height=n;const x=o.getContext('2d');x.imageSmoothingEnabled=!!soft;x.drawImage(c,0,0,n,n);return o};
const canvasOf=id=>hand(id)?painted(T.pix[id]):shot3()?big(Art.icon(id),128,1):drawn(id);
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';let kept=0;
function pic(id){if(pics[id])return pics[id];if(++kept>1500){kept=0;for(const k in pics)delete pics[k]}return pics[id]=hand(id)?big(painted(T.pix[id]),144).toDataURL():shot3()?Art.icon(id).toDataURL('image/webp',.92):big(drawn(id),144).toDataURL()}
// pictures are drawn a few at a time so long lists open at once
const im=(id,s=40)=>`<img data-pic="${id}" src="${pics[id]||BLANK}"${pics[id]?'':' data-wait'} width="${s}" height="${s}" alt="">`;
function pump(){const a=[...document.querySelectorAll('img[data-wait]')],t=performance.now(),h=innerHeight;if(!a.length){pumping=false;return}a.sort((x,y)=>{const p=x.getBoundingClientRect().top,q=y.getBoundingClientRect().top;return(p<-60||p>h)-(q<-60||q>h)});for(const i of a){i.src=pic(i.dataset.pic);i.removeAttribute('data-wait');if(performance.now()-t>9)break}requestAnimationFrame(pump)}
new MutationObserver(()=>{if(!pumping&&document.querySelector('img[data-wait]')){pumping=true;pump()}}).observe(document,{childList:true,subtree:true});
// ---- what can be worn, and where
// Every wearable family belongs to one real slot, and only ever follows a real item from that same slot (see links.js).
// Themes can change a thing's looks and name, never its slot, so any two themes agree on what goes where.
// family: slot, where it is drawn, how it is drawn
const WEAR={caps:['head','head','cap'],moonhats:['head','head','point'],moonhat:['head','head','point'],crowns:['head','head','crown'],domino:['head','face','half'],mask:['head','face','full'],cloaks:['cape','back'],cloak:['cape','back'],packs:['cape','back','pack'],scarves:['neck','neck'],brooches:['neck','pin'],buckles:['ammo','waist'],marble:['ammo','belt','pouch'],whistles:['ammo','belt','whistle'],
sunshade:['weapon','held','parasol'],parasol:['weapon','held','parasol'],festival:['weapon','held','lantern'],lantern:['weapon','held','lantern'],bells:['weapon','held','bell'],canes:['weapon','held','cane'],ladles:['weapon','held','ladle'],fiddles:['weapon','held','fiddle',2],kites:['weapon','held','kite',2],drums:['shield','off','drum'],baskets:['shield','off','basket'],
vests:['body','body'],coats:['body','body','coat'],jumpers:['body','body','knit'],robes:['body','body','robe'],plaid:['legs','legs'],breeches:['legs','legs'],slacks:['legs','legs','long'],skirts:['legs','legs','skirt'],pantaloon:['legs','legs','puff'],evening:['hands','hands'],gloves:['hands','hands'],townboots:['feet','feet'],boots:['feet','feet'],slippers:['feet','feet','slip'],signets:['ring','ring']};
const SLOTS=[['head','Head'],['cape','Cape'],['neck','Neck'],['ammo','Ammo'],['weapon','Weapon'],['body','Body'],['shield','Shield'],['legs','Legs'],['hands','Hands'],['feet','Feet'],['ring','Ring']];
const twoHanded=id=>slotOf(id)?.[3]===2;
const slotOf=id=>WEAR[id.replace(/(_\d+[a-f]?|\d)$/,'')];
// worn goods take their color from the item's own picture, so a repainted hat is a repainted hat on your head too
function tone(id){if(tones[id])return tones[id];const sp=T.icons[id].split(/[@#]/);let c,fx;if(!hand(id)&&typeof Goods!=='undefined'&&Goods.own[id])c=Goods.own[id];else if(!hand(id)&&sp[2]){c='#'+sp[2];fx=sp[3]?.[1]}else{const d=big(hand(id)?painted(T.pix[id]):drawn(id),24).getContext('2d').getImageData(0,0,24,24).data,n={};for(let i=0;i<d.length;i+=4)if(d[i+3]>127&&d[i]+d[i+1]+d[i+2]>110){const h=hex([d[i],d[i+1],d[i+2]]);n[h]=(n[h]||0)+1}c=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'#4a4356'}
 const v=rgb(c),dark=v[0]*.3+v[1]*.6+v[2]*.1<120;const now=tintNow(id);if(now){tones[id]={c,fx,c2:fx==='e'?'#f0c64a':fx==='d'?hex(v.map(x=>x*.6)):fx==='l'||dark?hex(v.map(x=>x+(255-x)*.5)):hex(v.map(x=>x*.55)),...now};if(now.c&&!now.c2)tones[id].c2=hex(rgb(now.c).map(x=>x*.55));return tones[id]}return tones[id]={c,fx,c2:fx==='e'?'#f0c64a':fx==='d'?hex(v.map(x=>x*.6)):fx==='l'||dark?hex(v.map(x=>x+(255-x)*.5)):hex(v.map(x=>x*.55))}}
const gearOf=worn=>{const g={};for(const s in worn||{}){const id=worn[s],w=id&&T.icons[id]&&slotOf(id);if(w)g[w[1]]={...tone(id),f:w[2],id,q:modelOf(id)}}return g};
dress();
