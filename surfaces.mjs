import * as T from 'three'
// Evenly sampled panel faces with extra loops at the rounded edges.
export function panel(w,h,d,r,step){
 const size=[w,h,d],split=size.map(L=>{
   let flat=L-2*r,n=Math.max(1,Math.ceil(flat/step))
   let v=Array.from({length:n+1},(_,i)=>flat*(i/n-.5))
   if(!r)return v
   if(r>28){v.unshift(-L*.5+r*.42);v.push(L*.5-r*.42)}
   return [-L/2,...v,L/2]
 })
 const pos=[],norm=[],uv=[],ix=[]
 for(let a=0;a<3;a++)for(let sign of [-1,1]){
   let b=(a+1)%3,c=(a+2)%3,B=split[b],C=split[c],k=pos.length/3
   for(let j=0;j<C.length;j++)for(let i=0;i<B.length;i++){
     let q=[];q[a]=sign*size[a]/2;q[b]=B[i];q[c]=C[j]
     let N=[]
     for(let m=0;m<3;m++)N[m]=Math.sign(q[m])*Math.max(0,Math.abs(q[m])-size[m]/2+r)
     if(!r)N[a]=sign
     let L=Math.hypot(...N)||1
     for(let m=0;m<3;m++){norm.push(N[m]/L);pos.push(q[m]+N[m]*(r/L-1)*(r?1:0))}
     uv.push(.5+B[i]/size[b],.5+C[j]/size[c])
     if(j&&i){let z=k+j*B.length+i,l=z-B.length
       if(sign>0)ix.push(l-1,l,z,l-1,z,z-1)
       else ix.push(l-1,z,l,l-1,z-1,z)
     }
   }
 }
 let g=new T.BufferGeometry()
 for(let [name,v,count] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,count))
 g.setIndex(ix);return g
}
export const textureOf={charcoal:'weave',teak:'timber',teakShade:'timber',runner:'rug',trim:'timber',archGrain:'timber',confetti:'confetti',flax:'flax',washi:'washi',sand:'sand',chips:'chips',cane:'cane',oak:'timber',oak2:'timber',bark:'timber',walnut:'timber',floor:'planks',linen:'weave',olive:'weave',green:'weave',oat:'weave',rug:'rug',throw:'rug',wall:'plaster',tile:'limestone',stone:'limestone',wet:'limestone',silver:'steel',scenery:'leaves',brass:'steel',ceramic:'plaster',art:'plaster',slate:'steel',paper:'weave',upper:'plaster',white:'plaster'}
export function uvProject(g,key,origin){
 const tex=textureOf[key]
 if(!tex||key==='archGrain')return
 const a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
 g.computeBoundingBox()
 const bb=g.boundingBox,sz=bb.getSize(new T.Vector3()),vert=sz.y>Math.max(sz.x,sz.z)*.82
 const seed=bb.min.x*.033+bb.max.z*.062
 for(let i=0;i<a.count;i++){
   let x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.abs(n.getY(i))>.64,s=Math.abs(n.getX(i))>.69
   let u=t?x:s?z:x,v=t?z:y
   if(tex==='timber'){
     if((t&&sz.x>sz.z)||(!t&&!vert))[u,v]=[v,u]
     u=(u+seed*120)/390;v=v/1610
   }else if(tex==='planks'){u=(x+(origin?.x||0))/1020;v=(z+(origin?.z||0))/2700}
   else if(tex==='confetti'){u=(x+origin.x-3180)/1200;v=(t?z+origin.z-7460:y+origin.y-880)/1200}
   else if(tex==='steel'){u=u/1100;v=v/750}
   else if(tex==='leaves'){u=u/1720;v=.5-y/(sz.y*1.02)}
   else if(tex==='chips'){u=u/300+.5;v=v/300+.5}
   else if(tex==='sand'){u=u/600+.5;v=(y+sz.y/2)/300}
   else {let scale=({cane:94,washi:486,flax:310,weave:245,rug:340,plaster:560,limestone:1010})[tex];u/=scale;v/=scale}
   uv.setXY(i,u,v)
 }
}
let maps={}
export function surfaceMap(name){
 if(!name)return
 if(maps[name])return maps[name]
 let N=['timber','leaves','planks','confetti'].includes(name)?512:256,buf=new Uint8Array(N*N*4),seed=7864
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const table=Float32Array.from({length:65536},()=>rand()-.5)
 function noise(x,y,m=256,n=256){
   let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
   a=a*a*(3-2*a);b=b*b*(3-2*b)
   let l=(i+m*50)%m,r=(i+1+m*50)%m,t=(j+n*50)%n*256,o=(j+1+n*50)%n*256
   return (1-b)*((1-a)*table[l+t]+a*table[r+t])+b*((1-a)*table[o+l]+a*table[o+r])
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=4*(x+y*N),a=x/N,b=y/N,f=rand()-.5
   let c=243,r=0,g=0,B=0
   if(name==='flax'){
     c=238+23*f+16*noise(a*90,b*6,90,6)+19*noise(a*11,b*105,11,105)+9*(Math.sin(x*Math.PI/2)+Math.sin(y*Math.PI/2))
   }else if(name==='washi'){
     c=246+f*16+14*noise(a*8,b*8,8,8)+9*noise(a*104,b*110,104,110)+31*(Math.abs(noise((a+b)*40,b*3,40,3))>.422?1:0)
   }else if(name==='sand'){
     c=243+9*f+15*noise(4*a,65*b,4,65)+12*noise(a*6,b*8,6,8)-(f>.46?20:0)
     if(x<2||y<3)c-=53
   }else if(name==='chips'){
     const n=noise(a*58,b*58,58,58)
     c=231+6*f+(n>.2?24:n<-.22?-46:9*n)
     if(x<3||y<3)c-=58
   }else if(name==='cane'){
     const u=x%32,v=y%32
     c=(u<6||v<6||(x+y)%32<6||(x-y+256)%32<6?226:118)+12*f
   }else if(name==='timber'||name==='planks'){
     const pl=name==='planks',p=pl?Math.floor(a*6):0
     let A=pl?(a*6-p)*.55+p*.117:a
     let h=A+.032*noise(7*A,4*b,7,4)+.005*Math.sin(12.566*b+6.283*A)
     c=236+22*noise(h*11,2*b,11,2)+20*noise(h*62,b*3,62,3)+23*noise(h*205,7*b,205,7)+f*7-19*Math.pow(Math.abs(Math.sin(h*125.664+noise(h*8,2*b,8,2)*8)),12)
     if(pl){c=229+(c-231)*1.28-19*Math.cos(p*2.4)+21*noise(h*24,b*3,24,3)
       if(x%(N/6)<.99||(y+[41,305,143,468,220,366][p])%N===0)c-=47}
     r=(240-c)*.15;B=(c-240)*.22
   }else if(name==='leaves'){
     const n=noise(6*a,6*b,6,6)*.62+noise(14*a,12*b,14,12)*.26+noise(39*a,53*b,39,53)*.13+noise(85*a,120*b,85,120)*.08
     let v=Math.max(0,Math.min(1,(b-.14+n*.9)*1.18))
     c=247-v*62+n*18;r=-v*19;g=2+v*6;B=1-v*21
   }else if(name==='steel')c=218+f*4+9*table[y]+Math.sin(a*6.283)*10+20*Math.cos(6.283*(a+.08*Math.sin(b*6.283)))
   else if(name==='limestone')c=243+f*5+11*noise(a*6,b*6,6,6)+10*noise(a*16,b*16,16,16)+10*noise(a*68,b*68,68,68)
   else if(name==='plaster')c=249+f*8+6*noise(9*a,9*b,9,9)
   else c=238+f*19+10*noise(12*a,12*b,12,12)+(name==='rug'?9:5)*(Math.sin(y*1.5708)+Math.cos(x*1.5708))
   for(let j=0;j<3;j++)buf[i+j]=Math.max(0,Math.min(255,c+[r,g,B][j]))
   buf[i+3]=255
 }
 if(name==='confetti'){
   // Four 600 mm porcelain tiles with irregular mineral fragments.
   const colors=[[171,98,60],[176,118,67],[223,155,49],[62,74,80],[91,130,150],[127,104,78],[209,184,153],[202,134,79],[105,124,116]]
   for(let i=0;i<N*N;i++){let c=247+6*(rand()-.5);buf.set([c,c-4,c-12],i*4)}
   for(let j=0;j<2100;j++){
     const X=rand()*N,Y=rand()*N,r=1+Math.pow(rand(),2)*8,c=colors[Math.floor(rand()*colors.length)],a=rand()*6.28,C=Math.cos(a),S=Math.sin(a),k=.35+rand()*.58
     for(let x=Math.floor(X-r);x<X+r;x++)for(let y=Math.floor(Y-r);y<Y+r;y++){
       let u=((x-X)*C-(y-Y)*S)/r,v=((x-X)*S+(y-Y)*C)/(k*r)
       if(Math.abs(u)+.63*Math.abs(v)<1&&v<.77&&v>-.87&&u-v<1.05)buf.set(c,4*((x&511)+(y&511)*512))
     }
   }
   for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(x%256===0||y%256===0)buf.set([191,180,166],4*(x+y*N))
 }

 let tex=new T.DataTexture(buf,N,N,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
 return maps[name]=tex
}
