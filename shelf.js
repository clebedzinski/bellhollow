// THEME SHELF: where themes live on this device. Each theme is its own record in the browser's database (IndexedDB),
// so there is room for lots of painted pictures, and saving one theme never touches the others.
// Themes saved by older versions (one lump in localStorage) are moved over once, checked, and only then removed from there.
const Shelf=(()=>{const OLD='bellhollow-themes',written=new Map;let db=null,loaded=false;
const got=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}),theme=t=>t&&typeof t==='object'&&!Array.isArray(t);
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('bellhollow',2);r.onupgradeneeded=()=>{for(const n of['themes','about','files'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)};r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'));r.onsuccess=()=>{const d=db=r.result;d.onversionchange=()=>d.close();d.onclose=()=>{if(db===d)db=null};ok(d)}});
async function all(){const t=db.transaction(['themes','about']),s=t.objectStore('themes'),[ids,themes,about]=await Promise.all([got(s.getAllKeys()),got(s.getAll()),got(t.objectStore('about').get('now'))]),by=Object.fromEntries(ids.map((k,i)=>[k,themes[i]])),list={};
 for(const k of[...(about?.order||[]),...ids])if(theme(by[k]))list[k]=by[k];return{about,L:{active:about?.active||'clocktower',saved:about?.saved||0,list}}}
// one go: either everything in it is saved, or nothing is
function write(L){return new Promise(ok=>{const t=db.transaction(['themes','about'],'readwrite'),s=t.objectStore('themes'),fresh=[],gone=[...written.keys()].filter(k=>!L.list[k]);t.oncomplete=()=>{for(const[k,j]of fresh)written.set(k,j);for(const k of gone)written.delete(k);ok(true)};t.onabort=()=>ok(false);
 for(const k in L.list){const j=JSON.stringify(L.list[k]);if(written.get(k)!==j){s.put(JSON.parse(j),k);fresh.push([k,j])}}for(const k of gone)s.delete(k);t.objectStore('about').put({active:L.active,saved:L.saved,order:Object.keys(L.list)},'now');
 t.commit?.()})}   // finished right away, even if the app is closed this very moment
// models and pictures sit in their own drawer, each once, however many themes use it. Anything no saved theme mentions is thrown out
let held=0;const REF=/"(?:img|glb|nrm|glbf|lod|lodf)":"([0-9a-f]{32})"/g;
function tidy(){return new Promise(ok=>{const t=db.transaction(['themes','files','about'],'readwrite'),f=t.objectStore('files'),o=t.objectStore('about'),a=t.objectStore('themes').getAll(),c=o.getAllKeys(),b=f.getAllKeys();t.oncomplete=()=>ok(true);t.onabort=()=>ok(false);b.onsuccess=()=>{if(!b.result.length&&c.result.length<2)return;const used=new Set;for(const m of JSON.stringify(a.result).matchAll(REF))used.add(m[1]);for(const k of c.result)if(String(k).startsWith('shot:')&&!used.has(String(k).slice(5,37)))o.delete(k);for(const k of b.result)if(!used.has(k))f.delete(k)}})}
const lump=()=>{try{const o=JSON.parse(localStorage.getItem(OLD));return o&&theme(o.list)?{active:String(o.active||'clocktower'),saved:+o.saved||0,list:Object.fromEntries(Object.entries(o.list).filter(e=>theme(e[1])))}:null}catch{return null}},drop=()=>{try{localStorage.removeItem(OLD)}catch{}};
async function load(){const old=lump();try{await open();const{about,L}=await all();for(const k in L.list)written.set(k,JSON.stringify(L.list[k]));if(!old)return about?L:null;
  if(about&&old.saved<=about.saved){drop();return L}
  const both={active:old.active,saved:Math.max(old.saved,1),list:{...L.list,...old.list}};if(await write(both)){const back=(await all()).L;if(Object.keys(both.list).every(k=>JSON.stringify(back.list[k])===JSON.stringify(both.list[k])))drop()}return both}catch{return old}}
const show=()=>document.documentElement.classList.remove('hold');setTimeout(show,1500);
const ready=load().catch(()=>null).then(L=>{loaded=true;if(db)setTimeout(()=>Shelf.tidy(),4000);return L});
return{ready,show,
 async files(ids){const o=new Map;if(!loaded)await ready;try{if(!db)await open();const s=db.transaction('files').objectStore('files'),l=await Promise.all(ids.map(k=>got(s.get(k))));ids.forEach((k,i)=>{if(l[i])o.set(k,l[i])})}catch{}return o},
 async keep(files){held=Date.now();if(!files.size)return true;if(!loaded)await ready;try{if(!db)await open();return await new Promise(ok=>{const t=db.transaction('files','readwrite'),s=t.objectStore('files');t.oncomplete=()=>ok(true);t.onabort=()=>ok(false);for(const[k,b]of files)s.put(b,k);t.commit?.()})}catch{return false}},
 async shots(keys){const o=new Map;if(!loaded)await ready;try{if(!db)await open();const s=db.transaction('about').objectStore('about'),l=await Promise.all(keys.map(k=>got(s.get('shot:'+k))));keys.forEach((k,i)=>{if(typeof l[i]==='string')o.set(k,l[i])})}catch{}return o},shot(k,u){try{db?.transaction('about','readwrite').objectStore('about').put(u,'shot:'+k)}catch{}},
 tidy:now=>db&&(now===true||Date.now()-held>6e4)?tidy().catch(()=>false):Promise.resolve(false),
 // "now" hands over the themes as they are at that moment. Answers true once they are really on the device
 async put(now){if(!loaded)await ready;for(let i=0;i<2;i++)try{if(!db)await open();return await write(now())}catch{db=null}return false}}})();
