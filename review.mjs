import {costs} from './budget.mjs'
import {solar,orientation} from './sun.mjs'
import {cooling,units,fans} from './cooling.mjs'
import {types,points} from './power.mjs'
import {checks,doors} from './checks.mjs'
import {Vector3} from 'three'
const $=id=>document.querySelector('#'+id)
export const layers={clear:'Clearances',power:'Electrical',ac:'Aircon',sun:'Sun',cost:'Cost'}
const option=new URLSearchParams(globalThis.location?.search)
let layer=option.get('layer')||'',selected=0,room='home',redraw,titles
const active=r=>room==='home'||r===room||r==='entry'&&room==='living'
const warn='#a04228',green='#365844'
let kiblat=option.get('kiblat')==='1',position,onSky
function solarNote(){
 const min=Number($('localTime').value||1020)
 position=solar(+$('season').value||80,min/60)
 const {altitude,azimuth,dusk,incidence}=position
 $('clock').textContent=Math.floor(min/60)+':'+String(min%60).padStart(2,'0')+' MYT'
 onSky?.(dusk)
 return '<h3>'+ (altitude<0?'Below horizon':incidence>0?'NW side faces the sun':'SE side faces the sun')+'</h3><p>Azimuth '+azimuth.toFixed(1)+'° · Elevation '+altitude.toFixed(1)+'°. Gold points towards the sun. The time slider changes the simulated ambient light.</p><p>Segambut estimate · 3.19° N, 101.67° E. Top of plan assumed 315°. No allowance for neighbouring towers, eaves, clouds or glass. <a target="_blank" rel="noopener" href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF">NOAA</a> solar equations. Use the plan for bearings.</p>'
}
function air(){
 return '<h3>Aircon & fans</h3><p>Proposed multi-split · 4 indoor units, 1 outdoor compressor and 4 compact fans. Use Apartment for the complete route.</p><div class="keys"><span><b style="background:#27617a">A</b>Indoor</span><span><b style="background:#a04f29">CU</b>Compressor</span><span>Dashed copper · pipes</span><span>Teal · air direction</span><span>Rotors · fans</span></div><div class="register">'+units.map(([r],i)=>'<div><b>A'+(i+1)+' · '+titles[r][0]+'</b> '+['Across the dressing aisle','Along the free side of the queen','Across the work aisle','Diagonally into the living area'][i]+'</div>').join('')+'</div><p>Reserve the west end of the AC ledge. The 900 × 350 mm footprint leaves just 390 mm total front and rear. Omit deck tiles under equipment. Keep the garden removable. Verify service space and discharge before committing.</p><p>Indicative projections only. Check fan sweep and height, actual air throw, loads, pipe limits, drain falls, penetrations and approval with the installer. No condensate route assumed. <a href="https://www.daikin.com.my/product/mkm-series-r32/" target="_blank" rel="noopener">Multi-split reference</a></p>'
}
function power(){
 const rows=points.filter(q=>active(q.room))
 return '<h3>Electrical points</h3><p>'+rows.length+' proposed positions · select a type to isolate it.</p><div class="keys">'+Object.entries(types).map(([k,[name,color]])=>`<button data-check="${k}" aria-pressed="${selected===k}"><b style="background:${color}">${k}</b>${name}</button>`).join('')+'</div><div class="register">'+rows.filter(t=>!selected||selected===t.type).map(t=>`<div><b>${t.type} · ${titles[t.room][0]}</b> &nbsp; ${t.label}</div>`).join('')+'</div><p>Planning only. No wiring or wet zones verified. Have a <a href="https://ecos.st.gov.my/senarai-kontraktor-elektrik-berdaftar" target="_blank" rel="noopener">registered contractor</a> confirm circuits, protection, heater placement, appliance loads and access.</p>'
}
function clearance(){
 const set=checks.filter(q=>active(q.room)).sort((a,b)=>a.mm-b.mm)
 return '<h3>Clearance review</h3><p>Red marks gaps under 600 mm. This is your review threshold. Sweep margins and service gaps are different from walking widths. All are estimates.</p><div class="register">'+set.map(c=>`<button data-check="${c.id}" aria-pressed="${selected===c.id}" class="${c.mm<600?'tight':''}"><b>${c.id} · ${titles[c.room][0]} / ${c.name}</b><strong>${c.mm} mm</strong><span>${c.fix}</span></button>`).join('')+'</div><p>'+(set.length?'Select a row to isolate it. Select again to see all. ':'No interior route here. Keep AC service access free. ')+'Seven door arcs use the traced openings with a 20 mm jamb allowance per side. Handles, finishes and moving parts need site checks. Other projections are assumed. Test one opening at a time.</p>'
}
function review(){
 $('skyTime').hidden=layer!=='sun'
 $('bearing').hidden=!kiblat
 $('kiblat').setAttribute('aria-pressed',String(kiblat))
 const host=$('reviewNotes')
 host.hidden=!layers[layer]
 host.innerHTML=layer==='clear'?clearance():layer==='power'?power():layer==='ac'?air():layer==='sun'?solarNote():layer==='cost'?costs():''
 for(const k in layers)$('toggle'+k).setAttribute('aria-pressed',String(layer===k))
 $('map').classList.toggle('overlayOn',(!!layers[layer]&&layer!=='cost')||kiblat)
 $('planLayer').innerHTML=graphics((x,z)=>[x,z],18)
 redraw?.()
}
export function setupReview(labels,refresh,skyChange){
 onSky=skyChange
 $('kiblat').onclick=()=>{kiblat=!kiblat;review()}
 $('season').onchange=$('localTime').oninput=review
 titles=labels;redraw=refresh
 $('reviewNotes').onclick=e=>{
    const row=e.target.closest('[data-check]')
    if(row){
      const id=Number(row.dataset.check)||row.dataset.check;selected=selected===id?0:id
      const y=$('reviewNotes').querySelector('.register').scrollTop
      review();$('reviewNotes').querySelector('.register').scrollTop=y
    }
 }
 for(const k in layers){
   $('toggle'+k).onclick=()=>{selected=0;layer=layer===k?'':k;review()}
 }
}
export function context(type,plan=false){
 room=plan?'home':type;selected=0
 $(plan?'reviewPlan':'reviewModel').append($('review'))
 review()
}
export function drawReview(el,cam,W,H){
 if(!layers[layer]&&!kiblat){el.innerHTML='';return}
 el.style.width=W+'px';el.style.height=H+'px';el.setAttribute('viewBox',[0,0,W,H].join(' '))
 cam.updateMatrixWorld()
 el.innerHTML=graphics((x,z,h=80)=>{
   const q=new Vector3(x,h,z).multiplyScalar(.001).project(cam)
   return Math.abs(q.z)>1?null:[(1+q.x)*W/2,(1-q.y)*H/2]
 },1)
}
function graphics(P,s){
 let body='',top=''
 function path(pts,color,width=1.7,fill='none',dash=false){
   const xy=pts.map(p=>P(...p))
   if(xy.every(Boolean))body+='<path fill="'+fill+'" stroke="'+color+'" stroke-width="'+width*s+'" '+(dash?'stroke-dasharray="'+5*s+' '+3*s+'"':'')+' d="M'+xy.join('L')+'"/>'
 }
 function pin(x,z,h,t,color,r=10){
   const pos=P(x,z,h)
   if(!pos)return
   top+=`<g transform="translate(${pos}) scale(${s})"><circle r="${r}" fill="${color}" stroke="white" stroke-width="1.2"/><text fill="white" stroke="none" text-anchor="middle" font-size="10" font-weight="700" y="3.4">${t}</text></g>`
 }
 const origins={home:[7090,4140,1490],living:[7010,3800,1350],garden:[7040,448,690],bedroom:[1450,1730,1200],guest:[4210,2030,1120],study:[2760,5740,1100],bath1:[800,5970,1160],bath2:[4800,5940,1160],entry:[7600,7210,1190],kitchen:[4740,8940,1300],passage:[4400,4010,700]}
 function compass(bearing,color,t,L){
   const [x,z,h]=origins[room],a=(bearing-orientation.front)*Math.PI/180
   const tip=(d,m=0)=>[x+d*Math.sin(a)+m*Math.cos(a),z-d*Math.cos(a)+m*Math.sin(a),h]
   const end=tip(L),base=tip(L*.78)
   path([tip(0),end], '#fffdf5',6)
   path([tip(0),end],color,3.5)
   path([tip(.78*L,L*.115),end,tip(.78*L,-L*.115)],color,3.7)
   pin(...tip(L*1.22),t,color,11)
 }
 const length=room==='home'?1580:room==='garden'?265:room.startsWith('bath')||room==='passage'?450:810
 if(layer==='sun'&&position.altitude>=0)compass(position.azimuth,'#b55c0e','☀',length*.74)
 if(kiblat)compass(orientation.kiblat,'#00695c','K',length)
 if(layer==='ac')cooling(P,s,room,titles,path,pin)
 if(layer==='power'){
   for(const t of points)if(active(t.room)&&(!selected||selected===t.type))pin(t.x,t.z,t.h,t.type,types[t.type][1],8)
 }
 if(layer==='clear'){
   for(const [i,{room:r,x,y,sx,sz,r:rad,mm}] of doors.entries()){
     if(!active(r)||selected&&i+1!==selected)continue
     const arc=Array.from({length:31},(_,j)=>[x+sx*rad*Math.cos(j*Math.PI/60),y+sz*rad*Math.sin(j*Math.PI/60)])
     path([[x,y],...arc,[x,y]],mm<600?warn:green,1.25,'#af63332b',true)
   }
   for(const c of checks)if(active(c.room)&&(!selected||c.id===selected))
     pin(c.x,c.z,100,c.id,c.mm<600?warn:green,selected?13:9)
 }
 return body+top
}
