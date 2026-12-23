export const groups=['Built-ins','Loose furniture & décor','Finishes & services']
export const items=[
 [0,'Kitchen · 3.78 m incl. tall bays & top',14600,9500,'Standard fronts and fewer baskets'],
 [0,'Coffee bar · 1.1 m',2350,1200,'Open shelves and simple doors'],
 [0,'Dining bench · 1.5 m',1950,1100,'Removable seat lids'],
 [0,'Media unit · 1.8 m',2100,950,'Plain modular fronts'],
 [0,'Entry shoe cabinet',950,500,'Single tilt bay'],
 [0,'Bedroom 1 platform and nook link',4500,2900,'One drawer and fixed infill'],
 [0,'Bedroom 1 nook, wardrobe and vanity',6900,4300,'Flat fronts and stock mirror'],
 [0,'Bedroom 2 wardrobe · 1.15 m',3350,2100,'Basic sliding doors'],
 [0,'Study storage, ironing board, desk and media wall',5200,3200,'Stock desk, basic board and plain TV shelf'],
 [0,'Bathroom cabinets · two sets',3400,1850,'Stock mirrored units'],
 [0,'Walnut arch trim',1650,950,'Wood-look laminate'],
 [1,'Bedroom 2 queen storage base',2100,1050,'Simple frame'],
 [1,'Queen mattresses · pair',3200,1900,'Standard foam'],
 [1,'Task chair and pouf',1100,550,'Basic seating'],
 [1,'Two-seat sofa',2600,1450,'Stock upholstery'],
 [1,'Low table',480,230,'Nesting stools'],
 [1,'Dining table and two chairs',1650,950,'Rubberwood set'],
 [1,'Folding screen',650,350,'Plain folding panels'],
 [1,'Bedside table and vanity stool',560,280,'Stock stools'],
 [1,'Runner and two rugs',790,420,'Flatweave'],
 [1,'Window treatments · four rooms',2400,1350,'Ready-made curtains'],
 [1,'Garden panel and four pots',360,160,'Simple trellis'],
 [2,'Deck tiles · two packs before cuts',170,100,'Synthetic tile alternative'],
 [2,'Walnut-look floor · assume 55 m²',6500,4100,'Standard wood-look plank'],
 [2,'Feature wallpaper · two walls',1450,780,'Textured paint'],
 [2,'Terrazzo floor and splashback',2300,1450,'Stock porcelain'],
 [2,'Two baths · tiles, prep and screens',13500,8200,'Retain suitable existing tiles'],
 [2,'Power, switchgear, lighting and data',8900,6200,'Retain suitable existing points'],
 [2,'Water heaters · two installed',1900,1400,'Standard rated units'],
 [2,'Four indoor units, condenser & routes',14500,9900,'Phase rooms after sizing'],
 [2,'Fans · four installed',2100,1400,'Standard models']
]
export function costs(){
 const money=n=>'RM '+n.toLocaleString('en-MY')
 const sum=(rows,i)=>rows.reduce((v,t)=>v+t[i],0)
 return '<h3>Estimated budget</h3><p>Guesswork for scope comparison in RM. The lower column changes the specification. No supplier has priced this unit.</p><div class="money"><b>'+money(sum(items,2))+'</b> proposed<br><b>'+money(sum(items,3))+'</b> lower-cost option</div><div class="register cost">'+groups.map((name,i)=>{
  const rows=items.filter(q=>q[0]===i)
  return '<details '+(i===0?'open':'')+'><summary><b>'+name+'</b><br>'+money(sum(rows,2))+' / '+money(sum(rows,3))+'</summary><table><thead><tr><th>Item / alternative</th><th>Plan</th><th>Lower</th></tr></thead><tbody>'+rows.map(([,n,x,y,f])=>'<tr><td>'+n+'<small>'+f+'</small></td><td>'+x.toLocaleString('en-MY')+'</td><td>'+y.toLocaleString('en-MY')+'</td></tr>').join('')+'</tbody></table></details>'
 }).join('')+'</div><p><a href="Budget.csv" download>Itemised CSV</a> · Reference checks for <a href="https://kaiu.my/custom-built-in-carpentry-kl/" target="_blank" rel="noopener">KL joinery</a> and <a href="https://www.ikea.com/my/en/p/runnen-floor-decking-outdoor-acacia-40518487/" target="_blank" rel="noopener">deck tiles</a>. All other amounts are provisional allowances. Excludes PC, displays, iron, professional fees, approvals, appliances, sanitaryware, structural work, major plumbing changes, tax and contingency.</p>'
}
