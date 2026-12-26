# Writes the models used in samples/model-sample.theme, plus a few broken ones for testing. A worked example of making .glb files in code.
# Run: python3 tools/make-sample-models.py some-folder   (needs numpy and Pillow)
import struct,json,math,io,os,sys,numpy as np
from PIL import Image,ImageDraw
OUT=sys.argv[1] if len(sys.argv)>1 else 'sample-models'
os.makedirs(OUT,exist_ok=True)
def png(im,f='PNG',**k):
    b=io.BytesIO();im.save(b,f,**k);return b.getvalue()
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
    def save(s,f):
        j={k:v for k,v in s.j.items() if v!=[]};j['buffers']=[{'byteLength':len(s.bin)}];t=json.dumps(j).encode();t+=b' '*(-len(t)%4);b=s.bin+b'\0'*(-len(s.bin)%4)
        open(f,'wb').write(struct.pack('<III',0x46546c67,2,12+8+len(t)+8+len(b))+struct.pack('<II',len(t),0x4e4f534a)+t+struct.pack('<II',len(b),0x4e4942)+b)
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
def tex(fn,n=512): 
    y,x=np.mgrid[0:n,0:n]/n;return Image.fromarray(np.clip(np.stack(fn(x,y),-1)*255,0,255).astype(np.uint8))
noise=lambda x,y,k,s=0:(np.sin(x*k*6.28+np.sin(y*k*4.1+s)*2)*np.sin(y*k*6.28+np.cos(x*k*3.7+s)*2)*.5+.5)
# ---- 1. a rigged character, 180 units tall, arms straight out, Mixamo-style names. +x is its left
def rigged(f,T=True,h=180.,squat=1.):
    g=G();u=h/1.9;J=[('Hips',-1,(0,1.0*squat,0)),('Spine',0,(0,1.2*squat,0)),('Neck',1,(0,1.5*squat,0)),('Head',2,(0,1.58*squat,0)),('LeftShoulder',1,(.06,1.45*squat,0)),('LeftArm',4,(.2,1.45*squat,0)),('LeftForeArm',5,(.47,1.45*squat,0)),('LeftHand',6,(.72,1.45*squat,0)),('RightShoulder',1,(-.06,1.45*squat,0)),('RightArm',8,(-.2,1.45*squat,0)),('RightForeArm',9,(-.47,1.45*squat,0)),('RightHand',10,(-.72,1.45*squat,0)),('LeftUpLeg',0,(.1,.95*squat,0)),('LeftLeg',12,(.1,.5*squat,0)),('LeftFoot',13,(.1,.09*squat,0)),('RightUpLeg',0,(-.1,.95*squat,0)),('RightLeg',15,(-.1,.5*squat,0)),('RightFoot',16,(-.1,.09*squat,0))]
    pos=np.array([j[2] for j in J])*u;s=squat;parts=[]
    def add(p,j,m,j2=None,ax=1,lo=0,hi=1):
        k=len(p['v']);jj=np.zeros((k,4));ww=np.zeros((k,4));jj[:,0]=j;ww[:,0]=1
        if j2 is not None:
            t=np.clip((p['v'][:,ax]-lo)/(hi-lo),0,1);jj[:,1]=j2;ww[:,0]=1-t;ww[:,1]=t
        p['v']=p['v']*u;p['j']=jj;p['w']=ww;p['m']=m;parts.append(p)
    sk=g.img(png(tex(lambda x,y:[.86+.1*noise(x,y,9)]*3)));cl=g.img(png(tex(lambda x,y:[.25+.75*((np.floor(x*16)+np.floor(y*16))%2*.25+.75*noise(x,y,14)*.6+.25)]*3).convert('RGB'),'WEBP',quality=88),'image/webp')
    A=g.mat(name='skin',pbrMetallicRoughness=dict(baseColorTexture=dict(index=sk),metallicFactor=0,roughnessFactor=.55));B=g.mat(name='shirt',pbrMetallicRoughness=dict(baseColorTexture=dict(index=cl),metallicFactor=0,roughnessFactor=.9));C=g.mat(name='legs',pbrMetallicRoughness=dict(baseColorFactor=[.9,.9,.9,1],metallicFactor=0,roughnessFactor=.8));D=g.mat(name='boots',pbrMetallicRoughness=dict(baseColorFactor=[.12,.07,.04,1],metallicFactor=.1,roughnessFactor=.4));E=g.mat(name='eyes',pbrMetallicRoughness=dict(baseColorFactor=[.02,.02,.05,1],metallicFactor=0,roughnessFactor=.1));H=g.mat(name='hair',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.7))
    add(ell((0,1.22*s,0),(.21,.3*s,.13),24,16),0,B,1,1,1.0*s,1.25*s);add(ell((0,1.71*s,0),(.13,.17,.145),28,20),3,A);add(ell((0,1.76*s,-.02),(.14,.15,.15),24,8),3,H);add(ell((0,1.52*s,0),(.055,.09,.055)),2,A)
    for e in(1,-1):
        add(ell((e*.05,1.72*s,.13),(.018,.024,.02),10,6),3,E);a,b,c=(5,6,7) if e>0 else (9,10,11);add(ell((e*.32,1.45*s,0),(.16,.065,.065),20,10),a,B,b,0,e*.42,e*.52);add(ell((e*.58,1.45*s,0),(.15,.05,.05),20,10),b,A);add(ell((e*.77,1.45*s,0),(.07,.03,.05),14,8),c,A)
        a,b,c=(12,13,14) if e>0 else (15,16,17);add(ell((e*.1,.72*s,0),(.095,.27*s,.1),18,12),a,C,b,1,.6*s,.45*s);add(ell((e*.1,.3*s,0),(.07,.26*s,.075),18,12),b,C);add(ell((e*.1,.06,.05),(.06,.06,.13),16,8),c,D)
    ns=[]
    for k,(n,p,_) in enumerate(J): ns.append(g.node(name='mixamorig:'+n,translation=(pos[k]-(pos[p] if p>=0 else 0)).tolist()))
    for k,(n,p,_) in enumerate(J):
        ch=[ns[q] for q in range(len(J)) if J[q][1]==k]
        if ch:g.j['nodes'][ns[k]]['children']=ch
    by={}
    for p in parts:by.setdefault(p.pop('m'),[]).append(p)
    m=g.mesh([dict(join(l),m=k) for k,l in by.items()]);ib=[]
    for p in pos:
        M=np.eye(4);M[:3,3]=-p;ib.append(M.T.reshape(-1))
    g.j['skins']=[dict(joints=ns,inverseBindMatrices=g.acc(np.array(ib),'MAT4'))];sk=g.node(mesh=m,skin=0,name='Body');r=g.node(True,name='Armature',children=[ns[0],sk]);g.save(f)
