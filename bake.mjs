import {build} from './model.mjs'
import * as T from 'three'
import {spawnSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const maps={}
for(const key of ['kitchen','living','home','bedroom','entry','bath1','bath2','guest','garden','passage','study']){
 const {root,fronts,wallGroup}=build(key)
 root.scale.setScalar(1);root.updateMatrixWorld(true)
 const xyz=[],norm=[],tri=[],tags=[],p=new T.Vector3()
 root.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry,a=g.attributes.position,n=g.attributes.normal,start=xyz.length/3,m=new T.Matrix3().getNormalMatrix(o.matrixWorld),s=o.material.name
   const inside=key==='kitchen'&&o.parent.parent?.name==='Kitchen'
   const sky=s==='scenery'||s==='glass'||s==='clear', light=s==='light'||s==='paper'||s==='halo'
   for(let i=0;i<a.count;i++){
     p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);xyz.push(p.x,p.y,p.z)
     let shelf=inside&&p.z>=9234&&p.y<2300&&(p.y<861||p.y>1540||p.x>5735)
     p.fromBufferAttribute(n,i).applyMatrix3(m).normalize();norm.push(p.x,p.y,p.z)
     tags.push(light?4:sky?3:shelf?1:0)
   }
   if(!sky&&o.parent!==fronts&&!(key==='living'&&o.parent===wallGroup)){
     const ix=g.index?.array
     for(let j=0;j<(ix?.length||a.count);j++)tri.push(start+(ix?ix[j]:j))
   }
 })
 const buf=v=>Buffer.from(v.buffer)
 const source=Buffer.concat([buf(new Uint32Array([xyz.length/3,tri.length/3])),buf(new Float32Array(xyz)),buf(new Float32Array(norm)),Buffer.from(tags),buf(new Uint32Array(tri))])
 const result=spawnSync('./daylight',[+(process.argv[2]||192)],{input:source,stdio:['pipe','pipe','inherit'],maxBuffer:20e6})
 if(result.status!==0||result.stdout.length!==xyz.length)throw Error('Lighting failed for '+key)
 maps[key]=gzipSync(result.stdout,{level:9}).toString('base64')
 console.log(key,xyz.length/3,'vertices',tri.length/3,'faces')
}
writeFileSync('illumination.json',JSON.stringify(maps))
