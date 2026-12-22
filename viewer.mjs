import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {build} from './model.mjs';
// Offline depth-buffer renderer for machines with WebGL disabled.
function soft(canvas){
  const ctx=canvas.getContext('2d',{alpha:false})
  let w,h,img,depth
  function resize(W,H){
    let ratio=Math.min(1.65,1250/W,1160/H)
    w=canvas.width=Math.round(W*ratio);h=canvas.height=Math.round(H*ratio)
    img=ctx.createImageData(w,h);depth=new Float32Array(w*h)
  }
  function render(scene,cam){
    const out=new Uint32Array(img.data.buffer)
    out.fill(0xffe7eeF1);depth.fill(500)
    scene.updateMatrixWorld();cam.updateMatrixWorld()
    const cp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    let v=new T.Vector3(),nor=new T.Vector3(),sun=new T.Vector3(.4,.83,-.51).normalize()
    scene.traverseVisible(o=>{
      if(!o.isMesh)return
      const gm=o.geometry,a=gm.attributes.position,id=gm.index?.array,nn=gm.attributes.normal
      const matrix=new T.Matrix4().multiplyMatrices(cp,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld)
      let xyz=new Float32Array(a.count*3)
      for(let j=0;j<a.count;j++){
        v.fromBufferAttribute(a,j).applyMatrix4(matrix)
        xyz[j*3]=(v.x+1)*w/2;xyz[j*3+1]=(1-v.y)*h/2;xyz[j*3+2]=v.z
      }
      const clr=o.material.color.clone().convertLinearToSRGB()
      for(let j=0;j<(id?id.length:a.count);j+=3){
        const m=3*(id?id[j]:j),n=3*(id?id[j+1]:j+1),p=3*(id?id[j+2]:j+2)
        const A=xyz[m],B=xyz[m+1],C=xyz[n],D=xyz[n+1],E=xyz[p],F=xyz[p+1]
        let det=(D-F)*(A-E)+(E-C)*(B-F)
        if(det>=-.001) continue
        nor.fromBufferAttribute(nn,m/3).applyNormalMatrix(nm)
        let light=.735+.27*Math.max(0,nor.dot(sun))+.055*nor.y
        const c=0xff000000|(Math.min(255,clr.b*light*255)<<16)|(Math.min(255,clr.g*light*255)<<8)|Math.min(255,clr.r*light*255)
        let x0=Math.max(0,Math.floor(Math.min(A,C,E))),x1=Math.min(w-1,Math.ceil(Math.max(A,C,E))),y0=Math.max(0,Math.floor(Math.min(B,D,F))),y1=Math.min(h-1,Math.ceil(Math.max(B,D,F)))
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          let u=((D-F)*(x-E)+(E-C)*(y-F))/det,v=((F-B)*(x-E)+(A-E)*(y-F))/det
          if(u<-.00001||v<-.00001||u+v>1.00001)continue
          const z=xyz[m+2]*u+xyz[n+2]*v+xyz[p+2]*(1-u-v),k=y*w+x
          if(z<depth[k]){depth[k]=z;out[k]=c}
        }
      }
    })
    ctx.putImageData(img,0,0)
  }
  return {render,resize}
}
export function viewer(canvas) {
  const gc=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
  const gl=gc?new T.WebGLRenderer({canvas,context:gc,antialias:true,alpha:true,preserveDrawingBuffer:true}):null
  const cpu=gl?null:soft(canvas)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,100)
  const orbit=new OrbitControls(cam,canvas)
  orbit.minZoom=.55;orbit.maxZoom=5;orbit.zoomSpeed=.77;orbit.minPolarAngle=.001;orbit.maxPolarAngle=Math.PI*.49
  const sun=new T.DirectionalLight(0xfff2dc,1.78)
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.007;sun.shadow.bias=-.00012;sun.castShadow=true
  scene.add(new T.HemisphereLight(0xfff9ef,0xe1cfb5,1.63),sun,sun.target)
  const rim=new T.DirectionalLight(0xfffaf2,.62);rim.position.set(-3,6,4);scene.add(rim)
  if(gl){
    gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
    gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.setClearColor(0xeeeae2,0)
  }
  const models={}
  let mode='kitchen',obj,active=false,scheduled=false
  function paint(){scheduled=false;if(!active||!canvas.clientWidth)return; if(gl)gl.render(scene,cam);else cpu.render(scene,cam)}
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
  function fit(){
    const W=canvas.clientWidth,H=canvas.clientHeight
    if(!W||!H)return
    if(gl)gl.setSize(W,H,false);else cpu.resize(W,H)
    let aspect=W/H,hh=mode==='home'?Math.max(13.8,13.6/aspect)/2:Math.max(4.13,5.1/aspect)/2
    cam.top=hh;cam.bottom=-hh;cam.left=-hh*aspect;cam.right=hh*aspect;cam.updateProjectionMatrix();queue()
  }
  function reset(front=false){
    const home=mode==='home'
    orbit.target.set(...(home?[4.25,.78,4.8]:[4.975,1.315,9.30]))
    cam.position.copy(orbit.target).add(new T.Vector3(...(home?front?[0,19,.02]:[4.0,16.8,7.5]:front?[0,.09,-9]:[3.4,3.0,-9.3])))
    cam.zoom=1;cam.updateProjectionMatrix();orbit.update();queue()
  }
  function open(which){
    active=true;mode=which
    if(obj)scene.remove(obj.root)
    obj=models[mode]??=build(mode,!gl)
    scene.add(obj.root);const home=mode==='home'
    obj.wallGroup.scale.y=obj.glass.scale.y=home?.28:1;obj.fronts.visible=true
    sun.target.position.set(...(home?[4,0,4.5]:[5,1,9.4]))
    sun.position.copy(sun.target.position).add(new T.Vector3(5,9,-6))
    let r=home?8:3.15
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:30});sun.shadow.camera.updateProjectionMatrix()
    reset();fit()
  }
  new ResizeObserver(fit).observe(canvas)
  orbit.addEventListener('change',queue)
  canvas.addEventListener('keydown',e=>{
    const c=cam.position.clone().sub(orbit.target),s=new T.Spherical().setFromVector3(c)
    if(e.key==='ArrowRight')s.theta-=.16;else if(e.key==='ArrowLeft')s.theta+=.16;else if(e.key==='ArrowUp')s.phi-=.11;else if(e.key==='ArrowDown')s.phi+=.11;else return
    e.preventDefault();cam.position.copy(orbit.target).add(c.setFromSpherical(s));orbit.update()
  })
  return {open,reset,zoom(n){cam.zoom=T.MathUtils.clamp(cam.zoom*n,.55,5);cam.updateProjectionMatrix();queue()},cut(on){if(mode==='home')obj.wallGroup.scale.y=obj.glass.scale.y=on?1:.28;else obj.fronts.visible=!on;queue()},pause(){active=false}}
}