rigged(OUT+'/hero.glb');rigged(OUT+'/dwarf.glb',squat=.68)
# ---- 2. a stiff character in separate named pieces, already the right size, facing +z
def golem(f):
    g=G();st=g.img(png(tex(lambda x,y:[.42+.3*noise(x,y,5)+.12*noise(x,y,23,2)]*3)));M=g.mat(name='rock',pbrMetallicRoughness=dict(baseColorTexture=dict(index=st),metallicFactor=0,roughnessFactor=.95));L=g.mat(name='lava',pbrMetallicRoughness=dict(baseColorFactor=[.05,.01,0,1],metallicFactor=0,roughnessFactor=.6),emissiveFactor=[1,.35,.05],extensions={'KHR_materials_emissive_strength':{'emissiveStrength':4}});g.j['extensionsUsed']=['KHR_materials_emissive_strength']
    for n,b in dict(torso=[(ell((0,.92,0),(.33,.36,.24)),M),(ell((0,.98,.2),(.09,.09,.06)),L)],head=[(ell((0,1.42,.03),(.2,.2,.2)),M),(ell((.07,1.45,.2),(.035,.03,.03)),L),(ell((-.07,1.45,.2),(.035,.03,.03)),L)],arm_right=[(ell((.42,.85,0),(.11,.3,.12)),M)],arm_left=[(ell((-.42,.85,0),(.11,.3,.12)),M)],leg_right=[(ell((.15,.3,0),(.13,.32,.14)),M)],leg_left=[(ell((-.15,.3,0),(.13,.32,.14)),M)]).items():
        g.node(True,name=n,mesh=g.mesh([dict(p,m=m) for p,m in b]))
    g.save(f)
golem(OUT+'/golem.glb')
# ---- 3. a sword: brushed metal with a metal-roughness picture and a bump picture
def sword(f):
    g=G();mr=g.img(png(tex(lambda x,y:[0*x,.18+.5*noise(x,y,30)*.6,1+0*x])));nm=g.img(png(tex(lambda x,y:[.5+.18*np.sin(x*6.28*8),.5+0*x,.95+0*x])));B=g.mat(name='blade',pbrMetallicRoughness=dict(baseColorFactor=[.8,.84,.92,1],metallicRoughnessTexture=dict(index=mr)),normalTexture=dict(index=nm,scale=.6));O=g.mat(name='main',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=1,roughnessFactor=.25));R=g.mat(name='second',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.8))
    bl=box((0,1.7,0),(.3,2.6,.07));bl['v'][:,0]*=np.where(bl['v'][:,1]>2.5,.15,1);g.node(True,mesh=g.mesh([dict(bl,m=B),dict(join([box((0,.36,0),(1.0,.14,.2)),ell((0,-.42,0),(.13,.13,.13))]),m=O),dict(box((0,0,0),(.13,.72,.13)),m=R)]));g.save(f)
