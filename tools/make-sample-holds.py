# Makes samples/holds-sample.theme: one simple model for every way of holding things, plus armor, a ring, an amulet, a quiver
# and a cloak that use everything theme version 4 can do. All of it is written by hand as .glb.
# Run it from the top folder: python3 tools/make-sample-holds.py
import struct,json,math,zipfile,numpy as np
class G:
    def __init__(s): s.bin=b'';s.j=dict(asset={'version':'2.0'},scene=0,scenes=[{'nodes':[]}],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[],textures=[],images=[],samplers=[{}])
    def view(s,b):
        while len(s.bin)%4: s.bin+=b'\0'
        s.j['bufferViews'].append({'buffer':0,'byteOffset':len(s.bin),'byteLength':len(b)});s.bin+=b;return len(s.j['bufferViews'])-1
    def acc(s,a,t,ct=5126):
        a=np.asarray(a,{5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32}[ct]);d={'bufferView':s.view(a.tobytes()),'componentType':ct,'count':len(a),'type':t}
        if t=='VEC3' and ct==5126: d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        s.j['accessors'].append(d);return len(s.j['accessors'])-1
    def img(s,b,mt='image/png'):
        s.j['images'].append({'bufferView':s.view(b),'mimeType':mt});s.j['textures'].append({'source':len(s.j['images'])-1});return len(s.j['textures'])-1
    def mat(s,**k): s.j['materials'].append(k);return len(s.j['materials'])-1
    def mesh(s,prims):
        out=[]
        for p in prims:
            a={'POSITION':s.acc(p['v'],'VEC3')}
            if 'n' in p:a['NORMAL']=s.acc(p['n'],'VEC3')
            if 'uv' in p:a['TEXCOORD_0']=s.acc(p['uv'],'VEC2')
            if 'j' in p:a['JOINTS_0']=s.acc(p['j'],'VEC4',5121);a['WEIGHTS_0']=s.acc(p['w'],'VEC4')
            q={'attributes':a,'indices':s.acc(np.asarray(p['i']).reshape(-1),'SCALAR',5125)}
            if 'm' in p:q['material']=p['m']
            out.append(q)
        s.j['meshes'].append({'primitives':out});return len(s.j['meshes'])-1
    def node(s,root=False,**k):
        s.j['nodes'].append(k);i=len(s.j['nodes'])-1
        if root:s.j['scenes'][0]['nodes'].append(i)
        return i
    def save(s):
        j={k:v for k,v in s.j.items() if v!=[]};j['buffers']=[{'byteLength':len(s.bin)}];t=json.dumps(j).encode();t+=b' '*(-len(t)%4);b=s.bin+b'\0'*(-len(s.bin)%4)
        return struct.pack('<III',0x46546c67,2,12+8+len(t)+8+len(b))+struct.pack('<II',len(t),0x4e4f534a)+t+struct.pack('<II',len(b),0x4e4942)+b
def ell(c,r,seg=20,rings=12):
    v=[];n=[];uv=[];i=[]
    for a in range(rings+1):
        for b in range(seg+1):
            t=math.pi*a/rings;p=2*math.pi*b/seg;d=np.array([math.sin(t)*math.sin(p),math.cos(t),math.sin(t)*math.cos(p)]);v.append(np.array(c)+d*r);q=d/np.array(r);n.append(q/np.linalg.norm(q));uv.append([b/seg,a/rings])
    for a in range(rings):
        for b in range(seg):
            k=a*(seg+1)+b;i+=[[k,k+seg+1,k+1],[k+1,k+seg+1,k+seg+2]]
    return dict(v=np.array(v),n=np.array(n),uv=np.array(uv),i=np.array(i))
def box(c,s):
    v=[];n=[];uv=[];i=[]
    for a in range(3):
        for g in(-1,1):
            u,w=(a+1)%3,(a+2)%3;k=len(v);d=np.zeros(3);d[a]=g
            for x,y in((-1,-1),(1,-1),(1,1),(-1,1)):
                p=np.zeros(3);p[a]=g;p[u]=x;p[w]=y;v.append(np.array(c)+p*np.array(s)/2);n.append(d);uv.append([(x+1)/2,(1-y)/2])
            i+=[[k,k+1,k+2],[k,k+2,k+3]] if g>0 else [[k,k+2,k+1],[k,k+3,k+2]]
    return dict(v=np.array(v),n=np.array(n),uv=np.array(uv),i=np.array(i))
