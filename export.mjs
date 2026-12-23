import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {build} from './model.mjs'
import {surfaceMap,textureOf,uvProject} from './surfaces.mjs'
import fs from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'

// Minimal Node adapter for the exporter's RGBA DataTexture path.
function png({data,width,height}){
  const bytes=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
  function u32(i){const n=Buffer.alloc(4);n.writeUInt32BE(i);return n}
  function chunk(tag,payload){
    const block=Buffer.concat([Buffer.from(tag),payload])
    return Buffer.concat([u32(payload.length),block,u32(crc32(block))])
  }
  const rows=Array.from({length:height},(_,y)=>Buffer.concat([Buffer.from([0]),bytes.subarray(4*width*y,4*width*(y+1))]))
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR',Buffer.concat([u32(width),u32(height),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))])
}
globalThis.FileReader=class {readAsArrayBuffer(blob){blob.arrayBuffer().then(x=>{this.result=x;this.onloadend()})}}
globalThis.ImageData=class {constructor(data,width,height){Object.assign(this,{data,width,height})}}
globalThis.OffscreenCanvas=class {
  getContext(){return {putImageData:image=>{this.image=image}}}
  toBlob(callback){callback(new Blob([png(this.image)],{type:'image/png'}))}
}
for(let kind of ['home','kitchen','living','bedroom','entry','bath1','bath2','guest','garden','passage','study']){
 const {root}=build(kind,true)
 root.traverse(o=>{
    if(!o.isMesh)return
    const k=o.material.name
    if(textureOf[k]){
      o.geometry=o.geometry.clone()
      uvProject(o.geometry,k,o.position)
      o.material.map=surfaceMap(textureOf[k])
    }
 })
 const b=await new GLTFExporter().parseAsync(root,{binary:true})
 fs.writeFileSync('Oak-Linen-'+({home:'Apartment',kitchen:'Kitchen',living:'Living',bedroom:'Bedroom',entry:'Entry',bath1:'Bath-1',bath2:'Bath-2',guest:'Bedroom-2',garden:'Garden',passage:'Passage',study:'Study'})[kind]+'.glb',Buffer.from(b))
 console.log(kind,b.byteLength)
}
