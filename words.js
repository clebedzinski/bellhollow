// WORDS: every phrase in the app can be rewritten by a theme. Phrases are matched as they reach the screen,
// {1}, {2} and so on stand for the parts that change, like prices and names.
const Words=(()=>{let rules=new Map,pats=[],swaps=[],live=false,mo=null;const SKIP='#log,#bubs,[data-raw],#credit,script,style,textarea',re=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),ATTR=['placeholder','aria-label'];
const swap=s=>{for(const[r,to]of swaps)s=s.replace(r,m=>m===m.toUpperCase()&&m.length>1?to.toUpperCase():m[0]===m[0].toUpperCase()?to[0].toUpperCase()+to.slice(1):to);return s};
function tx(s){const t=s.trim();if(!t||!live)return s;let r=rules.get(t);if(r==null)for(const[x,o]of pats){const m=t.match(x);if(m){r=o.replace(/\{(\d)\}/g,(_,i)=>m[i]??'');break}}return s.replace(t,()=>swap(r??t))}
const skip=n=>!n.parentElement||n.parentElement.closest(SKIP);
function one(n){if(skip(n))return;const o=n.__v!==undefined&&n.nodeValue===n.__v?n.__o:n.nodeValue,v=tx(o);n.__o=o;n.__v=v;if(n.nodeValue!==v)n.nodeValue=v}
function attrs(e){if(e.closest(SKIP))return;for(const a of ATTR)if(e.hasAttribute(a)){const k='__'+a,c=e.getAttribute(a),o=e[k]&&e[k][1]===c?e[k][0]:c,v=tx(o);e[k]=[o,v];if(v!==c)e.setAttribute(a,v)}}
function walk(r){if(r.nodeType===3)return one(r);if(r.nodeType!==1)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n=r;do{if(n.nodeType===3)one(n);else attrs(n)}while(n=w.nextNode())}
function wear(words,sw){const had=live;rules=new Map;pats=[];for(const k in words||{}){if(!words[k])continue;if(/\{\d\}/.test(k))pats.push([new RegExp('^'+k.split(/\{\d\}/).map(re).join('([\\s\\S]*?)')+'$'),words[k]]);else rules.set(k,words[k])}pats.sort((a,b)=>b[0].source.length-a[0].source.length);swaps=(sw||[]).filter(p=>p[0]?.trim()&&p[1]?.trim()).map(([a,b])=>[new RegExp('(?<![\\p{L}\\p{N}])'+re(a.trim())+'(?![\\p{L}\\p{N}])','giu'),b.trim()]);live=!!(rules.size||pats.length||swaps.length);
 if(mo){mo.disconnect();mo=null}if(live||had)walk(document.body);document.title=tx('Bellhollow Night Market');if(live){mo=new MutationObserver(l=>{for(const m of l){if(m.type==='characterData'){if(m.target.nodeValue!==m.target.__v)one(m.target)}else for(const n of m.addedNodes)walk(n)}});mo.observe(document.body,{childList:true,subtree:true,characterData:true})}}
return{wear,tx,swap:s=>live?swap(s):s}})();
