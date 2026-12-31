from lib import *
def corap(s,rk):
    """sandalet yerine çorap: ayak yüzeylerini ayrı düz malzemeye al"""
    me=s.m.data;vg={g.index:g.name for g in s.m.vertex_groups};ay=set()
    for v in me.vertices:
        if v.groups:
            g=max(v.groups,key=lambda g:g.weight)
            if vg[g.group].endswith(('Foot','Toe0')):ay.add(v.index)
    m=bpy.data.materials.new('corap');m.use_nodes=True;n=m.node_tree.nodes;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(*rk,1);b.inputs['Roughness'].default_value=.95
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=500;u=n.new('ShaderNodeBump');u.inputs[0].default_value=.12;m.node_tree.links.new(t.outputs[0],u.inputs['Height']);m.node_tree.links.new(u.outputs[0],b.inputs['Normal'])
    me.materials.append(m);i=len(me.materials)-1
    for p in me.polygons:
        if sum(v in ay for v in p.vertices)>=len(p.vertices)-0 and max((s.m.matrix_world@me.vertices[v].co).z for v in p.vertices)<.115:p.material_index=i
def seccade(S,mat):
    from PIL import Image,ImageDraw,ImageFilter
    import os
    f='/tmp/sec.png'
    W,H=700,1200;a=Image.new('RGB',(W,H),(22,84,66));d=ImageDraw.Draw(a);al=(196,160,92);kr=(226,214,184)
    for k,c in((26,al),(34,(22,84,66)),(70,(120,34,38)),(78,al)):d.rectangle((k,k,W-k,H-k),fill=c)
    d.rectangle((86,86,W-86,H-86),fill=(24,92,72))
    for y in range(52,H-40,36):
        for x in(52,W-52):d.polygon([(x,y-11),(x+9,y),(x,y+11),(x-9,y)],fill=kr)
    for x in range(88,W-80,36):
        for y in(52,H-52):d.polygon([(x-11,y),(x,y-9),(x+11,y),(x,y+9)],fill=kr)
    d.rectangle((150,420,W-150,H-130),fill=al);d.pieslice((150,180,W-150,660),180,360,fill=al);d.polygon([(W//2,130),(W//2-70,230),(W//2+70,230)],fill=al)
    d.rectangle((160,420,W-160,H-140),fill=(16,70,58));d.pieslice((160,192,W-160,650),180,360,fill=(16,70,58));d.polygon([(W//2,150),(W//2-60,236),(W//2+60,236)],fill=(16,70,58))
    a.save(f)
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(.80,1.42,.012);o.location=(0,-.53,.006)
    m=mat('sec',(1,1,1),.97);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);c=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.pi);mp.inputs['Location'].default_value=(1,1,0);l.new(c.outputs['Generated'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs[0]);l.new(t.outputs[0],b.inputs['Base Color'])
    z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=350;u=n.new('ShaderNodeBump');u.inputs[0].default_value=.25;l.new(z.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal']);o.data.materials.append(m);return o
def oda(mat):
    bpy.ops.mesh.primitive_plane_add(size=60,location=(3.4,0,0),rotation=(0,math.pi/2,0));bpy.context.object.data.materials.append(mat('duvar2',(.80,.77,.70),.95))
    bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(mat('zemin',(.62,.53,.42),.7))
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,3.2,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(mat('duvar',(.80,.77,.70),.95))
T=.012
def govde(s,kalca,e,bas=0,boyun=0):
    """kalça yeri; e: bel eğimi (öne +), toplam derece; bas: başın ek eğimi"""
    s.tasi('Pelvis',V(kalca))
    s.ek('Spine',(1,0,0),e*.0)
    if e:
        s.ek('Pelvis',(1,0,0),e*.62)
        for n in('Spine1','Spine2'):s.ek(n,(1,0,0),e*.19)
    if boyun:s.ek('Neck',(1,0,0),boyun)
    if bas:s.ek('Head',(1,0,0),bas)
def bacak(s,L,R=None,diz=(0,-3,.5)):
    for y,k in(('L',L),('R',R or (-L[0],*L[1:]))):s.ik(f'{y} Thigh',f'{y} Calf',f'{y} Foot',k,(k[0]*1.2,)+tuple(diz[1:]))
def ayakduz(s,y,yon=(0,-1,-.0)):
    """tabanı yere bas"""
    n=f'{y} Foot';d=(s.p(f'{y} Toe0')-s.p(n));h=V((yon[0],yon[1],0)).normalized()*math.hypot(.118,.034);h.z=-.10;s.don(n,d.rotation_difference(h))
def kollar(s,L,Rr=None,dirsek=(.7,.4,.9)):
    Rr=Rr or (-L[0],*L[1:])
    s.ik('L UpperArm','L Forearm','L Hand',L,dirsek);s.ik('R UpperArm','R Forearm','R Hand',Rr,(-dirsek[0],*dirsek[1:]))
def ayakta(s,bas=14):
    s.sifir();govde(s,(0,0,s.dk['Bip01 Pelvis'].translation.z-.004+T),0,bas*.5,bas*.5);bacak(s,(.10,.015,.102+T));[ayakduz(s,y,(.15 if y=='L' else -.15,-1)) for y in'LR']
def dur(s):
    ayakta(s);kollar(s,(.285,-.02,.86),dirsek=(.6,.8,1));[(s.el(y,(.02,-.12,-1),(-1 if y=='L' else 1,.1,0)),s.parmak(y,9)) for y in'LR']
def tekbir(s):
    ayakta(s,3);kollar(s,(.165,-.075,1.555),dirsek=(1,-.25,.6));[(s.el(y,(-.03 if y=='L' else .03,-.06,1),(0,-1,0)),s.parmak(y,3)) for y in'LR']
def kiyam(s):
    ayakta(s,20);kollar(s,(.10,-.185,.985),(-.075,-.225,1.0),(.75,.25,1.0));s.el('L',(-1,-.15,-.12),(0,1,0));s.parmak('L',6);s.el('R',(1,-.05,-.1),(0,1,-.0));s.parmak('R',12)
def ruku(s):
    s.sifir();govde(s,(0,.20,.87+T),0);s.ek('Pelvis',(1,0,0),80);s.ek('Spine1',(1,0,0),6);s.ek('Spine2',(1,0,0),4);s.ek('Neck',(1,0,0),-8);s.ek('Head',(1,0,0),-4)
    bacak(s,(.10,.05,.102+T));[ayakduz(s,y,(.12 if y=='L' else -.12,-1)) for y in'LR']
    dz=s.p('L Calf')
    kollar(s,(dz.x+.035,dz.y-.085,dz.z+.10),dirsek=(1.2,-.6,.8));[(s.el(y,(0,.05,-1),(0,1,.1)),s.parmak(y,16)) for y in'LR']
def secde(s,h=(-.10,.56),e=(118,10,8,4,-22)):
    s.sifir();govde(s,(0,h[0],h[1]),0)
    for n,a in zip(('Pelvis','Spine1','Spine2','Neck','Head'),e):s.ek(n,(1,0,0),a)
    for y,x in(('L',1),('R',-1)):
        s.ik(f'{y} Thigh',f'{y} Calf',f'{y} Foot',(.11*x,.27,.10+T),(.13*x,-2,-.6))
        s.yonelt(f'{y} Foot',f'{y} Toe0',s.p(f'{y} Foot')+V((0,-.03,-1)));s.yonelt
    b=s.p('Head')
    kollar(s,(.225,b.y-.01,.045),dirsek=(1.3,.1,1.3));[(s.el(y,(0,-1,-.05),(0,0,-1)),s.parmak(y,0)) for y in'LR']
def otur(s,yan=0,kz=1.0):
    s.sifir();govde(s,(0,.17,.235),4,8,8)
    s.ik('L Thigh','L Calf','L Foot',(.055,.21,.075),(.16,-3,kz));s.yonelt('L Foot','L Toe0',s.p('L Foot')+V((-.6,.7,-.15)))
    s.ik('R Thigh','R Calf','R Foot',(-.135,.23,.115),(-.16,-3,kz));s.yonelt('R Foot','R Toe0',s.p('R Foot')+V((0,-.05,-1)))
    dz=s.p('L Calf')
    kollar(s,(.125,-.0,.275),dirsek=(.8,.5,.5));[(s.el(y,(0,-1,-.22),(0,0,-1)),s.parmak(y,7)) for y in'LR']
    if yan:
        s.ek('Head',(1,0,0),-10);s.ek('Neck',(0,0,1),-yan*26);s.ek('Head',(0,0,1),-yan*42)
def k_tekbir(s):
    ayakta(s,3);kollar(s,(.165,-.10,1.26),dirsek=(.9,.1,.7));[(s.el(y,(0,-.05,1),(0,-1,0)),s.parmak(y,2)) for y in'LR']
def k_kiyam(s):
    ayakta(s,18);kollar(s,(.075,-.175,1.165),(-.045,-.215,1.175),(.75,.3,1.0));s.el('L',(-1,-.12,.05),(0,1,0));s.parmak('L',4);s.el('R',(1,-.05,.03),(0,1,0));s.parmak('R',4)
def k_ruku(s):
    s.sifir();govde(s,(0,.15,.915+T),0);s.ek('Pelvis',(1,0,0),52);s.ek('Spine1',(1,0,0),6);s.ek('Spine2',(1,0,0),5);s.ek('Neck',(1,0,0),2);s.ek('Head',(1,0,0),2)
    bacak(s,(.07,.04,.102+T),diz=(0,-1,.5));[ayakduz(s,y,(.08 if y=='L' else -.08,-1)) for y in'LR'];dz=s.p('L Calf')
    kollar(s,(.10,dz.y-.10,dz.z+.17),dirsek=(.6,.2,.8));[(s.el(y,(0,.0,-1),(0,1,.0)),s.parmak(y,4)) for y in'LR']
def k_secde(s):
    s.sifir();govde(s,(0,.10,.40),0)
    for n,a in zip(('Pelvis','Spine1','Spine2','Neck','Head'),(106,12,8,4,-18)):s.ek(n,(1,0,0),a)
    for y,x in(('L',1),('R',-1)):s.ik(f'{y} Thigh',f'{y} Calf',f'{y} Foot',(.075*x-.05,.33,.075),(.09*x,-3,.75));s.yonelt(f'{y} Foot',f'{y} Toe0',s.p(f'{y} Foot')+V((-.25,.9,-.25)))
    b=s.p('Head');kollar(s,(.15,b.y+.02,.045),dirsek=(.5,.6,.2));[(s.el(y,(0,-1,-.05),(0,0,-1)),s.parmak(y,0)) for y in'LR']
def k_otur(s,yan=0):
    s.sifir();govde(s,(.03,.20,.19),4,8,8)
    s.ik('L Thigh','L Calf','L Foot',(-.10,.26,.06),(.12,-3,.55));s.yonelt('L Foot','L Toe0',s.p('L Foot')+V((-1,.35,-.12)))
    s.ik('R Thigh','R Calf','R Foot',(-.22,.22,.07),(-.10,-3,.55));s.yonelt('R Foot','R Toe0',s.p('R Foot')+V((-.9,.5,-.12)))
    kollar(s,(.115,.03,.262),(-.085,.03,.262),dirsek=(.6,.5,.5));[(s.el(y,(0,-1,-.42),(0,0,-1)),s.parmak(y,4)) for y in'LR']
    if yan:s.ek('Head',(1,0,0),-10);s.ek('Neck',(0,0,1),-yan*22);s.ek('Head',(0,0,1),-yan*36)
KAY=-.33  # secde ve oturuş, ayak uçları yerinden oynamadan öne düşer
def kay(f):
    def g(s):f(s);s.tasi('Pelvis',s.p('Pelvis')+V((0,KAY,0)))
    return g
def diz(s):
    """secdeye inerken/kalkarken dizlerin yere değdiği an"""
    s.sifir();govde(s,(0,.02,.545),0);s.ek('Pelvis',(1,0,0),24);s.ek('Spine1',(1,0,0),6);s.ek('Spine2',(1,0,0),5)
    for y,x in(('L',1),('R',-1)):s.ik(f'{y} Thigh',f'{y} Calf',f'{y} Foot',(.10*x,.27,.115),(.12*x,-3,-.75));s.yonelt(f'{y} Foot',f'{y} Toe0',s.p(f'{y} Foot')+V((0,-.03,-1)))
    kollar(s,(.17,-.24,.50),dirsek=(.8,.4,.9));[(s.el(y,(0,-.5,-1),(-1 if y=='L' else 1,.2,-.3)),s.parmak(y,10)) for y in'LR']
E_=dict(dur=dur,tekbir=tekbir,kiyam=kiyam,ruku=ruku,diz=kay(diz),secde=kay(secde),otur=kay(otur),sag=kay(lambda s:otur(s,1)),sol=kay(lambda s:otur(s,-1)))
K=dict(dur=dur,tekbir=k_tekbir,kiyam=k_kiyam,ruku=k_ruku,diz=kay(diz),secde=kay(k_secde),otur=kay(k_otur),sag=kay(lambda s:k_otur(s,1)),sol=kay(lambda s:k_otur(s,-1)))
D=E_

def tabut(mat):
    """musalla taşı üstünde örtülü tabut"""
    def kutu(o,k,m,b=.02):
        bpy.ops.mesh.primitive_cube_add(size=1,location=k);x=bpy.context.object;x.scale=o;bpy.ops.object.transform_apply(location=False,scale=True);x.data.materials.append(m);v=x.modifiers.new('b','BEVEL');v.width=b;v.segments=4;return x
    ta=mat('tas',(.72,.70,.66),.8);ye=mat('ortu',(.02,.17,.09),.9);sa=mat('serit',(.62,.47,.16),.6);ah=mat('ahsap',(.28,.15,.07),.55)
    kutu((2.05,.72,.62),(0,-1.35,.31),ta,.03);kutu((1.85,.50,.12),(0,-1.35,.69),ah);kutu((1.90,.55,.30),(0,-1.35,.83),ye,.06);kutu((1.91,.56,.03),(0,-1.35,.90),sa,.004)
