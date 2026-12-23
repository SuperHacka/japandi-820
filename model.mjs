import * as T from 'three'
import {panel} from './surfaces.mjs'
import dims from './dims.json' with {type:'json'}
export {dims}
const col={charcoal:0x504e50,piping:0x2a272a,teak:0x876145,teakShade:0x765339,confetti:0xfffefb,poppy:0xe48832,mirror:0xbbc9c4,clear:0xc5e2dd,sand:0xead5bc,chips:0xe0d3bf,flax:0xffead0,washi:0xcbd0b6,cane:0xd5a665,paper:0xffefcf,cream:0xfff1d9,oat:0xf2e4cd,olive:0x828366,fawn:0xc28a64,tea:0x835132,ink:0x282922,forest:0x46583b,leaf:0x99a566,brass:0xb39562,scenery:0xffffff,porcelain:0xfff9e9,ceramic:0xe4d9c5,art:0xfcf2da,throw:0xd5b590,rug:0xd6bfa2,white:0xf7f5ec,upper:0xfff8ea,linen:0xe4daca,oak:0xe3bc8e,oak2:0xd3a775,bark:0x94683b,walnut:0x895936,soot:0x34362e,black:0x252625,silver:0xc3bfb3,slate:0x56534d,metal:0x909795,green:0x718157,light:0xffdf9c,earth:0xc28d67,floor:0x62381b,trim:0x62381b,archGrain:0x62381b,runner:0xefe1c7,halo:0xffe0a2,stone:0xe5dbcb,wall:0xf6f1e8,top:0xf0e4d1,glass:0xabc3c1,wet:0xe6dfd2,tile:0xf1e8dd,shadow:0x5a4a3b,inside:0xb18c64}
export function build(model='kitchen',exportOnly=false){
 const bedMode=model==='bedroom', bathMode=model.startsWith('bath'),foyer=model==='entry',apt=model==='home', lounge=model==='living', step=exportOnly?8000:apt?83:lounge?42:foyer||bedMode||bathMode?33:24, root=new T.Group(), mats={},parts=[],cache={}
 root.name=model==='study'?'Gaming study':model==='passage'?'Walnut passage':model==='guest'?'Bedroom 2':model==='garden'?'AC garden':bedMode?'Bedroom 1':bathMode?model:foyer?'Entrance':lounge?'Living and dining':apt?'Apartment cutaway':'Kitchen joinery'
 let owner=root,grp=(name,parent=root)=>{let g=new T.Group();g.name=name;parent.add(g);return g}
 function mat(s){
  let type=['metal','silver','slate'].includes(s)
  return mats[s]??=new T.MeshStandardMaterial({name:s,color:col[s],roughness:type?.44:.81,metalness:type?.32:0,emissive:(s==='light'||s==='halo')?0xffd495:0,emissiveIntensity:.65})
 }
 function put(name,g,s,x,h,z,container=owner){
   let m=new T.Mesh(g,mat(s));m.name=name;m.position.set(x,h,z);m.receiveShadow=true;m.castShadow=true;container.add(m);return m
 }
 function box(x,z,w,d,h,a,s='oak',r=0,n=''){
  r=Math.min(r,Math.min(a,w,d)/2-.1)
  let key=[w,a,d,r].join('/'),geo=cache[key]??=panel(w,a,d,r,step)
  return put(n||owner.name+' '+s,geo,s,x+w*.5,h+a*.5,z+d*.5)
 }
 function cyl(x,z,r,h,a,s,r2=r){
   let key=['round',r,r2,a].join('/'),geo=cache[key]??=new T.CylinderGeometry(r2,r,a,apt?14:r<21?12:28,Math.max(1,Math.ceil(a/(step*2))))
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
 function rod(a,b,r,s,r2=r){
   let from=new T.Vector3(...a),to=new T.Vector3(...b),dir=to.clone().sub(from),m=cyl(0,0,r,0,dir.length(),s,r2)
   m.position.copy(from.lerp(to,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
 }
 function curve(ps,r,s,segs=20){
   const path=new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p)))
   return put(owner.name+' curve',new T.TubeGeometry(path,apt?Math.min(10,segs):segs,r,apt?6:9,false),s,0,0,0)
 }
 function orb(x,z,y,w,d,h,s){
   let b=put(owner.name+' '+s,new T.SphereGeometry(1,apt?10:18,apt?7:12),s,x,y,z)
   b.scale.set(w/2,h/2,d/2);return b
 }
 function lathe(x,z,y,points,s){
    return put(owner.name+' '+s,new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),apt?18:30),s,x,y,z)
 }
 function ring(x,z,y,R,r,s){
   let t=put('Rim',new T.TorusGeometry(R,r,6,apt?18:36),s,x,y,z);t.rotation.x=Math.PI/2;return t
 }
 function vase(x,z,y,l,s='ceramic'){
   lathe(x,z,y,[[0,0],[45*l,0],[69*l,20*l],[78*l,65*l],[69*l,122*l],[31*l,166*l],[26*l,210*l],[19*l,210*l],[19*l,139*l],[0,133*l]],s)
   for(let i=0;i<(apt?4:7);i++){
     let a=2.4*i,X=Math.sin(a),Z=Math.cos(a),h=(350+52*(i%4))*l
     let tx=x+X*l*(114+12*i),tz=z+Z*l*(114+12*i)
     rod([x,y+162*l,z],[tx,y+h,tz],2.15*l,'walnut')
     for(let j=0;j<(apt?4:9);j++){
       let f=.43+j*(apt?.17:.067),side=j%2?1:-1
       let leaf=orb(x+(tx-x)*f+25*l*Z*side,z+(tz-z)*f-25*l*X*side,y+161*l+(h-161*l)*f+14*l,22*l,7*l,82*l,['leaf','green','forest','olive'][(i+j)%4])
       leaf.rotation.set(.98+.21*Math.sin(j),a+1.18*side,.2,'YXZ')
     }
   }
 }
 function cup(x,z,y,s='cream',p=1){
   lathe(x,z,y,[[0,0],[30*p,0],[40*p,8*p],[43*p,82*p],[38*p,82*p],[35*p,12*p],[0,12*p]],s)
   cyl(x,z,38*p,y+68*p,1,'tea')
   curve([[x+38*p,y+67*p,z],[x+68*p,y+61*p,z],[x+67*p,y+32*p,z],[x+35*p,y+22*p,z]],6*p,s,9)
 }
 function bowl(x,z,y,r,s='porcelain'){
   lathe(x,z,y,[[0,0],[.44*r,0],[.54*r,.08*r],[.83*r,.21*r],[r,.54*r],[r-.06*r,.54*r],[.77*r,.25*r],[.46*r,.12*r],[0,.12*r]],s)
 }
 function plate(x,z,y,r,s='porcelain'){
   lathe(x,z,y,[[0,0],[r*.56,0],[r*.79,6],[r,20],[r-2,24],[r*.72,10],[0,10]],s)
 }
 function kitchenShell(){
   box(3085,9815,3780,72,0,dims.ceiling,'wall',0,'Kitchen wall to ceiling')
   box(3013,8235,72,1580,-75,930,'wall')
   box(3013,8960,72,855,855,1945,'wall')
   box(3013,8235,72,725,2180,620,'wall')
   box(3046,8235,12,725,855,1325,'scenery')
   for(let z of [8235,8590,8928])box(3050,z,45,32,850,1330,'upper',3)
   for(let y of [855,2100,2150])box(3054,8235,50,725,y,33,'upper',2)
   box(3050,8228,146,752,820,36,'white',4)
   box(3083,8912,23,12,1330,135,'ink',4)
   box(3086,8960,18,854,0,72,'oak2')
   pot(3136,8415,856,'white',.61)
 }
 function refrigerator(x){
   for(let h of [593,640]){
     box(x+82,9154,558,15,h,17,'slate',5);box(x+82,9149,558,8,h+9,8,'silver',3)
   }
   box(x+123,9158,103,8,1220,275,'ink',4)
   for(let i=0;i<4;i++)box(x+145,9156,38+i%2*16,3,1450-i*22,5,i?'metal':'light')
   box(x+512,9159,125,7,1685,23,'metal',2)
   for(let i=0;i<8;i++)box(x+85,9185,540,8,1830+i*10,4,'slate')
 }
 function sinkFittings(x){
   let X=x+400
   cyl(X,9740,28,880,8,'brass')
   curve([[X,885,9740],[X,1085,9740],[X,1195,9720],[X,1235,9642],[X,1203,9564],[X,1129,9550]],14,'ink')
   cyl(X,9550,19,1085,54,'ink');cyl(X,9550,19,1090,4,'brass')
   rod([X,946,9740],[X+58,946,9740],18,'ink')
   cyl(X+52,9740,5,945,98,'ink')
   cyl(5366,9672,36,880,114,'tea',32);cyl(5366,9672,14,994,26,'ink')
   box(5361,9630,10,48,1018,8,'ink')
   box(5320,9290,74,225,881,5,'oat',2)
 }
 function cooking(x){
   let X=x+435
   lathe(X,9560,896,[[0,0],[78,0],[96,6],[108,23],[110,95],[101,95],[0,85]],'olive')
   cyl(X,9560,116,991,8,'ink');orb(X,9560,998,222,222,48,'olive')
   cyl(X,9560,23,1016,21,'ink',31)
   for(let sign of [-1,1])curve([[X+sign*99,967,9520],[X+sign*142,967,9527],[X+sign*142,967,9596],[X+sign*99,967,9600]],8,'ink',9)
   for(let i=0;i<6;i++)cyl(x+191+i*41,9307,7,889,1,'metal')
   ring(x+155,9460,895,53,1.6,'slate')
 }
 function counterDetails(){
   owner=grp('Countertop')
   box(4130,9712,290,26,880,349,'oak2',12)
   box(4238,9712,74,26,1218,72,'oak2',10)
   cyl(4275,9725,42,1262,14,'oak2')
   orb(4425,9685,1032,284,25,290,'oak')
   vase(4015,9605,880,1)
   box(4326,9318,328,220,880,21,'oak',8)
   bowl(4482,9431,901,93,'porcelain')
   for(let i=0;i<3;i++)orb(4441+i*38,9424+(i%2)*27,954,61,62,61,i===1?'leaf':'earth')
   box(4510,9762,122,8,1120,75,'upper',3)
   for(let i=0;i<2;i++)for(let u=0;u<2;u++)box(4528+62*i+18*u,9758,5,5,1142,14,'slate')
   for(let i=0;i<2;i++){
     cyl(5573,9660-i*135,53,880,148,'oat')
     cyl(5573,9660-i*135,56,1028,15,'oak2')
   }
 }
 function coffee(){
   owner=grp('Coffee bar')
   box(8105,5710,300,1060,0,79,'oak2')
   box(8090,5695,320,1090,78,790,'upper',6)
   box(8065,5690,350,1100,867,33,'oak',5)
   for(let i of [0,1]){
     box(8073,5696+i*547,19,540,80,780,'upper',3)
     box(8054,6185+98*i,21,11,622,173,'ink',3)
     box(8200,5698+1063*i,208,21,900,879,'oak',3)
   }
   for(let y of [1250,1480,1752])box(8198,5698,213,1084,y,25,'oak',3)
   box(8210,5726,9,1024,1242,8,'light')
   const machine=grp('Espresso machine',owner);owner=machine
   box(8094,5748,294,310,900,36,'slate',7)
   box(8270,5748,118,310,935,257,'metal',12)
   box(8102,5748,265,310,1111,105,'silver',10)
   box(8096,5758,12,290,1121,84,'ink',6)
   for(let i=0;i<3;i++)rod([8086,1161,5814+i*88],[8100,1161,5814+i*88],18,'silver')
   for(let i=0;i<12;i++)box(8100,5764+i*23,166,12,936,4,'silver',1)
   cyl(8170,5901,44,1084,30,'slate')
   cyl(8170,5901,12,1057,31,'ink')
   cup(8170,5901,940,'porcelain',.82)
   owner=machine.parent
   for(let j=0;j<5;j++)cup(8285,5840+j*178,1275,j%2?'porcelain':'ceramic',1.15)
   for(let j=0;j<3;j++){
     let z=5817+j*164,h=[140,191,121][j]
     cyl(8290,z,65,1505,h,'oat');cyl(8290,z,67,1505+h,18,'walnut')
   }
   for(let j=0;j<3;j++)bowl(8290,6520,1505+29*j,98,'porcelain')
   box(8104,6137,244,300,900,12,'oak2',5)
   for(let j=0;j<2;j++)cup(8190,6210+j*143,912,j?'olive':'ceramic')
   pot(8260,6634,900,'white',.74)
   pot(8290,6595,1777,'olive',.9)
 }
 function divider(){
   const base=grp('Folding screen')
   base.position.set(8415,0,7545)
   for(let i=0;i<2;i++){
     owner=grp('Leaf '+(i+1),base);owner.position.x=-250*i
     box(-237,-7,224,14,56,1688,'cane')
     for(let x of [-250,-24])box(x,-20,24,40,0,1800,'walnut',3)
     for(let h of [28,538,1744])box(-228,-20,206,40,h,56,'walnut',3)
     for(let h of [140,875,1600])cyl(-6,0,11,h,76,'brass')
   }
 }
 function entryShell(){
   owner=grp('Entrance')
   box(5685,5380,2730,2685,-90,90,'floor')
   box(7035,8065,1380,1020,-90,90,'floor')
   box(8415,5380,95,3705,-90,2890,'wall')
   box(6865,8065,170,1020,0,2800,'wall')
   box(7035,8915,365,170,0,2800,'wall')
   box(8350,8915,65,170,0,2800,'wall')
   box(7400,8915,950,170,2120,680,'wall')
   box(8294,8005,36,910,0,2100,'oak2',3,'Open front door')
   box(8210,8110,87,20,975,20,'ink',3)
   box(8210,8110,20,120,975,20,'ink',3)
   box(7035,8165,250,700,10,1090,'oak',3)
   for(let i=0;i<2;i++)box(7280,8170,10,690,36+527*i,512,'oak2',4)
   box(7035,8165,250,700,1100,22,'upper',4)
   bowl(7160,8400,1122,90,'olive')
 }
 function millwork(){
   owner=grp('Sliding nook wardrobe')
   box(100,-215,950,310,0,2300,'oak2',3)
   for(let i=0;i<2;i++){
     const X=104+449*i,Z=95+20*i
     box(X,Z,492,20,358,1937,'oak',3)
     for(let j=0;j<12;j++)box(X+7+j*40,Z+20,19,3,370,1910,'oak2',1)
     box(X+(i?438:36),Z+21,13,5,896,343,'walnut',2)
   }
   owner=grp('Wardrobe and dressing table')
   box(85,3700,569,750,45,2255,'oak2',3)
   box(92,3705,535,739,0,51,'walnut')
   function louvre(z,w,h,H,sign){
     box(655,z,18,w,h,H,'walnut',2)
     for(let j of [0,w-24])box(665,z+j,15,24,h,H,'oak2',2)
     for(let j of [0,H-25])box(665,z,15,w,h+j,25,'oak2',2)
     let n=Math.floor((H-50)/43)
     for(let i=0;i<n;i++)box(662,z+25,16,w-50,h+24+i*(H-50)/n,38,'oak',2).rotation.z=-.19
     box(677,z+(sign?w-45:35),14,10,h+H*.41,H*.19,'brass',3)
   }
   for(let j=0;j<2;j++){
     louvre(3703+j*374,370,50,2246,j===0)
     louvre(3003+j*350,345,1840,456,j===0)
   }
   box(85,3000,570,700,1840,460,'oak2')
   box(85,3000,455,20,0,1840,'oak2')
   box(85,3020,38,680,755,1085,'oak2')
   box(123,3046,13,624,800,995,'mirror',5)
   box(85,3020,450,680,612,115,'oak2',4)
   for(let i=0;i<2;i++){
     box(535,3024+i*337,12,332,614,108,'oak',3)
     box(548,3140+i*337,9,101,696,6,'brass')
   }
   box(85,3000,468,700,727,29,'oak',4)
   box(369,3030,16,653,1827,13,'light',3)
   cyl(540,3350,139,0,315,'oak2',158)
   cyl(540,3350,175,315,125,'oat',168)
   ring(540,3350,423,169,3,'throw')
   vase(218,3582,756,.54,'cream')
   for(let j=0;j<3;j++){
     cyl(210+(j%2)*88,3099+j*50,31,756,82+18*j,j?'ceramic':'tea')
     cyl(210+(j%2)*88,3099+j*50,18,838+18*j,21,'brass')
   }
   bowl(396,3565,756,64)
 }
 function guestRoom(){
   if(!apt){
     owner=grp('Bedroom 2 shell')
     box(2985,335,2530,3030,-80,80,'floor')
     box(4335,-215,1180,550,-80,80,'floor')
     box(5515,-215,78,3660,-80,2880,'wall')
     box(3900,3365,1615,80,-80,2880,'wall')
     owner=grp('Guest window return')
     box(4320,-295,1195,80,0,2800,'wall')
     box(4255,-215,80,550,0,2800,'wall')
     box(2985,255,1350,80,0,820,'wall')
     box(2985,285,1250,10,820,1380,'scenery')
     for(let j of [2985,3590,4195])box(j,282,37,53,820,1380,'slate')
     for(let j of [820,2160])box(2985,282,1250,53,j,40,'slate')
     owner=grp('Wardrobe 2')
     box(4350,-215,1150,576,0,2300,'oak2')
     for(let i=0;i<2;i++){
       box(4353+i*574,361,568,24,55,2240,'oak',4)
       box(4880+i*85,383,11,16,840,610,'walnut',2)
     }
   }
   owner=grp('Reversed queen')
   box(4045,1405,1420,1916,0,90,'walnut',8)
   box(3995,1365,1520,2000,80,235,'oak',12)
   box(3995,3285,1520,80,315,730,'oak2',8)
   for(let i=0;i<34;i++)box(4013+i*44,3273,23,12,720,304,'oak',3)
   box(3995,1380,1520,1900,315,210,'white',60)
   for(let i=0;i<2;i++){
    box(4051+725*i,2830,673,368,521,144,'cream',66)
    box(4012+i*755,1363,730,8,103,171,'oak2',4)
   }
   box(3995,1374,1520,1320,519,92,'linen',46)
   box(3995,2590,1520,120,588,54,'upper',24)
   box(3995,1555,1520,330,609,45,'olive',20)
   box(4600,3315,310,24,1380,198,'oak',4)
   rod([4755,1470,3310],[4755,1470,3080],12,'brass')
   cyl(4755,3080,135,1310,157,'paper',80)
   cyl(4755,3080,52,1306,9,'light')
 }
 function garden(){
   if(!apt){
     owner=grp('AC ledge')
     box(5685,75,2730,740,-83,83,'wet')
     box(8415,75,82,740,-83,2883,'wall')
     box(5685,30,2730,45,0,1050,'clear')
     for(let x of [5685,7040,8380])box(x,40,32,35,0,1050,'slate')
     box(5685,37,2730,38,1040,34,'slate',4)
   }
   owner=grp('Removable faux timber garden')
   for(let h of [535,1275,2040])box(8395,145,20,600,h,38,'walnut')
   for(let i=0;i<9;i++)box(8377,149+i*67,18,56,455,1700,'bark',3)
   for(let [i,z,h] of [[0,270,758],[1,595,1010],[2,270,1438],[3,595,1668]]){
     for(let j of [-1,1])curve([[8378,h+278,z+j*54],[8351,h+278,z+j*54],[8308,h+120,z+j*55]],4,'ink',6)
     cyl(8292,z,59,h,123,i%2?'earth':'cream',81)
     ring(8292,z,h+120,80,5,i%2?'fawn':'oat')
     cyl(8292,z,77,h+118,4,'tea')
     for(let j=0;j<14;j++){
       let a=j*2.4+i,t=80+16*(j%3),X=8284-Math.abs(Math.cos(a))*t,Z=z+t*Math.sin(a),H=h+175+(j%5)*22
       rod([8292,h+119,z],[X,H,Z],2,'forest')
       orb(X,Z,H,45,19,120,['leaf','green','forest','olive'][(j+i)%4]).rotation.set(.6,a,-.45,'YXZ')
       if(j%4===0&&i!==1)for(let u=0;u<5;u++)orb(X+11*Math.cos(u*1.256),Z+11*Math.sin(u*1.256),H+32,16,19,22,i===2?'white':'poppy')
     }
     for(let k=0;k<2;k++){
       let p=[8290,h+140,z],n=6+(i+k)%3
       for(let u=0;u<n;u++){
         let X=8190+14*Math.sin(u+i),Z=z-59+110*k+23*Math.cos(u*.87),H=h+145-u*58
         rod(p,[X,H,Z],2,'forest');p=[X,H,Z]
         orb(X-12,Z+19*(u%2?1:-1),H-24,24,51,79,['green','leaf','forest'][u%3]).rotation.x=.72*(u%2?1:-1)
       }
     }
   }
 }

 function bedroom(){
   owner=grp('Queen room')
   if(!apt){
    box(85,-215,980,550,-90,90,'floor');box(85,335,2730,2665,-90,90,'floor')
    box(5,-215,80,4730,-90,2890,'wall');box(85,3000,1530,1515,-90,90,'floor')
    box(85,-295,980,80,0,2800,'wall')
    box(1065,-215,170,550,0,2800,'wall')
    box(1235,250,1580,85,0,850,'wall');box(1235,250,1580,85,2220,580,'wall')
    box(1335,267,1430,10,850,1370,'scenery')
    for(let i of [1235,2000,2765])box(i,290,44,48,850,1370,'slate')
    for(let h of [850,2183])box(1235,290,1580,48,h,37,'slate')
    for(let i=0;i<13;i++)cyl(i<6?1140+i*43:2500+(i-6)*42,440+19*Math.cos(i*3.14),38,10,2550,'oat',32)
    rod([1090,2564,416],[2790,2564,416],16,'brass')
    box(440,548,1955,1792,2,15,'rug',6)
   }
   owner=apt?wallGroup:grp('Washi')
   box(85,-215,4,3215,0,2800,'washi')
   if(!apt){
    owner=grp('Bedside')
    cyl(339,2360,177,0,415,'oak2',140);cyl(339,2360,189,415,27,'oak')
    cyl(339,2360,72,442,136,'ceramic',43)
    cyl(339,2360,142,578,148,'paper',103)
    box(360,729,110,1160,525,220,'linen',52)
    box(439,1020,120,520,547,244,'olive',52)
    box(89,547,77,1526,680,324,'oak',5)
    for(let i=0;i<41;i++)box(164,554+i*37,14,18,695,290,'oak2',4)
   }
 }
 function bathroom(x,full){
   const first=x===85,w=first?1380:1330,door=first?615:565,win=first?655:95,screen=first?705:595
   owner=grp(first?'Bath 1':'Bath 2')
   if(!apt)box(x,4685,w,2480,-84,84,'stone')
   box(x,4685,w,2480,0,5,'chips')
   owner=apt?wallGroup:grp('Sand wall tiles')
   const thick=apt?6:75
   box(x+6-thick,4685,thick,2480,0,2800,'sand')
   for(let [a,b,y,h] of [[0,win,0,2800],[win+580,w-win-580,0,2800],[win,580,0,1450],[win,580,2220,580]]){
     box(x+a,7159,b,thick,y,h,'sand')
   }
   if(apt){
     box(x+w-6,4685,6,2480,0,2800,'sand')
     box(x,4685,door,6,0,2800,'sand')
     box(x+door+700,4685,w-door-700,6,0,2800,'sand')
     box(x+door,4685,700,6,2100,700,'sand')
   }else{
     box(x+win,7185,580,14,1450,770,'scenery')
     for(let a of [win,win+548])box(x+a,7150,32,52,1450,770,'slate')
     for(let h of [1448,2188])box(x+win,7150,580,52,h,32,'slate')
   }
   owner=grp(first?'Bath 1 fittings':'Bath 2 fittings')
   box(x+8,4750,475,700,169,627,'oak',5)
   box(x+8,4750,486,700,796,43,'white',8)
   box(x+79,4840,366,520,838,63,'porcelain',29)
   box(x+109,4863,302,477,900,2,'wet')
   for(let i=0;i<2;i++)box(x+480,4760,9,680,179+i*306,290,'oak2',2)
   cyl(x+57,5100,21,838,189,'ink');box(x+43,5086,166,28,1003,24,'ink',3)
   box(x+6,4800,124,600,1110,720,'oak',8)
   box(x+130,4804,6,592,1114,711,'glass')
   box(x+24,4816,105,565,1103,7,'light')
   box(x+8,5600,164,400,0,740,'white',30)
   box(x+128,5620,430,360,18,360,'white',92)
   orb(x+405,5800,335,470,368,155,'white')
   box(x+150,5614,482,372,391,38,'porcelain',19)
   box(x+7,6755,25,30,927,1152,'slate',5)
   box(x+10,6756,410,26,2065,21,'slate',6)
   cyl(x+394,6770,105,2021,44,'ink')
   box(x+7,6640,42,240,930,48,'slate',6)
   box(x+w-233,6980,100,100,5,6,'metal')
   for(let j=0;j<5;j++)box(x+w-225+18*j,6987,5,82,11,1,'slate')
   const g=grp('Shower glass');owner=g
   function pane(a,z,b,Z){
     for(let y of [6,1932])edge(a,z,b,Z,y,16,13,'slate')
     for(let X of [[a,z],[b,Z]])box(X[0]-6,X[1]-6,12,12,6,1937,'metal')
     const mesh=edge(a,z,b,Z,19,9,1913,'clear')
     mesh.material.transparent=true;mesh.material.opacity=.16;mesh.material.depthWrite=false
   }
   pane(x+6,6280,x+screen,6280)
   if(first){pane(x+w-6,6280,x+w-480,6754);cyl(x+w-410,6690,26,919,71,'ink')}
 }
 function livingShell(){
   owner=grp('Living room cutaway')
   box(5685,985,2730,7080,-90,90,'floor')
   box(8415,985,82,7080,-90,2890,'wall')
   box(5685,908,2730,77,2240,560,'wall')
   box(7815,908,600,77,0,2240,'wall')
   box(5685,908,55,77,0,2240,'wall')
   box(5740,930,2075,16,10,2230,'scenery')
   for(let x of [5740,6770,7778])box(x,944,37,60,0,2240,'slate',3)
   for(let y of [0,2188])box(5740,944,2075,60,y,52,'slate')
   box(6758,997,14,32,828,246,'ink',3)
   box(8397,985,18,7080,0,85,'oak2')
   owner=wallGroup
   box(5605,985,80,2550,0,2800,'wall')
   box(5685,985,15,2550,0,75,'oak2')
 }
 function seat(x,z,dir){
   for(let u of [-1,1])for(let v of [-1,1])rod([x+u*192,3,z+v*195],[x+u*141,440,z+v*158],14,'oak2',21)
   cyl(x,z,201,397,44,'oak',201);cyl(x,z,191,441,29,'oat',184)
   for(let t of [-1,1])rod([x+dir*136,427,z+130*t],[x+dir*196,727,z+144*t],18,'oak2',15)
   rod([x+dir*204,716,z],[x+dir*134,444,z],20,'oak2',11)
   for(let a of [687,714,741])curve([[x-24*dir,a-30,z-221],[x+154*dir,a,z-180],[x+214*dir,a,z],[x+154*dir,a,z+180],[x-24*dir,a-30,z+221]],19,'oak',17)
   for(let v of [-1,1])rod([x-166,206,z+v*164],[x+166,206,z+v*164],12,'oak2')
 }
 function livingRoom(){
   owner=apt?glass:grp('Curtains')
   for(let i=0;i<18;i++){
     let x=i<8?5695+i*39:7415+(i-8)*40
     let m=cyl(x,1066+15*Math.cos(Math.PI*i),52,25,2490,'oat',34)
     m.scale.z=.82
   }
   rod([5698,2515,1061],[7860,2515,1061],15,'brass')
   owner=grp('Soft furnishings')
   pot(8120,1304,0,'ceramic',2.24)
   box(6240,1580,1740,1870,5,15,'rug',5)
   for(let a of [0,1])for(let j of [0,1]){
     box(6290+j*1609+28*a,1615,5,1795,20,1,'oat')
     box(6286,1630+j*1739+28*a,1645,5,20,1,'oat')
   }
   for(let x of [7640,8340])for(let z of [1647,3365])cyl(x,z,30,15,87,'bark')
   box(7565,1585,850,1850,78,200,'linen',50)
   for(let i of [0,1]){
     box(7565,1705+i*810,663,795,278,174,'oat',70)
     box(8210,1685+i*820,205,818,213,583,'linen',66)
     box(7565,1585+i*1720,850,130,143,462,'linen',54)
     const m=box(8035,1772+i*1060,190,403,436,369,i?'throw':'olive',90)
     m.rotation.z=.22;m.rotation.x=(i?-.18:.15)
   }
   box(7580,2790,631,288,452,12,'rug',4);box(7552,2790,28,288,205,257,'rug',7)
   for(let i=0;i<16;i++)cyl(7555,2799+i*17,3,172,37,'rug')
   owner=grp('Low table')
   cyl(6790,2530,185,21,307,'oak2',125);cyl(6790,2530,260,328,42,'oak')
   for(let i=0;i<18;i++){
     let a=i*Math.PI/9;rod([6790+183*Math.sin(a),25,2530+183*Math.cos(a)],[6790+123*Math.sin(a),328,2530+123*Math.cos(a)],7,'oak')
   }
   box(6638,2403,192,173,370,24,'white',4).rotation.y=.23
   box(6636,2405,192,173,394,7,'olive',2).rotation.y=.23
   cup(6880,2620,370,'ceramic',.91)
   box(5761,1930,157,213,440,31,'oat',2)
   owner=grp('Framed prints')
   for(let [z,w,y,h] of [[2060,864,1195,877]]){
     box(8382,z,30,w,y,h,'walnut',4)
     box(8378,z+17,9,w-34,y+17,h-34,'art')
     if(z>4000){
       orb(8372,z+w*.61,y+h*.65,13,w*.32,h*.33,'fawn')
       for(let i=0;i<8;i++){
         const Y=y+h*.23+i*16
         curve([[8361,Y,z+100],[8361,Y+154,z+361],[8361,Y+90,z+637],[8361,Y+146,z+w-100]],6,i%2?'bark':'olive',17)
       }
       continue
     }
     orb(8372,z+w*.34,y+h*.60,13,w*.31,h*.31,'fawn')
     orb(8365,z+w*.56,y+h*.39,13,w*.62,h*.34,'olive')
     box(8353,z+w*.23,12,w*.6,y+.20*h,h*.13,'bark',4)
   }
   owner=grp('Dining for four')
   box(6065,5615,700,1250,708,42,'oak',20)
   for(let j=0;j<2;j++){
     cyl(6415,5905+j*670,135,0,708,'oak2',97)
     const group=owner
     owner=grp('End chair '+(j+1),group)
     seat(0,0,1)
     owner.position.set(6415,0,j?7080:5400);owner.rotation.y=j?-Math.PI/2:Math.PI/2
     owner.scale.set(.88,1,.86)
     owner=group
     for(let [x,z] of [[6244,6027+433*j],[6415,5783+914*j]]){
       cyl(x,z,136,750,4,'rug')
       plate(x,z,754,113,'porcelain');bowl(x,z,765,62,j?'ceramic':'cream')
       cup(x+170,z,750,'oat',.72)
       for(let u=0;u<2;u++)rod([x-86,758,z-135-10*u],[x+86,758,z-135-10*u],3,'walnut')
     }
   }
   vase(6510,6236,750,.63,'porcelain')
   owner=grp('Rice paper pendant')
   cyl(6415,6240,4,1850,920,'ink');cyl(6415,6240,44,2770,30,'ink')
   orb(6415,6240,1695,585,585,384,'paper')
   for(let j=-7;j<=7;j++){
     let h=j*25;ring(6415,6240,1695+h,292*Math.sqrt(1-(h/192)**2),2,j===7||j===-7?'bark':'linen')
   }
   cyl(6415,6240,49,1875,32,'bark');cyl(6415,6240,82,1500,11,'light')
   owner=apt?wallGroup:grp('Wallpaper')
   box(8410,985,5,2550,0,2800,'flax')
 }
 function homeExtras(){
   owner=grp('Bedroom details')
   for(let i=0;i<1;i++){
     let x=349,z=2370
     cyl(x,z,168,0,405,'oak2');cyl(x,z,180,405,25,'oak')
     cyl(x,z,52,430,155,'ceramic',26);cyl(x,z,109,585,139,'paper',83)
   }

   for(let x of [4865,4950])box(x,375,14,22,838,617,'ink',4)


   for(let i=0;i<6;i++)box(7278,8215+i*98,14,68,172,797,'oak',3)
 }
 function cabinets(){
  owner=k
  if(!apt){
    box(3085,8235,3780,1580,-75,75,'confetti')
    kitchenShell()
  }
  box(3085,9769,2650,46,880,680,'confetti')
  box(3085,9270,3000,545,0,100,'bark')
  // Worktop and recessed sink.
  for(let a of [[3085,9215,1625,600],[5260,9215,475,600],[4710,9215,550,95],[4710,9710,550,105]])box(...a,850,30,'white',1)
  for(let a of [[4710,9310,17,400],[5243,9310,17,400],[4727,9310,516,16],[4727,9694,516,16]])box(...a,663,221,'metal',2)
  box(4727,9326,516,368,649,16,'metal',4);cyl(4985,9570,42,665,5,'slate');cyl(4985,9570,27,670,3,'ink')
  for(let [name,x,w,d] of dims.cabs){
    owner=grp(name+' '+w,k)
    const door=(X,W,H,A,dpt,s,grip=false)=>{
      let save=owner;owner=fronts
      box(X+2,9815-dpt,W-4,20,H+3,A-6,s,2,name+' front')
      if(grip)box(X+12,9810-dpt,W-24,6,H+A-19,14,'walnut',2)
      if(s==='upper')box(X+4,9493,W-8,8,H+3,7,'bark',1)
      if(name==='Pantry'){box(X+4,9212,340,4,106,2187,'bark');for(let t=0;t<18;t++)box(X+6+t*18.9,9204,13,13,106,2187,'oak',2)}
      owner=save
    }
    function carcass(Z,W,H,A,s='oak'){
      box(x,9797,W,18,H,A,'inside')
      box(x,Z,17,9797-Z,H,A,s)
      box(x+W-17,Z,17,9797-Z,H,A,s)
      for(let y of (name==="Sink"&&H===100?[H]:[H,H+A-17]))box(x+17,Z,W-34,9797-Z,y,17,s)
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
      let save=owner;owner=fronts;box(x+w-34,9181,11,27,875,340,'ink',4);owner=save
      continue
    }
    if(name==='Fridge bay'){
      box(x+36,9180,w-72,604,16,1800,'slate',15)
      for(let [h,a] of [[52,565],[630,1185]])box(x+37,9165,w-74,50,h,a,'silver',12)
      refrigerator(x)
      carcass(9236,w,1920,380)
      door(x,w,1920,380,600,'oak');continue
    }
    carcass(9236,w,100,750)
    if(name==='Sink'){
      door(x,w/2,100,750,600,'oak');door(x+w/2,w/2,100,750,600,'oak')
      sinkFittings(x)
      for(let j=0;j<2;j++)box(x+75+j*346,9320,267,332,126,403,j?'slate':'wet',12)
    }else{
      let heights=name==='Hob'?[360,300]:name==='Landing'?[220,200,170,160]:[320,250,180],h=100
      for(let a of heights){
        box(x+31,9270,w-62,463,h+23,a-62,'oak2',4)
        box(x+62,9264,w-124,10,h+a-72,16,'bark',2)
        door(x,w,h,a,600,'oak',true);h+=a
      }
      if(name==='Hob'){
        door(x,w,760,90,600,'oak')
        box(x+15,9265,570,495,881,8,'black',3)
        for(let i of [0,1]){
          cyl(x+155+i*285,9460+i*100,110-i*14,889,4,'slate')
          cyl(x+155+i*285,9460+i*100,106-i*14,893,3,'black')
        }
        cooking(x)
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
          let q=x+((j+.5)*w/(w<500?2:3))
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
  counterDetails()
 }
 if(apt||model==='kitchen')cabinets()
 if(foyer)entryShell()
 if(foyer||apt||lounge){coffee();divider()}
 if(apt||bedMode){bedroom();millwork()}
 if(apt||model==='guest')guestRoom()
 if(apt||model==='garden')garden()
 if(apt||model==='bath1')bathroom(85)
 if(apt||model==='bath2')bathroom(4185)
 if(lounge)livingShell()
 if(apt){
  owner=grp('Floor finishes')
  let outline=[[-85,-385],[1235,-385],[1235,165],[2815,165],[2815,-385],[2985,-385],[2985,165],[4165,165],[4165,-385],[5685,-385],[5685,-85],[8585,-85],[8585,9985],[2915,9985],[2915,7335],[-85,7335]]
  function poly(ps,h,a,s,name){
    let path=new T.Shape(ps.map(([x,z])=>new T.Vector2(x,-z)))
    let g=new T.ExtrudeGeometry(path,{depth:a,bevelEnabled:false})
    g.rotateX(-Math.PI/2)
    return put(name,g,s,0,h,0)
  }
  poly(outline,-125,123,'floor','Apartment slab')
  for(const f of [[-85,-385,1320,550],[2815,-385,170,550],[4165,-385,1520,550],[5685,-85,2900,250],[-85,165,8670,7170],[2915,7335,5670,2650]])box(...f,-2,2,'floor')
  box(5600,0,2900,900,0,4,'wet')
  for(let a of [[3000,7250,2600,900],[3000,8150,3950,1750]])box(...a,0,4,'confetti')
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
 }
 if(apt||lounge){
  for(let [name,x,z,w,d,h,side,n] of dims.blocks){
    if(lounge&&!['Dining bench','Media console'].includes(name))continue
    owner=grp(name)
    let b=name==='Media console'?190:60
    if(name==='Dining bench') h=412;
    if(b<100)box(x+35,z+40,w-70,d-80,0,b,'bark')
    box(x+7,z+7,w-14,d-14,b,h-b,'oak2',7)
    for(let j=0;j<n;j++){
      if(side[0]==='x')box(side==='x+'?x+w-20:x,z+d*j/n+3,20,d/n-6,b,h-b-6,'oak',4)
      else box(x+w*j/n+3,z+d-20,w/n-6,20,b,h-b-6,'oak',4)
    }
    if(name==='Dining bench'){
     for(let j=0;j<2;j++)box(x+5,z+9+j*d/2,w-10,d/2-18,412,38,'linen',20)
     box(5685,5492,65,1496,440,410,'oat',28)
     for(let i=0;i<2;i++)box(6108,5750+i*740,5,200,348,20,'walnut',2)
    }
    if(name==='Media console'){
      if(lounge)owner=grp('Media screen')
      box(5705,1850,55,1300,665,747,'ink',8)
      box(5760,1863,3,1274,678,721,'soot')
      box(5699,2395,20,210,435,262,'ink')
      box(5700,2310,180,380,440,12,'ink',3)
      owner=grp('Media accents')
      pot(5842,3230,h,'earth',.78)
    }
  }
  livingRoom()
 }
 if(apt||bedMode){
  owner=grp('Bedrooms')
  function bed(x,z,w,d,main){
    owner=grp('P1 oak platform and nook bridge')
    box(116,166,1938,1864,0,56,'walnut',6)
    box(100,135,950,425,48,251,'oak2',4)
    box(100,135,950,425,299,29,'oak',4)
    box(113,146,922,400,328,3,'bark',2)
    box(118,151,912,390,330,4,'oak',2)
    box(487,513,163,12,334,2,'walnut',1)
    box(101,117,948,18,0,349,'upper',2)
    box(x,z,w,d,52,247,'oak2',3)
    box(x,z,w,d,299,29,'oak',5)
    for(const [a,b] of [[85,606],[691,686],[1377,708]]){
      box(a+3,2060,b-6,15,56,226,'upper',3)
      if(a>85)box(a+205,2074,220,3,266,10,'walnut',1)
    }
    box(2069,563,16,1492,57,233,'upper',3)
    box(90,140,35,420,333,644,'oak2',4)
    box(92,144,19,1902,1005,12,'light',2)
    owner=grp('Bedroom 1 bedding')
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
  bed(85,560,2000,1500,true)
  if(apt){

  homeExtras()
  }
  if(apt){box(4845,7385,610,610,0,867,'white',21);box(4880,7420,540,540,866,22,'slate')}
 }
 // Clear span measured between the two existing wall faces. All timber
 // jambs sit on the living-room side of the wall, outside the passage.
 function passage(){
   const hall=model==='passage',cfg=dims.passage
   const {axis,spring,radius,trim}=cfg
   const arch=grp('Walnut portal',apt||lounge?wallGroup:root)
   owner=arch
   // Bend a subdivided rectangular extrusion along an exact semicircle.
   function band(x,width,inner,outer,s,flat=false){
     const g=panel(width,outer-inner,Math.PI*inner,0,exportOnly?24:Math.min(step,28))
     const a=g.attributes.position,uv=g.attributes.uv
     for(let i=0;i<a.count;i++){
       const X=a.getX(i),r=a.getY(i)+(inner+outer)/2,angle=a.getZ(i)/inner
       let z=axis+r*Math.sin(angle),y=spring+r*Math.cos(angle)
       if(flat){z=axis+inner*Math.sin(angle);y+=(2800-spring-inner*Math.cos(angle))*(r-inner)/(outer-inner)-(r-inner)*Math.cos(angle)}
       uv.setXY(i,(X+r)/340,angle*inner/1510)
       a.setXYZ(i,X,y,z)
     }
     g.computeVertexNormals()
     put('Arch '+s,g,s,x+width/2,0,0)
   }
   band(5515,170,radius+16,radius+750,'wall',true)
   band(5515,170,radius,radius+16,'archGrain')
   band(5685,20,radius,radius+trim,'archGrain')
   band(5705,1,radius+11,radius+17,'halo')
   for(let z of [axis-radius-trim,axis+radius]){
     box(5685,z,20,trim,0,spring,'trim',1)
     box(5705,z<axis?axis-radius-17:axis+radius+11,1,6,0,spring,'halo')
   }
   if(lounge){
     box(5515,4515,170,700,0,2800,'wall')
     return
   }
   if(hall){
     owner=grp('Hall floor')
     box(1785,3535,3900,980,-75,75,'floor')
     box(5685,2610,1610,2830,-75,75,'floor')
     owner=grp('Far return')
     box(1700,3535,85,980,0,2800,'wall')
     box(1785,3535,14,980,0,75,'trim')
     // A framed abstract landscape to end the view down the runner.
     box(1786,3755,25,540,1120,780,'trim',2)
     box(1811,3770,5,510,1135,750,'art')
     orb(1816,3950,1630,3,174,174,'earth')
     orb(1817,4100,1365,4,310,205,'green')
     box(1817,3810,4,425,1215,110,'fawn',1)
     owner=grp('Hall ceiling')
     box(1785,3535,3730,980,2775,25,'wall')
     for(const x of [2470,3930,5190]){
       cyl(x,4025,49,2765,10,'brass')
       cyl(x,4025,42,2763,4,'light')
     }
     for(let k=0;k<2;k++){
       owner=grp(k?'South wall':'North wall')
       let z=k?4515:3365
       box(5515,k?4685:2610,170,755,0,2800,'wall')
       const gaps=k?[[3100,3950],[4750,5450]]:[[1900,2750],[3050,3900]]
       let last=1785
       for(const [a,b] of [...gaps,[5685,5685]]){
         box(last,z,a-last,170,0,2800,'wall')
         box(last,k?4503:3535,a-last,12,0,75,'trim')
         last=b
         if(a===b)continue
         box(a,z,b-a,170,2140,660,'wall')
         box(a,z,b-a,170,-18,18,'floor')
         box(a,z+60,b-a,45,0,2140,'oak',2)
         for(let X of [a,b-37])box(X,z,37,170,0,2140,'oak2')
         box(a,z,b-a,170,2100,40,'oak2')
         box(a+80,z+(k?12:105),126,51,980,20,'brass',4)
       }
     }
   }
   owner=grp('Oat flatweave runner')
   const [x,z,w,d]=cfg.runner
   box(x,z,w,d,1,6,'runner',2)
   for(const side of [0,1]){
     const v=side?z+d:z,sign=side?-1:1
     for(const [offset,size,key] of [[13,6,'olive'],[26,3,'walnut'],[41,2,'olive']])
       box(x+8,v+sign*offset-size/2,w-16,size,7,.7,key)
     for(const [u,thick,key] of [[23,7,'olive'],[45,3,'walnut'],[61,12,'olive'],[91,4,'olive']])
       box((side?x+w:x)+sign*u-thick/2,z+12,thick,d-24,7,.9,key)
   }
   for(let i=0;i<9;i++){
     let X=x+300+300*i
     for(let s of [-1,1])for(let t of [-1,1])edge(X,z+300+s*51,X+t*87,z+300,7.1,4,.9,'throw')
   }
   for(const X of cfg.guides){
     owner=grp('Recessed floor wash '+X)
     box(X-87,3535,174,4,141,52,'brass',1)
     box(X-81,3539,162,2,146,42,'shadow')
     box(X-77,3541,154,1,154,12,'halo')
   }
 }
 if(apt||lounge||model==='passage')passage()

 function gamingStudy(){

   if(!apt){
     owner=grp('Study shell')
     box(1635,4685,2380,2480,-80,80,'floor')
     owner=grp('Study window')
     box(1635,7165,2380,72,-80,930,'wall')
     box(2815,7165,1200,72,850,1950,'wall')
     box(1635,7165,1180,72,2220,580,'wall')
     box(1635,7200,1180,10,850,1370,'scenery')
     for(let x of [1635,2210,2777])box(x,7163,38,52,850,1370,'slate',2)
     for(let y of [850,2180])box(1635,7163,1180,52,y,40,'slate')
     box(1635,7130,1180,97,834,20,'oak',3)
     for(let i=0;i<11;i++)box(1635,7156,1180,19,1700+i*45,38,'oat',3)
     for(let x of [1790,2650])box(x,7148,12,10,1700,525,'oak2',1)
     owner=grp('Study walls')
     box(1635,4605,1465,80,0,2800,'wall',0,'Study return')
     box(1555,4605,80,2560,-80,2880,'wall')
   }
   owner=grp('Study storage')
   box(1660,4685,1200,345,40,2260,'oak2',6)
   for(let i=0;i<2;i++){
    box(1660+i*380,5030+i*22,376,22,48,2248,'upper',4)
    box(1700+640*i,5053+i*22,12,8,900,400,'brass')
   }
   box(2420,5030,440,53,30,850,'oak',3)
   box(2420,5030,440,53,1995,302,'oak',3)
   const board=owner=grp('Ironing board')
   board.position.set(2640,900,5060)
   box(-185,0,370,24,0,855,'oak',10)
   orb(0,12,850,370,24,300,'oak')
   box(-174,-20,348,20,10,840,'linen',9)
   orb(0,-10,850,348,20,280,'linen')
   owner=grp('Locking stays')
   owner.rotation.x=-.908;owner.position.set(0,-3840,2260)
   for(let x of [2520,2760])rod([x,5100,450],[x,5640,871],15,'slate')
   owner=grp('Gaming desk')
   box(1635,5370,650,1400,706,34,'oak',8)
   for(let z of [5430,6690]){
     box(1680,z,550,60,0,36,'ink',8);box(1920,z,70,60,24,684,'ink',5)
   }
   box(1640,5380,30,1370,775,1080,'walnut')
   for(let i=0;i<34;i++)box(1670,5390+i*40,17,23,780,1070,'oak2',2)
   box(1638,5360,233,1410,1740,28,'oak',4)
   box(1740,5380,22,1370,1722,18,'light')
   pot(1760,5510,1768,'cream',.85);pot(1750,6620,1768,'earth',.8)
   for(let i=0;i<6;i++)box(1660,5830+i*51,155,46,1769,175+i%3*30,['olive','linen','bark'][i%3],2)
   box(1750,5660,156,730,744,159,'slate',5)
   box(1890,5640,30,790,885,386,'ink',10)
   box(1921,5652,3,766,897,362,'forest')
   orb(1926,6160,1130,5,164,164,'throw')
   for(let i=0;i<22;i++)box(1929,5656+34*i,2,35,900,64+60*Math.sin(i*.41)+i*3,'green')
   box(1980,5650,290,730,740,5,'charcoal',2)
   box(2040,5750,137,410,745,20,'ink',5)
   for(let i=0;i<5;i++)for(let j=0;j<14;j++)box(2047+i*25,5760+j*28,22,24,765,6,j<2?'bark':'upper',2)
   orb(2160,6290,760,101,67,39,'slate')
   box(1710,6470,448,220,740,433,'ink',13)
   for(let y of [855,1050]){orb(2159,6580,y,9,159,159,'slate');orb(2165,6580,y,8,108,108,'bark');orb(2170,6580,y,7,65,65,'ink')}
   for(let z of [5530,6390]){box(1810,z-45,102,90,740,170,'charcoal',9);orb(1914,z,821,8,72,72,'oak')}
   owner=grp('Desk chair')
   cyl(2500,6050,38,25,390,'slate')
   for(let i=0;i<5;i++){
    let a=i*1.257,x=2500+260*Math.sin(a),z=6050+260*Math.cos(a)
    rod([2500,94,6050],[x,44,z],18,'slate');orb(x,z,33,67,66,66,'ink')
   }
   box(2270,5810,466,480,398,90,'oat',42)
   box(2690,5815,68,470,472,587,'upper',33).rotation.z=-.12
   box(2717,5840,65,420,546,451,'charcoal',30).rotation.z=-.12
   box(2740,5890,75,320,1070,123,'oat',35)
   for(let z of [5810,6280]){box(2530,z,24,22,461,207,'ink');box(2400,z-14,232,50,662,27,'ink',12)}
   owner=grp('Study media')
   for(let i=0;i<28;i++)box(2870+i*40,7120,26,45,160,1990,'oak2',3)
   box(2925,7094,972,25,789,602,'light',6)
   box(2910,7040,1000,55,801,578,'black',9)
   box(2926,7035,968,6,817,546,'forest')
   orb(3540,7029,1160,216,8,216,'throw')
   for(let i=0;i<38;i++)box(2930+i*25,7021,26,4,820,137+78*Math.sin(i*.25)+35*Math.cos(i*.51),'olive')
   box(2850,6840,1100,278,201,265,'upper',6)
   box(2850,6835,1100,286,466,25,'oak',5)
   box(3398,6836,4,8,205,255,'oak2')
   box(2900,6860,1000,20,192,10,'light')
   box(3180,6900,527,92,491,70,'ink',11);pot(3000,6960,491,'cream',.7)
   owner=grp('Movable pouf')
   cyl(3480,6220,275,15,286,'olive',290)
   orb(3480,6220,301,580,580,122,'oat')
   ring(3480,6220,301,288,5,'linen')
 }
 function decking(){
   owner=grp('Removable timber deck')
   const [X,Z,cols,rows,pitch]=dims.deck
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     const x=X+pitch*i,z=Z+pitch*j
     box(x+1,z+1,298,298,4,9,'soot',1)
     for(let k=0;k<4;k++){
       let flip=(i+j)%2,off=2+74.5*k
       box(x+(flip?off:2),z+(flip?2:off),flip?72:296,flip?296:72,13,14,(i+j+k)%3===0?'teakShade':'teak',1)
     }
   }
 }
 if(apt||model==='study')gamingStudy()
 if(apt||model==='garden')decking()

 root.userData.ceilingHeightMM=dims.ceiling;root.userData.cabinetTopMM=2300
 root.scale.setScalar(.001)
 root.updateMatrixWorld(true)
 return {root,wallGroup,fronts,glass}
}