def join(l):
    o={k:[] for k in l[0]};b=0
    for p in l:
        for k in p:
            if k in o:o[k].append(np.asarray(p[k])+(b if k=='i' else 0))
        b+=len(p['v'])
    return {k:np.concatenate(v) for k,v in o.items()}
def tube(pts,r,seg=8):
    pts=[np.array(p,float) for p in pts];rs=r if isinstance(r,list) else [r]*len(pts);v=[];n=[];uv=[];i=[]
    for a,p in enumerate(pts):
        t=pts[min(a+1,len(pts)-1)]-pts[max(a-1,0)];t/=np.linalg.norm(t);x=np.cross(t,[0,0,1] if abs(t[2])<.9 else [1,0,0]);x/=np.linalg.norm(x);y=np.cross(t,x)
        for b in range(seg+1):
            q=2*math.pi*b/seg;d=x*math.cos(q)+y*math.sin(q);v.append(p+d*rs[a]);n.append(d);uv.append([b/seg,a])
    for a in range(len(pts)-1):
        for b in range(seg):
            k=a*(seg+1)+b;i+=[[k,k+1,k+seg+1],[k+1,k+seg+2,k+seg+1]]
    return dict(v=np.array(v),n=np.array(n),uv=np.array(uv),i=np.array(i))
FILES={}
# a blade with four faces: [height, half width, half thickness, how far forward it curves]
def blade(l):
    v=[];n=[];uv=[];i=[]
    for a in range(len(l)-1):
        for q in range(4):
            p=lambda k,c:np.array([[l[k][1],0],[0,l[k][2]],[-l[k][1],0],[0,-l[k][2]]][c%4]);P=[np.array([p(k,c)[0],l[k][0],p(k,c)[1]+l[k][3]]) for k,c in((a,q),(a,q+1),(a+1,q+1),(a+1,q))];d=np.cross(P[1]-P[0],P[3]-P[0]);d=d/(np.linalg.norm(d) or 1);m=np.array([sum(x[0] for x in P)/4,0,sum(x[2]-l[a][3] for x in P)/4]);s=1 if d@m>=0 else -1;k=len(v);v+=P;n+=[d*s]*4;uv+=[[0,0],[1,0],[1,1],[0,1]];i+=[[k,k+1,k+2],[k,k+2,k+3]] if s>0 else [[k,k+2,k+1],[k,k+3,k+2]]
    return dict(v=np.array(v),n=np.array(n),uv=np.array(uv),i=np.array(i))
# parts: [(material name, color, metal, rough, shapes)]. nodes: the same, by the name of the body part it moves with
def make(f,parts=None,nodes=None):
    g=G();ms={}
    def prims(l):
        P=[]
        for name,col,metal,rough,shapes in l:
            if name not in ms:ms[name]=g.mat(name=name,pbrMetallicRoughness=dict(baseColorFactor=[*col,1],metallicFactor=metal,roughnessFactor=rough))
            q=join(shapes);q['m']=ms[name];P.append(q)
        return P
    for n,l in (nodes or {f:parts}).items():g.node(True,name=n,mesh=g.mesh(prims(l)))
    FILES[f+'.glb']=g.save()
