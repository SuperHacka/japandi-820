// Coordinates are proposed meeting points for design review, not wiring instructions.
export const types={P:['Socket','#995a30'],S:['Switch','#45563a'],L:['Light','#9c731d'],H:['Water heater','#983b32'],D:['Data','#335d7d'],I:['Isolator','#674976']}
const points=[]
function row(room,type,...pts){
 for(const [x,z,h,label] of pts)points.push({room,type,x,z,h,label})
}
row('entry','S',[7250,8890,1150,'Arrival lights'])
row('entry','L',[7750,8520,2770,'Entrance'])
row('entry','P',[7065,8115,1200,'Charging above shoe storage'])
row('living','P',[5720,2100,560,'Media cabinet'],[8370,3670,390,'Sofa end'],[8380,5980,1120,'Coffee machine'],[8380,6560,1120,'Grinder'])
row('living','D',[5720,2630,560,'TV / console'])
row('living','L',[6415,6240,1700,'Table pendant'],[8020,6430,1510,'Coffee shelf'],[7300,3780,2770,'Living wash'],[7280,1530,2770,'Curtain wash'])
row('living','S',[5750,4700,1150,'Dining and sofa'])
row('passage','L',[2470,4025,2770,'Hall west'],[3930,4025,2770,'Hall centre'],[5190,4025,2770,'Hall east'],[5685,4025,2540,'Arch strip'],[2900,3535,170,'Guide 1'],[4260,3535,170,'Guide 2'],[5230,3535,170,'Guide 3'])
row('passage','S',[2940,3550,1150,'Hall return'],[5510,4410,1150,'Hall and accents'])
row('bedroom','P',[128,2250,710,'Bedside'],[105,3510,980,'Vanity side return'])
row('bedroom','L',[1360,2420,2770,'Bedroom'],[170,1480,1010,'Headboard strip'],[385,3330,1820,'Vanity'])
row('bedroom','S',[1800,3330,1150,'Bedroom entry'],[105,1840,940,'Bedside return'])
row('bedroom','D',[2790,1660,460,'Foot wall'])
row('guest','P',[4270,3330,850,'Bedside'],[3020,1050,390,'Spare'])
row('guest','D',[3020,1620,390,'Network'])
row('guest','L',[3530,1210,2770,'Bedroom'],[4755,3100,1380,'Bed light'])
row('guest','S',[4040,3330,1100,'Latch side above headboard'])
row('study','P',[1650,5750,620,'Gaming desk'],[3390,7140,950,'TV'],[2910,4700,1100,'Iron supply • confirm cord reach'])
row('study','S',[2980,4710,1150,'Study entry'])
row('study','L',[3300,5560,2770,'Study'],[1720,6050,1720,'Desk strip'])
row('study','D',[1650,6200,620,'Workstation'])
for(const [r,x,z] of [['bath1',85,1515],['bath2',4185,4590]]){
 row(r,'H',[x+78,6930,1650,'Shower heater zone'])
 row(r,'L',[x+798,5580,2770,'Bathroom'],[x+144,5130,1810,'Mirror'])
 row(r,'I',[z,4480,1480,'Heater control outside'])
 row(r,'S',[r==="bath1"?1590:z-274,r==="bath1"?4210:4480,1100,'Lighting outside'])
}
row('kitchen','P',[4100,9770,1120,'Prep counter'],[5560,9770,1120,'Landing counter'],[6030,9770,2030,'Accessible fridge supply bay'],[4600,7370,1260,'Yard laundry zone'])
row('kitchen','I',[3120,9020,1350,'Hob control on side return'])
row('kitchen','S',[6840,8420,1150,'Kitchen entry switch • coordinate support'],[4530,8280,1150,'Yard light'])
row('kitchen','L',[4640,8650,2770,'Kitchen'],[4830,9490,1530,'Counter strip'],[3920,7630,2770,'Yard'])
export {points}
