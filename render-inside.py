"""Rebuild the static Stand inside panoramas. Run from the repository root.

Tested toolchain: Blender 4.3.2 (Cycles CPU), C++17 with OpenMP, ImageMagick
with WebP support. No add-ons are required. The viewer only needs the WebPs.

    mkdir -p frames
    blender -b -t 8 --python-exit-code 1 -P render-inside.py
    g++ -std=c++17 -Ofast -march=native -fopenmp inside-filter.cpp -o frames/filter

To convert the three passes per image, run this loop in Bash:

    set -eo pipefail
    for rgb in frames/*1[567].png; do
      n=${rgb%.png}
      convert "$rgb" "${n}DiffCol0001.png" "${n}Normal0001.png" -depth 8 rgb:- |
        frames/filter | convert -size 2048x1024 -depth 8 rgb:- -quality 92 \
        -define webp:method=5 "frames/pano-${n##*/}.webp"
    done

Inspect frames/pano-*.webp before replacing the corresponding files at the
site root. Keep frames local. Use a clean frames directory to rebuild all.
Set ROOMS="living study" HEIGHTS="16" for a partial render. SPP sets the
sample limit (10 here, raise for final stills). Coordinates come from inside.js.
Heights are decimetres from the shared floor datum. Blender world position is
(plan X / 1000, -plan Z / 1000, height / 10). Zero yaw points up the plan.

The GLB is a cutaway. Close its ceiling at 2.8 m and fill lintels for this
render only. The world behind the glass is neutral and the light sources
approximate a daytime interior. The source model is never saved or edited.
"""
import bpy,os,math,json
if not bpy.app.background:
 raise RuntimeError('Run in a new background Blender process with -b')
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('Oak-Linen-Apartment.glb'))
scene=bpy.context.scene
scene.render.engine='CYCLES'
cy=scene.cycles
cy.samples=int(os.getenv('SPP','10'))
cy.use_denoising=False
cy.max_bounces=3
cy.diffuse_bounces=2
cy.glossy_bounces=1
cy.sample_clamp_indirect=2.8
cy.use_adaptive_sampling=True
cy.adaptive_threshold=.08
scene.render.resolution_x=2048
scene.render.resolution_y=scene.render.resolution_x//2
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.36
scene.world=bpy.data.worlds.new('Exterior')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.88,.94,1,1)
bg.inputs[1].default_value=2.5
def box(x,z,w,d,y,t):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x+w/2,-z-d/2,y+t/2))
 o=bpy.context.object;o.dimensions=(w,d,t);o.data.materials.append(bpy.data.materials['wall'])
box(-.085,-.38,8.67,11.5,2.8,.08)
box(6.95,11.,2.,.08,0,2.8)
box(6.95,9.98,2.,1.1,-.1,.1)
for a,b,z in [(1.335,2.765,.25),(3.035,4.115,.25),(.74,1.32,7.25),(1.635,2.815,7.25),(4.28,4.86,7.25),(5.74,7.815,.9)]:
 box(a,z-.085,b-a,.17,2.22,.58)
for _,a,b,z,*rest in json.load(open('dims.json'))['doors']:
 box(a/1000,z/1000-.085,(b-a)/1000,.17,2.11,.69)
for o in list(bpy.data.objects):
 if o.name.startswith('Window frames glass'):
  o.hide_render=True
for name,power in [('halo',4),('light',3),('paper',1.7)]:
 m=bpy.data.materials[name]
 bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 bs.inputs['Emission Color'].default_value=(1,.63,.29,1)
 bs.inputs['Emission Strength'].default_value=power
def area(x,z,h,w,p,colour=(1,.875,.73),aim=None):
 data=bpy.data.lights.new('Bounce','AREA')
 data.energy=p;data.color=colour;data.shape='DISK';data.size=w
 o=bpy.data.objects.new('Bounce',data);scene.collection.objects.link(o);o.location=(x,-z,h)
 if aim:o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
area(6.83,.7,1.48,1.95,112,(1,.954,.88),(7,-3.1,.83))
area(7.15,2.87,2.78,1.62,40)
area(7.27,5.65,2.775,1.5,37)
area(6.415,6.24,1.49,.43,9,(1,.63,.32))
area(7.67,8.1,2.76,1,36)
area(4.8,8.73,2.77,1,54)
for x in (2.47,3.93,5.19):area(x,4.025,2.77,.46,8)
area(7.96,6.19,1.45,.25,3.5,(1,.64,.33))
box(2.915,8.235,.17,.725,2.165,.635)
area(1.6,1.95,2.76,1.45,58)
area(4.3,1.88,2.76,1.35,55)
area(2.83,5.93,2.76,1.26,48)
area(.83,5.97,2.76,1,34)
area(4.88,5.97,2.76,.9,34)
area(4.88,7.7,2.76,.6,17)
area(7.82,9.42,2.76,.6,12)
for o in bpy.data.objects:
 if o.type=='MESH' and o.active_material and o.active_material.name=='clear':
  bs=o.active_material.node_tree.nodes.get('Principled BSDF')
  if bs:bs.inputs['Alpha'].default_value=.13
bpy.ops.object.camera_add(rotation=(math.pi/2,0,0))
scene.camera=c=bpy.context.object
c.data.type='PANO';c.data.panorama_type='EQUIRECTANGULAR'
c.data.clip_start=.02
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.use_persistent_data=True
scene.render.image_settings.compression=5
scene.use_nodes=True
tree=scene.node_tree
layer=scene.view_layers[0]
layer.use_pass_diffuse_color=True
layer.use_pass_normal=True
node=next(n for n in tree.nodes if n.type=='R_LAYERS')
outputs=[]
for key in ['DiffCol','Normal']:
 n=tree.nodes.new('CompositorNodeOutputFile')
 n.base_path=os.path.abspath('frames')
 n.format.file_format='PNG'
 n.format.color_mode='RGB'
 n.format.compression=5
 sock=node.outputs[key]
 if key=='Normal':
  mix=tree.nodes.new('CompositorNodeMixRGB')
  mix.inputs[0].default_value=.5
  mix.inputs[1].default_value=(1.,1.,1.,1.)
  tree.links.new(sock,mix.inputs[2])
  sock=mix.outputs[0]
 tree.links.new(sock,n.inputs[0])
 outputs.append((key,n))
with open('inside.js',encoding='utf-8') as script:
 spots,_=json.JSONDecoder().raw_decode(script.read().split('const spots = ',1)[1])
os.makedirs('frames',exist_ok=True)
for h in os.getenv('HEIGHTS','16 15 17').split():
 for k in os.getenv('ROOMS',' '.join(spots)).split():
  if h not in ('15','16','17'):raise ValueError('Expected heights of 15, 16 or 17 decimetres')
  x,z=spots[k][:2]
  c.location=(x/1000,-z/1000,int(h)/10)
  name=k+h
  for key,n in outputs:n.file_slots[0].path=name+key
  scene.render.filepath=os.path.abspath('frames/'+name+'.png')
  if all(os.path.isfile('frames/'+name+suffix+'.png') for suffix in ('','DiffCol0001','Normal0001')):continue
  print('Panorama',name,c.data.panorama_type,scene.render.engine,c.location[:],flush=True)
  bpy.ops.render.render(write_still=True)
