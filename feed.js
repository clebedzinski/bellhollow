// Live prices from the OSRS Wiki's public price service. Only facts come in (price, volume, buy limit); names and art are Bellhollow's own.
// There is one Bellhollow item for every item OSRS trades, and each follows a different real price. Needs the game to be on its own web address.
// Which item follows which is fixed in links.js, so every player and every theme agrees.
const PARTNER={},MELT={},DOSE={};
async function connectFeed(){const U='https://prices.runescape.wiki/api/v1/osrs/',H=36e5,D=864e5,get=async p=>{const c=new AbortController,t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(U+p,{signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
 try{const map=await get('mapping'),now=Date.now(),byId={},byName={};for(const m of map){byId[m.id]=m;byName[m.name]=m.id}
 let last=(await get('latest')).data;let day={};try{day=(await get('volumes')).data||{}}catch{}const snaps=[];for(const h of[168,144,120,96,72,48,24,2]){const t=Math.floor((now-h*H)/H)*H;try{snaps.push([t,(await get('1h?timestamp='+t/1000)).data])}catch{}}
 // one Bellhollow item for every real one, always the same number and always in the same slot
 stalls(map.map(m=>m.id));
 // what each real item costs and roughly how many trade in a day; a few hardly ever trade, so they fall back to their shop value
 const real=[],worth={};for(const m of map){const d=last[m.id]||{},h=d.high||d.low||m.highalch||m.value||1,l=d.low||d.high||h;let v=0;for(const s of snaps){const x=s[1][m.id];if(x)v+=(x.highPriceVolume||0)+(x.lowPriceVolume||0)}worth[m.id]=[h,l];real.push({id:m.id,p:h+l,v:day[m.id]>0?day[m.id]:Math.max(d.high||d.low?4:.5,v/(snaps.length||1)*24)})}
 const pairs=LINK;if(ITEMS.length<100)return null;
 const data={},vol=Object.fromEntries(real.map(r=>[r.id,r.v]));for(const it of ITEMS){const id=pairs[it.id],per=vol[id]/D,a=data[it.id]=[];PARTNER[it.id]=byId[id].name;if(byId[id].highalch>0)MELT[it.id]=byId[id].highalch;let ph=0,pl=0;for(const[t,s]of snaps){const x=s[id];if(x&&(x.avgHighPrice||x.avgLowPrice)){ph=x.avgHighPrice||ph||x.avgLowPrice;pl=x.avgLowPrice||pl||x.avgHighPrice;a.push([t,ph,pl,per])}}a.push([now,...worth[id],per]);it.sim={limit:it.limit,rare:it.rare};it.real={limit:byId[id].limit||it.limit,rare:per*D<100}}
 // potions come in one to four doses, and can be poured from one size into another
 {const fam={};for(const k in PARTNER){const m=PARTNER[k].match(/^(.*)\(([1-4])\)$/);if(m&&!/watering|waterskin/i.test(m[1]))(fam[m[1]]=fam[m[1]]||{})[m[2]]=k}for(const n in fam){const f=fam[n];if([1,2,3,4].every(d=>f[d])&&[1,2,3,4].some(d=>catOf(f[d])==='drink'))for(const d in f)DOSE[f[d]]={d:+d,ids:f}}}
 // how many traded on each side in the last full hour, fetched only while somebody is looking for flips
 let hr=null,hrAt=0,hrGo=null;const hour=()=>{if(hrGo||Date.now()-hrAt<3e5)return hrGo||Promise.resolve();return hrGo=get('1h').then(r=>{hr=r.data;hrAt=Date.now()},()=>{hrAt=Date.now()-24e4}).finally(()=>hrGo=null)};
 const done={},full={},going={};const latest=async()=>{last=(await get('latest')).data;const t=Date.now();for(const it of ITEMS){const d=last[pairs[it.id]],a=data[it.id],e=a[a.length-1];if(d?.high&&d?.low&&(d.high!==e[1]||d.low!==e[2])){if(!full[it.id]&&a.length>12&&t-a[a.length-2][0]<3e5){e[1]=d.high;e[2]=d.low}else a.push([t,d.high,d.low,e[3]])}}};setInterval(()=>document.hidden||latest().catch(()=>{}),6e4);
 // raw holds the service's own points untouched, gaps included, so graphs show exactly what was recorded
 const raw={},vday={},add=async(k,step)=>{const pts=(await get('timeseries?timestep='+step+'&id='+pairs[k])).data.map(d=>({t:d.timestamp*1000,h:d.avgHighPrice||null,l:d.avgLowPrice||null,v:(d.highPriceVolume||0)+(d.lowPriceVolume||0)}));(raw[k]=raw[k]||{})[step]=pts;if(step==='24h')return;
  // for trading, a side with no sale keeps its own last price
  const f=(s,o)=>{const x=pts.find(p=>p[s]);return x?x[s]:pts.find(p=>p[o])?.[o]};let h=f('h','l'),l=f('l','h');if(!h)return;const got=pts.map(p=>[p.t,h=p.h||h,l=p.l||l,0]),s=got[0][0],e=got[got.length-1][0],per=data[k][0]?.[3]||0;for(const g of got)g[3]=per;data[k]=[...data[k].filter(p=>p[0]<s||p[0]>e),...got].sort((x,y)=>x[0]-y[0])};
 // trades a day: the service's own daily figure, or the last 24 hourly records if it has none
 const perMs=(k,t,guess)=>{if(day[pairs[k]]>0)return day[pairs[k]]/D;const r=raw[k]?.['1h'];if(!r||!r.length||t<r[0].t+D)return guess;const u=Math.floor(t/H),c=vday[k]=vday[k]&&vday[k].r===r?vday[k]:{r};if(c[u]==null){let v=0;for(const p of r)if(p.t>=u*H-D&&p.t<u*H)v+=p.v;c[u]=v/D}return c[u]};
 return{at(k,t){const a=data[k];if(!a){LIVE=null;const q=quote(ITEM[k],t);LIVE=this;return{...q,perMs:ITEM[k].vol/D}}let lo=0,hi=a.length-1;while(lo<hi){const m=lo+hi+1>>1;if(a[m][0]<=t)lo=m;else hi=m-1}const p=a[lo],low=Math.max(1,Math.floor(Math.min(p[1],p[2]))),high=Math.max(low+1,Math.ceil(Math.max(p[1],p[2])));return{low,high,mid:(low+high)/2,perMs:perMs(k,t,p[3])}},
  // how long ago the older of the two prices was last seen, and the newer one
  age(k){const d=last[pairs[k]];return d?.highTime&&d?.lowTime?Math.max(0,Date.now()-Math.min(d.highTime,d.lowTime)*1e3):Infinity},times(k){const d=last[pairs[k]]||{};return[d.highTime*1e3||0,d.lowTime*1e3||0]},hour,sides(k){const x=hr?.[pairs[k]];return hr?[x?.highPriceVolume||0,x?.lowPriceVolume||0]:null},
  id:k=>pairs[k],points:(k,step)=>raw[k]?.[step],async load(k,step){if(!raw[k]?.[step])try{await add(k,step)}catch{}},
  fresh:()=>latest().then(()=>true,()=>false),
  // says true when this item's history is up to date, false when the service couldn't be reached
  deep(k,must){if(going[k])return going[k];if(Date.now()-(done[k]||0)<(must?6e4:3e5))return Promise.resolve(true);return going[k]=(async()=>{try{if(!full[k]){await add(k,'6h');full[k]=1}await add(k,'1h');await add(k,'5m');done[k]=Date.now();return true}catch{done[k]=must?0:Date.now();return false}finally{delete going[k]}})()}}}catch{return null}}