# a surface turned around the y axis: [height, half width, half depth]
def turned(l,seg=20,a0=0,a1=2*math.pi):
    v=[];n=[];uv=[];i=[]
    for a,(y,rx,rz) in enumerate(l):
        p,q=l[max(a-1,0)],l[min(a+1,len(l)-1)];dy=q[0]-p[0];dr=(q[1]+q[2]-p[1]-p[2])/2
        for b in range(seg+1):
            t=a0+(a1-a0)*b/seg;v.append([rx*math.sin(t),y,rz*math.cos(t)]);d=np.array([math.sin(t)/max(rx,.01)*dy,-dr/max((rx+rz)/2,.01),math.cos(t)/max(rz,.01)*dy]);n.append(d/(np.linalg.norm(d) or 1));uv.append([b/seg,a])
    for a in range(len(l)-1):
        for b in range(seg):
            k=a*(seg+1)+b;i+=[[k,k+1,k+seg+2],[k,k+seg+2,k+seg+1]]
    return dict(v=np.array(v,float),n=np.array(n),uv=np.array(uv,float),i=np.array(i))
def hoop(c,R,r,axis,seg=24,rings=8):
    v=[];n=[];uv=[];i=[]
    for a in range(seg+1):
        for b in range(rings+1):
            t=2*math.pi*a/seg;p=2*math.pi*b/rings;w=np.array([math.cos(t),0,math.sin(t)]);d=w*math.cos(p)+np.array([0,math.sin(p),0]);q=w*R+d*r
            if axis=='z':q=q[[0,2,1]];d=d[[0,2,1]]
            v.append(np.array(c)+q);n.append(d);uv.append([a/seg,b/rings])
    for a in range(seg):
        for b in range(rings):
            k=a*(rings+1)+b;i+=[[k,k+1,k+rings+2],[k,k+rings+2,k+rings+1]]
    return dict(v=np.array(v),n=np.array(n),uv=np.array(uv),i=np.array(i))
