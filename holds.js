// HOW PEOPLE HOLD THINGS. A theme's 3D model may say how it is held ("hold"), where the second hand closes on it ("grip2"),
// an extra tilt ("holdAngle") and where it goes when nobody needs it ("rest"). Arms bend to suit, elbows and all.
// Everyone stands relaxed with their arms down. The raised pose is for the moment a weapon is readied, and for the studio.
const Holds=(()=>{const{T,S,RX,RY,RZ,mul,all,at,I,norm,cross,dot}=E3;
const NAMES=['one_hand','two_hand','polearm','bow','staff','shield','dual','whip','dagger','fist','crossbow','thrown','heavy','upright','orb'],LABEL={one_hand:'One hand',two_hand:'Two hands',polearm:'Spear, two hands',bow:'Bow',staff:'Staff',shield:'Shield, on the forearm',dual:'One in each hand',whip:'Whip',dagger:'Dagger, low and reversed',fist:'On both fists',crossbow:'Crossbow',thrown:'Thrown, at the shoulder',heavy:'Heavy, on the shoulder',upright:'Tall, upright in two hands',orb:'In the left palm'},RESTL={side:'Down at the side',shoulder:'On the shoulder',back:'On the back',belt:'At the belt'};
const PAIR=/^(two_hand|polearm|bow|heavy|upright|crossbow)$/,BOTH=/^(two_hand|polearm|bow|dual|fist|heavy|upright|orb)$/,TWIN=/^(dual|fist)$/,PLANT=/^(staff|polearm|upright)$/,SIZE=.32,GRIP=[0,.02,.06],EASE=.28,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,D=Math.PI/180;
// where the second hand goes when a model does not say, in slot space
function grip2(h,q){if(q.e.grip2)return q.e.grip2;const lo=q.box[0][1],hi=q.box[1][1];return h==='crossbow'?null:h==='bow'?[0,0,-1]:h==='polearm'||h==='upright'?[0,Math.max(.4,Math.min(1,hi-.2)),0]:lo<-.3?[0,Math.max(-.5,lo+.1),0]:[0,.5,0]}
// how the built-in goods hang from a relaxed hand: how far they reach above the grip, and what to do with them
const OWN={bloom:['carry',.5],parasol:['carry',1.2],kite:['carry',.9],candle:['carry',.4],cane:['plant',.57,-.62],lantern:['hang',.05],bell:['hang',.1],basket:['hang',.05],fiddle:['down',.5],ladle:['down',.8],drum:['hang',.1]};
// what somebody wearing this is doing with their hands. old: the theme asks for the arms of before, held out in front
function of(g,old){const w=g.held,r=w?.r,h=r?.e.hold,oh=g.off?.r?.e.hold,off=oh==='shield'||oh==='orb'?oh:'';let main=h||'one_hand';if(main==='orb'||g.off&&(BOTH.test(main)||main==='shield'))main='one_hand';if(old&&main==='one_hand'&&!off&&!r?.e.holdAngle)return null;
 const g2=PAIR.test(main)?grip2(main,r):null,over=main==='whip'&&r.box[1][1]>-r.box[0][1],own=OWN[w?.f]||['down',.5],lo=r?r.box[0][1]*SIZE:own[2]||-.1,hi=r?r.box[1][1]*SIZE:own[1],a=r?.e.holdAngle;
 const way=!w?'':!r?own[0]:PLANT.test(main)||w.f==='cane'&&main==='one_hand'&&hi-lo>.7?'plant':main==='bow'||main==='crossbow'||main==='whip'||main==='shield'?main:main==='fist'?'fist':-lo>hi*1.25?'hang':'down';
 const tall=g.off?.r?g.off.r.box[0][1]*.28:0,H={main,off,g2,over,old:!!old,has:!!w,solid:!!g.off?.r,way,lo,hi,tall,big:/^(two_hand|polearm|heavy|upright)$/.test(main)||hi>1.05,rest:r?.e.rest||(main==='heavy'?'shoulder':'side'),turn:a?qOf(all(RY(a[1]*D),RX(a[0]*D),RZ(a[2]*D))):null};H.key=JSON.stringify([w?.id,main,off,g2,H.rest,a,way]);return H}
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
const by=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],other=([x,y,z,w])=>[x,-y,-z,w];
// ---- every hold, as where the weapon is and which way it points. Sizes follow the character's own arms and shoulders
// c: sh and hd (shoulder; resting hand from there), el (resting elbow from there), body [half width, depth], w walking, s stride, br breath, la ra (arms with nothing to do), up (weapon upright), spot (resting place on the shield arm)
function aim(H,c,mode,held,worn,ready){const X=c.sh[0],Y=c.sh[1],a=c.el,b=sub(c.hd,c.el),L=len(a)+len(b),{w,s,br}=c,bob=br*.8+Math.abs(s)*w*.012,o={tw:0,R:null,L:null,q:c.up,c:[0,0,0],drop:c.drop,side:1,q2:null,at2:null,c2:c.g0};
 const sho=(k,t)=>spin(qOf(RY(t)),[k*X,Y,c.sh[2]]),room=p=>{const[rx,rz]=c.body,k=Math.hypot(p[0]/(rx+.06),p[2]/(rz+.075));return k<1&&k>.001?[p[0]/k,p[1],p[2]/k]:p},near=(p,m,r)=>{const d=sub(p,m),l=len(d);return l>r?add(m,d,r/l):p};
 const main=!H?'one_hand':mode==='b'||mode==='r'&&H.main!=='bow'&&H.main!=='shield'?'one_hand':H.main,turned=q=>H?.turn?by(q,H.turn):q;
 const one=(k,p,pole)=>arm(sho(k,o.tw),p,pole,k>0?a:flip(a),k>0?b:flip(b)),hand=(k,q)=>{const f=k>0?v=>v:flip;return add(add(sho(k,o.tw),spin(q[0],f(a))),spin(q[1],f(b)))},elbow=(k,q)=>add(sho(k,o.tw),spin(q[0],k>0?a:flip(a)));
 const twin=()=>{o.q2=other(o.q);o.kind='dual';o.c2=GRIP};
 // arms down, a little bent, swinging opposite the legs. amp: how far, bend: how much elbow
 const loose=(k,amp=.72,bend=.2,out=.09)=>{const u=all(RX(k*s*w*amp+.03),RZ(k*(out+br)));return[qOf(u),qOf(mul(u,RX(-bend-w*.26*Math.max(0,-k*s)*(amp/.72))))]};
 const old=H?.old!==false,raised=old||ready;
 if(!raised)return calmly();
 if(PAIR.test(main)&&(main!=='crossbow'||H.g2)){const bow=main==='bow',side=bow?-1:1;let p,polA,polB;
  if(main==='two_hand'){o.tw=.16;p=[X*.25,Y-.36*L,.72*L];o.q=upright([.56,.8,.3+s*w*.05]);polA=[.75,-.6,-.2];polB=[-.75,-.6,-.2]}
  if(main==='polearm'){o.tw=.62*(1-w*.35);p=[X*1.15,Y-.72*L,.05];o.q=upright([-.44,.5+s*w*.04,.72]);polA=[.7,-.1,-.8];polB=[-.6,-.75,.1]}
  if(bow){o.tw=(mode?.25:.62)*(1-w*.35);p=[-X*.35,Y-.12*L,1.15*L];o.q=qOf(all(RY(-.42),RZ(.1+s*w*.03)));polA=[-.6,-.75,.1];polB=[.8,.05,-.6]}
  if(main==='heavy'){o.tw=.34;p=[X*.8,Y-.34*L,.66*L];o.q=upright(sub([X*1.12,Y+.2+bob,-.1],p),[1,0,.2]);polA=[.8,-.6,-.1];polB=[-.6,-.8,.1]}
  if(main==='upright'){o.tw=.5*(1-w*.35);p=[X*1.1,Y-.86*L,.6*L];o.q=upright([.05,1,.02+s*w*.03]);polA=[.8,-.3,-.6];polB=[-.7,-.7,.1]}
  if(main==='crossbow'){o.tw=.22;p=[X*.35,Y-.3*L,.62*L];o.q=upright([0,1,0],[-.1,.02,1]);polA=[.8,-.6,-.2];polB=[-.7,-.7,.1]}
  o.q=turned(o.q);p=add(p,[0,bob,0]);const g=spin(o.q,H.g2.map(v=>v*SIZE)),A=sho(side,o.tw),B=sho(-side,o.tw),r=L*.985;
  if(mode&&bow)p=near(p,A,r);else for(let i=0,out=1;i<40;i++){const was=p;if(out){p=room(p);p=add(room(add(p,g)),g,-1)}p=add(near(add(p,g),B,r),g,-1);p=near(p,A,r);if(!out&&len(sub(add(p,g),B))<L*.999)break;if(out&&(i>18||len(sub(p,was))<3e-4))out=0}
  // still out of reach? The second hand slides along towards the first until it can close
  let k=1;while(k>0&&len(sub(add(p,g,k),B))>L*.9995)k-=.02;o.c=GRIP;o.drop=0;o.side=side;const m=one(side,p,polA),n=mode&&bow?null:one(-side,add(p,g,Math.max(0,k)),polB);if(side>0){o.R=m;o.L=n}else{o.L=m;o.R=n}}
 else if(main==='staff'){o.q=turned(upright([.05,1,.03+s*w*.09]));o.c=GRIP;o.drop=0;o.R=one(1,[X+.17,Y-.52*L+bob,.36*L+s*w*.05],[.45,-.35,-.8])}
 else if(main==='whip'){const k=H.over?-1:1;o.q=turned(upright([.1*-k,k,(.14+s*w*.12)*-k]));o.c=GRIP;o.drop=0;o.R=one(1,[X+.15,Y-.9*L+br,.22*L+s*w*.12],[.5,-.1,-.85])}
 else if(main==='dual'){o.q=turned(upright([.24,1,.2+s*w*.05]));o.c=GRIP;o.drop=0;const p=[X*1.22,Y-.5*L+bob,.72*L];o.R=one(1,p,[.7,-.6,-.4]);o.L=one(-1,flip(p),[-.7,-.6,-.4]);twin()}
 else if(main==='fist'){o.c=GRIP;o.drop=0;const R=[X*.86,Y-.2*L+bob,.74*L],q=[-X*.72,Y-.34*L+bob,.86*L];o.R=one(1,R,[.7,-.7,-.1]);o.L=one(-1,q,[-.7,-.7,-.1]);const f=k=>upright(sub(hand(k,k>0?o.R:o.L),elbow(k,k>0?o.R:o.L)),[k*.5,1,-.4]);o.q=turned(f(1));twin();o.q2=other(turned(other(f(-1))))}
 else if(main==='dagger'){o.q=turned(upright([.02,-.74,.67+s*w*.05],[.55,.6,.6]));o.c=GRIP;o.drop=0;o.R=one(1,[X*1.12,Y-.7*L+bob,.56*L],[.75,-.2,-.7])}
 else if(main==='thrown'){o.q=turned(upright([.12,.9,-.42]));o.c=GRIP;o.drop=0;o.R=one(1,[X+.2,Y+.06+bob,.16*L],[.55,-.75,-.4])}
 else if(main==='crossbow'){o.q=turned(upright([0,1,0],[-.14,.02,1]));o.c=GRIP;o.drop=0;o.R=one(1,[X*.72,Y-.16*L+bob,.93*L],[.7,-.7,-.1])}
 // on the forearm, facing out; or in the open palm
 const guard=()=>{const p=[-X*.62,Y-.44*L+bob,.76*L];o.L=one(-1,p,[-.95,-.3,.05]);const m=sho(-1,o.tw),e=add(m,spin(o.L[0],flip(a))),h=add(e,spin(o.L[1],flip(b))),n=norm([-.42,.06,1]);return[upright([.03,1,-.04],n),add(mix(e,h,.62),n,.085)]};
 function palm(p){o.L=one(-1,p,[-.8,-.6,-.3]);o.q2=upright([-.04,1,0]);o.at2=add(hand(-1,o.L),[0,.07-H.tall,0]);o.c2=c.g0;o.kind='spot'}
 if(main==='shield'){const[q,p]=guard();o.q=turned(q);o.c=GRIP;o.drop=0;o.side=-1;o.at=p}
 if(H?.off==='shield'&&mode!=='b'){const[q,p]=guard();o.q2=q;o.at2=p;o.kind='spot'}if(H?.off==='orb'&&mode!=='b')palm([-X*.95,Y-.3*L+bob,.68*L]);
 if(main==='one_hand'&&held&&H?.turn&&!mode){o.q=turned(o.q);o.c=GRIP}
 // arms with nothing to do keep on as they always have
 if(!o.R)o.R=!old&&!mode&&!(main==='one_hand'&&held)?loose(1):[c.ra(main==='one_hand'&&held,mode),0];if(!o.R[1])o.R=[qOf(o.R[0]),qOf(o.R[0])];if(!o.L)o.L=!old&&mode!=='b'&&!worn?loose(-1):[c.la(worn,mode),0];if(!o.L[1])o.L=[qOf(o.L[0]),qOf(o.L[0])];
 return o;
 // ---- at ease: nothing is raised, and things hang, lean, stand on the floor or stay sheathed
 function calmly(){const way=H.way,rest=H.has?H.rest:'side',heavy=H.big?.16:.4;let R=null,Lf=null;const busy=mode==='b'||mode==='r'&&!/^(bow|shield)$/.test(way);o.c=GRIP;o.drop=0;
  const lean=(reach,k=1)=>Math.max(.3,Math.min(1.25,Math.acos(Math.max(0,Math.min(1,(hand(k,k>0?R:Lf)[1]-.05)/Math.max(.05,reach))))));
  if(!H.has);else if(rest==='back'){const z=-c.body[1]-.13-(c.cape?.16:0),d=norm([-.52,-.84,-.04]),up=H.hi>-H.lo,q=upright(d.map(v=>up?v:-v),[0,0,-1]);o.q=q;o.at=[X*(up?.72:-.5),Y+(up?.1:-.45)+bob,z];if(H.main==='bow'||way==='plant')o.at=add([0,Y-.2+bob,z],d,-(H.hi+H.lo)/2);if(TWIN.test(H.main)){twin();o.at2=flip(o.at);o.at2[2]-=.04}}
  else if(rest==='belt'){const d=[-.12,-.86,-.5+s*w*.04];o.q=upright(d,[-1,0,0]);o.at=[-c.body[0]-.07,Y-.36+bob*.5,.1];if(TWIN.test(H.main)){twin();o.at2=flip(o.at)}}
  else if(busy){// waving, eating, dancing: it comes along in the hand, upright
   o.c=[0,0,0];o.drop=c.drop;o.side=way==='bow'||way==='shield'?-1:1;if(H.main==='dual'||H.main==='fist')twin()}
  else if(rest==='shoulder'){const p=[X*1.02,Y-.4*L+bob,.56*L+s*w*.02];R=one(1,p,[.8,-.6,-.2]);o.q=turned(upright(sub([X*1.2,Y+.17+bob,-.06],p),[1,0,.2]))}
  else if(way==='plant'){// the hand slides along the shaft until its foot is on the floor
   R=one(1,[X+.15,Y-.7*L+bob*.5,.4*L+s*w*.05],[.45,-.3,-.85]);const h=hand(1,R),lift=w*Math.max(0,s)*.05,slide=Math.max(H.lo+.1,Math.min(H.hi-.12,h[1]+H.lo-lift-.005));o.q=upright([.03,1,.02+s*w*.07]);o.c=[0,.02+slide,.06]}
  else if(way==='carry'){R=one(1,[X+.19,Y-.42*L+bob,.4*L],[.5,-.7,-.5]);o.q=turned(upright([.36,1,-.06]))}
  else if(way==='hang'||way==='whip'){R=loose(1,.36,.18,.17);const k=H.over?-1:1;o.q=turned(upright([.08*-k,k,(.06+s*w*.16)*-k]))}
  else if(way==='bow'){Lf=loose(-1,.26,.2,.16);const t=Math.max(.08,Math.min(1.1,Math.acos(Math.max(0,Math.min(1,(hand(-1,Lf)[1]-.05)/Math.max(.05,-H.lo))))));o.q=turned(upright([-.06,Math.cos(t),Math.sin(t)-s*w*.05],[-.25,0,1]));o.side=-1}
  else if(way==='crossbow'){R=loose(1,.3,.24,.14);o.q=turned(upright([0,.42,.9+s*w*.06],[0,-.9,.42]))}
  else if(way==='shield'){Lf=loose(-1,.3,.24,.16);const e=elbow(-1,Lf),h=hand(-1,Lf),n=norm([-1,.02,.16]);o.q=turned(upright([0,1,.05],n));o.at=add(mix(e,h,.7),n,.09);o.side=-1}
  else if(way==='fist'){R=loose(1,.55,.24,.12);Lf=loose(-1,.55,.24,.12);const f=k=>upright(sub(hand(k,k>0?R:Lf),elbow(k,k>0?R:Lf)),[k,0,.1]);o.q=turned(f(1));twin();o.q2=other(turned(other(f(-1))))}
  else{R=loose(1,heavy,.18,.13);const t=lean(H.hi)-s*w*heavy*.5;o.q=turned(upright([.07,-Math.cos(t),Math.sin(t)],[1,0,0]));if(H.main==='dual'){Lf=loose(-1,heavy,.18,.13);twin()}}
  if(mode==='b');else if(H.off==='orb'){palm([-X*1.1,Y-.56*L+bob,.56*L])}
  else if(worn&&H.solid){Lf=loose(-1,.3,.24,.16);const e=elbow(-1,Lf),h=hand(-1,Lf),n=norm([-1,.02,.16]);o.q2=upright([0,1,.05],n);o.at2=add(mix(e,h,.7),n,.09);o.at2[1]=Math.max(o.at2[1],.05-H.tall);o.kind='spot'}
  else if(worn)Lf=loose(-1,.3,.2,.14);
  const act=f=>{const q=qOf(f(false));return[q,q]};o.R=mode?act(c.ra):R||loose(1);o.L=mode==='b'?act(c.la):o.L||Lf||loose(-1);return o}}
// where the hands really are once the elbows are set, and the shield if it hangs from the upper arm
function settle(o,c){const t=qOf(RY(o.tw));for(const[n,k]of[['R',1],['L',-1]]){const f=k>0?v=>v:flip,m=spin(t,f(c.sh)),e=add(m,spin(o[n][0],f(c.el)));o['s'+n]=m;o['e'+n]=e;o['h'+n]=add(e,spin(o[n][1],f(sub(add(c.hd,[0,-o.drop,0]),c.el))))}if(o.kind==='dual'&&!o.at2)o.at2=o.hL;if(!o.q2)o.q2=o.L[0];if(!o.at2)o.at2=add(o.sL,spin(o.L[0],c.spot));o.p7=o.p7||o.at||(o.side>0?o.hR:o.hL);return o}
const MODE={jump:'b',flip:'b',up:'b',wave:'r',eat:'r',work:'r'};
// p.arms remembers what each person was last doing, so a change of hold is eased into. Answers null when the plain pose will do
function pose(p,t,make){const st=p.arms||(p.arms={key:null}),H=p.hold||null,mode=MODE[p.act]||'',ready=!!p.ready,key=[!!p.held,!!p.off,H?H.key+mode+ready:''].join();if(!H&&!st.from&&st.key===key)return null;const c=make();
 if(st.key!==key){const was=st.key;if(was!=null&&!calm){st.from=st.last&&st.live?st.last:settle(aim(null,c,mode,st.held,st.worn),c);st.same=st.H&&H&&st.H.key===H.key;st.t0=t}st.key=key}st.held=p.held;st.worn=p.off;st.H=H;
 let k=st.from?Math.max(0,(t-st.t0)/EASE):1;if(k>=1||k<0){st.from=null;k=1}if(!H&&!st.from){st.live=false;return null}
 let o=settle(aim(H,c,mode,p.held,p.off,ready),c);if(k<1){k=k*k*(3-2*k);const f=st.from,go=st.same&&(f.at||o.at),n={...o,tw:f.tw+(o.tw-f.tw)*k,R:[0,1].map(i=>slerp(f.R[i],o.R[i],k)),L:[0,1].map(i=>slerp(f.L[i],o.L[i],k)),q:slerp(f.q,o.q,k),c:mix(f.c,o.c,k),drop:f.drop+(o.drop-f.drop)*k,q2:slerp(f.q2,o.q2,k),at2:mix(f.at2,o.at2,k),p7:go?mix(f.p7,o.p7,k):o.at,kind:o.kind||(f.kind==='spot'?'spot':'')};o=settle(n,c)}
 st.live=true;st.last=o;o.easing=k<1;return o}
const unturn=m=>{const[x,y,z,w]=qOf(m);return[-x,-y,-z,w]};
return{NAMES,LABEL,RESTL,PAIR,of,grip2,pose,unturn,arm,mOf,GRIP,SIZE}})();
