'use strict'
;(() => {
const $ = s => document.querySelector(s)
const rad = Math.PI / 180, clamp = (x,a,b) => Math.max(a, Math.min(b,x))
const wrap = a => a - 360 * Math.floor((a+180)/360)
let canvas = $('canvas')
const select = $('#room'), toast = $('#toast')
const heights = [...document.querySelectorAll('[data-h]')]
const rooms = {
  living:'Living room', dining:'Dining', entry:'Entrance', kitchen:'Kitchen', yard:'Yard',
  garden:'AC garden', passage:'Passage', bedroom:'Bedroom 1', bath1:'Bath 1',
  guest:'Bedroom 2', study:'Study', bath2:'Bath 2'
}
// X, Z, aim X, aim Z and aim height in the floor plan's millimetre coordinates.
// Keep this object valid JSON for render-inside.py.
const spots = {
  "entry": [7720, 8660, 7470, 5900, 1040],
  "kitchen": [6700, 8620, 3910, 9750, 1210],
  "yard": [3350, 7710, 5130, 7710, 850],
  "living": [6970, 4880, 6970, 2180, 1020],
  "dining": [7820, 7580, 6280, 5850, 940],
  "bedroom": [2510, 2820, 870, 980, 990],
  "guest": [3510, 3070, 4670, 1010, 920],
  "study": [3600, 4930, 2320, 6650, 1050],
  "garden": [5880, 500, 8370, 431, 1180],
  "bath1": [1030, 4930, 657, 6780, 1050],
  "bath2": [5150, 4940, 4670, 6740, 1040],
  "passage": [4150, 4030, 1980, 4000, 1340]
}
// A link marks the visible doorway or access aisle, even if the next tripod is around a corner.
// [destination, x, z, marker height], all in mm.
const links = {
  living:[['garden',6770,900,955],['passage',5640,4025,1130],['dining',7390,6570,1010]],
  dining:[['entry',7600,8460,1380],['kitchen',6590,8190,1210],['living',7070,4150,1060]],
  entry:[['dining',7400,7000,1150]],
  kitchen:[['yard',4110,8140,1110],['dining',6790,7720,1370]],
  yard:[['kitchen',4070,8150,1360]],
  garden:[['living',6750,900,1400]],
  passage:[['living',5600,4025,1210],['bedroom',2290,3450,1090],['guest',3640,3450,1510],
           ['study',3490,4600,1340],['bath2',5090,4600,1370]],
  bedroom:[['passage',2260,3450,1410],['bath1',1150,3510,480]],
  guest:[['passage',3520,3450,1520]],
  study:[['passage',3470,4600,1520]],
  bath1:[['bedroom',1020,4600,1520]],
  bath2:[['passage',5090,4600,1520]]
}
const query = new URLSearchParams(location.search)
let key = Object.hasOwn(rooms,query.get('room')) ? query.get('room') : 'living'
let height = [15,16,17].includes(+query.get('h')) ? +query.get('h') : 16
let yaw = 0, pitch = 0, zoom = 1, current = null, serial = 0, queued = false
let markers = [], timer
const dots = {}
function message(text,ms=3000) {
  clearTimeout(timer)
  toast.textContent=text
  if(ms) timer=setTimeout(()=>toast.textContent='',ms)
}

// The shader projects a rectilinear view onto a complete 2:1 equirectangular image.
// Keeping the map and hotspot projection in the same coordinates avoids drift on zoom.
function accelerated(c) {
  const gl=c.getContext('webgl2',{alpha:false,antialias:false,depth:false})
  if(!gl) return null
  const program=gl.createProgram()
  function shader(type,source) {
    const s=gl.createShader(type)
    gl.shaderSource(s,'#version 300 es\n'+source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
    gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,`
    void main(){
      vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);
      gl_Position=vec4(p,0.,1.);
    }`)
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D pano;
    uniform vec2 center;
    uniform vec4 view;
    out vec4 color;
    void main(){
      vec2 ray=(gl_FragCoord.xy-center)/view.x;
      float y=ray.y*view.y+view.z;
      float z=view.y-ray.y*view.z;
      float u=0.5+view.w+atan(ray.x,z)/6.28318530718;
      float v=0.5-atan(y,length(vec2(ray.x,z)))/3.14159265359;
      color=texture(pano,vec2(u,v));
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const center=gl.getUniformLocation(program,'center'), view=gl.getUniformLocation(program,'view')
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const [param,value] of [[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) {
    gl.texParameteri(gl.TEXTURE_2D,param,value)
  }
  return {
    gpu:true,
    upload(img){ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img) },
    draw(f,cp,sp) {
      gl.viewport(0,0,c.width,c.height)
      gl.uniform2f(center,c.width/2,c.height/2)
      gl.uniform4f(view,f,cp,sp,yaw/360)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
  }
}

// Canvas fallback for devices where WebGL is disabled. Only paint on input.
function software(c) {
  const ctx=c.getContext('2d',{alpha:false})
  let w,h,src,frame
  return {
    upload(img){
      const tmp=document.createElement('canvas')
      tmp.width=w=img.width; tmp.height=h=img.height
      const g=tmp.getContext('2d')
      g.drawImage(img,0,0)
      src=g.getImageData(0,0,w,h).data
    },
    draw(f,cp,sp){
      const W=c.width,H=c.height
      if(!frame||frame.width!==W||frame.height!==H) frame=ctx.createImageData(W,H)
      const out=frame.data,ratio=w/(2*Math.PI),base=w*(.5+yaw/360)
      for(let j=0,i=0;j<H;j++) {
        const py=(H/2-j-.5)/f,y=py*cp+sp,z=cp-py*sp
        for(let k=0;k<W;k++,i+=4) {
          const x=(k+.5-W/2)/f
          let u=base+Math.atan2(x,z)*ratio-.5
          if(u<0)u+=w
          else if(u>=w)u-=w
          const v=clamp(h/2-.5-Math.atan2(y,Math.sqrt(x*x+z*z))*ratio,0,h-1.001)
          const a=u|0,b=v|0,l=4*(a+w*b),r=a===w-1?l+4-4*w:l+4,d=u-a,e=v-b,dy=4*w
          for(let ch=0;ch<3;ch++)
            out[i+ch]=(1-e)*((1-d)*src[l+ch]+d*src[r+ch])+e*((1-d)*src[l+dy+ch]+d*src[r+dy+ch])
          out[i+3]=255
        }
      }
      ctx.putImageData(frame,0,0)
    }
  }
}
let painter
function setup(){
  try { painter=accelerated(canvas) } catch(e) { console.warn(e) }
  if(!painter){
    if(canvas.getContext('webgl2')) {
      const replacement=canvas.cloneNode(false)
      canvas.replaceWith(replacement)
      canvas=replacement
    }
    painter=software(canvas)
  }
}
setup()
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();message('Restoring panorama…',0)})
canvas.addEventListener('webglcontextrestored',()=>{
  painter=accelerated(canvas)
  if(current) painter.upload(current)
  message(''); resize()
})
function resize(){
  const W=canvas.clientWidth,H=canvas.clientHeight
  const scale=painter.gpu?Math.min(2,devicePixelRatio,2500/W,1800/H):Math.min(1.2,1000/W,810/H)
  canvas.width=Math.max(1,Math.round(W*scale))
  canvas.height=Math.max(1,Math.round(H*scale))
  update()
}
function update(){
  pitch=clamp(pitch,-89.9,89.9); yaw=wrap(yaw); zoom=clamp(zoom,.8,2.2)
  if(current&&!queued) { queued=true;requestAnimationFrame(draw) }
}
function draw(){
  queued=false
  const W=canvas.clientWidth,H=canvas.clientHeight
  if(!W||!H||!current)return
  const f=Math.max(W/2.32,H/1.45)*zoom, cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad)
  painter.draw(f*canvas.width/W,cp,sp)
  const hf=Math.atan(W/2/f), X=2250*Math.sin(hf), Y=-2250*Math.cos(hf)
  $('#heading').setAttribute('transform','rotate('+yaw+')')
  $('#cone').setAttribute('d','M0 0L'+(-X)+' '+Y+'A2250 2250 0 0 1 '+X+' '+Y+'Z')
  const cy=Math.cos(yaw*rad),sy=Math.sin(yaw*rad), [x,z]=spots[key]
  const used=[]
  for(const [b,tx,tz,ty] of markers){
    const dx=tx-x,dz=z-tz,dy=ty-height*100
    const forward=dx*sy+dz*cy, depth=forward*cp+dy*sp
    const left=W/2+f*(dx*cy-dz*sy)/depth, top=H/2-f*(dy*cp-forward*sp)/depth
    const near=used.some(([u,v])=>Math.abs(left-u)<90&&Math.abs(top-v)<75)
    b.hidden=depth<=0||left<43||left>W-43||top<28||top>H-(H<440?81:117)||near
    if(!b.hidden) {
      b.style.left=left+'px'; b.style.top=top+'px'
      used.push([left,top])
    }
  }
}
function recenter(){
  const [x,z,ax,az,ay]=spots[key]
  yaw=Math.atan2(ax-x,z-az)/rad
  pitch=key==='living'?-9:Math.atan2(ay-1600,Math.hypot(ax-x,az-z))/rad
  zoom=1
  lastSensor=null
  update()
}
function renderLinks(){
  const stage=$('.stage')
  stage.replaceChildren()
  markers=links[key].map(([to,x,z,h])=>{
    const b=document.createElement('button')
    b.className='marker'
    b.setAttribute('aria-label','Go to '+rooms[to])
    b.innerHTML='<b><svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="m5 15 7-7 7 7"/></svg></b><span></span>'
    b.lastElementChild.textContent=rooms[to]
    b.onclick=()=>visit(to)
    stage.append(b)
    return [b,x,z,h]
  })
  for(const id of Object.keys(dots)) dots[id].hidden=id===key
  $('#origin').setAttribute('transform','translate('+spots[key][0]+' '+spots[key][1]+')')
  const back=({dining:'living',yard:'kitchen'})[key]||key
  $('#exit').href='./?room='+back+'#viewer'
}
function sync(){
  select.value=key
  for(const b of heights)b.setAttribute('aria-pressed',String(+b.dataset.h===height))
  $('#where').textContent=rooms[key]+' · '+(height/10).toFixed(1)+' m'
  document.title=rooms[key]+' · Stand inside · Oak & Linen'
}
function visit(id,h=height){
  if(!Object.hasOwn(rooms,id)||![15,16,17].includes(h))return
  const token=++serial
  if(current&&key===id&&height===h){sync();message('');return}
  message('Loading '+rooms[id]+' · '+(h/10).toFixed(1)+' m…',0)
  const img=new Image()
  img.onload=()=>{
    if(token!==serial)return
    const moved=!current||id!==key
    painter.upload(img)
    current=img; key=id; height=h
    sync()
    if(moved){renderLinks();recenter()}
    else update()
    message('')
    try { history.replaceState(null,'','?room='+key+'&h='+height) } catch {}
  }
  img.onerror=()=>{
    if(token!==serial)return
    sync()
    message('Could not load '+rooms[id]+'.',0)
    const retry=document.createElement('button')
    retry.textContent='Try again';retry.id='retry'
    retry.onclick=()=>visit(id,h)
    toast.append(retry)
  }
  img.src='pano-'+id+h+'.webp'
}
for(const [id,title] of Object.entries(rooms)){
  select.add(new Option(title,id))
  const b=dots[id]=document.createElement('button')
  const [x,z]=spots[id]
  b.setAttribute('aria-label','Map · '+title)
  b.title=title
  b.style.left=((x+600)/102)+'%'
  b.style.top=((z+1750)/123)+'%'
  b.onclick=()=>visit(id)
  $('#map').append(b)
}
select.onchange=()=>visit(select.value)
for(const b of heights)b.onclick=()=>visit(select.value,+b.dataset.h)
$('#plan').onclick=()=>{
  const panel=$('#mini')
  panel.hidden=!panel.hidden
  $('#plan').setAttribute('aria-pressed',String(!panel.hidden))
}
const pointers=new Map()
function distance(){
  const [a,b]=pointers.values()
  return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
}
canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  const gap=pointers.size===2?distance():0
  pointers.set(e.pointerId,e)
  if(gap)zoom*=distance()/gap
  else {
    const scale=95/Math.max(canvas.clientWidth,canvas.clientHeight*.75)/zoom
    yaw-=(e.clientX-prev.clientX)*scale
    pitch+=(e.clientY-prev.clientY)*scale
  }
  update()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();zoom*=Math.exp(-e.deltaY*.001);update()}
$('#reset').onclick=canvas.ondblclick=recenter
canvas.onkeydown=e=>{
  switch(e.key){
    case 'ArrowLeft':yaw-=6;break
    case 'ArrowRight':yaw+=6;break
    case 'ArrowUp':pitch+=6;break
    case 'ArrowDown':pitch-=6;break
    case '+':case '=':zoom*=1.15;break
    case '-':zoom/=1.15;break
    case 'Home':recenter();break
    default:return
  }
  e.preventDefault();update()
}

// Rotate the rear-facing (-Z) ray through intrinsic Z, X', Y'' angles.
// Its direction is unchanged by a screen rotation around the phone normal.
// Use relative deltas so enabling motion or changing rooms does not snap to north.
const motion=$('#motion')
let lastSensor=null, waitingForSensor=false, listening=false, watchdog, epoch=0
function orientation({alpha,beta,gamma}){
  if(!listening||![alpha,beta,gamma].every(Number.isFinite))return
  const g=gamma*rad,b=beta*rad, up=-Math.cos(b)*Math.cos(g)
  const next={yaw:Math.atan2(-Math.sin(g),Math.sin(b)*Math.cos(g))/rad-alpha,
              pitch:Math.asin(clamp(up,-1,1))/rad}
  if(lastSensor){
    if(Math.abs(next.pitch)<88&&Math.abs(lastSensor.pitch)<88)yaw+=wrap(next.yaw-lastSensor.yaw)
    pitch+=next.pitch-lastSensor.pitch
    update()
  }else{
    if(!waitingForSensor){lastSensor=next;return}
    waitingForSensor=false
    clearTimeout(watchdog)
    message('Gyro on · Turn your phone to look around',1800)
  }
  lastSensor=next
}
function stopMotion(){
  epoch++
  removeEventListener('deviceorientation',orientation)
  clearTimeout(watchdog)
  lastSensor=null;listening=false
  motion.disabled=false
  motion.setAttribute('aria-pressed','false')
}
motion.onclick=async()=>{
  if(listening){stopMotion();message('Gyro off');return}
  const Sensor=window.DeviceOrientationEvent
  if(!window.isSecureContext||!Sensor){
    message('Gyro unavailable. Drag to look around.');return
  }
  const attempt=++epoch
  motion.disabled=true
  try{
    if(typeof Sensor.requestPermission==='function'){
      const result=await Sensor.requestPermission()
      if(result!=='granted')throw Error('Permission declined')
    }
    if(attempt!==epoch)return
    listening=true; waitingForSensor=true; lastSensor=null
    motion.setAttribute('aria-pressed','true')
    message('Waiting for motion…',0)
    watchdog=setTimeout(()=>{stopMotion();message('No motion data. Drag to look around.')},4500)
    addEventListener('deviceorientation',orientation)
  }catch{
    if(attempt===epoch){stopMotion();message('Motion permission unavailable. Drag to look around.')}
  }finally{motion.disabled=false}
}
addEventListener('pagehide',stopMotion)
document.addEventListener('visibilitychange',()=>{if(document.hidden){lastSensor=null;pointers.clear()}})
addEventListener('resize',resize)
sync();resize();visit(key,height)
})()
