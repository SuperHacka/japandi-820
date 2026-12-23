// Standing positions and targets in mm. All cameras share the same finished-floor datum.
import * as T from 'three'
export const eyes={
 home:[7510,8370,6930,1250,1120],entry:[7720,8660,7470,5900,1040],
 kitchen:[6700,8620,3910,9750,1210],yard:[3350,7710,5130,7710,850],
 living:[6970,4880,6970,2180,1020],dining:[7820,7580,6280,5850,940],
 bedroom:[2510,2820,870,980,990],guest:[3510,3070,4670,1010,920],
 study:[3600,4930,2320,6650,1050],garden:[5880,500,8370,431,1180],
 bath1:[1030,4930,657,6780,1050],bath2:[5150,4940,4670,6740,1040],
 passage:[7370,4030,4460,4000,1340]
}
export function eyePose(key){
 const [x,z,a,b,h]=eyes[key]
 const eye=new T.Vector3(x,1600,z).multiplyScalar(.001)
 const target=new T.Vector3(a,h,b).multiplyScalar(.001)
 return {eye,target}
}
export function eyeLens(cam,key){
 const aspect=cam.right/cam.top
 const lens=new T.PerspectiveCamera(Math.min(98,Math.max(71,2*Math.atan(1.16/aspect)*180/Math.PI)),aspect,.025,50)
 lens.zoom=cam.zoom
 lens.position.copy(eyePose(key).eye);lens.quaternion.copy(cam.quaternion)
 lens.updateProjectionMatrix();lens.updateMatrixWorld()
 return lens
}
export function fullHeight(obj){
 obj.wallGroup.scale.y=obj.glass.scale.y=1
 for(const name of ['Walnut portal','Framed prints','Rice paper pendant'])obj.root.getObjectByName(name).visible=true
}
