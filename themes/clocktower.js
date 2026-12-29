// CLOCKTOWER THEME. Every picture, name, colour and sound of the game lives here, so a new theme is one new file.
window.THEMES=window.THEMES||{};
THEMES.clocktower={
name:'Clocktower Night Market',
css:{bg:'#12403c',panel:'#1a524c',panel2:'#23655d',line:'#3b8175',ink:'#f5eed6',soft:'#b9d6c8',accent:'#ff7a62',onaccent:'#2c0f12',up:'#a8e88a',down:'#ffab96',well:'#0c2e2c'},
// letters used by the pixel pictures below
ink:{b:'#d9a441',B:'#94642a',r:'#e2553d',v:'#4fae94',w:'#f3ecd2',g:'#8d93a1',d:'#4a4356',p:'#8a5598',u:'#5b7fc4',y:'#dcb63c',n:'#85583a',o:'#ffb23e',k:'#231a28',s:'#dca767',c:'#b9c4d6'},
// each: shape colour numbers... on a 24 by 24 grid. r=box e=oval l=line p=polygon
icons:{
candle:'r w 9 9 6 12;r s 7 20 10 2;l k 12 7 12 9 1;e o 12 5 2 3',
oil:'r B 10 3 4 4;e b 12 14 7 7;e o 12 16 4 3;l w 8 12 8 15 1',
coke:'p d 3 18 6 9 13 5 19 10 21 18 14 21 7 21;p g 8 11 12 8 13 12 9 14;e r 16 16 2 2',
pie:'e s 12 12 10 4;p n 3 13 21 13 18 20 6 20;e v 12 9 3 3;r k 10 8 1 1;r k 13 8 1 1',
cog:'r b 10 2 4 20;r b 2 10 20 4;l b 5 5 18 18 3;l b 18 5 5 18 3;e b 12 12 7 7;e k 12 12 3 3',
tea:'r g 5 9 12 11;e v 11 9 5 2;e g 18 14 3 4;e k 18 14 1 2;l w 9 2 8 5 1;l w 13 2 14 5 1',
rope:'l s 12 1 12 13 3;r B 11 4 3 1;r B 11 8 3 1;e r 12 14 4 3;l r 9 16 8 22 1;l r 12 16 12 22 2;l r 15 16 16 22 1',
quill:'p c 8 16 12 6 20 2 18 10 11 17;l n 4 21 18 5 1',
ink:'r k 9 4 6 5;r p 6 9 12 12;r w 8 12 8 6;p p 12 13 9 17 15 17',
glass:'p g 5 4 19 3 20 20 4 21;l c 8 17 16 7 2;l c 7 11 11 7 1',
spring:'e g 12 12 9 9;e k 12 12 7 7;e g 12 12 5 5;e k 12 12 3 3;e g 12 12 1 1;r g 18 11 5 3',
key:'e b 7 7 5 5;e k 7 7 2 2;l b 10 10 20 20 2;l b 16 20 19 17 2;l b 13 17 16 14 2',
loupe:'l n 14 14 21 21 3;e b 10 9 7 7;e c 10 9 5 5;l w 7 8 9 6 1',
watch:'r g 10 2 4 4;e g 12 14 8 8;e w 12 14 6 6;l k 12 14 12 10 1;l k 12 14 15 15 1;l v 5 17 9 21 2',
boots:'r n 5 4 5 14;p n 10 14 10 20 1 20 2 16;r n 15 4 5 14;p n 20 14 20 20 11 20 12 16;r y 4 4 6 2;r y 14 4 6 2;r r 6 10 2 2;r r 16 10 2 2',
gloves:'r d 3 11 7 9;r d 3 5 2 7;r d 6 3 2 9;r d 9 6 1 6;r d 14 11 7 9;r d 14 6 1 6;r d 16 3 2 9;r d 19 5 2 7;r r 3 18 7 3;r r 14 18 7 3',
breeches:'r y 5 3 14 8;r y 4 9 7 11;r y 13 9 7 11;l p 7 4 7 19 1;l p 16 4 16 19 1;l r 5 8 18 8 1;l r 4 14 10 14 1;l r 13 14 19 14 1;r n 5 3 14 2;r p 3 19 8 2;r p 13 19 8 2',
parasol:'r n 11 11 2 9;e n 14 20 2 2;p r 1 12 5 5 12 2 19 5 23 12;l w 11 3 7 11 1;l w 13 3 17 11 1',
moonhat:'p p 5 18 8 8 17 2 21 8 16 9 19 18;e p 12 18 11 3;e w 11 12 3 3;e p 13 11 2 2;r y 6 16 12 2',
mask:'p w 3 2 8 7 16 7 21 2 20 14 12 22 4 14;p r 4 5 7 8 5 10;p r 20 5 17 8 19 10;p k 6 12 10 14 7 15;p k 18 12 14 14 17 15;r r 11 19 2 2',
cloak:'p d 9 3 15 3 21 21 3 21;e c 8 12 4 2;e c 16 16 4 2;p o 14 8 9 14 12 14 10 19 16 12 13 12;r b 9 3 6 2',
lantern:'r B 11 1 2 3;r r 6 6 12 13;e o 12 13 4 5;e w 12 13 2 3;r B 7 4 10 2;r B 5 18 14 3',
coin:'e B 12 12 9 9;e b 12 12 8 8;p B 8 15 9 9 15 9 16 15;r B 11 16 2 2',
lit:'r B 10 2 4 3;e r 12 13 7 8;e o 12 13 4 5;r B 8 5 8 1;r B 9 20 6 2',
unlit:'r d 10 2 4 3;e d 12 13 7 8;r k 8 5 8 1;r k 9 20 6 2',
bag:'e n 12 15 9 7;r n 8 4 8 6;r y 7 8 10 2;r B 11 14 2 3',
chest:'r n 3 11 18 10;r s 3 6 18 5;r b 3 10 18 2;r b 6 6 2 15;r b 16 6 2 15;r y 10 9 4 5;r k 11 11 2 2',chestopen:'r n 3 13 18 8;r s 3 3 18 4;r k 3 7 18 6;e y 12 12 7 3;r r 8 9 2 2;r v 14 10 2 2;r b 6 13 2 8;r b 16 13 2 8;r y 10 14 4 4',stall:'r n 3 10 2 12;r n 19 10 2 12;r n 3 16 18 3;r r 2 4 20 6;r w 6 4 4 6;r w 14 4 4 6',
you:'p r 3 23 6 15 18 15 21 23;r s 7 5 10 10;r n 6 3 12 4;r n 6 5 2 5;r k 10 9 1 2;r k 14 9 1 2',
book:'r p 4 3 15 18;r w 17 4 2 16;r y 8 7 6 2;r y 8 11 6 1',
ear:'e c 12 11 7 8;r v 9 9 2 3;r v 13 9 2 3;p c 5 7 6 1 11 5;p c 19 7 18 1 13 5;p o 11 12 13 12 12 15;r n 8 20 8 2'
},
items:{
candle:['Tallow candle','Burns for an hour. Smells for a week.'],oil:['Lamp oil','Keeps four hundred lanterns honest.'],coke:['Boiler coke','Feeds the furnace under the great clock.'],
pie:['Fog-eel pie','It is looking at you.'],cog:['Brass cog','The tower always needs one more.'],tea:['Nightwatch tea','Strong enough to stand a spoon in.'],
rope:['Bell rope','Forty feet of trust.'],quill:['Owl quill','Writes best after dark.'],ink:['Moth ink','Readable only by lamplight.'],
glass:['Smoked glass','For watching the moon without blinking.'],spring:['Mainspring coil','Do not unwind near your face.'],key:['Blank skeleton key','Opens nothing yet.'],
loupe:["Lenskeeper's loupe",'Makes small mistakes enormous.'],watch:['Drowned pocket watch','Stopped at the exact moment it sank.'],
boots:['Two left boots','A complete set, technically.'],gloves:['Chimney-dancer gloves','Never once been clean.'],breeches:['Mustard plaid breeches','Hideous. Only a handful exist. Somebody needs them.'],
parasol:["The Duchess's parasol",'Stolen, returned, and stolen again.'],moonhat:['Lopsided moon hat','The lean is original.'],mask:['Porcelain fox mask','It smiles a little more each year.'],
cloak:['Thundercloud cloak','Rumbles when you lie.'],lantern:['Everburning lantern','Lit before the tower was built.']},
rumours:{up:['The masquerade guild is hunting for {i}.','A collector was overheard asking for {i}.','A cart of {i} went into the river.','The clockmaker wants every {i} in the hall.'],down:['Someone opened a cellar full of {i}.','Nobody seems to want {i} this week.','A rival market is dumping {i} cheap.']},
regulars:[['Odd Marla','#e2553d','#231a28'],['Pim','#5b7fc4','#dcb63c'],['Old Tock','#d9a441','#b9c4d6'],['Sister Wick','#f3ecd2','#8a5598'],['Bram','#4fae94','#85583a'],['Nettie Two-Hats','#8a5598','#e2553d'],['The Lamplighter','#4a4356','#ffb23e']],
chat:['Buying {i}, paying fair!','Anyone selling {i}? Anyone?','I sold my {i} yesterday. Yesterday!','Is {i} going up or is it just me?','Just browsing. Do not look at me.','My offer has been up since Tuesday.','The bell rang! Was that mine? No.','Never trade before tea.','Who keeps buying all the {i}?','Patience, that is the trick.','I came in for a candle and left with nothing.'],
// The hall: 240 by 104 little squares.
scene(c){const W=240,H=128,R=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},O=(f,x,y,r,s=r)=>{c.fillStyle=f;for(let j=-s;j<=s;j++){const w=Math.round(r*Math.sqrt(1-(j/(s+.5))**2));c.fillRect(x-w,y+j,w*2+1,1)}};
R('#3a2140',0,0,W,H);for(let y=0;y<78;y+=6)for(let x=(y/6%2)*7-7;x<W;x+=14)R((x*7+y*13)%5<2?'#432748':'#33203b',x,y,13,5);
O('#573260',120,40,44);O('#d9a441',120,40,37);O('#94642a',120,40,34);O('#cfe9d2',120,40,33);O('#e8f5dd',112,34,20);
for(let i=0;i<12;i++){const a=i*Math.PI/6;R('#3a2140',Math.round(120+28*Math.sin(a))-1,Math.round(40-28*Math.cos(a))-1,i%3?2:3,i%3?2:3)}
for(const[x,y,r]of[[30,26,16],[52,45,9],[206,30,18],[184,50,8]]){O('#94642a',x,y,r);for(let i=0;i<10;i++){const a=i*Math.PI/5;R('#94642a',Math.round(x+(r+1)*Math.cos(a))-2,Math.round(y+(r+1)*Math.sin(a))-2,4,4)}O('#b98436',x-1,y-1,r-3);O('#3a2140',x,y,Math.round(r*.45));O('#94642a',x,y,2)}
R('#5b3a2e',0,0,W,5);R('#7a4f38',0,0,W,2);for(const x of[72,164]){R('#5b3a2e',x,0,5,80);R('#7a4f38',x,0,2,80)}
R('#6b4636',0,78,W,H-78);for(let y=78;y<H;y+=6){R('#57372d',0,y,W,1);for(let x=(y%4)*9;x<W;x+=38)R('#57372d',x,y,1,6)}R('#855a41',0,78,W,1);
for(const[x,a,b]of[[4,'#e2553d','#f3ecd2'],[188,'#4fae94','#f3ecd2']]){R('#4a2e28',x+2,58,3,30);R('#4a2e28',x+43,58,3,30);R('#855a41',x,74,48,4);R('#6b4636',x+1,78,46,10);for(let i=0;i<8;i++){R(i%2?b:a,x+i*6,52,6,8);R(i%2?b:a,x+i*6+1,60,4,2)}for(let i=0;i<5;i++)R(['#d9a441','#8a5598','#5b7fc4','#e2553d','#b9c4d6'][i],x+6+i*8,70-(i%2)*2,5,4+(i%2)*2)
}
// a woven rug, a chalk ring for the dancers, crates and barrels down front
R('#573260',84,94,72,22);R('#8a5598',86,96,68,18);for(let x=88;x<152;x+=8)R('#d9a441',x,98,4,1),R('#d9a441',x+2,111,4,1);R('#573260',96,102,48,6);
for(const[x,y]of[[2,108],[16,112],[214,110]]){R('#4a2e28',x,y,14,13);R('#855a41',x+1,y+1,12,11);R('#4a2e28',x+1,y+6,12,1);R('#4a2e28',x+6,y+1,2,11)}
for(const x of[200,230]){O('#4a2e28',x,116,7,8);O('#855a41',x-1,116,5,8);R('#94642a',x-7,112,15,2);R('#94642a',x-7,120,15,2)}},
lamps:[[18,13],[60,17],[88,10],[152,10],[178,18],[224,12]],
clock(c,h,m){const L=(a,n,w,f)=>{c.fillStyle=f;for(let i=0;i<n;i++)c.fillRect(Math.round(120+i*Math.sin(a)-w/2),Math.round(40-i*Math.cos(a)-w/2),w,w)};L((h%12+m/60)*Math.PI/6,17,3,'#3a2140');L(m*Math.PI/30,26,2,'#3a2140');c.fillStyle='#e2553d';c.fillRect(118,38,4,4)},
lamp(c,x,y,on){c.fillStyle='#231a28';c.fillRect(x+3,0,1,y);c.fillStyle='#94642a';c.fillRect(x+1,y,5,1);c.fillRect(x+1,y+9,5,1);c.fillStyle='#e2553d';c.fillRect(x,y+1,7,8);c.fillStyle=on?'#ffd27a':'#ffb23e';c.fillRect(x+2,y+3,3,4)},
// One person, 16 by 26 squares, wearing whatever they own. g holds a color, a second color and a pattern for each spot.
body(c,x,y,p,o){const g=p.gear||{},R=(f,a,b,w,h)=>{c.fillStyle=f;c.fillRect(o.left?x+16-a-w:x+a,y+b,w,h)},K=(k,a,b,w,h)=>{const q=g[k];R(q.c,a,b,w,h);if(q.fx)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(PAT(q.fx,a+i,b+j,i,j,w,h))R(q.c2,a+i,b+j,1,1)},s=o.step||0,up=o.act==='up'||o.act==='eat',glove=g.hands?g.hands.c:p.skin;
R('#0003',2,25,12,2);if(g.back){K('back',2,10,11,13);R('#0003',2,10,2,13)}
for(const[a,far]of[[9-s,1],[5+s,0]]){if(g.legs){K('legs',a,18,3,4);R('#f3ecd2',a,22,3,2)}else R(p.legs,a,18,3,6);if(g.feet)K('feet',a,21,3,4),R(g.feet.c,a+3,23,1,2);else R('#231a28',a,23,4,2);if(far)R('#0003',a,18,3,7)}
R(p.shirt,4,10,8,8);if(g.body){K('body',4,10,8,7);R('#0004',8,10,1,7);R('#f0c64a',9,12,1,1);R('#f0c64a',9,15,1,1)}R('#0002',4,10,2,8);if(g.waist){R('#4a2e28',4,17,8,1);R(g.waist.c,8,16,2,2)}if(g.pin)R(g.pin.c,10,11,2,2);
if(o.act==='up'){R(p.shirt,2,6,2,5);R(glove,2,4,2,2);R(p.shirt,12,6,2,5);R(glove,12,4,2,2)}else if(o.act==='eat'){R(p.shirt,8,11,4,2);R(glove,11,8,2,3)}else if(g.held){R(p.shirt,8,12,5,2);R('#0002',8,13,5,1);R(glove,13,12,2,2)}else{R(p.shirt,6,11,3,5);R('#0003',6,11,1,5);R(glove,6,16,3,2)}
R(p.skin,5,3,6,7);R('#0002',5,8,6,1);R('#231a28',9,5,1,2);const hs=p.hs>4?(p.hs===6?0:1):p.hs;if(hs!==3){R(p.hair,4,2,7,2);R(p.hair,4,3,2,3)}if(hs===1)R(p.hair,3,4,2,8);if(hs===2)R(p.hair,2,1,3,3);if(hs===4)R(p.hair,6,8,5,2);
if(g.face){if(g.face.f==='full'){K('face',6,3,5,6);R('#231a28',9,5,1,1);R('#e2553d',9,7,1,1)}else{K('face',5,4,7,3);R('#f3ecd2',9,5,1,1)}}if(g.neck){K('neck',4,9,8,2);K('neck',5,11,2,4)}
if(g.head){if(g.head.f==='cap'){K('head',4,0,8,3);R(g.head.c,11,2,3,1);R('#0003',4,2,8,1)}else{K('head',3,1,10,2);K('head',5,-2,6,3);K('head',6,-5,3,3);R('#f0c64a',5,0,6,1)}}
if(g.held&&!up){const q=g.held.f;if(q==='parasol'){R('#85583a',14,-4,1,18);K('held',9,-6,11,2);K('held',11,-8,7,2)}if(q==='lantern'){R('#94642a',14,14,1,2);K('held',13,16,4,5);R('#ffd27a',14,17,2,3)}if(q==='kite'){R('#f3ecd2',14,2,1,10);K('held',12,-5,5,7)}if(q==='fiddle'){K('held',11,14,4,4);R('#231a28',14,11,1,4)}if(q==='drum'){K('held',10,14,7,5);R('#f3ecd2',10,13,7,1)}if(q==='bell'){K('held',13,14,4,3);R('#231a28',14,17,1,1)}if(q==='candle'){K('held',14,9,2,4);R('#ffb23e',14,7,2,2)}if(q==='basket'){K('held',12,16,6,4);R('#4a2e28',13,14,4,1)}}},
bell(ac){const t=ac.currentTime;for(const[f,g,d]of[[523,.16,1.8],[1254,.07,1],[1570,.04,.6]]){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d)}}
};
