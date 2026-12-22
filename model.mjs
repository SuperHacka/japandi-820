import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import dims from './dims.json' with {type:'json'}
export {dims}
const col={white:0xf7f5ec,upper:0xf4ecdb,linen:0xe4daca,oak:0xd5ac7d,oak2:0xc0976a,bark:0x966e48,walnut:0x895936,soot:0x34362e,black:0x343635,silver:0xb4b4ad,slate:0x696962,metal:0x909795,green:0x718157,light:0xffdf9c,earth:0xc28d67,floor:0xe8d6bd,stone:0xe5dbcb,wall:0xeee9dd,top:0x9f9887,glass:0xabc3c1,wet:0xd3d8cf,tile:0xf1e8dd,shadow:0x5a4a3b,inside:0xb18c64}
export function build(model='kitchen',lite=false){
 const apt=model==='home', root=new T.Group(), mats={},parts=[],cache={}
 root.name=apt?'Apartment cutaway':'Kitchen joinery'
 let owner=root,grp=(name,parent=root)=>{let g=new T.Group();g.name=name;parent.add(g);return g}
 function mat(s){
  let type=['metal','silver','slate'].includes(s)
  return mats[s]??=new T.MeshStandardMaterial({name:s,color:col[s],roughness:type?.44:.81,metalness:type?.32:0,emissive:s==='light'?0xffd495:0,emissiveIntensity:.65})
 }
 function put(name,g,s,x,h,z,container=owner){
   let m=new T.Mesh(g,mat(s));m.name=name;m.position.set(x,h,z);m.receiveShadow=true;m.castShadow=true;container.add(m);return m
 }
 function box(x,z,w,d,h,a,s='oak',r=0,n=''){
  r=lite?0:Math.min(r,Math.min(a,w,d)/2-.1)
  let key=[w,a,d,r].join('/'),geo=cache[key]??=(r>0?new RoundedBoxGeometry(w,a,d,1,r):new T.BoxGeometry(w,a,d))
  return put(n||owner.name+' '+s,geo,s,x+w*.5,h+a*.5,z+d*.5)
 }
 function cyl(x,z,r,h,a,s,r2=r){
   let key=['round',r,r2,a].join('/'),geo=cache[key]??=new T.CylinderGeometry(r2,r,a,lite?12:30)
   return put(owner.name+' '+s,geo,s,x,h+a*.5,z)
 }
 function edge(x,z,X,Z,h,d,a,s){
   const len=Math.hypot(X-x,Z-z)
   let b=box((x+X-len)/2,(z+Z-d)/2,len,d,h,a,s)
   b.rotation.y=-Math.atan2(Z-z,X-x);return b
 }
 function pot(x,z,h,s='earth',l=1){
    cyl(x,z,64*l,h,175*l,s,92*l)
    cyl(x,z,81*l,h+175*l,6,'shadow')
    for(let i=0;i<8;i++){
      let a=2.4*i,g=cache.leaf??=new T.SphereGeometry(1,8,6)
      let leaf=put('Olive leaf',g,'green',x+l*85*Math.sin(a),h+(246+(i%4)*28)*l,z+l*85*Math.cos(a))
      leaf.scale.set(41*l,121*l,14*l);leaf.rotation.set(.45+i%3*.2,a,0,'YXZ')
    }
 }
 const fronts=grp('Cabinet fronts'),wallGroup=grp('Partitions'),glass=grp('Window frames'),k=grp('Kitchen')
 function cabinets(){
  owner=k
  if(!apt){
    box(3085,8235,3780,1580,-75,75,'stone')
    for(let i=0;i<=6;i++)box(3180+600*i,8235,3,1580,0,1,'oak2')
    for(let i=0;i<2;i++)box(3085,8660+600*i,3780,3,0,1,'oak2')
    box(3085,9815,3780,72,0,dims.ceiling,'wall',0,'Kitchen wall to ceiling')
  }
  box(3085,9769,2650,46,880,680,'tile')
  box(3085,9270,3000,545,0,100,'bark')
  box(3085,9215,2650,600,850,30,'white',5)
  for(let [name,x,w,d] of dims.cabs){
    owner=grp(name+' '+w,k)
    const door=(X,W,H,A,dpt,s,grip=false)=>{
      let save=owner;owner=fronts
      box(X+2,9815-dpt,W-4,20,H+3,A-6,s,2,name+' front')
      if(grip)box(X+20,9810-dpt,W-40,5,H+A-14,9,'bark',1)
      owner=save
    }
    function carcass(Z,W,H,A,s='oak'){
      box(x,9797,W,18,H,A,'inside')
      box(x,Z,17,9797-Z,H,A,s)
      box(x+W-17,Z,17,9797-Z,H,A,s)
      for(let y of [H,H+A-17])box(x+17,Z,W-34,9797-Z,y,17,s)
    }
    if(name==='Scribe'){box(x,9215,w,600,0,x<4000?850:2300,'oak');continue}
    if(name==='Pantry'){
      carcass(9236,w,100,2200)
      for(let j=0;j<6;j++){
        let a=142+349*j
        box(x+21,9250,w-42,512,a,23,'oak')
        for(let u=0;u<2;u++){
          let height=134+(j+u)%3*44
          cyl(x+103+u*145,9360,55,a+23,height,u?'white':'earth')
          cyl(x+103+u*145,9360,56,a+23+height,17,'bark')
        }
        box(x+20,9250,w-40,12,a+77,24,'silver')
      }
      door(x,w,100,2200,600,'oak')
      let save=owner;owner=fronts;box(x+w-36,9206,14,14,875,310,'walnut',3);owner=save
      continue
    }
    if(name==='Fridge bay'){
      box(x+36,9180,w-72,604,16,1800,'slate',15)
      for(let [h,a] of [[52,565],[630,1185]])box(x+37,9165,w-74,50,h,a,'silver',12)
      box(x+86,9160,238,12,642,12,'slate',3)
      carcass(9236,w,1920,380)
      door(x,w,1920,380,600,'oak');continue
    }
    carcass(9236,w,100,750)
    if(name==='Sink'){
      door(x,w/2,100,750,600,'oak');door(x+w/2,w/2,100,750,600,'oak')
      box(x+126,9300,w-252,401,640,210,'metal',18)
      for(let j=0;j<2;j++)box(x+75+j*346,9320,267,332,126,403,j?'slate':'wet',12)
      box(x+121,9310,w-242,401,879,5,'metal',2)
      box(x+142,9332,w-284,355,882,6,'slate',2)
      cyl(x+400,9550,23,888,3,'silver')
      cyl(x+400,9740,17,880,296,'metal')
      box(x+384,9560,32,191,1150,30,'metal',9)
      cyl(x+400,9575,15,1100,53,'metal')
    }else{
      let heights=name==='Hob'?[360,300]:name==='Landing'?[220,200,170,160]:[320,250,180],h=100
      for(let a of heights){
        box(x+31,9270,w-62,463,h+23,a-62,'oak2',4)
        box(x+62,9264,w-124,10,h+a-72,16,'bark',2)
        door(x,w,h,a,600,'oak',true);h+=a
      }
      if(name==='Hob'){
        door(x,w,760,90,600,'oak')
        box(x+12,9260,576,495,881,8,'black',3)
        for(let i of [0,1]){
          cyl(x+155+i*285,9460+i*100,110-i*14,889,4,'slate')
          cyl(x+155+i*285,9460+i*100,106-i*14,893,3,'black')
        }
        cyl(x+435,9560,98,896,95,'soot',110)
        cyl(x+435,9560,115,991,12,'slate')
        cyl(x+435,9560,25,1003,28,'black')
      }
    }
    // Upper cabinets enclose a separate hood bay over the proposed induction hob.
    carcass(9516,w,1550,750,'upper')
    let n=name==='Landing'?1:2
    for(let j=0;j<n;j++)door(x+j*w/n,w/n,1550,750,320,'upper')
    if(name==='Hob'){
       box(x+10,9500,w-20,308,1530,139,'metal')
       box(x+175,9615,250,175,1669,606,'silver')
       box(x+40,9535,w-80,216,1524,6,'black')
    }else{
       box(x+22,9541,w-44,249,1915,19,'upper')
       box(x+12,9542,w-24,17,1545,5,'light')
       for(let j=0;j<(w<500?2:3);j++){
          let q=x+110+j*198
          if(name==='Landing'){
             for(let u=0;u<2;u++)cyl(q,9650,67,1568+u*92,90,'linen',80)
          }else{
             for(let u=0;u<5;u++)cyl(q,9650,77,1568+u*18,17,'white',91)
          }
          cyl(q,9665,65,1934,155,j%2?'oak':'white')
          cyl(q,9665,68,2089,14,'bark')
       }
    }
  }
  owner=k
  box(4130,9712,290,30,880,349,'oak2',13)
  cyl(4275,9725,43,1225,71,'oak2')
  pot(3990,9620,880,'upper',.8)
 }
 cabinets()
 if(apt){
  owner=grp('Floor finishes')
  let outline=[[-85,-385],[1235,-385],[1235,165],[2815,165],[2815,-385],[2985,-385],[2985,165],[4165,165],[4165,-385],[5685,-385],[5685,-85],[8585,-85],[8585,9985],[2915,9985],[2915,7335],[-85,7335]]
  function poly(ps,h,a,s,name){
    let path=new T.Shape(ps.map(([x,z])=>new T.Vector2(x,-z)))
    if(name==='West perimeter')path.holes.push(new T.Path([[85,6435],[270,6435],[270,7165],[85,7165]].map(([x,z])=>new T.Vector2(x,-z))))
    let g=new T.ExtrudeGeometry(path,{depth:a,bevelEnabled:false})
    g.rotateX(-Math.PI/2)
    return put(name,g,s,0,h,0)
  }
  poly(outline,-125,125,'floor','Apartment slab')
  for(let a of [[0,4600,1550,2650],[4100,4600,1500,2650],[3000,7250,2600,900],[5600,0,2900,900],[3000,8150,3950,1750]])box(...a,0,4,'wet')
  owner=wallGroup
  for(let [name,points] of Object.entries(dims.walls)){
    poly(points,0,dims.ceiling-20,'wall',name)
    poly(points,dims.ceiling-20,20,'top',name)
  }
  owner=glass
  for(let [x,X,z,y] of [[1335,2765,250,850],[3035,4115,250,850],[740,1320,7250,1450],[1635,2815,7250,850],[4280,4860,7250,1450],[5740,7815,900,20],[5685,8415,0,40]]){
    const h=z===0?1040:2220
    box(x,z-47,X-x,94,0,y,'white')
    box(x,z-7,X-x,14,y,h-y,'glass')
    for(let u of [x,(x+X)/2,X-30])box(u,z-22,30,44,y,h-y,'slate')
    for(let hh of [h,y])box(x,z-28,X-x,56,hh,22,'slate')
  }
  box(2950,8235,95,725,0,855,'wall');box(2980,8235,22,725,855,1310,'glass')
  for(let [name,s,e,axis,hinge,dir] of dims.doors){
    let x=hinge==='R'?e-53:s+20,z=dir==='up'?axis-85:axis+85
    box(x,dir==='up'?z-(e-s-40):z,33,e-s-40,8,2100,'oak',4,name)
  }
  for(let [name,x,z,w,d,h,side,n] of dims.blocks){
    owner=grp(name)
    if(name==='Desk'){
      box(x,z,w,d,715,25,'oak',5)
      for(let D of [z+33,z+d-58])box(x+15,D,w-30,25,0,715,'oak')
      box(x+376,z+408,120,576,738,25,'slate')
      box(x+423,z+672,42,56,760,150,'metal')
      box(x+420,z+385,32,630,875,370,'soot',10)
      box(x+139,z+465,142,469,745,12,'white',3);continue
    }
    let b=name==='Media console'?190:60
    if(name==='Dining bench') h=412;
    if(b<100)box(x+35,z+40,w-70,d-80,0,b,'bark')
    box(x+7,z+7,w-14,d-14,b,h-b,'oak2',7)
    for(let j=0;j<n;j++){
      if(side[0]==='x')box(side==='x+'?x+w-20:x,z+d*j/n+3,20,d/n-6,b,h-b-6,'oak',4)
      else box(x+w*j/n+3,z+d-20,w/n-6,20,b,h-b-6,'oak',4)
    }
    if(name==='Dining bench')for(let j=0;j<2;j++)box(x+5,z+9+j*d/2,w-10,d/2-18,412,38,'linen',20)
    if(name==='Media console'){
      box(5705,1850,55,1300,665,747,'soot',8)
      pot(5842,3230,h,'earth',.78)
    }
  }
  function seat(x,z,dir){
    for(let a of [0,1])for(let b of [0,1])cyl(x-145+290*a,z-148+296*b,17,0,431,'oak2')
    box(x-192,z-192,384,384,426,44,'linen',20)
    box(x+dir*168-14,z-189,28,378,468,309,'oak',12)
  }
  owner=grp('Living and dining')
  box(6240,1580,1740,1870,6,15,'linen',5)
  box(7565,1585,850,1850,78,200,'linen',50)
  for(let i of [0,1]){
    box(7565,1705+i*810,663,795,278,174,'upper',70)
    box(8210,1685+i*820,205,818,213,583,'linen',66)
    box(7565,1585+i*1720,850,130,143,462,'linen',54)
  }
  box(8030,1790,224,390,440,345,'green',92)
  cyl(6790,2530,185,22,306,'oak2',125);cyl(6790,2530,260,328,42,'oak')
  box(7335,5615,700,1250,708,42,'oak',18)
  for(let j of [0,1]){
    cyl(7685,5870+j*735,113,0,708,'oak2')
    seat(7110,5920+632*j,-1)
  }
  pot(7700,6430,750,'white',.79)
  owner=grp('Bedrooms')
  function bed(x,z,w,d,main){
    box(x,z,w,d,33,295,'oak',12)
    box(x,z,w,d,328,158,'white',70)
    if(main){
      box(x,z,75,d,0,860,'oak2',12)
      for(let i=0;i<2;i++)box(x+110,z+70+701*i,405,644,490,120,'upper',57)
      box(x+569,z,w-569,d,485,70,'linen',33)
      box(x+1550,z-6,315,d+12,538,52,'green',25)
    }else{
      box(x+110,z+60,w-220,404,490,120,'upper',57)
      box(x,z+510,w,d-510,485,62,'linen',30)
    }
  }
  bed(85,1160,2000,1500,true);bed(4615,1300,900,2000,false)
  box(2985,675,550,1200,710,30,'oak')
  for(let z of [700,1820])box(3010,z,500,28,0,712,'oak2')
  seat(3760,1260,1);seat(3100,6350,-1)
  owner=grp('Wet areas')
  for(let x of [85,4185]){
    box(x,4750,490,700,167,652,'oak')
    box(x,4750,490,700,819,36,'white')
    box(x+40,4840,370,520,854,28,'wet',13)
    box(x,4800,130,600,1110,700,'glass',10)
    box(x,5600,172,400,0,740,'white',30)
    box(x+145,5620,497,360,25,390,'white',89)
    box(x+340,6267,552,16,0,1990,'glass')
  }
  box(4845,7385,610,610,0,867,'white',21);box(4880,7420,540,540,866,22,'slate')
 }
 root.userData.ceilingHeightMM=dims.ceiling;root.userData.cabinetTopMM=2300
 root.scale.setScalar(.001)
 root.updateMatrixWorld(true)
 return {root,wallGroup,fronts,glass}
}
