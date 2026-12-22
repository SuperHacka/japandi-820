import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import {build} from './model.mjs'
import fs from 'node:fs'
globalThis.FileReader=class { readAsArrayBuffer(blob){blob.arrayBuffer().then(x=>{this.result=x;this.onloadend()})} }
for(let kind of ['home','kitchen']){
 const {root}=build(kind)
 const b=await new GLTFExporter().parseAsync(root,{binary:true})
 fs.writeFileSync('Oak-Linen-'+(kind==='home'?'Apartment':'Kitchen')+'.glb',Buffer.from(b))
 console.log(kind,b.byteLength)
}
