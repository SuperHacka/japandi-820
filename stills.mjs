import * as T from 'three'
import {soft,finish,hallCuts,passageLens,relight} from './viewer.mjs'
import {build} from './model.mjs'
import {angles} from './angles.mjs'
import {spawnSync} from 'node:child_process'
const canvas={getContext(){return {createImageData(w,h){return {data:new Uint8Array(w*h*4)}},putImageData(img){canvas.buf=img.data}}}}
const r=soft(canvas),cam=new T.OrthographicCamera(-1,1,1,-1,.01,100)
r.resize(1000,680)
for(const [name,views] of Object.entries(angles)){
 const obj=await finish(build(name),name)
 if(name==='home'){
   obj.root.getObjectByName('Walnut portal').visible=false
   obj.wallGroup.scale.y=obj.glass.scale.y=.28
   obj.root.getObjectByName('Rice paper pendant').visible=false
   obj.root.getObjectByName('Framed prints').visible=false
 }
 if(name==='living'){obj.wallGroup.visible=false;obj.root.getObjectByName('Media screen').visible=false}
 for(const i of name==='entry'||name==='living'?[0,2]:[0]){
  if(name==='bedroom')obj.root.getObjectByName('Wardrobe and dressing table').visible=i!==1
  if(name==='guest')for(const label of ['Guest window return','Wardrobe 2'])obj.root.getObjectByName(label).visible=i!==2
  const [target,offset,ht]=views[i],view=new T.Vector3(...target)
  cam.position.copy(view).add(new T.Vector3(...offset));cam.lookAt(view);cam.top=ht/2;cam.bottom=-ht/2;cam.left=-ht/2*1000/680;cam.right=-cam.left;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(name==='passage')hallCuts(obj,i)
  relight(obj,name==='passage'?.55:0)
  r.render(obj.root,passageLens(cam,name,i))
  let out=spawnSync('convert',['-size',canvas.width+'x'+canvas.height,'-depth','8','rgba:-','-background','#ede9df','-alpha','remove','-quality','91',name+i+'.webp'],{input:canvas.buf})
  if(out.status)throw Error(out.stderr.toString())
 }
}
