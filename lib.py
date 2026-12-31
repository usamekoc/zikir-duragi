import bpy,math,sys,time
from mathutils import Vector as V,Matrix as M,Quaternion as Q
import os
R=os.environ.get('RB','/home/claude/insan/rb')+'/Assets/Avatars/Adults/'
class Kisi:
    def __init__(s,k,on):
        bpy.ops.import_scene.fbx(filepath=f'{R}{k}/Export/{k}_facial.fbx')
        s.A=[o for o in bpy.context.selected_objects if o.type=='ARMATURE'][0];s.m=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];s.pb=s.A.pose.bones
        if s.A.animation_data:s.A.animation_data_clear()
        for p in s.m.data.polygons:p.use_smooth=True
        for mt in s.m.data.materials:
            ad=mt.name.split('.')[0].split('_')[-1];mt.use_nodes=True;n=mt.node_tree.nodes;l=mt.node_tree.links;n.clear()
            o=n.new('ShaderNodeOutputMaterial');b=n.new('ShaderNodeBsdfPrincipled');l.new(b.outputs[0],o.inputs[0])
            def tex(x,nc=False):
                t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{R}{k}/Textures/{on}_{x}.tga');
                if nc:t.image.colorspace_settings.name='Non-Color'
                return t
            if ad=='opacity':
                t=tex('opacity_color');l.new(t.outputs[0],b.inputs['Base Color']);l.new(t.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.7;continue
            t=tex(ad+'_color');l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62 if ad=='head' else .82
            b.inputs['Specular IOR Level'].default_value=.3
            if ad=='head':b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.012,.005,.003);b.inputs['Subsurface Scale'].default_value=1
            nt=tex(ad+'_normal',True);nm=n.new('ShaderNodeNormalMap');nm.inputs[0].default_value=.9;l.new(nt.outputs[0],nm.inputs[1]);l.new(nm.outputs[0],b.inputs['Normal'])
        for p in s.pb:p.rotation_mode='QUATERNION'
        s.up();s.ilk={p.name:p.matrix_basis.copy() for p in s.pb};s.dk={p.name:(s.A.matrix_world@p.matrix).copy() for p in s.pb}
    def up(s):bpy.context.view_layer.update()
    def b(s,n):return s.pb['Bip01 '+n]
    def p(s,n):return (s.A.matrix_world@s.b(n).matrix).translation.copy()
    def sifir(s):
        for p in s.pb:p.matrix_basis=s.ilk[p.name]
        s.up()
    def koy(s,n,mw):s.b(n).matrix=s.A.matrix_world.inverted()@mw;s.up()
    def don(s,n,q):
        mw=s.A.matrix_world@s.b(n).matrix;h=mw.translation.copy();s.koy(n,M.Translation(h)@q.to_matrix().to_4x4()@M.Translation(-h)@mw)
    def tasi(s,n,h):
        mw=s.A.matrix_world@s.b(n).matrix;mw=mw.copy();mw.translation=h;s.koy(n,mw)
    def ek(s,n,eks,der):s.don(n,Q(V(eks),math.radians(der)))
    def yonelt(s,n,c,hed):
        a=(s.p(c)-s.p(n)).normalized();s.don(n,a.rotation_difference((V(hed)-s.p(n)).normalized()))
    def ik(s,u,a,e,hed,kutup):
        hed=V(hed);h=s.p(u);l1=(s.p(a)-h).length;l2=(s.p(e)-s.p(a)).length;d=hed-h;L=min(d.length,(l1+l2)*.999);d.normalize();x=(l1*l1-l2*l2+L*L)/(2*L);y=math.sqrt(max(0,l1*l1-x*x));k=V(kutup)-h;k=(k-d*k.dot(d)).normalized();ds=h+d*x+k*y
        s.yonelt(u,a,ds);s.yonelt(a,e,h+d*L)
        return (hed-s.p(e)).length
    def el(s,y,ileri,avuc):
        """eli yönelt: parmakların yönü ve avucun baktığı yön (dünya)"""
        n=f'{y} Hand';f=lambda:((s.p(f'{y} Finger2')-s.p(n)).normalized());ileri=V(ileri).normalized();avuc=V(avuc);avuc=(avuc-ileri*avuc.dot(ileri)).normalized()
        s.don(n,f().rotation_difference(ileri))
        g=(s.p(f'{y} Finger1')-s.p(f'{y} Finger4'));t=f().cross(g).normalized()*(1 if y=='L' else -1)*s.avs
        t=(t-ileri*t.dot(ileri)).normalized();a=math.atan2(t.cross(avuc).dot(ileri),t.dot(avuc));s.don(n,Q(ileri,a))
    avs=1
    def parmak(s,y,der,bas=0):
        """parmakları avuca doğru bük"""
        f=(s.p(f'{y} Finger2')-s.p(f'{y} Hand'));g=(s.p(f'{y} Finger1')-s.p(f'{y} Finger4')).normalized()
        for k in '1234':
            for j,c in (('',1),('1',1.1),('2',.7)):s.don(f'{y} Finger{k}{j}',Q(g,math.radians(der*c*(1 if y=='L' else -1)*s.pys)))
    pys=1
def sahne(gen=512,yuk=512,orn=40):
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=orn;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x=gen;S.render.resolution_y=yuk;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35;S.render.image_settings.file_format='PNG';S.render.use_persistent_data=True
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.95,.97,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    def mat(ad,r,p=.85):
        m=bpy.data.materials.new(ad);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*r,1);b.inputs['Roughness'].default_value=p;return m
    def isik(k,e,b,h,r=(1,1,1)):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=b;l.color=r;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=k;o.rotation_euler=(V(h)-V(k)).to_track_quat('-Z','Y').to_euler()
    isik((-3.2,-2.8,3.6),230,2,(0,-.4,.6),(1,.95,.88));isik((1.2,-4.5,2.6),45,2.5,(0,0,.8),(.88,.94,1))
    return S,mat
def kamera(k,h,odak=55):
    S=bpy.context.scene;c=S.camera
    if not c:c=bpy.data.objects.new('k',bpy.data.cameras.new('k'));S.collection.objects.link(c);S.camera=c
    c.data.lens=odak;c.location=k;c.rotation_euler=(V(h)-V(k)).to_track_quat('-Z','Y').to_euler()
def cek(f):bpy.context.scene.render.filepath=f;t=time.time();bpy.ops.render.render(write_still=True);print('cekim',f,round(time.time()-t,1),flush=True)
