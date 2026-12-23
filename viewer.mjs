import {eyePose,eyeLens,fullHeight} from './eyes.mjs'
import {drawReview} from './review.mjs'
import {drawMeasures} from './measure.mjs'
import {angles,screen} from './angles.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {build} from './model.mjs'
import {surfaceMap,textureOf,uvProject} from './surfaces.mjs'
import baked from './illumination.json' with {type:'json'}

// The soft shadows are specific to the vertices of each room. An edited mesh
// with a different vertex count can still be previewed before a fresh bake.
async function daylight(mode){
  if(!globalThis.DecompressionStream)return null
  try{
    const bytes=Uint8Array.from(atob(baked[mode]),c=>c.charCodeAt(0))
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  }catch{return null}
}
// Distances are metres. Each emitter has a position, falloff radius and strength.
// Bound lamps to room footprints so the worktop cannot light the study through a wall.
const fixtures=[
 [1.70,5.70,3.53,4.52,[[2.3,2.55,4.03,1.4,1.32],[3.92,2.6,4.03,1.4,.82],[5.2,2.6,4.03,1.35,.85]]],
 [0,2.9,-1,4.6, [[.34,.65,2.36,.78,1.85],[.39,1.78,3.34,.93,2.3],[1.45,2.5,1.4,2.15,.71]]],
 [2.9,5.6,-1,3.45,[[4.75,1.27,3.04,1.14,2.35],[4.15,2.45,1.16,2,.78]]],
 [5.6,8.6,-1,.91,[[8.01,2.18,.47,1.32,1.76]]],
 [5.6,8.6,.91,5,[[8.01,2.33,2.65,1.62,1.39],[5.97,.25,2.52,.9,1.37],[6.57,2.34,3.35,2,.42]]],
 [5.6,8.6,5,8.15,[[6.415,1.47,6.24,1.45,2.22],[8.045,1.47,6.29,.84,2.1],[7.54,2.4,7.57,1.3,.65]]],
 [6.95,8.6,8.15,10,[[7.52,2.15,8.55,1.75,1.06]]],
 [2.9,6.95,7.25,10,[[3.42,1.48,9.51,.8,1.18],[4.32,1.48,9.51,.87,1.52],[5.22,1.48,9.51,.85,1.39],[4.94,2.48,8.36,2.13,.93],[4.1,2.44,7.64,1.39,.75]]],
 [0,1.55,4.6,7.25,[[.53,1.72,5.12,1.19,1.59],[.75,2.28,6.67,1.63,1.13]]],
 [4.1,5.6,4.6,7.25,[[4.64,1.72,5.12,1.19,1.59],[4.85,2.28,6.67,1.63,1.13]]],
 [1.55,4.1,4.6,7.25,[[3.53,1.48,6.17,1.25,1.47],[2.41,2.43,5.78,2,.81]]],
 [1.7,5.6,3.45,4.6,[[3.3,2.2,4.13,2.55,1.1]]]
]
export function relight(obj,evening=0,power=1,accent=true){
  if(obj.evening===evening&&obj.power===power&&obj.accent===accent)return
  obj.evening=evening;obj.power=power;obj.accent=accent
  const sky=1-.86*evening,bulb=power*(.12+.88*evening)
  obj.root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry,a=g.attributes.color,base=g.userData.sun,pool=g.userData.pool,extra=g.userData.accent
    if(!base)return
    const c=a.array
    for(let j=0,i=0;j<c.length;j+=3,i++){
      const glow=(pool[i]+(accent&&extra?extra[i]:0))*bulb
      c[j]=base[j]*sky+glow
      c[j+1]=base[j+1]*sky+glow*(.707-.16*evening)
      c[j+2]=base[j+2]*sky*(1+.24*evening)+glow*(.427-.2*evening)
    }
    a.needsUpdate=true
  })
}
function lighting(o,g,key,colors){
  const p=new T.Vector3(),n=new T.Vector3(),normal=new T.Matrix3().getNormalMatrix(o.matrixWorld)
  const pool=new Float32Array(colors.length/3)
  let extra=null
  for(let i=0;i<pool.length;i++){
    const {x,y,z}=p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld)
    n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(normal).normalize()
    for(const [x0,x1,z0,z1,lamps] of fixtures){
      if(x<x0||x>=x1||z<z0||z>=z1)continue
      for(const [lx,ly,lz,r,w] of lamps){
        const a=lx-x,b=ly-y,c=lz-z,d=a*a+b*b+c*c
        const facing=Math.max(0,(n.x*a+n.y*b+n.z*c)/Math.sqrt(d+.0001))
        pool[i]+=w*(.17+.83*facing)/(1+d/(r*r)*2.5)
      }
      break
    }
    let wash=0
    if(x>1.65&&x<6.64&&z>2.6&&z<5.45){
      // Distance from the portal curve or jamb, and low grazing lights.
      const edge=Math.abs(Math.hypot(z-4.025,Math.max(0,y-2.05))-.505)
      const d=Math.hypot(x-5.72,edge)
      wash+=1.45*Math.max(0,1-d/.86)/(1+48*d*d)
      if(y<.84)for(const lx of [2.90,4.26,5.23]){
        const d=((x-lx)/.44)**2+((z-3.65)/.52)**2+((y-.09)/.205)**2
        wash+=(.62+1.16*Math.max(0,n.y))/(1+1.8*d)
      }
    }
    pool[i]*=Math.min(1,colors[3*i]*1.17+.17)
    if(key==='paper'||key==='light')pool[i]=2.32
    if(wash>0||key==='halo'){
      extra??=new Float32Array(pool.length)
      extra[i]=key==='halo'?4.5:wash*Math.min(1,colors[3*i]*1.15+.2)
      if(key==='halo'){colors[3*i]=.17;colors[3*i+1]=.14;colors[3*i+2]=.11}
    }
    if(key==='scenery')pool[i]=.015
  }
  g.userData.sun=colors.slice()
  g.userData.pool=pool;g.userData.accent=extra
}

