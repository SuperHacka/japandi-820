// Diagrammatic multi-split study. Routes pass over doors, never specify a core.
export const units=[
 ['bedroom',2700,2590,0,780,[460,2590],[[2900,2590],[2900,3450],[5610,3450],[5610,555]]],
 ['guest',3470,3250,780,0,[3470,740],[[3470,3380],[5650,3380],[5650,505]]],
 ['study',3900,5530,0,780,[1920,5530],[[4060,5530],[4060,4580],[5700,4580],[5700,450]]],
 ['living',8300,4200,0,900,[6360,2270],[[8480,4200],[8480,890],[7920,890],[7920,400]]]
]
export const fans=[['bedroom',1500,2630,350],['guest',3480,1880,350],['study',2790,5490,350],['living',6990,2770,490]]
export function cooling(P,s,room,titles,path,pin){
 const blue='#27617a',teal='#207b77',copper='#a04f29'
 const all=room==='home'
 function rect(x,z,h,w,d,color){
   path([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>[x+i*w/2,z+j*d/2,h]),color,2,color+'d9')
 }
 for(const [i,[r,x,z,w,d,[a,b],route]] of units.entries()){
   if(!all&&room!==r&&room!=='garden'&&room!=='passage')continue
   if(all||room==='garden'||room==='passage'){
     path([[x,z],...route,[6140,route.at(-1)[1]],[6140,435]].map(([u,v])=>[u,v,2500]).concat([[6140,435,740]]),copper,2,'none',true)
   }
   if(!all&&room!==r)continue
   rect(x,z,2400,w||220,d||220,blue)
   const L=Math.hypot(a-x,b-z),u=(a-x)/L,v=(b-z)/L
   for(const t of [-210,0,210]){
     const X=a-v*t,Y=b+u*t
     path([[x-v*t*.6,z+u*t*.6,2280],[X,Y,2050]],teal,1.6)
     path([[X-u*125-v*60,Y-v*125+u*60,2060],[X,Y,2050],[X-u*125+v*60,Y-v*125-u*60,2060]],teal,1.8)
   }
   pin(x,z,2400,'A'+(i+1),blue,11)
 }
 for(const [r,x,z,rad] of fans){
   if(!all&&room!==r)continue
   const point=(a,t)=>[x+Math.cos(a)*rad*t,z+Math.sin(a)*rad*t,2470]
   path(Array.from({length:49},(_,i)=>point(i*Math.PI/24,1)),blue,1,'#ffffff60',true)
   for(let i=0;i<3;i++){
     const a=i*2*Math.PI/3
     path([point(a,0),point(a+.28,.93),point(a+.48,.94),point(a+.4,.4),point(a,0)],blue,1,blue)
   }
 }
 if(all||room==='garden'){
   rect(6220,435,760,900,350,copper)
   pin(6220,435,810,'CU',copper,13)
 }
}
