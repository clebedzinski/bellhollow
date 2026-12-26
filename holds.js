// HOW PEOPLE HOLD THINGS. A theme's 3D model may say how it is held ("hold") and where the second hand closes on it ("grip2").
// Both arms are bent to suit, elbows and all, and people ease from one hold into the next. Models that say nothing are held as ever.
const Holds=(()=>{const{T,S,RY,RZ,mul,all,at,I,norm,cross,dot}=E3;
const NAMES=['one_hand','two_hand','polearm','bow','staff','shield','dual','whip'],LABEL={one_hand:'One hand',two_hand:'Two hands',polearm:'Spear, two hands',bow:'Bow',staff:'Staff',shield:'Shield, on the forearm',dual:'One in each hand',whip:'Whip'};
const PAIR=/^(two_hand|polearm|bow)$/,BOTH=/^(two_hand|polearm|bow|dual)$/,SIZE=.32,GRIP=[0,.02,.06],EASE=.28,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// where the second hand goes when a model does not say, in slot space
function grip2(h,q){if(q.e.grip2)return q.e.grip2;const lo=q.box[0][1],hi=q.box[1][1];return h==='bow'?[0,0,-1]:h==='polearm'?[0,Math.max(.4,Math.min(1,hi-.2)),0]:lo<-.3?[0,Math.max(-.5,lo+.1),0]:[0,.5,0]}
// what somebody wearing this is doing with their hands. Nothing at all when every model is held the usual way
function of(g){const w=g.held?.r,h=w?.e.hold,off=g.off?.r?.e.hold==='shield';let main=h||'one_hand';if(g.off&&(BOTH.test(main)||main==='shield'))main='one_hand';if(main==='one_hand'&&!off)return null;
 const g2=PAIR.test(main)?grip2(main,w):null,over=main==='whip'&&w.box[1][1]>-w.box[0][1];return{main,off,g2,over,key:[main,off,g2,over].join()}}
// ---- turning
const qOf=m=>{const a=m[0],b=m[5],c=m[10],t=a+b+c;let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[6]-m[9])/s,(m[8]-m[2])/s,(m[1]-m[4])/s,s/4]}else if(a>b&&a>c){const s=Math.sqrt(1+a-b-c)*2;q=[s/4,(m[4]+m[1])/s,(m[8]+m[2])/s,(m[6]-m[9])/s]}else if(b>c){const s=Math.sqrt(1+b-a-c)*2;q=[(m[4]+m[1])/s,s/4,(m[9]+m[6])/s,(m[8]-m[2])/s]}else{const s=Math.sqrt(1+c-a-b)*2;q=[(m[8]+m[2])/s,(m[9]+m[6])/s,s/4,(m[1]-m[4])/s]}const l=Math.hypot(...q)||1;return q.map(v=>v/l)};
const mOf=([x,y,z,w])=>[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,0,0,0,1];
function slerp(a,b,k){let d=a.reduce((t,v,i)=>t+v*b[i],0),s=1;if(d<0){d=-d;s=-1}let u=1-k,v=k;if(d<.9995){const o=Math.acos(d),n=Math.sin(o);u=Math.sin(u*o)/n;v=Math.sin(v*o)/n}const q=a.map((x,i)=>x*u+b[i]*v*s),l=Math.hypot(...q)||1;return q.map(x=>x/l)}
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),len=v=>Math.hypot(...v),spin=(q,v)=>at(mOf(q),v,0).slice(0,3),flip=v=>[-v[0],v[1],v[2]];
// a frame whose up is d and whose front is as near f as it can be
const upright=(d,f=[0,0,1])=>{const y=norm(d),z=norm(add(f,y,-dot(f,y))),x=cross(y,z);return qOf([...x,0,...y,0,...z,0,0,0,0,1])};
// ---- two bones: shoulder to elbow to hand. a and b are the resting arm, pole is the way the elbow points
function arm(sh,hand,pole,a,b){const la=len(a),lb=len(b),d=sub(hand,sh),far=Math.max(Math.abs(la-lb)+.004,Math.min(len(d),(la+lb)*.9995)),u=norm(d),n=norm(cross(u,pole)),p=cross(n,u),c=(la*la+far*far-lb*lb)/(2*far),h=Math.sqrt(Math.max(0,la*la-c*c)),e=u.map((v,i)=>v*c+p[i]*h),f=u.map((v,i)=>v*far-e[i]);
 const turn=(r,to)=>{const fr=(y,x)=>{y=norm(y);x=norm(add(x,y,-dot(x,y)));const z=cross(x,y);return[...x,0,...y,0,...z,0,0,0,0,1]},A=fr(r,[1,0,0]),B=fr(to,n),o=I();for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[j*4+i]=[0,1,2].reduce((t,k)=>t+B[k*4+i]*A[k*4+j],0);return qOf(o)};return[turn(a,e),turn(b,f)]}
