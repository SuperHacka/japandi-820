// F1 swatch from the exact 3D base colour and plank grain under neutral light.
import {surfaceMap} from './surfaces.mjs'
import {build} from './model.mjs'
import {spawnSync} from 'node:child_process'
const surface=surfaceMap('planks').image
let floor
build('bedroom',true).root.traverse(mesh=>{if(mesh.material?.name==='floor')floor=mesh.material.color.clone().convertLinearToSRGB().toArray()})
const w=1280,h=640,pixels=Buffer.alloc(w*h*3)
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=Math.floor(y*512/1020),v=Math.floor(x*512/2700),i=(v*512+u)*4
 for(let ch=0;ch<3;ch++)pixels[3*(y*w+x)+ch]=Math.round(floor[ch]*surface.data[i+ch])
}
const result=spawnSync('convert',['-size',w+'x'+h,'-depth','8','rgb:-','Walnut.png'],{input:pixels})
if(result.status)throw Error(result.stderr.toString())
const chips=surfaceMap('confetti').image
const tile=spawnSync('convert',['-size','512x512','-depth','8','rgba:-','-alpha','off','Terrazzo.png'],{input:chips.data})
if(tile.status)throw Error(tile.stderr.toString())
