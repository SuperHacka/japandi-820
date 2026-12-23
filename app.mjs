import {viewer} from './viewer.mjs'
import {dims} from './model.mjs'
import info from './content.json' with {type:'json'}
import elevation from './Oak-Linen-Elevation.svg'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const show=(s,a)=>$(s).hidden=!a
const buttons=(query,i)=>all(query).forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
let photo=0,which='kitchen',v,cut=false,expanded=null,zone=0
function gallery(i){
 photo=i
 $('#hero').src=i?'Living.png':'Kitchen.png'
 $('#hero').classList.toggle('mirrored',!i)
 $('#hero').alt=i?'Narrow living and dining room with a lift-up bench on the right and a shallow oak console opposite the sofa.':'Oak drawers and ivory cupboards. The fridge is on the left and the sink is at the window end.'
 $('#headline').textContent=i?'Living & dining':'The kitchen'
 $('#description').textContent=i?'A padded bench seats two and hides spare linen. Keeping the table close to the wall leaves a clear route from the entry to the sofa.':'A 600 mm deep run of oak drawers and ivory cupboards keeps the aisle open. The pantry puts dry goods beside the fridge.'
 $('#spec').innerHTML=(i?[['Room width','2,730 mm'],['Lift-up bench','1,500 × 425 mm'],['Dining table','1,250 × 700 mm']]:[['Kitchen size','3,780 × 1,580 mm'],['Ceiling height','2,800 mm'],['Clear aisle','980 mm']]).map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')
 buttons('[data-photo]',i)
 if(!location.hash||location.hash==='#interiors'){show('#joinery',!i);show('#livingnotes',!!i)}
}
all('[data-photo]').forEach((b,i)=>b.onclick=()=>gallery(i))
$('#explore').onclick=()=>{which=photo?'living':'kitchen';location.hash='viewer'}
function openModel(type){
 which=type;const home=type==='home',living=type==='living'
 v??=viewer($('#model'))
 v.open(type)
 $('#modeltitle').textContent=home?'The apartment':living?'Living & dining':'The kitchen'
 $('#modeldesc').textContent=living?'Two chairs face the lift-up bench. The table sits along the wall to leave the route from the entry to the sofa clear. Choose a closer view below.':home?'Raise the walls to see the full 2,800 mm ceiling height. The 2,300 mm wardrobes and kitchen cabinets leave 500 mm above them.':'The 2,300 mm cabinets leave 500 mm to the 2,800 mm ceiling. Hide the fronts to see the pantry baskets, drawers, bins and extractor housing.'
 $('#ortho').textContent=home?'Top view':living?'Sofa view':'Front view'
 $('#glb').href='Oak-Linen-'+(home?'Apartment':living?'Living':'Kitchen')+'.glb'
 buttons('[data-model]',home?2:living?1:0);toggle(false)
}
function toggle(value){
 if(which==='living'){
   $('#cut').textContent='Dining view';$('#cut').removeAttribute('aria-pressed');cut=false;return
 }
 cut=value;v.cut(cut);$('#cut').setAttribute('aria-pressed',String(cut))
 $('#cut').textContent=which==='home'?(cut?'Lower walls':'Raise walls'):(cut?'Show fronts':'Look inside')
}
all('[data-model]').forEach(b=>b.onclick=()=>openModel(b.dataset.model))
$('#ortho').onclick=()=>v.reset(true)
$('#cut').onclick=()=>which==='living'?v.cut(true):toggle(!cut);$('#minusBtn').onclick=()=>v.zoom(.83)
$('#plusBtn').onclick=()=>v.zoom(1.2);$('#resetBtn').onclick=()=>v.reset()
function resizeMap(){
 const b=$('#planbox'),m=$('#map')
 if(!b.clientWidth)return
 const H=Math.min(b.clientHeight-(expanded==='planbox'?90:36),(b.clientWidth-32)*123/102)
 m.style.height=H+'px';m.style.width=(H*102/123)+'px'
}
new ResizeObserver(resizeMap).observe($('#planbox'))
function focusBox(id){
 const node=$('#'+id),btn=node.querySelector('.expand')
 const on=!expanded;expanded=on?id:null
 document.body.classList.toggle('taken',on);node.classList.toggle('enlarged',on)
 btn.setAttribute('aria-label',on?'Exit full screen':'Open full screen')
 btn.querySelector('use').setAttribute('href',on?'#close':'#full')
 for(let t=node;t.parentElement&&t!==document.body;t=t.parentElement){
  for(let child of t.parentElement.children)if(child!==t&&child.tagName!=='svg')child.inert=on
 }
 resizeMap();btn.focus({preventScroll:true})
}
all('[data-expand]').forEach(b=>b.onclick=()=>focusBox(b.dataset.expand))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)focusBox(expanded)})
function zonePick(i){
 zone=i;let [n,size,t]=info.zones[i]
 $('#zonedetail').innerHTML='<h3>'+n+'</h3><span class="metric">'+size+'</span><p>'+t+'</p>'
 $('#maplabel').textContent=n+'  ·  '+size
 buttons('.pin',i);buttons('.zones button',i)
}
info.zones.forEach(([name],i)=>{
 const [,x,y]=dims.pin[i]
 const z=document.createElement('button');z.className='pin';z.style.left=((x+600)/102)+'%';z.style.top=((y+1750)/123)+'%';z.textContent=i+1;z.setAttribute('aria-label',name);z.onclick=()=>zonePick(i);$('#map').append(z)
 const b=document.createElement('button');b.innerHTML='<span>'+(i+1)+'</span> '+name;b.onclick=()=>zonePick(i);$('.zones').append(b)
})
$('#elevation').innerHTML=elevation
function cabPick(i){
 const [n,w,t]=info.cabs[i]
 $('#cabdetail').innerHTML='<h3>'+n+'</h3><span class="metric">'+w+' mm wide</span><p>'+t+'</p>'
 all('#elevation g[data-id]').forEach((g,j)=>{g.classList.toggle('selected',j===i);g.setAttribute('aria-pressed',j===i)})
 buttons('.cablist button',i)
}
info.cabs.forEach(([name,width],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>cabPick(i);$('.cablist').append(b)
 const el=$('#bay-'+i);el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',name+' '+width+' mm');el.onclick=()=>cabPick(i);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cabPick(i)}}
})
const files=[
 ['Oak-Linen-Design.pdf','Design booklet','Concept views, plan, kitchen elevation and site checks'],
 ['Oak-Linen-Layout.dxf','Editable CAD plan','Proposed layout at 1:1 in millimetres'],
 ['Oak-Linen-Plan.svg','Layered floor plan','Furniture, openings and storage locations'],
 ['Oak-Linen-Elevation.svg','Kitchen elevation','Six cabinet bays as seen from the aisle'],
 ['Oak-Linen-Kitchen.glb','Kitchen model','Cabinets, fittings, extractor and appliances'],
 ['Oak-Linen-Apartment.glb','Apartment model','Furnished 3D layout with full-height walls'],
 ['Oak-Linen-Living.glb','Living & dining model','Dining bench, table, chairs and lounge furniture'],
 ['Kitchen.png','Kitchen render','Finish reference in the original camera orientation'],
 ['Living.png','Living & dining render','Finish reference for the bench and media wall']]
$('#filelist').innerHTML=files.map(([f,n,d])=>'<a class="file" href="'+f+'" download><span>'+f.split('.').at(-1).toUpperCase()+'</span><span><strong>'+n+'</strong><small>'+d+'</small></span><svg><use href="#download"/></svg></a>').join('')
function route(){
 if(expanded)focusBox(expanded)
 let id=location.hash.slice(1)
 if(!['interiors','viewer','plan','files'].includes(id))id='interiors'
 all('nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 all('.section').forEach(s=>s.hidden=s.id!==id)
 show('#notes',id==='plan')
 function updateLower(){
   const isK=id==='interiors'?!photo:id==='viewer'&&which==='kitchen'
   show('#joinery',isK);show('#livingnotes',(id==='interiors'&&photo)||(id==='viewer'&&which==='living'))
 }
 if(id==='viewer')openModel(which);else v?.pause()
 all('[data-model]').forEach(b=>b.onclick=()=>{openModel(b.dataset.model);updateLower()})
 updateLower()
 if(id==='plan')resizeMap()
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
gallery(0);cabPick(1);zonePick(0);route()