// ---- every hold, as where the weapon is and which way it points. Sizes follow the character's own arms and shoulders
// c: sh and hd (shoulder; resting hand from there), el (resting elbow from there), body [half width, depth], w walking, s stride, br breath, la ra (arms with nothing to do), up (weapon upright), spot (resting place on the shield arm)
function aim(H,c,mode,held,worn){const X=c.sh[0],Y=c.sh[1],a=c.el,b=sub(c.hd,c.el),L=len(a)+len(b),{w,s,br}=c,bob=br*.8+Math.abs(s)*w*.012,o={tw:0,R:null,L:null,q:c.up,c:[0,0,0],drop:c.drop,side:1,q2:null,at2:null};
 const sho=(k,t)=>spin(qOf(RY(t)),[k*X,Y,c.sh[2]]),room=p=>{const[rx,rz]=c.body,k=Math.hypot(p[0]/(rx+.06),p[2]/(rz+.075));return k<1&&k>.001?[p[0]/k,p[1],p[2]/k]:p},near=(p,m,r)=>{const d=sub(p,m),l=len(d);return l>r?add(m,d,r/l):p};
 let main=H?.main||'one_hand';if(mode==='b'||mode==='r'&&main!=='bow'&&main!=='shield')main='one_hand';
 const one=(k,p,pole)=>arm(sho(k,o.tw),p,pole,k>0?a:flip(a),k>0?b:flip(b));
 if(main==='two_hand'||main==='polearm'||main==='bow'){const bow=main==='bow',side=bow?-1:1;let p,d,polA,polB;
  if(main==='two_hand'){o.tw=.16;p=[X*.25,Y-.36*L,.72*L];o.q=upright([.56,.8,.3+s*w*.05]);polA=[.75,-.6,-.2];polB=[-.75,-.6,-.2]}
  if(main==='polearm'){o.tw=.62*(1-w*.35);p=[X*1.15,Y-.72*L,.05];o.q=upright([-.44,.5+s*w*.04,.72]);polA=[.7,-.1,-.8];polB=[-.6,-.75,.1]}
  if(bow){o.tw=(mode?.25:.62)*(1-w*.35);p=[-X*.35,Y-.12*L,1.15*L];o.q=qOf(all(RY(-.42),RZ(.1+s*w*.03)));polA=[-.6,-.75,.1];polB=[.8,.05,-.6]}
  p=add(p,[0,bob,0]);const g=spin(o.q,H.g2.map(v=>v*SIZE)),A=sho(side,o.tw),B=sho(-side,o.tw),r=L*.985;
  if(mode&&bow)p=near(p,A,r);else for(let i=0,out=1;i<40;i++){const was=p;if(out){p=room(p);p=add(room(add(p,g)),g,-1)}p=add(near(add(p,g),B,r),g,-1);p=near(p,A,r);if(!out&&len(sub(add(p,g),B))<L*.999)break;if(out&&(i>18||len(sub(p,was))<3e-4))out=0}
  // still out of reach? The second hand slides along towards the first until it can close
  let k=1;while(k>0&&len(sub(add(p,g,k),B))>L*.9995)k-=.02;o.c=GRIP;o.drop=0;o.side=side;const m=one(side,p,polA),n=mode&&bow?null:one(-side,add(p,g,Math.max(0,k)),polB);if(side>0){o.R=m;o.L=n}else{o.L=m;o.R=n}}
 else if(main==='staff'){o.q=upright([.05,1,.03+s*w*.09]);o.c=GRIP;o.drop=0;o.R=one(1,[X+.17,Y-.52*L+bob,.36*L+s*w*.05],[.45,-.35,-.8])}
 else if(main==='whip'){const k=H.over?-1:1;o.q=upright([.1*-k,k,(.14+s*w*.12)*-k]);o.c=GRIP;o.drop=0;o.R=one(1,[X+.15,Y-.9*L+br,.22*L+s*w*.12],[.5,-.1,-.85])}
 else if(main==='dual'){o.q=upright([.24,1,.2+s*w*.05]);o.c=GRIP;o.drop=0;const p=[X*1.22,Y-.5*L+bob,.72*L];o.R=one(1,p,[.7,-.6,-.4]);o.L=one(-1,flip(p),[-.7,-.6,-.4]);const[x,y,z,v]=o.q;o.q2=[x,-y,-z,v];o.kind='dual'}
 // on the forearm, facing out
 const guard=()=>{const p=[-X*.62,Y-.44*L+bob,.76*L];o.L=one(-1,p,[-.95,-.3,.05]);const m=sho(-1,o.tw),e=add(m,spin(o.L[0],flip(a))),h=add(e,spin(o.L[1],flip(b))),n=norm([-.42,.06,1]);return[upright([.03,1,-.04],n),add(mix(e,h,.62),n,.085)]};
 if(main==='shield'){const[q,p]=guard();o.q=q;o.c=GRIP;o.drop=0;o.side=-1;o.at=p}
 if(H?.off&&mode!=='b'){const[q,p]=guard();o.q2=q;o.at2=p;o.kind='spot'}
 // arms with nothing to do keep on as they always have
 if(!o.R)o.R=[c.ra(main==='one_hand'&&held,mode),0];if(!o.R[1])o.R=[qOf(o.R[0]),qOf(o.R[0])];if(!o.L)o.L=[c.la(worn,mode),0];if(!o.L[1])o.L=[qOf(o.L[0]),qOf(o.L[0])];
 return o}