sword(OUT+'/sword.glb')
def shield(f):
    g=G();b=g.img(png(tex(lambda x,y:[.35+.3*noise(x,y,4),.09+.1*noise(x,y,4),.06+0*x])));e=g.img(png(tex(lambda x,y:[(noise(x,y,3.5)>.72)*1.,(noise(x,y,3.5)>.72)*.42,(noise(x,y,3.5)>.72)*.05])));M=g.mat(name='lava rock',pbrMetallicRoughness=dict(baseColorTexture=dict(index=b),metallicFactor=0,roughnessFactor=.7),emissiveTexture=dict(index=e),emissiveFactor=[1,1,1],extensions={'KHR_materials_emissive_strength':{'emissiveStrength':3}});g.node(True,mesh=g.mesh([dict(ell((0,0,0),(1,1.15,.22),30,18),m=M)]));g.save(f)
shield(OUT+'/shield.glb')
# ---- 4. leggings and a vest made in body space, in named pieces
def armor(f):
    g=G();M=g.mat(name='main',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=1,roughnessFactor=.32));g.node(True,name='torso',mesh=g.mesh([dict(ell((0,.9,0),(.33,.33,.27),28,16),m=M)]))
    for n,x in(('arm_r',.33),('arm_l',-.33)):g.node(True,name=n,mesh=g.mesh([dict(ell((x,1.02,0),(.15,.12,.15)),m=M)]))
    g.save(f)
armor(OUT+'/armor.glb')
def chest(f):
    g=G();y,x=0,0;w=g.img(png(tex(lambda x,y:[.45+.2*noise(x,y*6,3),.27+.13*noise(x,y*6,3),.13+.07*noise(x,y*6,3)])));bn=g.img(png(tex(lambda x,y:[.5+.3*(np.abs(np.sin(y*3.14159*6))<.12),.5+.0*x,.9+0*x])));W=g.mat(name='wood',pbrMetallicRoughness=dict(baseColorTexture=dict(index=w),metallicFactor=0,roughnessFactor=.75),normalTexture=dict(index=bn));I=g.mat(name='iron',pbrMetallicRoughness=dict(baseColorFactor=[.9,.65,.25,1],metallicFactor=1,roughnessFactor=.3));g.node(True,mesh=g.mesh([dict(join([box((0,.35,0),(1.2,.7,.8)),box((0,.8,0),(1.24,.2,.84))]),m=W),dict(join([box((k,.45,0),(.1,.94,.87)) for k in(-.45,0,.45)]),m=I)]));g.save(f)
chest(OUT+'/chest.glb')
# ---- 5. trouble
g=G();g.node(True,mesh=g.mesh([dict(ell((0,0,0),(1,1,1),200,120))]));g.save(OUT+'/heavy.glb')
b=open(OUT+'/sword.glb','rb').read();open(OUT+'/cut.glb','wb').write(b[:len(b)//2]);open(OUT+'/junk.glb','wb').write(b'hello there this is not a model at all, sorry')
g=G();g.j['extensionsRequired']=['KHR_draco_mesh_compression'];g.node(True,mesh=g.mesh([dict(box((0,0,0),(1,1,1)))]));g.save(OUT+'/draco.glb')
g=G();m=g.mesh([dict(box((0,0,0),(1,1,1)))]);a=g.node(True,mesh=m);g.j['nodes'][a]['children']=[a];g.save(OUT+'/loop.glb')
g=G();m=g.mesh([dict(box((0,0,0),(1,1,1)))]);g.j['accessors'][0]['count']=999999;g.node(True,mesh=m);g.save(OUT+'/lies.glb')
# pictures
tex(lambda x,y:[.3+.5*noise(x,y,6),.12+.2*noise(x,y,11),.5+.4*noise(x,y,4)],1024).save(OUT+'/silk.webp',quality=90);tex(lambda x,y:[.5+.35*np.sin(x*6.28*10)*.6,.5+.35*np.sin(y*6.28*10)*.6,.85+0*x]).save(OUT+'/silk_n.png');im=Image.new('RGBA',(256,256),(0,0,0,0));d=ImageDraw.Draw(im);d.ellipse((30,30,226,226),fill=(230,170,40,255));d.ellipse((60,60,196,196),fill=(250,215,90,255));im.save(OUT+'/coin.png')
