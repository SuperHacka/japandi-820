import {setupReview,context} from './review.mjs'
import {viewer} from './viewer.mjs'
import {dims} from './model.mjs'
import info from './content.json' with {type:'json'}
import elevation from './Oak-Linen-Elevation.svg'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const show=(s,a)=>$(s).hidden=!a
const buttons=(query,i)=>all(query).forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
let photo=0,which='home',v,cut=false,expanded=null,zone=0
const rooms={
 home:['Apartment','Apartment','Dark walnut runs from the entry through the dining area, living room and passage into the bedrooms and study. Raise the walls to see the arch or choose Passage for an eye-level view.','Raise walls','Lower walls','Top view'],
 living:['Living & dining','Living','Two end chairs and a left-wall storage bench seat four. The 1,300 mm gap between the dining table and the coffee bar keeps the route to the sofa open.','Dining view','','Sofa view'],
 passage:['Passage','Passage','A walnut arch frames the 980 mm opening. Three low wall lights pick out the oat runner. Compare the accent lights at dusk, or choose Cutaway to see the door positions.','Runner view','','Cutaway'],
 kitchen:['Kitchen','Kitchen','Warm ivory terrazzo connects the floor, backsplash and yard. Viewed from the aisle, the hob is on the right by the window. Open the cabinetry to see the baskets, drawers, bins and extractor.','Look inside','Show fronts','Front view'],
 entry:['Entrance','Entry','The two cane panels extend 500 mm from the right wall, 500 mm beyond the entrance return. Fold them against the wall to make space for bulky items.','Fold screen','Extend screen','Top view'],
 bedroom:['Bedroom 1','Bedroom','An oak platform bridges the 425 mm to the nook. Sliding doors start above it. Two ivory drawers face the dressing table. The panel beside the lamp stays fixed.','Dressing table','','Nook view'],
 guest:['Bedroom 2','Bedroom-2','The queen faces the window. The 1,520 × 2,000 mm platform leaves 1,010 mm along one side and 980 mm to the wardrobe. Check the 95 mm beside the door trim.','Bed detail','','Top view'],
 study:['Study','Study','A 1,400 mm oak desk faces a slatted wall with warm shelf lighting. The TV sits beside the window. Open the ironing board to see the wardrobe side with the chair and pouf moved clear. Reset to stow it.','Open ironing board','','Top view'],
  garden:['AC garden','Garden','Eighteen removable timber tiles alternate direction beneath the hanging garden. Choose Top view to see the 300 mm grid. Confirm building permission, drainage, threshold height and AC service clearance before fitting.','Top view','','Plant detail'],
 bath1:['Bath 1','Bath-1','The straight left wall meets the window wall in a U-shaped enclosure. A 705 mm fixed panel and 675 mm hinged door span the 1,380 mm shower. Verify the corner is free of services.','Hide screen','Show screen','Side view'],
 bath2:['Bath 2','Bath-2','A fixed glass panel protects the vanity side of this 1,330 mm shower. Both bathrooms have sand porcelain walls, fine terrazzo floors and mirrored storage.','Hide screen','Show screen','Side view']
}
setupReview(rooms,()=>v?.refresh(),t=>{sky.value=Math.round(t*100);lightChange()})
const photos=[
 ['living','Living.png?revH1','Dark walnut planks lead past the dining bench and coffee bar. A matching arch marks the passage to the bedrooms.','Dining bench and coffee bar with a walnut arch by the TV.',[['Table','1,250 × 700 mm'],['Coffee bar','1,100 × 350 mm'],['Clear aisle','1,300 mm']]],
 ['kitchen','Kitchen.png?revH1','Ivory terrazzo with ochre, clay and blue chips runs from the kitchen floor into the yard and repeats above the counter. The induction hob sits at the window end, with a clear preparation space between it and the sink.','Oak drawers, ivory cupboards and a hob by the window on the right.',[['Kitchen','3,780 × 1,580 mm'],['Prep space','750 mm'],['Counter aisle','980 mm']]],
 ['home','home0.webp?revH1','Three bedrooms, one fitted as a study. Explore the plan from above or open each room to check storage and finishes.','Cutaway view of the complete apartment.',[['Floor area','820 sq ft'],['Ceiling','2,800 mm'],['Reference span','8,500 mm']]]
]
const start=new URLSearchParams(location.search)
if(Object.hasOwn(rooms,start.get('room')))which=start.get('room')
let measuring=start.get('dims')==='1'
function dimensions(on){
 measuring=on;show("#sources",on)
 for(const id of ['#measure2','#measure3'])$(id).setAttribute('aria-pressed',String(on))
 $('#planImage').src=(on?'Plan-measured':'Plan-clean')+'.svg?revH1'
 v?.measures(on)
}
$('#measure2').onclick=$('#measure3').onclick=()=>dimensions(!measuring)
dimensions(measuring)
function lower(){
 const page=location.hash.slice(1)||'interiors'
 const name=page==='interiors'?photos[photo][0]:page==='viewer'?which:null
 show('#joinery',name==='kitchen');show('#livingnotes',name==='living')
 show('#finishes',page==='interiors'||page==='plan'||page==='viewer')
 show('#rooms',page==='viewer')
}
function gallery(i){
 photo=i
 const [room,img,description,alt,stats]=photos[i]
 $('#hero').src=img;$('#hero').alt=alt
 $('.legend').textContent=i===2?'3D cutaway':'Concept render'
 $('#headline').textContent=rooms[room][0]
 $('#description').textContent=description
 $('#spec').innerHTML=stats.map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')
 buttons('[data-photo]',i);lower()
}
all('[data-photo]').forEach((b,i)=>b.onclick=()=>gallery(i))
$('#explore').onclick=()=>{which=photos[photo][0];location.hash='viewer'}
const dimmer=$('#dimmer'),sky=$('#sky')
let night=0
if(start.get('light')==='evening')sky.value=100
if(start.get('light')==='dusk')sky.value=55
function lightChange(){
 night=Number(sky.value)/100
 let power=Number(dimmer.value)/100
 $('#percent').textContent=dimmer.value+'%'
 for(const [n,id] of [[0,'day'],[.55,'dusk'],[1,'evening']])$('#'+id).setAttribute('aria-pressed',String(n===night))
 $('#modelbox').style.background='radial-gradient(ellipse at 48% 37%,hsl(39 29% '+(96-70*night)+'%),hsl(34 15% '+(89-74*night)+'%))'
 v?.light(night,power)
}
sky.oninput=dimmer.oninput=lightChange
for(const [n,id] of [[0,'day'],[55,'dusk'],[100,'evening']])$('#'+id).onclick=()=>{sky.value=n;lightChange()}
let standing=''
function stand(key){
 standing=standing===key?'':key
 const on=!!standing
 $('#walk').setAttribute('aria-pressed',String(standing===which))
 $('#walk').textContent=standing===which?'Exit eye level':'Eye level · 1.6 m'
 $('#walkExtra').setAttribute('aria-pressed',String(on&&standing!==which))
 $('#walkExtra').textContent=on&&standing!==which?'Exit eye level':which==='kitchen'?'Yard · 1.6 m':'Dining · 1.6 m'
 $('#gesture').textContent=on?'Drag to look around from a fixed spot. Use Reset camera to face forward. Open the floor plan for a complete overlay.':'Drag to orbit. Scroll or pinch to zoom. Use two fingers or right-drag to pan.'
}
$('#walk').onclick=()=>{stand(which);toggle(false);v.open(which,standing)}
$('#walkExtra').onclick=()=>{stand(which==='living'?'dining':'yard');toggle(false);v.open(which,standing)}
function leave(){if(standing){stand('');v.open(which)}}
function openModel(type){
 which=type
 standing='';stand('')
 show('#walkExtra',type==='kitchen'||type==='living')
 v??=viewer($('#model'))
 context(type)
 v.measures(measuring)
 lightChange()
 v.open(type).catch(e=>{console.error(e);$('.status').textContent='Unable to load this view. Try a different room or download the model.'})
 const [title,file,desc,,,view]=rooms[type]
 $('#modeltitle').textContent=title
 $('#modeldesc').textContent=desc
 $('#ortho').textContent=view
 $('#room').value=type
 $('#glb').href='Oak-Linen-'+file+'.glb?revH1'
 buttons('#roomlist button',Object.keys(rooms).indexOf(type))
 show('#coffeeView',type==='entry')
 show('#deskView',type==='study')
 show('#archView',type==='passage')
 show('#accent',type==='passage'||type==='home')
 show('#toHall',type==='home'||type==='living')
 toggle(false);lower()
}
function toggle(value){
 let [,,,a,b]=rooms[which]
 cut=b?value:false
 $('#cut').textContent=cut?b:a
 if(b)$('#cut').setAttribute('aria-pressed',String(cut))
 else $('#cut').removeAttribute('aria-pressed')
 if(value||b)v.cut(value)
}
for(const [mode,[title]] of Object.entries(rooms)){
 $('#room').add(new Option(title,mode))
 const b=document.createElement('button')
 b.innerHTML='<img src="'+mode+'0.webp?revH1" alt="">'+title
 b.onclick=()=>{openModel(mode);$('#viewer').scrollIntoView({block:'start'})}
 $('#roomlist').append(b)
}
$('#room').onchange=e=>openModel(e.target.value)
$('#ortho').onclick=()=>{leave();v.reset(true)}
$('#coffeeView').onclick=()=>{leave();v.reset(2)}
$('#deskView').onclick=()=>{leave();v.reset(3)}
$('#archView').onclick=()=>{leave();v.reset()}
$('#toHall').onclick=()=>openModel('passage')
let accents=true
$('#accent').onclick=()=>{
 accents=!accents;v.accents(accents)
 $('#accent').setAttribute('aria-pressed',String(accents))
 $('#accent').textContent=accents?'Passage accents on':'Passage accents off'
}
$('#cut').onclick=()=>{leave();toggle(!cut)}
$('#minusBtn').onclick=()=>v.zoom(.83)
$('#plusBtn').onclick=()=>v.zoom(1.2)
$('#resetBtn').onclick=()=>{if(!standing)toggle(false);v.reset()}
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
 if(id==='modelbox')$(on?'#modelbox':'#normalLights').append($('#lighting'))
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
 ['Oak-Linen-Design.pdf','Revision H · Design PDF','Floor plan, finishes, bathroom layouts and elevations'],
 ['Budget.csv','Budget allowances','Estimated RM with lower-cost alternatives'],
 ['Clearances.csv','Clearance review','Door swings, access and proposed fixes'],
 ['Oak-Linen-Layout.dxf','Editable CAD plan','Millimetres at 1:1, with separate finish layers'],
 ['Oak-Linen-Plan.svg','Layered floor plan','Furniture, finish codes and clearances'],
 ['Oak-Linen-Elevation.svg','Kitchen elevation','All six cabinet bays viewed from the aisle'],
 ...Object.values(rooms).map(([title,file])=>['Oak-Linen-'+file+'.glb',title+' · 3D model','Textured geometry in metres']),
 ['Kitchen.png','Kitchen concept','Finish study from the aisle'],
 ['Terrazzo.png','Confetti terrazzo · T3','Kitchen floor, backsplash and yard floor'],
 ['Walnut.png','Dark walnut · F1','Passage arch and dry-area flooring'],
 ['Living.png','Living & dining concept','Left dining bench and coffee station'],
 ['Finishes.png','Material palette','Linen, washi, travertine and terrazzo studies']]
$('#filelist').innerHTML=files.map(([f,n,d])=>'<a class="file" href="'+f+'?revH1" download><span>'+f.split('.').at(-1).toUpperCase()+'</span><span><strong>'+n+'</strong><small>'+d+'</small></span><svg><use href="#download"/></svg></a>').join('')
function route(){
 if(expanded)focusBox(expanded)
 let id=location.hash.slice(1)
 if(!['interiors','viewer','plan','files'].includes(id))id='interiors'
 all('nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 all('.section').forEach(s=>s.hidden=s.id!==id)
 show('#notes',id==='plan')
 if(id==='viewer'){openModel(which);if(start.get('eye')==='1')$('#walk').onclick()}else v?.pause()
 lower()
 if(id==='plan'){context(which,true);resizeMap()}
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
gallery(0);cabPick(1);zonePick(0);route()
