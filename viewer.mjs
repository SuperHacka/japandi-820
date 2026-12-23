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
    uvProject(g,key,o.position)
    o.material=materials[key]??=new T.MeshBasicMaterial({name:key,transparent:key==='clear',opacity:key==='clear'?.16:1,depthWrite:key!=='clear',color:o.material.color,vertexColors:true,map:surfaceMap(textureOf[key])||null})
  })
  return obj
}

// Rasterise the same lit, textured scene if WebGL is unavailable.
export function soft(canvas){
  const ctx=canvas.getContext('2d',{alpha:true})
  let w,h,img,depth,xyz=new Float32Array(0)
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
      const pos=a.array,clr=o.material.color
      for(let j=0;j<pos.length;j+=3){
        const x=pos[j],y=pos[j+1],z=pos[j+2]
        xyz[j]=(mat[0]*x+mat[4]*y+mat[8]*z+mat[12]+1)*w*.5
        xyz[j+1]=(1-mat[1]*x-mat[5]*y-mat[9]*z-mat[13])*h*.5
        xyz[j+2]=mat[2]*x+mat[6]*y+mat[10]*z+mat[14]
      }
      for(let j=0;j<(id?id.length:a.count);j+=3){
        const m=3*(id?id[j]:j),n=3*(id?id[j+1]:j+1),p=3*(id?id[j+2]:j+2)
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
            let ti=0
            if(buf){
              let tx=Math.floor((u*uv[l]+v*uv[r]+q*uv[t])*N)&mask,ty=Math.floor((u*uv[l+1]+v*uv[r+1]+q*uv[t+1])*N)&mask
              ti=(ty*N+tx)*4
            }
            const R=srgb[Math.min(2048,Math.round((co[m]*u+co[n]*v+co[p]*q)*clr.r*1024))]*(buf?buf[ti]:255)
            const G=srgb[Math.min(2048,Math.round((co[m+1]*u+co[n+1]*v+co[p+1]*q)*clr.g*1024))]*(buf?buf[ti+1]:255)
            const L=srgb[Math.min(2048,Math.round((co[m+2]*u+co[n+2]*v+co[p+2]*q)*clr.b*1024))]*(buf?buf[ti+2]:255)
            out[k]=0xff000000|(Math.min(255,L)<<16)|(Math.min(255,G)<<8)|Math.min(255,R)
          }
        }
      }
    })
    ctx.putImageData(img,0,0)
  }
  return {render,resize}
}
export function viewer(canvas){
  const gc=canvas.getContext('webgl2',{antialias:true,alpha:true})
  const gl=gc?new T.WebGLRenderer({canvas,context:gc,antialias:true,alpha:true}):null
  const cpu=gl?null:soft(canvas)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,100)
  const orbit=new OrbitControls(cam,canvas)
  orbit.minZoom=.55;orbit.maxZoom=6;orbit.zoomSpeed=.77;orbit.minPolarAngle=.001;orbit.maxPolarAngle=Math.PI*.49
  if(gl){gl.setPixelRatio(Math.min(2,Math.max(1.5,devicePixelRatio||1)));gl.setClearColor(0xeeeae2,0)}
  const models={}
  let mode='kitchen',obj,active=false,scheduled=false,cutaway=false,preset=0
  function sightlines(){
    if(!obj)return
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
      obj.root.getObjectByName('Framed prints').visible=cutaway
      obj.root.getObjectByName('Rice paper pendant').visible=cutaway
    }
  }
  function paint(){scheduled=false;if(!active||!canvas.clientWidth||!obj)return;sightlines();if(gl)gl.render(scene,cam);else cpu.render(scene,cam)}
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
    preset=front===2?2:front?1:0
    const [target,offset]=angles[mode][preset]
    orbit.target.set(...target);cam.position.copy(orbit.target).add(new T.Vector3(...offset))
    cam.zoom=1;fit(false);orbit.update();queue()
  }
  function cut(on){
    cutaway=on
    if(obj){
      if(mode==='home')obj.wallGroup.scale.y=obj.glass.scale.y=on?1:.28
      else if(mode==='kitchen')obj.fronts.visible=!on
      else if(mode==='entry')screen(obj.root,on)
      else if(mode.startsWith('bath'))obj.root.getObjectByName('Shower glass').visible=!on
    }
    if(mode==='living'&&on)reset(2)
    if(mode==='bedroom'&&on){
      reset(true);cam.zoom=1.27;orbit.target.y-=.3;cam.position.y-=.3;cam.updateProjectionMatrix();orbit.update()
    }
    queue()
  }
  async function open(which){
    active=true;mode=which;cutaway=false
    if(obj)scene.remove(obj.root)
    obj=null;canvas.parentElement.classList.add('loading')
    reset();fit()
    const next=await (models[mode]??=finish(build(mode),mode))
    if(mode!==which)return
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
  return {open,reset,zoom(n){cam.zoom=T.MathUtils.clamp(cam.zoom*n,.55,6);cam.updateProjectionMatrix();queue()},cut,pause(){active=false}}
}
