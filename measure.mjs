// Model anchors are millimetres, in plan coordinates plus elevation.
// A line always reads its actual 3D length, even when the camera is oblique.
import {Vector3} from 'three'
import {dims} from './model.mjs'
function anchors(mode,p,cut){
 const across=(a,b,z,y=30)=>[[a,y,z],[b,y,z]]
 const along=(x,a,b,y=30)=>[[x,y,a],[x,y,b]]
 const rise=(x,z,b,a=0)=>[[x,a,z],[x,b,z]]
 const {frame:[x,z,w,d,h],drawer:[dw,dd]}=dims.daybed
 const [dx,dz,cols,rows,t]=dims.deck
 const table=[across(6765,8065,6275,760),along(6415,5615,6865,780),along(8180,5690,6790,915)]
 const bath=mode==='bath1'?85:4185,end=mode==='bath1'?1465:5515
 switch(mode){
 case 'home':return [across(0,8500,-640),along(8860,0,9900),across(5685,8415,4620),along(4150,3535,4515),across(x,x+w,z,580),across(3085,6865,9170,880)]
 case 'study':{
   const frame=[across(x,x+w,z-64,315),along(x+w+55,z,z+d,865),rise(x+w,z,h)]
   if(p===2)return [across(x+90,x+90+dw,z-dd+18,208),along(x+85,z-dd+18,z+18,180),rise(x+w,z,h)]
   if(p===3)return [across(2060,2860,5552,740),along(2860,5072,5552,740),rise(2060,5552,740),along(2540,5552,z)]
   return [...frame,along(2420,5085,z),across(1660,2860,4710,2310)]
 }
 case 'garden':return [across(dx,dx+cols*t,dz+rows*t+45),along(dx-45,dz,dz+rows*t),rise(8370,745,2155,455),along(8370,145,745,2155),across(dx+t,dx+2*t,dz,30)]
 case 'passage':return [...(p===2?[]:[along(5720,3535,4515,95),rise(5720,4025,2540)]),across(2210,5210,4325),along(4800,3725,4325)]
 case 'living':return [...(p===1?[]:table),across(5685,8415,2010,860),along(5695,1650,3450,400)]
 case 'entry':return [...(cut?[]:[across(7915,8415,7545,1810),rise(7915,7545,1800),along(7450,7565,8065)]),along(8065,5690,6790,930),across(8065,8415,6790,930)]
 case 'kitchen':return [across(3085,6865,9215,880),across(3835,4585,9570,888),rise(6865,9215,2300),along(5000,8235,9215),rise(3120,9215,880)]
 case 'bedroom':return [across(85,2085,2060,550),along(2085,560,2060,550),across(100,1050,135,2100),along(555,135,560,335),along(1270,2075,3000),along(560,3000,3700,760),along(680,3700,4450,1000)]
 case 'guest':return [across(3995,5515,1365,550),along(5515,1365,3365,550),across(2985,3995,2170),along(4560,385,1365)]
 default:return [across(bath,end,6180),along(end,4685,7165),along(bath+160,6280,7165),rise(bath,7155,2800)]
 }
}
export function drawMeasures(el,cam,W,H,mode,p,cut){
 cam.updateMatrixWorld()
 el.setAttribute('viewBox',[0,0,W,H].join(' '))
 el.style.width=W+'px';el.style.height=H+'px'
 const project=pt=>new Vector3(...pt).multiplyScalar(.001).project(cam)
 const labels=[],paths=[]
 for(const [a,b] of anchors(mode,p,cut)){
    const A=project(a),B=project(b)
    if([A,B].some(q=>Math.abs(q.z)>1||Math.abs(q.x)>.999||Math.abs(q.y)>.999))continue
    const x=(1+A.x)*W/2,y=(1-A.y)*H/2,u=(1+B.x)*W/2,v=(1-B.y)*H/2
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
    if(len<17)continue
    const tx=-dy*4/len,ty=dx*4/len
    const mm=Math.round(Math.hypot(...a.map((c,i)=>b[i]-c)))
    const plan=mode==='home'&&(mm===8500||mm===9900)
    const product=(mode==='study'||mode==='home')&&[2070,1070,860,1350,470].includes(mm)
    const code=plan?'P':product?'D':mm===2800?'H':'≈'
    const color=plan?'#285442':code==='≈'?'#904221':'#315780'
    const value=code+' '+mm.toLocaleString('en-US')
    const width=29+6.5*value.length
    const X=Math.max(width/2+3,Math.min(W-width/2-3,(x+u)/2)),Y=(y+v)/2
    if(Y<14||Y>H-14||Y<63&&(X<206||X>W-72)||Y>H-63&&(X<142||X>W-180))continue
    if(labels.some(l=>Math.abs(l.X-X)<(l.width+width)/2+5&&Math.abs(l.Y-Y)<24))continue
    paths.push([color,code==='≈','M'+x+' '+y+'L'+u+' '+v+'M'+(x-tx)+' '+(y-ty)+'l'+2*tx+' '+2*ty+'M'+(u-tx)+' '+(v-ty)+'l'+2*tx+' '+2*ty])
    labels.push({X,Y,width,value,color})
 }
 el.innerHTML=paths.map(([c,est,path])=>`<g fill="none" stroke-linecap="round"><path d="${path}" stroke="#fffaf2" stroke-opacity=".8" stroke-width="3"/><path d="${path}" stroke="${c}" stroke-width="1.3" stroke-dasharray="${est?'4 3':'none'}"/></g>`).join('')+labels.map(({X,Y,width,value,color})=>`<g transform="translate(${X} ${Y})"><rect x="${-width/2}" y="-10" width="${width}" height="20" rx="5" fill="#fffcf5" fill-opacity=".96" stroke="#504539" stroke-opacity=".18"/><text y="3.8" fill="${color}" text-anchor="middle" font-weight="700" font-size="11">${value}<tspan font-size="9" font-weight="400"> mm</tspan></text></g>`).join('')
}