// where the hands really are once the elbows are set, and the shield if it hangs from the upper arm
function settle(o,c){const t=qOf(RY(o.tw));for(const[n,k]of[['R',1],['L',-1]]){const f=k>0?v=>v:flip,m=spin(t,f(c.sh)),e=add(m,spin(o[n][0],f(c.el)));o['s'+n]=m;o['e'+n]=e;o['h'+n]=add(e,spin(o[n][1],f(sub(add(c.hd,[0,-o.drop,0]),c.el))))}if(!o.q2)o.q2=o.L[0];if(!o.at2)o.at2=add(o.sL,spin(o.L[0],c.spot));return o}
const MODE={jump:'b',flip:'b',up:'b',wave:'r',eat:'r',work:'r'};
// p.arms remembers what each person was last doing, so a change of hold is eased into. Answers null when the plain pose will do
function pose(p,t,make){const st=p.arms||(p.arms={key:null}),H=p.hold||null,mode=MODE[p.act]||'',key=[!!p.held,!!p.off,H?H.key+mode:''].join();if(!H&&!st.from&&st.key===key)return null;const c=make();
 if(st.key!==key){const was=st.key;if(was!=null&&!calm){st.from=st.last&&st.live?st.last:settle(aim(null,c,mode,st.held,st.worn),c);st.t0=t}st.key=key}st.held=p.held;st.worn=p.off;
 let k=st.from?Math.max(0,(t-st.t0)/EASE):1;if(k>=1||k<0){st.from=null;k=1}if(!H&&!st.from){st.live=false;return null}
 let o=aim(H,c,mode,p.held,p.off);if(k<1){k=k*k*(3-2*k);const f=st.from,at=o.at;settle(o,c);const n={...o,tw:f.tw+(o.tw-f.tw)*k,R:[0,1].map(i=>slerp(f.R[i],o.R[i],k)),L:[0,1].map(i=>slerp(f.L[i],o.L[i],k)),q:slerp(f.q,o.q,k),c:mix(f.c,o.c,k),drop:f.drop+(o.drop-f.drop)*k,q2:slerp(f.q2,o.q2,k),at2:mix(f.at2,o.at2,k),at,kind:o.kind||(f.kind==='spot'?'spot':'')};o=settle(n,c)}else settle(o,c);
 st.live=true;st.last=o;o.easing=k<1;return o}
const unturn=m=>{const[x,y,z,w]=qOf(m);return[-x,-y,-z,w]};
return{NAMES,LABEL,PAIR,of,grip2,pose,unturn,arm,mOf,GRIP,SIZE}})();