ST=(.75,.78,.85);WD=(.36,.2,.1);GD=(.9,.65,.2);RD=(.7,.12,.1);DK=(.12,.1,.13);BN=(.88,.85,.75);sin,cos=math.sin,math.cos
main=lambda sh,c=ST,m=1,r=.3:('main metal',c,m,r,sh)
wood=lambda sh:('wood',WD,0,.75,sh);gold=lambda sh:('trim gold',GD,1,.35,sh);dark=lambda sh:('dark',DK,.3,.6,sh);red=lambda sh:('cloth',RD,0,.8,sh)
# ---- weapons: blade or head up (+Y), the hand at 0,0,0
make('great',[main([blade([[.25,.17,.05,0],[2.7,.14,.04,0],[3.15,.001,.004,0]])]),gold([box([0,.24,0],[.95,.12,.14]),ell([0,-.86,0],np.array([.11,.11,.11]),12,8)]),wood([tube([[0,-.8,0],[0,.2,0]],.06)])])
make('spear',[wood([tube([[0,-2.2,0],[0,2.6,0]],.055)]),main([blade([[2.5,.05,.04,0],[2.75,.17,.05,0],[3.4,.001,.004,0]])]),red([tube([[0,2.3,0],[0,2.55,0]],[.13,.07])])])
c=lambda s:[[0,s*y,-.55*(y/1.7)**2] for y in np.linspace(0,1.7,9)]
make('bow',[wood([tube(c(1),[.075-.005*k for k in range(9)]),tube(c(-1),[.075-.005*k for k in range(9)])]),('string',(.9,.88,.8),0,.9,[tube([[0,1.7,-.55],[0,0,-1.05]],.012,5),tube([[0,-1.7,-.55],[0,0,-1.05]],.012,5)]),main([tube([[0,0,-1.05],[0,0,.55]],.02,5),tube([[0,0,.55],[0,0,.75]],[.06,.004],5)])])
make('staff',[wood([tube([[0,-2.5,0],[.03,-1,0],[-.02,.6,0],[0,2.2,0]],[.05,.06,.065,.08])]),('orb',(.3,.6,.95),.1,.15,[ell([0,2.5,0],np.array([.26,.26,.26]),16,10)]),gold([tube([[0,2.1,0],[0,2.32,0]],[.09,.2])])])
wh=[[.09*sin(k*.6)*k/6,.3+k*.14,.1*cos(k*.5)*k/8-.05] for k in range(14)]
make('whip',[dark([tube([[0,-.3,0],[0,.35,0]],.07)]),red([tube(wh,[.055-.0036*k for k in range(14)],7)])])
make('kite',[main([ell([0,0,0],np.array([.85,1.15,.18]),20,10)],r=.35),red([ell([0,0,.06],np.array([.7,.98,.16]),20,10)]),gold([ell([0,0,.2],np.array([.2,.2,.1]),14,8),box([0,0,.18],[.12,1.7,.06])])])
make('saber',[main([blade([[.22,.035,.09,0],[.9,.035,.09,.02],[1.5,.03,.08,.1],[1.95,.002,.01,.26]])]),gold([box([0,.2,0],[.5,.1,.14])]),wood([tube([[0,-.32,0],[0,.2,0]],.06)])])
make('dagger',[main([blade([[.14,.1,.03,0],[.75,.07,.02,0],[1.05,.001,.003,0]])]),gold([box([0,.12,0],[.36,.08,.12]),ell([0,-.34,0],np.array([.08,.08,.08]),10,6)]),wood([tube([[0,-.3,0],[0,.1,0]],.055)])])
make('claws',[main([blade([[.12,.028,.05,.1],[.6,.024,.045,.13],[.95,.001,.004,.02]])]+[dict(b,v=b['v']+np.array([x,0,0])) for x in (-.17,.17) for b in [blade([[.12,.028,.05,.1],[.55,.024,.045,.13],[.88,.001,.004,.02]])]]),dark([box([0,.06,.1],[.5,.16,.16])]),wood([tube([[-.2,0,0],[.2,0,0]],.05)])])
make('crossbow',[wood([box([0,0,.35],[.13,.16,1.5]),box([0,-.2,-.1],[.1,.32,.14])]),main([tube([[x,.06,.95-.34*(x/.8)**2] for x in np.linspace(-.8,.8,11)],.045,6)]),('string',(.9,.88,.8),0,.9,[tube([[-.8,.06,.61],[0,.1,.2],[.8,.06,.61]],.012,5)]),gold([tube([[0,.11,.2],[0,.11,1.2]],.022,6)])])
make('knife',[main([blade([[.1,.07,.02,0],[.35,.09,.02,0],[.62,.001,.003,0]]),blade([[.1,.07,.02,-.14],[.35,.09,.02,-.16],[.62,.001,.003,-.18]])]),dark([tube([[0,-.2,0],[0,.12,0]],.03),tube([[0,-.2,-.13],[0,.12,-.14]],.03)])])
make('maul',[main([box([0,2.35,0],[1.0,.66,.66])],r=.45),gold([box([-.42,2.35,0],[.1,.72,.72]),box([.42,2.35,0],[.1,.72,.72])]),wood([tube([[0,-1,0],[0,2.6,0]],.07)])])
make('halberd',[wood([tube([[0,-2.2,0],[0,2.9,0]],.055)]),main([blade([[2.8,.06,.05,0],[3.1,.12,.04,0],[3.7,.001,.004,0]]),box([.36,2.55,0],[.5,.62,.05]),tube([[-.05,2.55,0],[-.5,2.45,0]],[.09,.01],6)]),gold([tube([[0,2.2,0],[0,2.3,0]],.09)])])
make('tower',[main([box([0,0,0],[1.5,2.7,.12])],r=.4),red([box([0,0,.05],[1.28,2.46,.1])]),gold([ell([0,.1,.1],np.array([.24,.24,.12]),14,8)])])
make('book',[red([box([0,0,0],[.95,.24,.75])]),('pages',BN,0,.9,[box([.03,0,.02],[.93,.16,.74])]),gold([box([-.3,0,0],[.06,.26,.77])])])
# ---- worn: made around a whole body 1.9 tall, one part for everything that moves by itself
def armor(w=1,bust=0):
    t=turned([[.6,.3*w,.245],[.7,.325*w,.26],[.82,.31*w,.25],[.95,.312*w,.25+bust],[1.06,.285*w,.225+bust*.4],[1.15,.17*w,.15]],22)
    arm=lambda s:[main([ell([s*.32*w,1.06,0],np.array([.15,.14,.15]),14,8),tube([[s*.31*w,1.04,0],[s*.325*w,.95,.005],[s*.336*w,.88,.012],[s*.34*w,.83,.015],[s*.35*w,.77,.02],[s*.36*w,.71,.022]],[.115,.108,.1,.098,.097,.105],12)]),gold([tube([[s*.358*w,.725,.022],[s*.362*w,.695,.023]],.112,12)])]
    return {'torso':[main([t]),gold([turned([[.59,.31*w,.255],[.63,.318*w,.262]],22),turned([[1.125,.185*w,.165],[1.165,.18*w,.16]],18)]),gold([ell([0,.625,.262],np.array([.06,.05,.03]),12,8)])],'arm_right':arm(1),'arm_left':arm(-1)}
