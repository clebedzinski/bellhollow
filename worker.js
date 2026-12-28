// READS MODELS AWAY FROM THE PAGE, so the hall keeps moving while a big theme loads. It borrows the same reader the page uses.
self.HI={list:[]};const v=self.location.search;importScripts('engine.js'+v,'glb.js'+v);
const small=q=>createImageBitmap(new Blob([q.b],{type:q.type}),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(q.m<1?{resizeWidth:Math.max(1,Math.round(q.w*q.m)),resizeHeight:Math.max(1,Math.round(q.h*q.m)),resizeQuality:'high'}:{})});
onmessage=async({data:{n,blob,kind,side,heavy}})=>{if(heavy){let r=null;try{r=Glb.ease(heavy)}catch{}const l=[r?.mid,r?.low].filter(Boolean);return postMessage({eased:r||{}},l.flatMap(q=>[q.v,q.i.buffer]))}try{const M=Glb.parse(await blob.arrayBuffer(),kind);for(let i=0;i<M.files.length;i++){const q=M.files[i];q.m=Math.min(1,side/Math.max(q.w,q.h));try{M.img[i]=await small(q)}catch{throw new Glb.Bad('one of its pictures is damaged')}}M.files=[];
 postMessage({n,M},[M.v,M.i.buffer,...(M.low?[M.low.v,M.low.i.buffer]:[]),...M.img])}catch(e){postMessage({n,err:e instanceof Glb.Bad?e.message:'the file is damaged'})}};
postMessage({up:1});