export async function finish(obj,mode){
  let light=await daylight(mode),count=0
  obj.root.traverse(o=>{if(o.isMesh)count+=o.geometry.attributes.position.count})
  if(light?.length!==count*3)light=null
  let materials={},index=0
  const n=new T.Vector3()
  obj.root.traverse(o=>{
    if(!o.isMesh)return
    const key=o.material.name,g=o.geometry=o.geometry.clone(),a=g.attributes.position
    const norm=g.attributes.normal,colors=new Float32Array(3*a.count)
    const mat=new T.Matrix3().getNormalMatrix(o.matrixWorld)
    for(let i=0;i<a.count;i++){
      let v=.84
      if(!light){n.fromBufferAttribute(norm,i).applyMatrix3(mat).normalize();v=.79+.24*n.y-.2*n.z+.12*n.x}
      let factor=key==='wall'||key==='top'?1.09:1.04
      if(mode==='home'&&key==='floor')factor=1.12
      for(let q=0;q<3;q++){
        let c=light?(light[index++]/154)**2:v
        colors[3*i+q]=Math.max(.06,c*factor)
      }
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    lighting(o,g,key,colors)
    uvProject(g,key,o.position)
    o.material=materials[key]??=new T.MeshBasicMaterial({name:key,transparent:key==='clear',opacity:key==='clear'?.16:1,depthWrite:key!=='clear',color:o.material.color,vertexColors:true,map:surfaceMap(textureOf[key])||null})
  })
  return obj
}

// Rasterise the same lit, textured scene if WebGL is unavailable.
export function soft(canvas){
  const ctx=canvas.getContext('2d',{alpha:true})
  let w,h,img,depth,invW=new Float32Array(0),xyz=new Float32Array(0)
  function resize(W,H){
    let ratio=Math.min(1.7,1680/W,1440/H)
    w=canvas.width=Math.round(W*ratio);h=canvas.height=Math.round(H*ratio)
    img=ctx.createImageData(w,h);depth=new Float32Array(w*h)
  }
  const srgb=Float32Array.from({length:2049},(_,i)=>Math.max(0,1.055*(i/1024)**(1/2.4)-.055))
  function render(scene,cam){
    const out=new Uint32Array(img.data.buffer)
    out.fill(0);depth.fill(500)
    scene.updateMatrixWorld();cam.updateMatrixWorld()
    const cp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    scene.traverseVisible(o=>{
      if(!o.isMesh)return
      if(o.material.name==='clear')return
      const gm=o.geometry,a=gm.attributes.position,id=gm.index?.array,co=gm.attributes.color.array,uv=gm.attributes.uv.array
      const mat=new T.Matrix4().multiplyMatrices(cp,o.matrixWorld).elements,tex=o.material.map?.image,N=tex?.width||1,mask=N-1,buf=tex?.data
      if(xyz.length<a.count*3)xyz=new Float32Array(a.count*3)
      const persp=cam.isPerspectiveCamera
      if(persp&&invW.length<a.count*3)invW=new Float32Array(a.count*3)
      const pos=a.array,clr=o.material.color
      for(let j=0;j<pos.length;j+=3){
        const x=pos[j],y=pos[j+1],z=pos[j+2]
        const iw=persp?(invW[j]=1/(mat[3]*x+mat[7]*y+mat[11]*z+mat[15])):1
        xyz[j]=((mat[0]*x+mat[4]*y+mat[8]*z+mat[12])*iw+1)*w*.5
        xyz[j+1]=(1-(mat[1]*x+mat[5]*y+mat[9]*z+mat[13])*iw)*h*.5
        xyz[j+2]=(mat[2]*x+mat[6]*y+mat[10]*z+mat[14])*iw
      }
      for(let j=0;j<(id?id.length:a.count);j+=3){
        const m=3*(id?id[j]:j),n=3*(id?id[j+1]:j+1),p=3*(id?id[j+2]:j+2)
        if(persp&&(invW[m]<=0||invW[n]<=0||invW[p]<=0))continue
        const A=xyz[m],B=xyz[m+1],C=xyz[n],D=xyz[n+1],E=xyz[p],F=xyz[p+1]
        let det=(D-F)*(A-E)+(E-C)*(B-F)
        if(det>=-.0001)continue
        let x0=Math.max(0,Math.ceil(Math.min(A,C,E))),x1=Math.min(w-1,Math.floor(Math.max(A,C,E))),y0=Math.max(0,Math.ceil(Math.min(B,D,F))),y1=Math.min(h-1,Math.floor(Math.max(B,D,F)))
        if(x1<x0||y1<y0)continue
        const l=m/3*2,r=n/3*2,t=p/3*2,du=(D-F)/det,dv=(F-B)/det
        for(let y=y0;y<=y1;y++){
          let u=((D-F)*(x0-E)+(E-C)*(y-F))/det,v=((F-B)*(x0-E)+(A-E)*(y-F))/det
          for(let x=x0;x<=x1;x++,u+=du,v+=dv){
            const q=1-u-v
            if(u<-.00001||v<-.00001||q<-.00001)continue
            const z=xyz[m+2]*u+xyz[n+2]*v+xyz[p+2]*q,k=y*w+x
            if(z>=depth[k])continue
            depth[k]=z
            let U=u,V=v,Q=q
            if(persp){
              const r=1/(u*invW[m]+v*invW[n]+q*invW[p])
              U=u*invW[m]*r;V=v*invW[n]*r;Q=q*invW[p]*r
            }
            let ti=0
            if(buf){
              let tx=Math.floor((U*uv[l]+V*uv[r]+Q*uv[t])*N)&mask,ty=Math.floor((U*uv[l+1]+V*uv[r+1]+Q*uv[t+1])*N)&mask
              ti=(ty*N+tx)*4
            }
            const R=srgb[Math.min(2048,Math.round((co[m]*U+co[n]*V+co[p]*Q)*clr.r*1024))]*(buf?buf[ti]:255)
            const G=srgb[Math.min(2048,Math.round((co[m+1]*U+co[n+1]*V+co[p+1]*Q)*clr.g*1024))]*(buf?buf[ti+1]:255)
            const L=srgb[Math.min(2048,Math.round((co[m+2]*U+co[n+2]*V+co[p+2]*Q)*clr.b*1024))]*(buf?buf[ti+2]:255)
            out[k]=0xff000000|(Math.min(255,L)<<16)|(Math.min(255,G)<<8)|Math.min(255,R)
          }
        }
      }
    })
    ctx.putImageData(img,0,0)
  }
  return {render,resize}
}
// Eye-level views use a perspective projection. The cutaways retain the
// orthographic camera, including its zoom and orbit controls.
export function passageLens(cam,mode,preset){
  if(mode!=='passage'||preset===1)return cam
  const lens=new T.PerspectiveCamera(preset===2?51:68,cam.right/cam.top,.04,60)
  lens.zoom=cam.zoom
  lens.position.copy(cam.position);lens.quaternion.copy(cam.quaternion)
  lens.updateProjectionMatrix();lens.updateMatrixWorld()
  return lens
}
export function hallCuts(obj,index){
  obj.root.getObjectByName('Hall ceiling').visible=index!==1
  obj.root.getObjectByName('South wall').visible=index!==1
  obj.root.getObjectByName('Walnut portal').visible=index!==2
}

export function viewer(canvas){
  let eye='',request=0
  let measuring=false
  const overlay=document.querySelector('#dim3d')
  const gc=canvas.getContext('webgl2',{antialias:true,alpha:true})
  const gl=gc?new T.WebGLRenderer({canvas,context:gc,antialias:true,alpha:true}):null
  const cpu=gl?null:soft(canvas)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,100)
  const orbit=new OrbitControls(cam,canvas)
  orbit.minZoom=.55;orbit.maxZoom=6;orbit.zoomSpeed=.77;orbit.minPolarAngle=.001;orbit.maxPolarAngle=Math.PI*.49
  if(gl){gl.setPixelRatio(Math.min(2,Math.max(1.5,devicePixelRatio||1)));gl.setClearColor(0xeeeae2,0)}
  const models={}
  let evening=0,power=1,accent=true
  let mode='kitchen',obj,active=false,scheduled=false,cutaway=false,preset=0
  function sightlines(){
    if(!obj)return
    if(eye){fullHeight(obj);return}
    if(mode==='study'){
      const get=n=>obj.root.getObjectByName(n),opened=preset===2
      get('Study return').visible=preset===1||opened
      get('Study storage').visible=preset===1||opened
      get('Ironing board').visible=preset===1||opened
      get('Ironing board').rotation.x=opened?Math.PI/2:0
      get('Locking stays').visible=opened
      get('Study window').visible=!opened;get('Study media').visible=!opened;get('Locking stays').rotation.x=0
      get('Locking stays').scale.set(1,1,1)
      get('Locking stays').position.set(0,0,0)
      get('Desk chair').position.z=opened?520:0
      get('Movable pouf').position.z=opened?290:0
    }
    if(mode==='passage')hallCuts(obj,preset)
    if(mode==='bedroom')obj.root.getObjectByName('Wardrobe and dressing table').visible=preset!==1
    if(mode==='guest'){
      for(const label of ['Guest window return','Wardrobe 2'])obj.root.getObjectByName(label).visible=preset!==2
    }
    if(mode==='living'){
      const sofa=preset===1
      obj.wallGroup.visible=sofa&&cam.position.x>5.5
      obj.root.getObjectByName('Media screen').visible=sofa||cam.position.x>orbit.target.x
      obj.root.getObjectByName('Rice paper pendant').visible=!sofa
      obj.root.getObjectByName('Dining for four').visible=!sofa
      obj.root.getObjectByName('Dining bench').visible=!sofa
      obj.root.getObjectByName('Folding screen').visible=!sofa
      obj.root.getObjectByName('Coffee bar').visible=!sofa
    }else if(mode==='home'){
      obj.root.getObjectByName('Walnut portal').visible=cutaway
      obj.root.getObjectByName('Framed prints').visible=cutaway
      obj.root.getObjectByName('Rice paper pendant').visible=cutaway
    }
  }
  function paint(){scheduled=false;if(!active||!canvas.clientWidth||!obj)return;relight(obj,evening,power,accent);sightlines();const lens=eye?eyeLens(cam,eye):passageLens(cam,mode,preset);if(gl)gl.render(scene,lens);else cpu.render(scene,lens)
    drawReview(document.querySelector('#layer3'),lens,canvas.clientWidth,canvas.clientHeight)
    if(measuring)drawMeasures(overlay,lens,canvas.clientWidth,canvas.clientHeight,mode,preset,cutaway)
  }
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
  function fit(resize=true){
    const W=canvas.clientWidth,H=canvas.clientHeight
    if(!W||!H)return
    if(resize){if(gl)gl.setSize(W,H,false);else cpu.resize(W,H)}
    const aspect=W/H
    const sizes=angles[mode][preset].slice(2)
    let hh=Math.max(sizes[0],sizes[1]/aspect)/2
    cam.top=hh;cam.bottom=-hh;cam.left=-hh*aspect;cam.right=hh*aspect;cam.updateProjectionMatrix();queue()
  }
  function reset(front=false){
    preset=front===3?3:front===2?2:front?1:0
    const focus=!eye&&mode==='passage'&&preset!==1
    orbit.minAzimuthAngle=focus?1.18:-Infinity;orbit.maxAzimuthAngle=focus?1.95:Infinity
    orbit.minPolarAngle=focus?.82:.001
    orbit.enablePan=!eye
    orbit.rotateSpeed=eye?-.38:1
    if(eye){
      const pose=eyePose(eye)
      orbit.target.copy(pose.eye).lerp(pose.target,.001)
      cam.position.copy(pose.eye);cam.zoom=1;fit(false);orbit.update();queue()
      return
    }
    const [target,offset]=angles[mode][preset]
    orbit.target.set(...target);cam.position.copy(orbit.target).add(new T.Vector3(...offset))
    cam.zoom=1;fit(false);orbit.update();queue()
  }
  function cut(on){
    cutaway=on
    if(obj){
      if(eye)fullHeight(obj)
      else if(mode==='home')obj.wallGroup.scale.y=obj.glass.scale.y=on?1:.28
      else if(mode==='kitchen')obj.fronts.visible=!on
      else if(mode==='entry')screen(obj.root,on)
      else if(mode.startsWith('bath'))obj.root.getObjectByName('Shower glass').visible=!on
    }
    if(mode==='living'&&on)reset(2)
    if(['bedroom','guest','garden','passage','study'].includes(mode)&&on)reset(2)
    queue()
  }
  async function open(which,stand=''){
    const serial=++request
    eye=stand
    const key=eye?'home':which
    active=true;mode=which;cutaway=false
    if(obj)scene.remove(obj.root)
    obj=null;canvas.parentElement.classList.add('loading')
    reset();fit()
    const next=await (models[key]??=finish(build(key),key))
    if(serial!==request)return
    obj=next;scene.add(obj.root);cut(cutaway)
    canvas.parentElement.classList.remove('loading');queue()
  }
  new ResizeObserver(()=>fit()).observe(canvas)
  orbit.addEventListener('change',queue)
  canvas.addEventListener('keydown',e=>{
    const c=cam.position.clone().sub(orbit.target),s=new T.Spherical().setFromVector3(c)
    if(e.key==='ArrowRight')s.theta-=.16;else if(e.key==='ArrowLeft')s.theta+=.16;else if(e.key==='ArrowUp')s.phi-=.11;else if(e.key==='ArrowDown')s.phi+=.11;else return
    e.preventDefault();cam.position.copy(orbit.target).add(c.setFromSpherical(s));orbit.update()
  })
  return {open,reset,refresh:queue,measures(on){measuring=on;if(!on)overlay.innerHTML="";queue()},accents(on){accent=on;queue()},light(t,w){evening=t;power=w;queue()},zoom(n){cam.zoom=T.MathUtils.clamp(cam.zoom*n,.55,6);cam.updateProjectionMatrix();queue()},cut,pause(){active=false}}
}