make('cuirass',nodes=armor());make('cuirass_women',nodes=armor(.93,.05))
leg=lambda s:[main([tube([[s*.145,.68,0],[s*.145,.55,0],[s*.145,.44,0],[s*.145,.38,0],[s*.145,.32,0],[s*.145,.2,0],[s*.145,.12,0]],[.155,.152,.142,.138,.134,.128,.13],14)]),gold([ell([s*.145,.39,.1],np.array([.075,.075,.06]),10,6)])]
make('platelegs',nodes={'torso':[main([turned([[.6,.3,.245],[.7,.291,.236],[.76,.284,.23]],22)]),dark([turned([[.72,.297,.241],[.765,.291,.236]],22)])],'leg_right':leg(1),'leg_left':leg(-1)})
make('helm',nodes={'head':[main([ell([0,1.49,0],np.array([.345,.36,.345]),22,12),turned([[1.16,.27,.27],[1.24,.31,.31],[1.4,.345,.345]],22)]),dark([box([0,1.52,.335],[.36,.05,.05]),box([0,1.4,.33],[.045,.22,.05])]),gold([turned([[1.6,.33,.33],[1.64,.318,.318]],22)]),red([ell([0,1.86,-.08],np.array([.05,.14,.24]),10,8)])]})
make('ring',[main([hoop([0,0,0],.62,.16,'y')],c=GD),('gem',(.15,.55,.9),.1,.08,[ell([0,.12,.72],np.array([.34,.3,.26]),8,5)])])
make('amulet',[gold([hoop([0,.05,0],.66,.045,'y'),tube([[-.2,.02,.63],[0,-.42,.82]],.03,6),tube([[.2,.02,.63],[0,-.42,.82]],.03,6)]),('gem',(.2,.75,.4),.1,.08,[ell([0,-.55,.84],np.array([.2,.24,.12]),8,5)])])
make('quiver',[wood([turned([[-.95,.0,.0],[-.95,.2,.2],[.55,.27,.27]],14)]),gold([turned([[.45,.285,.285],[.58,.29,.29]],14)]),main([tube([[x,.2,z],[x*1.15,1.0,z*1.15]],.025,5) for x,z in((-.1,-.05),(.09,.06),(0,.13),(.05,-.12))]),red([box([x*1.15,.95,z*1.15],[.13,.24,.015]) for x,z in((-.1,-.05),(.09,.06),(0,.13),(.05,-.12))])])
cl=[]
for k in range(9):
    y=.82-k*.26;w=.42+k*.055;z=-.02-.022*k*k*.5;cl.append((y,w,z))
def sheet(l,dz,flip):
    v=[];n=[];uv=[];i=[];S=12
    for a,(y,w,z) in enumerate(l):
        for b in range(S+1):
            t=b/S*2-1;v.append([t*w,y,z+dz+.16*t*t+.025*sin(t*9)*(a/8)]);n.append([-.3*t*flip,0,-1*flip]);uv.append([b/S,a/8])
    for a in range(len(l)-1):
        for b in range(S):
            k=a*(S+1)+b;q=[[k,k+1,k+S+2],[k,k+S+2,k+S+1]];i+=q if flip<0 else [t[::-1] for t in q]
    n=np.array(n,float);n/=np.linalg.norm(n,axis=1)[:,None];return dict(v=np.array(v,float),n=n,uv=np.array(uv,float),i=np.array(i))
