// Made-up market. Prices are a pure function of (item, time), so graphs and overnight offers always agree.
const MIN=6e4,HR=36e5,DAY=864e5,TICK=5000,TOLL=.02,LIMIT_MS=4*HR;
// id, base price, trades per day, buy limit, spread, wildness, rare?
const ITEMS=[
['candle',24,900000,12000,.07,.10],['oil',52,620000,10000,.05,.10],['coke',134,480000,8000,.035,.11],
['pie',262,210000,5000,.03,.13],['cog',318,260000,6000,.028,.12],['tea',415,150000,4000,.03,.14],
['rope',548,90000,3000,.035,.15],['quill',690,70000,2500,.035,.14],['ink',884,64000,2000,.032,.16],
['glass',1260,42000,1500,.034,.15],['spring',2340,26000,1000,.036,.17],['key',4150,14000,500,.04,.18],
['loupe',28400,1900,70,.045,.19],['watch',96500,520,15,.055,.21],
['boots',152000,30,3,.11,.30,1],['gloves',338000,24,2,.11,.30,1],['breeches',424000,18,2,.13,.36,1],
['parasol',884000,16,2,.11,.30,1],['moonhat',1920000,13,1,.12,.33,1],['mask',5240000,10,1,.10,.30,1],
['cloak',14300000,8,1,.10,.28,1],['lantern',48200000,6,1,.09,.26,1]
].map((a,i)=>({id:a[0],base:a[1],vol:a[2],limit:a[3],spread:a[4],wild:a[5],rare:!!a[6],seed:i*7919+17}));
const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
// STOCK is everything the market could sell; ITEMS is what is on the stalls today, one for every item OSRS trades (see links.js).
const STOCK=[];
function hash(a,b){let h=Math.imul(a^0x9E3779B9,0x85EBCA6B)^Math.imul(b|0,0xC2B2AE35);h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);h^=h>>>15;return(h>>>0)/4294967296}
function noise(seed,x){const i=Math.floor(x),f=x-i,s=f*f*(3-2*f),a=hash(seed,i),b=hash(seed,i+1);return(a+(b-a)*s)*2-1}
// A rumour moves one item for a couple of days.
let LIVE=null,FEED=null;function setLive(f){LIVE=f;for(const i of ITEMS)if(i.sim)Object.assign(i,f?i.real:i.sim)}
function rumour(it,t){if(LIVE)return null;const W=5*DAY,sh=hash(it.seed,1)*W,k=Math.floor((t+sh)/W);if(hash(it.seed+501,k)>.34)return null;
  const start=k*W-sh+hash(it.seed+502,k)*2*DAY,age=t-start;if(age<0||age>2.6*DAY)return null;
  const up=hash(it.seed+503,k)>.4,size=(.5+hash(it.seed+504,k))*it.wild*(up?1.5:-1.1);
  const shape=age<5*HR?age/(5*HR):Math.exp(-(age-5*HR)/(.8*DAY));return{up,size:size*shape,start,k}}
function mid(it,t){if(LIVE)return LIVE.at(it.id,t).mid;const s=it.seed,w=it.wild;
  let x=.8*noise(s+1,t/(16*DAY))+.6*noise(s+2,t/(3.3*DAY))+.38*noise(s+3,t/(13*HR))+.16*noise(s+4,t/(2.1*HR))+.06*noise(s+5,t/(13*MIN))+.025*noise(s+6,t/(70e3));
  const r=rumour(it,t);return it.base*Math.exp(w*x+(r?r.size:0))}
function quote(it,t){if(LIVE)return LIVE.at(it.id,t);const m=mid(it,t),low=Math.max(1,Math.floor(m*(1-it.spread/2)));return{mid:m,low,high:Math.max(low+1,Math.ceil(m*(1+it.spread/2)))}}
function volume(it,t,span){if(LIVE)return LIVE.at(it.id,t).perMs*span;return it.vol*span/DAY*(1+.55*noise(it.seed+9,t/(5*HR)))}
// The toll follows the real rule: 2% of each sale, rounded down for each item, never more than 5 million an item, and nothing under 50.
// A few everyday things pay none at all. These are the real item numbers.
const NOTOLL=new Set([13190,3008,3010,3012,3014,882,806,884,807,558,886,808,365,2309,1891,2140,2142,347,379,355,2327,351,329,315,361,8011,8010,28824,8009,3853,28790,8008,2552,8013,8007,1755,5325,1785,2347,1733,233,5341,8794,5329,5343,1735,952,5331]);
const free=id=>typeof LINK!=='undefined'&&NOTOLL.has(LINK[id]);
function toll(p,id){return free(id)?0:Math.min(5e6,Math.floor(p*TOLL))}
// How many units change hands with this offer in one tick, and at what price each.
function match(it,side,price,left,t,rnd=Math.random,step=TICK){const q=quote(it,t),rate=volume(it,t,step),buy=side==='buy';
  if(left<=0)return{n:0};
  if(buy?price>=q.high:price<=q.low){const n=it.rare?Math.floor(.2*step/TICK+rnd()):Math.floor(rate*3+rnd());return{n:Math.min(left,n),p:buy?q.high:q.low}}
  if(it.rare){if(rnd()>=rate)return{n:0};const off=.62*rnd()**4.5,want=buy?q.low*(1-off):q.high*(1+off*.8);return{n:+(buy?price>=want:price<=want),p:price}}
  const w=q.mid*it.spread,x=buy?(price-q.low)/w:(q.high-price)/w;
  const share=x>=0?.3+.6*Math.min(1,x):.3*Math.exp(x*w/(q.mid*.012));
  return{n:Math.min(left,Math.floor(rate*share+rnd())),p:price}}
function average(it,t,days=7,n=28){let s=0;for(let i=1;i<=n;i++)s+=mid(it,t-i*days*DAY/n);return s/n}
// Tips only ever look backwards in time.
function tipsAt(t,cash=Infinity,from=ITEMS){const out=[];for(const it of from){if(LIVE?.age&&LIVE.age(it.id)>(it.rare?DAY:2*HR))continue;const q=quote(it,t),avg=average(it,t),dip=1-q.mid/avg,hours=volume(it,t,HR);
  const add=(kind,buy,sell,cap,extra)=>{const net=sell-toll(sell,it.id)-buy,n=Math.min(it.limit,Math.floor(cash/buy),Math.max(1,Math.floor(cap)));if(net>0&&n>0)out.push({kind,id:it.id,buy,sell,net,n,total:net*n,pct:net/buy,avg,dip,q,...extra})};
  if(dip>.07)add('dip',q.low,Math.floor(avg*.985),hours*4,{});
  if(!it.rare)add('spread',q.low+(q.high-q.low>4?1:0),q.high-(q.high-q.low>4?1:0),hours*.5,{});
  else add('lowball',Math.floor(q.low*.8),q.low,1,{})}
  return out.sort((a,b)=>b.total-a.total)}
function trackRecord(t){const sample=ITEMS.filter((_,i)=>i%10===0);let n=0,w=0;for(let k=7;k<=44;k++){const at=t-k*12*HR,tip=tipsAt(at,1e7,sample).find(x=>x.kind==='dip');if(!tip)continue;n++;for(let u=at;u<at+3*DAY;u+=20*MIN)if(quote(ITEM[tip.id],u).high>=tip.sell){w++;break}}return{n,w}}
if(typeof module!=='undefined')module.exports={ITEMS,ITEM,quote,match,mid,tipsAt,trackRecord,volume,toll,average,rumour,TICK,HR,DAY};
