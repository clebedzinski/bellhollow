# Makes samples/holds-sample.theme: one simple weapon for every way of holding things, written by hand as .glb.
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
def make(f,parts):
    g=G();ms={}
    P=[]
    for col,metal,rough,shapes in parts:
        m=g.mat(name='m%d'%len(P),pbrMetallicRoughness=dict(baseColorFactor=[*col,1],metallicFactor=metal,roughnessFactor=rough));q=join(shapes);q['m']=m;P.append(q)
    g.node(True,mesh=g.mesh(P));FILES[f]=g.save()
ST=(.75,.78,.85);WD=(.36,.2,.1);GD=(.9,.65,.2);RD=(.7,.12,.1);DK=(.12,.1,.13)
red=lambda y:ell([0,y,0],np.array([.09,.09,.09]),10,6)
make('great.glb',[(ST,1,.3,[blade([[.25,.17,.05,0],[2.7,.14,.04,0],[3.15,.001,.004,0]])]),(GD,1,.35,[box([0,.24,0],[.95,.12,.14]),ell([0,-.86,0],np.array([.11,.11,.11]),12,8)]),(WD,0,.8,[tube([[0,-.8,0],[0,.2,0]],.06)])])
make('spear.glb',[(WD,0,.7,[tube([[0,-2.2,0],[0,2.6,0]],.055)]),(ST,1,.3,[blade([[2.5,.05,.04,0],[2.75,.17,.05,0],[3.4,.001,.004,0]])]),(RD,0,.8,[tube([[0,2.3,0],[0,2.55,0]],[.13,.07])])])
c=lambda s:[[0,s*y,-.55*(y/1.7)**2+(.22 if y>1.62 else 0)*0] for y in np.linspace(0,1.7,9)]
make('bow.glb',[(WD,0,.6,[tube(c(1),[.075-.005*k for k in range(9)]),tube(c(-1),[.075-.005*k for k in range(9)])]),((.9,.88,.8),0,.9,[tube([[0,1.7,-.55],[0,0,-1.05]],.012,5),tube([[0,-1.7,-.55],[0,0,-1.05]],.012,5)]),(ST,1,.3,[tube([[0,0,-1.05],[0,0,.55]],.02,5),tube([[0,0,.55],[0,0,.75]],[.06,.004],5)])])
make('staff.glb',[(WD,0,.7,[tube([[0,-2.5,0],[.03,-1,0],[-.02,.6,0],[0,2.2,0]],[.05,.06,.065,.08])]),((.3,.6,.95),.1,.15,[ell([0,2.5,0],np.array([.26,.26,.26]),16,10)]),(GD,1,.35,[tube([[0,2.1,0],[0,2.32,0]],[.09,.2])])])
wh=[[.09*math.sin(k*.6)*k/6,.3+k*.14,.1*math.cos(k*.5)*k/8-.05] for k in range(14)]
make('whip.glb',[(DK,0,.6,[tube([[0,-.3,0],[0,.35,0]],.07)]),(RD,0,.7,[tube(wh,[.055-.0036*k for k in range(14)],7)])])
make('kite.glb',[(ST,1,.35,[ell([0,0,0],np.array([.85,1.15,.18]),20,10)]),(RD,0,.6,[ell([0,0,.06],np.array([.7,.98,.16]),20,10)]),(GD,1,.3,[ell([0,0,.2],np.array([.2,.2,.1]),14,8),box([0,0,.18],[.12,1.7,.06])])])
make('saber.glb',[(ST,1,.3,[blade([[.22,.035,.09,0],[.9,.035,.09,.02],[1.5,.03,.08,.1],[1.95,.002,.01,.26]])]),(GD,1,.35,[box([0,.2,0],[.5,.1,.14])]),(WD,0,.8,[tube([[0,-.32,0],[0,.2,0]],.06)])])

glb=lambda n,**k:dict(glb='models/%s.glb'%n,**k)
theme=dict(name='Holds sample',meshes={
 'f:sunshade':glb('great',hold='two_hand',grip2=[0,-.55,0]),
 'f:festival':glb('spear',hold='polearm',grip2=[0,.9,0]),
 'f:bells':glb('bow',hold='bow',grip2=[0,0,-1.05]),
 'f:canes':glb('staff',hold='staff'),
 'f:ladles':glb('whip',hold='whip'),
 'f:kites':glb('saber',hold='dual'),
 'f:fiddles':glb('saber'),
 'f:drums':glb('kite',hold='shield'),
 'f:baskets':glb('kite',hold='shield')},
 kinds=dict(sunshade='greatsword',festival='spear',bells='longbow',canes='staff',ladles='whip',kites='saber pair',fiddles='saber',drums='kite shield',baskets='oval shield'))
with zipfile.ZipFile('samples/holds-sample.theme','w',zipfile.ZIP_DEFLATED) as q:
    q.writestr('theme.json',json.dumps(dict(app='Bellhollow',type='theme',version=3,theme=theme),indent=1))
    for n,b in FILES.items():q.writestr('models/'+n,b)
