// what kind of thing an item is. Its slot comes from its family, and links only ever join the same slot.
const EATS={pies:'food',pie:'food',bread:'food',cheeses:'food',jams:'food',bonbons:'food',teas:'drink',tea:'drink',cordial:'drink',cocoas:'drink',ciders:'drink',tonics:'drink'};
const catOf=id=>slotOf(id)?.[0]||EATS[id.replace(/(_\d+[a-f]?|\d)$/,'')]||'',CATN={food:'Food',drink:'Drink',...Object.fromEntries(SLOTS)};
for(const i of STOCK){const c=catOf(i.id);if(c)i.kind=slotOf(i.id)?'Worn: '+CATN[c]:CATN[c];else if(i.kind==='Clothing')i.kind='Home'}
// today's stalls: the linked items. Anything OSRS adds later follows a spare curio until it gets a proper link.
const SPARE=STOCK.filter(i=>!LINK[i.id]&&!catOf(i.id)).map(i=>i.id);
const FRESH=new Set; // items following something newer than this list; search #new in the studio to see them
function stalls(real){const has=real&&new Set(real),taken=new Set(Object.values(LINK)),ids=Object.keys(LINK).filter(k=>!has||has.has(LINK[k]));if(has)[...has].filter(n=>!taken.has(n)).sort((a,b)=>a-b).forEach((n,i)=>{if(SPARE[i]){FRESH.add(SPARE[i]);LINK[SPARE[i]]=n;ids.push(SPARE[i])}});ITEMS.length=0;ITEMS.push(...ids.map(k=>ITEM[k]))}
stalls();
