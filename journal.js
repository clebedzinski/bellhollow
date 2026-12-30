// THE JOURNAL: writes itself. Worth milestones in both directions, notable flips, days, chests, pets and firsts, each with a rating.
// Anything under 100 million scores zero out of ten, and it says so.
const makeJournal=G=>{const{nm,sh,full,now,ago,keep,draw,toast,bell,worth}=G,M=1e6,B=1e9,N=1e12,MAX=500;
// worth | out of ten | title | when you climb to it | when you drop back to it
const RANKS=[
[0,0,'Flat Broke','You own nothing. The moths left because there was nothing to eat.','All the way back to nothing. Impressive, in a way.'],
[1,0,'Pocket Lint','You have brass now. Technically. Under a lens.','Down to lint. The lint is embarrassed too.'],
[500,0,'Found It on the Floor','Somebody dropped this. Somebody poor.','This is what falls out of a real merchant when he sneezes.'],
[1e3,0,'Loose Change','Four figures. Pigeons have more.','You are back to counting coins by hand. It does not take long.'],
[2500,0,'Couch Cushion Tycoon','All of it came out of furniture.','Check the cushions again. You may need to.'],
[5e3,0,'Professional Borrower','You could almost buy a candle and still have lunch.','People have started crossing the hall when they see you.'],
[1e4,0,'Puddle Flipper','You bought low. You sold slightly less low.','Five figures again, and not the good five.'],
[25e3,0,'Rounding Error','A real merchant lost this much while you read this line.','Nobody noticed you fall. Nobody noticed you before, either.'],
[5e4,0,'Stall Sweeper','They let you hold the broom now.','Back on the broom.'],
[75e3,0,'Lunch Money','Enough to get robbed for.','Someone took your lunch money. It was you.'],
[1e5,0,'Six Figures, Zero Respect','Six figures! In the wrong currency of respect.','Six figures looks different from above.'],
[175e3,0,'Candle Stub Baron','Your empire burns for about ten minutes.','The empire has burned down.'],
[25e4,0,'Somebody\'s Nephew','People assume you are here with an adult.','The adult has gone home without you.'],
[4e5,0,'Nearly a Nuisance','You are now briefly in the way.','You are out of the way again.'],
[5e5,0,'Half a Nobody','Halfway to a million, which is halfway to nothing.','Lost the other half.'],
[75e4,0,'Discount Merchant','Slightly dented. Fifty percent off.','Marked down again.'],
[M,0,'Baby\'s First Million','Aw. Put it on the fridge.','Take it off the fridge.'],
[1.5*M,0,'Millionaire, Technically','You will bring it up at parties. Please don\'t.','You brought it up at a party. This is what happens.'],
[2.5*M,0,'Toll Fodder','The toll keeper knows your name. He is the only one.','The toll keeper has stopped waving.'],
[4*M,0,'Background Character','You add atmosphere to other people\'s trades.','You have been written out of the scene.'],
[5*M,0,'Deluxe Window Shopper','You can look at the expensive stall for longer now.','They have asked you to stop breathing on the glass.'],
[7.5*M,0,'Middle of the Queue','Not first. Not last. Not anything.','You lost your place in the queue.'],
[10*M,0,'Eight Figures of Nothing','Ten million. A rich man\'s bad afternoon.','That was somebody\'s bad afternoon. Yours.'],
[15*M,0,'Almost Interesting','Someone looked up when you walked in. It was a draft.','The draft had more presence.'],
[20*M,0,'Decent for a Tuesday','Fine. It is fine. Nobody is clapping.','Not even decent for a Monday.'],
[25*M,0,'Quarter of a Person','One quarter of the way to mattering.','You are now a smaller fraction.'],
[35*M,0,'All Talk','You have opinions about the market now. Nobody asked.','You have fewer opinions today.'],
[50*M,0,'Halfway to Somebody','Half of what it takes to be taken seriously. So, not seriously.','Half of somebody just became less of somebody.'],
[60*M,0,'Smells Like Ambition','Or possibly the cheese stall. Hard to tell.','It was the cheese stall.'],
[75*M,0,'Nearly Not Embarrassing','Your family may start mentioning you.','Your family has changed the subject.'],
[9e7,0,'So Close It Hurts','Ten million short of existing.','You could see it from there. You could.'],
[99*M,0,'Ninety-Nine Problems','And the hundredth million is one.','One million to go turned into several.'],
[100*M,1,'Finally, a Person','One hundred million. You now count. Welcome to the bottom rung of the real ladder.','Holding on to personhood by your fingernails.'],
[125*M,1,'On the Map, in Pencil','They drew you in. Lightly. With an eraser nearby.','Someone is reaching for the eraser.'],
[15e7,1,'Allowed Indoors','The good stalls stopped following you around.','They are following you around again.'],
[2e8,1,'Known by Name','The wrong name, but they are trying.','They have gone back to calling you "you there".'],
[25e7,2,'A Proper Merchant','A quarter of a billion. People check what you are buying.','People checked what you were buying, and did the opposite.'],
[3e8,2,'Good Coat, Clean Boots','You dress like someone with 300 million. Good.','The coat is a rental now.'],
[4e8,2,'Regular at the Big Table','You have a chair. It wobbles, but it is yours.','The chair has been given to someone else.'],
[5e8,3,'Half-Billion Handshake','Your handshake alone moves prices.','Your handshake is a bit damp lately.'],
[65e7,3,'The One They Copy','Three people bought what you bought, within a minute.','They have found someone new to copy.'],
[8e8,3,'One Hell of an Ego','Earned, for once.','Slightly bruised.'],
[9e8,3,'The Billion Itch','You can taste it. It tastes like brass.','The itch is back, and so is the rash.'],
[B,4,'Three-Comma Club','One billion. Someone rang a bell and it wasn\'t even for a sale.','The club kept your comma.'],
[1.25*B,4,'Quiet Money','You no longer say the number. You just nod.','The nod has a twitch in it.'],
[1.5*B,4,'Market Weather','When you sneeze, soap goes up four percent.','A light drizzle.'],
[1.75*B,4,'Old Money, New Boots','Grandchildren you don\'t have are already spoiled.','The grandchildren are disappointed.'],
[2*B,5,'Two Billion Reasons','And you can list every one of them, by price.','You lost count of a few.'],
[2147483647,5,'The Old Ceiling','2,147,483,647. For years, nobody could hold a single coin more.','You bumped your head on the way down.'],
[2.5*B,5,'Past the Ceiling','You put your hand through the roof and it was fine.','The roof has been repaired, with you under it.'],
[3*B,5,'Lantern Lord','They light the good lanterns when you walk in.','They are saving on oil.'],
[4*B,5,'Holder of Rare Things','You own something nobody else has. You keep forgetting what.','You have remembered what it was. You sold it.'],
[5*B,6,'The Quiet Hand','Prices move and people look at each other. You look at your nails.','Someone saw the hand slip.'],
[7.5*B,6,'Clocktower Patron','There is a small plaque. You check it daily.','The plaque has been turned to face the wall.'],
[10*B,7,'Ten Billion Strong','Children are named after you. Pets too.','One child has asked for a new name.'],
[15*B,7,'Private Staircase','You have not used the front door in a month.','The front door again. In the rain.'],
[20*B,7,'The Bank Asks You','For advice. Then for a loan.','They would like the loan back.'],
[25*B,7,'Minister of Everything','Nobody voted. Nobody complained.','There has been a complaint.'],
[35*B,8,'Buys the Building','You liked the stall, so you bought the street.','You have sold the street. You kept a doorknob.'],
[50*B,8,'Half a Hundred Billion','The number no longer fits on the sign.','It fits on the sign again.'],
[75*B,8,'Tide Turner','The harbor waits for you before it goes out.','The tide left without you.'],
[100*B,8,'Hundred Billion Shadow','You are the reason the market closes early.','The market stayed open. Awkward.'],
[150*B,9,'Unreasonably Rich','There is no longer a reason for any of this.','Reason has returned, briefly.'],
[250*B,9,'Quarter-Trillion Ghost','Few have seen you. Fewer admit it.','They have started seeing you again. At the cheap stalls.'],
[400*B,9,'The One in the Stories','Old traders lower their voices.','Old traders have started laughing.'],
[500*B,9,'Half a Trillion','The clock runs on your schedule.','The clock is four minutes fast. Fix that.'],
[750*B,9,'Owns the Night','You bought it off a man in a hat. Fair price.','The man in the hat wants it back.'],
[N,10,'The Market Itself','One trillion. There is nobody left to trade with. Ten out of ten.','Even the market has a bad day.'],
[2.5*N,10,'Weather, Gravity, You','Three things nobody argues with.','Gravity won one.'],
[5*N,10,'Beyond Counting','We tried. The counter quit.','The counter has been rehired.'],
[10*N,10,'Go Outside','You have won. Please see the sun.','You went outside, and look what happened.']];
const FLIPS=[
[-.5,0,'Set It on Fire',['A fire would have kept you warm, at least.','You bought a boat with a hole in it, and then you sold the hole.']],
[-.25,1,'Robbed Yourself',['The thief was calm, well dressed, and you.','Somewhere a stranger is telling this story and crying with laughter.']],
[-.1,2,'Rough Trade',['That one left a mark.','The market took a bite and complimented the seasoning.']],
[-.03,3,'Paper Cut',['Small, stupid, and it stings.','You will feel this one every time you wash your hands.']],
[0,4,'Paid for the Privilege',['You worked for free, minus a bit.','The toll keeper sends his thanks.']],
[.01,4,'Broke Even, Basically',['A lot of walking for not much.','You moved a thing from here to there. Well done.']],
[.03,5,'Bread and Butter',['Nobody writes songs about it. It pays the rent.','Do that ten thousand more times.']],
[.06,6,'Clean Flip',['In low, out high, no mess.','Textbook. Slightly boring. Perfect.']],
[.1,7,'Tidy Work',['The other traders noticed and pretended not to.','That one deserves a second cup of tea.']],
[.2,8,'Sharp Eye',['You saw it first. They saw it after.','Somebody undersold, and you were standing right there.']],
[.35,8,'Highway Robbery',['Legal, too, which makes it better.','The seller waved as they left. Poor thing.']],
[.6,9,'Suspiciously Good',['The clerk checked it twice.','People will say you knew something.']],
[1,9,'They Should Search You',['Nobody makes this much by accident.','Keep walking. Don\'t run.']],
[2,10,'Doubled, and Then Some',['You turned one pile into two and kept both.','This is the one you will tell people about.']],
[5,10,'Criminal Genius',['There is a sketch of you on the wall now. It is flattering.','Somewhere, a spreadsheet has fainted.']],
[1e9,10,'Treasure Trail Luck',['Bought for scraps, sold for a fortune. This is why you leave offers overnight.','Flared trousers energy. Nothing else needs saying.']]];
const DAYS=[
[-.25,0,'Catastrophe',['Do not tell anyone about today.','The day began. That was its first mistake.']],[-.1,1,'Bloodbath',['Everything you touched got cheaper.','Tomorrow owes you an apology.']],[-.03,2,'Bad Day',['You have had worse. You have also had better.','Blame the weather.']],[0,4,'Slow Leak',['Drip, drip, drip.','Not a disaster. Just damp.']],[.005,5,'Flat as a Pancake',['Nothing happened, at some length.','The market yawned, and so did you.']],[.02,6,'Steady Hands',['A little better than yesterday. That is the whole trick.','Slow money still spends.']],[.05,7,'Good Day',['You may have a biscuit.','More days like this, please.']],[.12,8,'Great Day',['You hummed on the way home.','The lanterns burned a bit brighter.']],[.3,9,'Banner Day',['Hang something from the ceiling.','You should have been two people today.']],[1e9,10,'Legendary Day',['They will ask where you were when it happened. You were here.','Frame it.']]];
const pick=(l,v)=>l.find(x=>v<x[0])||l[l.length-1],any=a=>a[Math.floor(Math.random()*a.length)],J=()=>G.S.j;
const rankOf=w=>{let i=0;while(i+1<RANKS.length&&w>=RANKS[i+1][0])i++;return i},big=n=>n>=1e5?sh(n):full(n);
const shape=(pts,n=24)=>{if(pts.length<2)return null;const l=pts.length<=n?pts:Array.from({length:n},(_,i)=>pts[Math.round(i*(pts.length-1)/(n-1))]);return l.map(p=>+Number(p).toPrecision(4))};
function write(k,h,d,s,x={}){const j=J(),e={...x,t:Math.round(x.t||now()),k,h,d,s};let at=j.e.findIndex(o=>o.t<=e.t);if(at<0)at=j.e.length;j.e.splice(at,0,e);while(j.e.length>MAX){const i=j.e.findLastIndex(e=>!e.pin);j.e.splice(i<0?j.e.length-1:i,1)}j.n=(j.n||0)+1;keep()}
const recent=(ms,to=now())=>J().w.filter(p=>p[0]*1e3>=to-ms).map(p=>p[1]);
// ---- worth over time. Old points are thinned out, so years still fit in a save
function sample(w,t){const l=J().w,s=Math.round(t/1000),e=l[l.length-1];if(e&&s<=e[0])return;if(!e||s-e[0]>=1800||s-e[0]>=120&&Math.abs(w/e[1]-1)>.002)l.push([s,Math.round(w)]);if(l.length>700){const cut=Math.floor(l.length*.6);J().w=l.filter((p,i)=>i>=cut||i%2===0)}}
const dayOf=t=>new Date(t).toDateString();
function endDay(t){const j=J(),l=j.w;if(!l.length)return;const last=l[l.length-1][0]*1e3;if(dayOf(last)===dayOf(t)||j.day===dayOf(last))return;j.day=dayOf(last);const d=l.filter(p=>dayOf(p[0]*1e3)===j.day),i=l.indexOf(d[0]),a=i>0?l[i-1][1]:d[0][1],b=d[d.length-1][1];if(d.length<2)return;const x=b/Math.max(1,a)-1,q=pick(DAYS,x);write('day',q[2],`${b>=a?'Up':'Down'} ${big(Math.abs(b-a))} on the day. ${any(q[3])}`,q[1],{t:last,g:shape([a,...d.map(p=>p[1])]),up:b>=a})}
function milestones(w){const j=J();if(j.at==null){j.at=j.top=rankOf(w);return}const i=rankOf(w),was=j.at;if(i>was){const r=RANKS[i],fresh=i>j.top;j.at=i;if(fresh)j.top=i;const g=shape(recent(7*864e5).concat(w));if(fresh||now()-(j.seen?.[i]||0)>6*36e5){write('worth',r[2],`${fresh?'Your worth grew to':'You climbed back to'} ${big(r[0])}. ${r[3]}`,r[1],{g,up:true,pin:fresh?1:undefined});(j.seen=j.seen||{})[i]=now();if(fresh){bell();toast(`New rating: ${r[2]}, ${r[1]} out of 10.`)}}}
 // a little slack, so a price wobbling on the line does not fill the page
 else if(i<was&&w<RANKS[was][0]*.97){const r=RANKS[i];j.at=i;if(now()-(j.sunk?.[was]||0)>6*36e5){write('worth',r[2],`Your worth fell under ${big(RANKS[was][0])}. ${r[4]}`,r[1],{g:shape(recent(7*864e5).concat(w)),up:false});(j.sunk=j.sunk||{})[was]=now()}}}
// ---- firsts and round numbers
const FEATS={buy:['First purchase','You own a thing. This is how it starts.'],sell:['First sale','Somebody wanted it. Imagine that.'],win:['First profit','More came out than went in. Remember this feeling.'],loss:['First loss','Everyone pays for lessons here. That was yours.'],six:['Every lantern lit','All six going at once. The hall is warmer.'],limit:['Hit a buy limit','They made you stop. Take it as a compliment.'],check:['Checked a margin','One bought high, one sold low, and now you know.'],split:['Spread it around','Not all your eggs in one satchel. Wise.'],alch:['Turned goods into brass','Up in smoke, down in coins.'],pour:['Decanted something','Same potion, better bottles, more brass.'],wear:['Dressed for business','You put on the stock. It suits you.'],eat:['Ate the stock','It was for selling. It was also delicious.'],night:['Money in your sleep','An offer filled while you were away. The dream.'],alert:['The bell called you','You asked to be told, and you were told.'],chest:['Opened the merchant\'s chest','He smiled when you paid. That should worry you.'],dice:['Bet with a dicer','Everyone starts with a small one. Everyone.'],scam:['Scammed by a dicer','Everybody gets one. You will be telling this story for years.'],allfive:['Scammed by all five','They have a group chat about you.'],seed:['Planted a mithril seed','Something comes up every time. It is the color that hurts.'],growblack:['Grew a black flower','Two in a thousand, and it came out of your pocket.'],growwhite:['Grew a white flower','One in a thousand. You are allowed to scream.'],black:['Saw a black flower','Two in a thousand. The whole row went quiet.'],white:['Saw a white flower','One in a thousand. No, nobody took a picture.'],pet:['Not alone any more','Something small has decided you are its person.']};
const COUNTS={trades:[10,25,50,100,250,500,1000,2500,5000,10000,25000],streak:[5,10,20,35,50,100],toll:[1e5,M,10*M,5e7,1e8,5e8,B,1e10],profit:[1e4,1e5,M,5*M,10*M,25*M,5e7,1e8,25e7,5e8,B,2*B,5*B,1e10,1e11,N],chests:[5,10,15,20,25,30],dice:[25,100,250,500,1000,5000],scams:[3,5,10,25],seeds:[50,250,1000,5000,25000],days:[3,7,14,30,60,100,200,365,730]};
const SAY={trades:n=>[`${full(n)} trades`,n<100?'Still learning which end of the ladle to hold.':n<1000?'The clerks have stopped asking for your name.':'Your initials are worn into the counter.'],streak:n=>[`${n} winning sales in a row`,n<20?'Careful. This is how people start believing in themselves.':'Nobody is this lucky. So it must be something else.'],toll:n=>[`${sh(n)} paid in tolls`,n<1e8?'The toll keeper bought a hat with it.':'The toll keeper named his boat after you.'],profit:n=>[`${sh(n)} total profit`,n<1e8?'It adds up. Slowly. Keep going.':n<B?'That is real money, made one flip at a time.':'You could stop now. You will not stop now.'],chests:n=>[`${n} chests opened`,n<15?'He knows your footsteps.':'He has started setting out a chair for you.'],dice:n=>[`${full(n)} bets with the dicers`,n<250?'You know which floorboard squeaks over there.':'You smell faintly of flowers now.'],seeds:n=>[`${full(n)} seeds planted`,n<1000?'The floor has never looked better.':'There is dirt in the clock now. That is you.'],scams:n=>[`Scammed ${n} times`,n<10?'At some point it stops being their fault.':'They wave when you walk in. All of them.'],days:n=>[`${n} days since you opened for business`,n<30?'Still here. Good.':n<365?'You have a favorite floorboard by now.':'You are part of the building.']};
const feat=(k,t)=>{const j=J();if(!j||j.f[k])return;j.f[k]=1;write('feat',FEATS[k][0],FEATS[k][1],null,{t,pin:1})};
function reach(k,v,t){const j=J(),l=COUNTS[k],was=j.m[k]||0;let n=0;for(const x of l)if(v>=x)n=x;if(n>was){j.m[k]=n;const s=SAY[k](n);write('feat',s[0],s[1],null,{t})}}
// every finished trade passes through here
function trade(h){const j=J();if(!j)return;const c=j.c;if(h.chk)return feat('check',h.t);if(h.side==='buy'){c.b=(c.b||0)+1;feat('buy',h.t)}else{c.s=(c.s||0)+1;feat('sell',h.t);const g=h.gain||0,r=h.cost>0?g/h.cost:0,w=Math.max(1,worth()),best=!G.S.best||g>G.S.best.gain;c.run=g>0?(c.run||0)+1:0;c.toll=(c.toll||0)+(h.toll||0);feat(g>0?'win':'loss',h.t);if(h.how)feat('alch',h.t);
  if(Math.abs(g)>=Math.max(500,w*.01)||best&&g>=1000&&g>=w*.002||Math.abs(r)>=.2&&Math.abs(g)>=w*5e-4&&Math.abs(g)>=500){const q=pick(FLIPS,r),o=G.S.hist.filter(x=>x.id===h.id&&x.side==='sell').slice(0,14).map(x=>x.total/x.n).reverse();write('flip',q[2],`${h.how?'Alched':'Sold'} ${full(h.n)} x ${nm(h.id)} for ${g>=0?'a profit':'a loss'} of ${big(Math.abs(g))} (${r>=0?'+':''}${(r*100).toFixed(1)}%).${best&&g>0?' Your biggest yet.':''} ${any(q[3])}`,q[1],{t:h.t,id:h.id,up:g>=0,g:o.length>2?shape(o):undefined})}
  reach('streak',c.run,h.t);reach('toll',c.toll,h.t);reach('profit',G.S.profit+g,h.t);if(g>=1e4&&!h.how){const p=G.chest.petSale();if(p)setTimeout(()=>G.S&&found('It was standing behind you when the sale went through.',p.id,p.odds),0)}}reach('trades',(c.b||0)+(c.s||0),h.t)}
// ---- pets: they turn up when you least expect it
function found(how,id,odds){const S=G.S,left=Pets.ids.filter(i=>!S.pets[i]);if(!left.length)return null;id=id||any(left);const t=Pets.tier(id);S.pets[id]=Math.round(now());if(odds)(S.petn=S.petn||{})[id]=odds;if(!S.pet)S.pet=id;feat('pet');write('pet',nm(id),`${T.items[id][1]} ${how} ${t.n}${odds?`, 1 in ${full(odds)}`:''}. It follows the OSRS pet ${Pets.of(id)}. That makes ${Object.keys(S.pets).length} of ${Pets.ids.length}.`,10,{id,pin:1,up:true});bell();toast(`${nm(id)} is following you now! ${t.n}.`);keep();return id}
let beat=0;function tick(sure){const S=G.S;if(!S?.j||!sure&&++beat%5)return;const t=now(),w=worth();endDay(t);sample(w,t);milestones(w);if(S.offers.every(Boolean))feat('six');if(Object.entries(S.lim).some(([id,l])=>ITEM[id]&&t-l.t<LIMIT_MS&&l.n>=ITEM[id].limit))feat('limit');for(const k in S.worn){feat('wear');break}for(const k in S.eaten||{})if(S.eaten[k]>0){feat('eat');break}if(S.news?.length)feat('alert');reach('days',Math.floor((t-S.j.t0)/864e5))}
function enter(){const S=G.S;S.pets=S.pets||{};if(!S.j){const w=worth(),r=RANKS[rankOf(w)];S.j={e:[],w:[],f:{},m:{},c:{},t0:now(),at:null};for(const h of S.hist){const c=S.j.c;if(h.side==='buy')c.b=(c.b||0)+1;else{c.s=(c.s||0)+1;c.toll=(c.toll||0)+(h.toll||0)}}if(S.hist.length){for(const h of S.hist){S.j.f[h.side]=1;if(h.gain>0)S.j.f.win=1;if(h.gain<0)S.j.f.loss=1}const past=(k,v)=>{for(const x of COUNTS[k])if(v>=x)S.j.m[k]=x};past('trades',S.hist.length);past('profit',S.profit);past('toll',S.j.c.toll||0)}milestones(w);write('worth','The journal opens',`You start this page worth ${big(w)}. Current rating: ${r[2]}, ${r[1]} out of 10. ${r[3]}`,r[1],{pin:1})}}
// ---- the page
let span='1w',show='',more=30,drawn=0;const SPANS=[['1d',864e5],['1w',7*864e5],['1m',30*864e5],['All',1e15]],KINDS=[['','All'],['worth','Worth'],['flip','Flips'],['chest','Chests'],['dice','Flowers'],['pet','Pets']];
const spark=(g,up)=>{if(!g||g.length<2)return'';const lo=Math.min(...g),hi=Math.max(...g),W=88,H=30,P=g.map((v,i)=>`${(i/(g.length-1)*W).toFixed(1)} ${(H-3-(v-lo)/(hi-lo||1)*(H-6)).toFixed(1)}`);return`<svg class="spark ${up?'up':'down'}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${P.join('L')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="${P.at(-1).split(' ')[0]}" cy="${P.at(-1).split(' ')[1]}" r="2.6" fill="currentColor"/></svg>`};
// your own rating has the same slack as the journal, so it doesn't flicker when a price wobbles on the line
const mineOf=w=>{const i=rankOf(w),at=J()?.at;return at>i&&w>=RANKS[at][0]*.97?at:i};
const card=()=>{const w=worth(),i=mineOf(w),r=RANKS[i],n=RANKS[i+1],p=n?Math.max(0,Math.min(1,(w-r[0])/(n[0]-r[0]))):1;return`<div class="rank"><div class="score"><b class="px">${r[1]}</b><small>out of 10</small></div><div><h3>${r[2]}</h3><p>${r[3]}</p></div>${n?`<div class="full"><div class="bar"><i style="width:${(p*100).toFixed(1)}%"></i></div><small>${big(n[0]-w)} more until ${big(n[0])}</small></div>`:''}</div>`};
const entry=e=>`<article class="ent e-${e.k}">${e.id?im(e.id,40):e.k==='chest'?im('chest',40):e.k==='worth'?im('coin',40):e.k==='day'?im('lit',40):im('book',40)}<div><header><h3>${e.h}</h3>${e.s!=null?`<b class="mark">${e.s}/10</b>`:''}</header><p>${e.d}</p><footer><small>${ago(e.t)}</small>${spark(e.g,e.up)}</footer></div></article>`;
function page(){const l=J().e.filter(e=>!show||e.k===show);drawn=J().n;setTimeout(graph,0);return`${card()}<div class="gw"><svg id="wg" role="img" aria-label="Your total worth over time"></svg><p id="wr" class="soft"></p></div><div class="seg">${SPANS.map(s=>`<button class="btn" data-jspan="${s[0]}" aria-pressed="${span===s[0]}">${s[0]}</button>`).join('')}</div>
<div class="seg" id="jk">${KINDS.map(k=>`<button class="btn" data-jshow="${k[0]}" aria-pressed="${show===k[0]}">${k[1]}</button>`).join('')}</div><div class="ents">${l.slice(0,more).map(entry).join('')||`<p>${show==='chest'?'Nothing here yet. The merchant and his chest are out in the hall.':show==='dice'?'Nothing here yet. The dicers stand at the back of the hall, and mithril seeds are in the Market.':'Nothing here yet.'}</p>`}</div>${l.length>more?`<button class="btn" id="jmore" style="width:100%;margin-top:8px">Show more (${full(l.length-more)} left)</button>`:''}
<details class="mood"><summary>All ${RANKS.length} ratings</summary><div class="ranks">${RANKS.map((r,i)=>`<p class="${i<=J().top?'':'dim'}"><span>${big(r[0])}</span><b>${i<=J().top?r[2]:'Not reached yet'}</b><small>${r[1]}/10</small></p>`).join('')}</div></details>`}
function graph(px){const g=document.getElementById('wg');if(!g)return;const W=g.clientWidth,H=170,e=now(),sp=SPANS.find(s=>s[0]===span)[1],all=[...J().w.map(p=>[p[0]*1e3,p[1]]),[e,worth()]];let l=all.filter(p=>p[0]>=e-sp);const before=all.filter(p=>p[0]<e-sp).pop();if(before)l=[[e-sp,before[1]],...l];if(!W)return;g.setAttribute('viewBox',`0 0 ${W} ${H}`);if(l.length<2||l.at(-1)[0]-l[0][0]<6e4){g.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="var(--soft)" font-size="15">Your graph starts here. Come back in a while.</text>`;return}
 const a=l[0][0],v=l.map(p=>p[1]),lo=Math.min(...v),hi=Math.max(...v),X=t=>(t-a)/(e-a||1)*W,Y=x=>24+(1-(x-lo)/(hi-lo||1))*(H-52),up=v.at(-1)>=v[0],col=`var(--${up?'up':'down'})`,path=l.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(''),n=RANKS[rankOf(hi)][0],line=n>lo&&n<hi?`<line x1="0" x2="${W}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--line)" stroke-dasharray="4 5"/><text x="${W-8}" y="${Y(n)-5}" text-anchor="end" fill="var(--soft)" font-size="12">${big(n)}</text>`:'',at=px==null?null:l.reduce((b,p)=>Math.abs(X(p[0])-px)<Math.abs(X(b[0])-px)?p:b);
 g.innerHTML=line+`<path d="${path}L${W} ${H}L0 ${H}Z" fill="${col}" opacity=".14"/><path d="${path}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/><text x="8" y="16" fill="var(--soft)" font-size="13">High ${big(hi)}</text><text x="8" y="${H-8}" fill="var(--soft)" font-size="13">Low ${big(lo)}</text>`+(at?`<line x1="${X(at[0])}" x2="${X(at[0])}" y1="0" y2="${H}" stroke="var(--ink)"/>`:'');
 const d=v.at(-1)-v[0];document.getElementById('wr').textContent=at?`${new Date(at[0]).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}: ${full(at[1])}`:`${d>=0?'Up':'Down'} ${big(Math.abs(d))} (${(d/Math.max(1,v[0])*100).toFixed(1)}%) in this time.`}
const V=document.getElementById('view');V.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset||{},id=e.target.closest('button')?.id;if(d.jspan){span=d.jspan;draw()}else if(d.jshow!=null){show=d.jshow;more=30;draw()}else if(id==='jmore'){more+=60;draw()}});
for(const k of['pointermove','pointerdown'])V.addEventListener(k,e=>{const g=e.target.closest?.('#wg');if(g)graph(e.clientX-g.getBoundingClientRect().left)});V.addEventListener('pointerout',e=>{if(e.target.closest?.('#wg'))graph()});addEventListener('resize',()=>graph());
return makeJournal.it={RANKS,rankOf,write,feat,reach,trade,found,tick,enter,page,rank:w=>RANKS[rankOf(w)],mine:w=>RANKS[mineOf(w)],soft(){if(J().n!==drawn&&!V.querySelector('details[open]'))return draw();graph()}}};