make('cloak',[red([sheet(cl,0,1)]),dark([sheet(cl,.02,-1)]),gold([ell([-.36,.8,.12],np.array([.09,.09,.06]),10,6),ell([.36,.8,.12],np.array([.09,.09,.06]),10,6)])])
# the same saber with far fewer faces, for people far away
make('saber_far',[main([box([0,1.05,.05],[.05,1.7,.16])]),wood([box([0,-.05,0],[.1,.5,.1])])])
glb=lambda n,**k:dict(glb='models/%s.glb'%n,**k)
tier=dict(bronze='#a8672f',iron='#7d7f86',steel='#b9c0cc',green='#4f8f5a',violet='#5a4fae',black='#2b2830')
M={
 # one hand, and one shape in many colors: each item only says which color its metal is
 'f:fiddles':glb('saber',rest='belt',lod='models/saber_far.glb'),
 'fiddles3':glb('saber',tint={'main metal':tier['violet']},trim='#e9e4d0'),
 'fiddles0':glb('dagger',hold='dagger'),'fiddles1':glb('claws',hold='fist'),'fiddles2':glb('crossbow',hold='crossbow',grip2=[0,-.1,.8]),'fiddles4':glb('knife',hold='thrown'),'fiddles5':glb('maul',hold='heavy',grip2=[0,-.7,0]),'fiddles6':glb('halberd',hold='upright',grip2=[0,.9,0]),
 'f:sunshade':glb('great',hold='two_hand',grip2=[0,-.55,0],rest='back'),'sunshade0':glb('great',hold='two_hand',grip2=[0,-.55,0],rest='shoulder',tint=tier['black']),
 'f:festival':glb('spear',hold='polearm',grip2=[0,.9,0]),'f:bells':glb('bow',hold='bow',grip2=[0,0,-1.05]),'f:canes':glb('staff',hold='staff'),'f:ladles':glb('whip',hold='whip',holdAngle=[0,20,0]),'f:kites':glb('saber',hold='dual'),
 'f:drums':glb('kite',hold='shield'),'drums_0':glb('tower',hold='shield',pos=[-.15,-.1,.15]),'f:baskets':glb('book',hold='orb'),
 # armor made around the body. The men's and women's shapes differ, and the body under it is hidden
 'f:vests':glb('cuirass',glbf='models/cuirass_women.glb',space='body',tint=tier['steel']),'f:slacks':glb('platelegs',space='body'),'f:caps':glb('helm',space='body',hides=['head','hair','beard','face']),
 'f:signets':glb('ring'),'f:scarves':glb('amulet'),'f:marble':glb('quiver',mount='quiver'),'f:whistles':glb('quiver',mount='hip',scale=.7),'f:cloaks':glb('cloak')}
for i,t in enumerate(['bronze','iron','green','violet','black']):
    M['vests%d'%i]=glb('cuirass',glbf='models/cuirass_women.glb',space='body',tint=tier[t]);M['slacks_%d'%i]=glb('platelegs',space='body',tint=tier[t]);M['caps_%d'%i]=glb('helm',space='body',hides=['head','hair','beard','face'],tint=tier[t])
theme=dict(name='Holds sample',meshes=M,kinds=dict(sunshade='greatsword',festival='spear',bells='longbow',canes='staff',ladles='whip',kites='saber pair',fiddles='saber',drums='kite shield',baskets='book',vests='cuirass',slacks='platelegs',caps='helm',signets='ring',scarves='amulet',marble='quiver',whistles='arrow pouch',cloaks='cloak'),names=dict(fiddles0='Low dagger',fiddles1='Iron claws',fiddles2='Oak crossbow',fiddles4='Throwing knives',fiddles5='Great maul',fiddles6='Tall halberd',drums_0='Tower shield'))
if __name__=='__main__':
    with zipfile.ZipFile('samples/holds-sample.theme','w',zipfile.ZIP_DEFLATED) as q:
        q.writestr('theme.json',json.dumps(dict(app='Bellhollow',type='theme',version=4,theme=theme),indent=1))
        for n,b in FILES.items():q.writestr('models/'+n,b)
