// Horizontal envelopes, in mm. Compare one open item at a time unless stated.
// A door sweeps a quadrant. Distance to its nearest point is measured against
// the furniture envelope, including the two radial edges of the quadrant.
import d from './dims.json' with {type:'json'}
const fixed={
 bedroom:[[85,560,2085,2075],[85,3000,715,3700],[85,3700,680,4450],[150,2170,528,2550]],
 guest:[[3995,1365,5515,3365],[4350,-215,5500,385]],
 study:[[1635,5370,2285,6770],[2850,6835,3950,7120],[1660,4685,2860,5085]],
 bath1:[[93,4750,579,5450],[93,5600,725,6000]],
 bath2:[[4193,4750,4679,5450],[4193,5600,4825,6000]],
 kitchen:[[3085,9215,6085,9815],[6085,9165,6815,9815]],
 entry:[[7035,8165,7285,8865],[7915,7525,8415,7565]]
}
const list=[]
export const doors=d.doors.map(([name,a,b,z,hinge,dir],i)=>{
 const room=Object.keys(fixed)[i],sx=hinge==='R'?-1:1,sz=dir==='up'?-1:1
 const x=sx===1?a+20:b-20,y=z+sz*85,r=b-a-40
 const gap=([u,v,U,V])=>{
    const left=Math.min((u-x)*sx,(U-x)*sx),top=Math.min((v-y)*sz,(V-y)*sz)
    const right=left+U-u,bottom=top+V-v
    if(right<0||bottom<0)return Math.hypot(Math.max(0,-right,left-r),Math.max(0,-bottom,top-r))
    return Math.max(0,Math.hypot(Math.max(left,0),Math.max(top,0))-r)
 }
 const mm=Math.floor(Math.min(...fixed[room].map(gap)))
 const fix=['Keep the foot end clear.','Use flush trim and check the bed corner before ordering.','Keep the board and movable seating outside the door swing.','Keep the vanity shallow. Test the lever against the counter.','Confirm the basin edge and use a short lever or an approved sliding door.','Close the yard door before using drawers. Consider a sliding leaf.','Stow the screen and keep shoe storage shut when entering.'][i]
 list.push([room,x+sx*r*.42,y+sz*r*.42,mm,name+' · sweep to furniture',fix])
 return {room,x,y,sx,sz,r,mm}
})
list.push(
 ['bedroom',2440,1660,2815-2085,'Foot of bed','Keep a flush edge. No foot bench.'],
 ['bedroom',1320,2410,3000-2075-300,'Platform drawers','Use 300 mm travel. The lamp end stays fixed.'],
 ['bedroom',685,355,560-135,'Nook bridge · no walkway','Use raised sliding fronts. Access from the platform. Keep storage here occasional.'],
 ['bedroom',1950,422,560-335,'Window edge · no walkway','Use a blind if the curtain catches the bed. Enter from the opposite side.'],
 ['bedroom',1310,4040,1615-680-370,'Wardrobe leaf open','Use sliding fronts or limit projection to 335 mm. Close before entering Bath 1.'],
 ['bedroom',840,2730,3000-2549,'Lamp to vanity end','Use a wall lamp and omit the bedside table if access is needed here.'],
 ['bedroom',1040,3390,1615-557-350,'Vanity drawer','Allow 350 mm travel. Move the stool aside.'],
 ['guest',3430,2020,3995-2985,'Open side','Keep the 1,010 mm side free. The other side is against the wall.'],
 ['guest',4880,927,1365-385-568,'Wardrobe leaf open','Use bypass sliding fronts to retain about 980 mm.'],
 ['guest',4390,1170,1365-385-450,'Bed drawer open','Use lift-up storage or runners with 380 mm travel. Close wardrobe first.'],
 ['guest',5460,2220,0,'Wall side of queen','Single-sided access only. Use a narrower bed for access on both sides.'],
 ['study',2930,6070,3190-2795,'Chair to pouf','Move the pouf to the console before rolling the chair out.'],
 ['study',3640,5700,4015-2825,'Board to wall','Keep the right side clear for standing. Check the door and lead.'],
 ['study',2510,6210,6570-295-6060,'Parked chair to board tip','Keep the chair toward the window. Use the long side of the board.'],
 ['study',1940,5230,5370-5085,'Desk to storage return','Use sliding fronts and access storage from the side.'],
 ['study',2990,5330,3120-2825,'Board to door sweep boundary','A side margin only. Keep the entry clear.'],
 ['living',7270,2540,7565-7050,'Sofa to low table','Use a movable nesting table. Move it aside when passing.'],
 ['living',6220,2470,6530-5985,'Console to low table','Use a centred table up to 380 mm across for 600 mm on each side.'],
 ['living',6270,2990,6530-5985-250,'Media drawer extended','Move the table away or fit sliding fronts.'],
 ['living',7460,6110,8065-6765,'Dining aisle','Keep chairs at the short ends. Allow for people seated.'],
 ['living',7790,6630,8065-6765-550,'Coffee bar open','Keep the 550 mm leaves within this envelope.'],
 ['living',5940,6530,0,'Bench lid under table','Table overlaps seat by 45 mm. Slide table right to lift the lid.'],
 ['passage',4560,4025,4515-3535,'Passage','Keep all doors opening away from the runner.'],
 ['entry',7630,8470,8297-7285-250,'Shoe tilt-out to open door','Limit the flap projection to 250 mm. Avoid opening during entry.'],
 ['entry',8080,7820,8005-7565,'Door tip to screen','Fold the screen back or move it at least 160 mm farther from the door.'],
 ['kitchen',4690,8730,9215-8235-500,'Base drawers or bins','Limit travel to 380 mm where passing is needed.'],
 ['kitchen',5900,8920,9215-8235-512,'Pantry extended','Use internal shallow baskets or close before passing.'],
 ['kitchen',6500,8800,9165-8235-656,'Fridge opening allowance','The opposite side opens into dining. Reserve the overspill and check hinge travel.'],
 ['kitchen',3830,9030,0,'Yard door plus drawer','A 500 mm drawer overlaps the open leaf by 230 mm. Operate separately or change the door.'],
 ['kitchen',4930,7610,730-610,'Washer at yard end','Treat as an end bay. Keep service access from the side. Check loading direction.'],
 ['bath1',875,5190,1465-579-350,'Vanity drawer to wall','Use 280 mm runners and close the bathroom door first.'],
 ['bath2',4980,5190,5515-4679-350,'Vanity drawer to wall','Use 230 mm runners or mirror storage. Close door first.'],
 ['bath1',1190,5730,1465-725,'WC front','Keep floor clear.'],
 ['bath2',5240,5800,5515-4825,'WC front','Avoid freestanding bins here.'],
 ['bath1',1290,6710,7165-6280-675,'Shower leaf to rear wall','Check inward travel and hardware. Consider a folding screen.'],
 ['bath2',5120,6350,1330-595,'Shower opening','Keep fixed panel within 595 mm.'])
export const checks=list.map(([room,x,z,mm,name,fix],i)=>({room,x,z,mm,name,fix,id:i+1}))
