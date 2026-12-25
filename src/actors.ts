geos.cape=capeMesh()
const classes=['Vanguard','Spellweaver','Shadowblade','Wildwarden'],dyes=[0xb91e37,0x2166a7,0x702caa,0x16836c],hairs=[0xffe7bb,0x432233,0xca622d,0xe1ebff],skins=[0xedaf82,0x975033,0x5d3428]
function adventurer(dye=red,hair=hairs[0],skin=skins[0],style=1,role=0){
let g=group(),body=group(g,0,.96),legs=[],arms=[],cloth=group(body,0,.69,.23)
const steel=0x425579
part(body,'flare',ink,0,.32,0,.36,.68,.24)
part(body,'taper',dye,0,0,0,.36,.39,.29)
for(let y of [.08,.18,.56])part(body,'round',gold,0,y,0,y>.5?.38:.3,.052,.25)
part(body,'rock',skin,0,.98,0,.25,.311,.24)
part(body,'rock',hair,0,1.1,.038,.298,.27,.281)
part(body,'round',dye,0,.76,0,.32,.16,.29)
part(body,'round',gold,0,.82,0,.313,.035,.29)
if(style){part(body,'rock',gold,0,1.22,.26,.14,.12,.12)
part(body,'gem',hair,-.07,1.04,.39,.15,.39,.14,-.25,-.42)}
for(let a of [-1,1]){
let leg=group(g,.155*a,1,0),arm=group(body,.39*a,.61)
legs.push(leg);arms.push(arm)
part(leg,'flare',ink,0,-.26,0,.137,.52,.137)
part(leg,'flare',steel,0,-.71,0,.142,.46,.15)
part(leg,'round',gold,0,-.52,0,.15,.058,.15)
part(leg,'rock',ink,0,-.91,-.055,.158,.128,.23)
part(arm,'taper',ink,0,-.31,0,.115,.59,.12)
part(arm,'rock',gold,0,-.04,0,.246,.2,.28)
part(arm,'rock',steel,0,.02,0,.259,.198,.31)
part(arm,'gem',gold,a*.12,.14,0,.079,.22,.105,-a*.49)
part(arm,'flare',steel,0,-.49,0,.129,.31,.13)
part(arm,'round',gold,0,-.6,0,.133,.06,.133)
part(arm,'rock',wood,0,-.71,0,.12,.16,.13)
part(body,'rock',hair,a*.215,.99,.063,.078,.24,.219)
part(body,'box',ink,a*.095,.975,-.217,.067,.028,.029)
part(arm,'gem',gold,a*.117,.021,.29,.083,.132,.052,-a*.48)
part(arm,'gem','!#94ffff',a*.12,.027,.321,.039,.074,.034,-a*.48)
part(cloth,'box',gold,a*.248,-1.164,.11,.496,.029,.025,a*.202)
part(cloth,'box',gold,a*.238,-1.108,.108,.464,.017,.022,a*.202)
part(cloth,'gem',gold,a*.24,-.43,.113,.027,.296,.021,-a*.38)
part(cloth,'gem',gold,a*.167,-.745,.145,.022,.23,.018,-a*.64)
part(body,'gem',hair,a*.17,.93,.202,.072,.223,.095,a*.16)
part(body,'rock',gold,a*.229,1.18,.16,.065,.048,.064)
part(body,'gem',ink,a*.095,.969,-.246,.033,.052,.021)
part(cloth,'box',gold,a*.394,-.56,.068,.032,1.15,.04,a*.176)
part(cloth,'box',gold,a*.086,-.37,.15,.027,.23,.035,a*.77)
part(cloth,'box',gold,a*.086,-.53,.15,.027,.23,.035,-a*.77)}
part(cloth,'cape',dye,0,0,0,1)
part(cloth,'gem',gold,0,-.63,.17,.046,.36,.033)
let weapon=group(arms[1],0,-.69,0);weapon.rotation.z=.74;weapon.rotation.x=1.49
part(weapon,'round',gold,0,-.12,0,.042,.73,.042)
part(weapon,'box',gold,0,-.24,0,.55,.09,.1)
let edge=part(weapon,'gem','!#a5ffff',0,-1.04,0,.139,.93,.076)
if(role==0){let shield=part(arms[0],'round',gold,-.13,-.44,0,.38,.12,.38,1.57);part(arms[0],'round',slate,-.21,-.44,0,.32,.1,.32,1.57)}
if(role===1){part(body,'round',slate,0,1.26,0,.44,.053,.43);part(body,'cone',slate,0,1.55,0,.31,.63,.31,-.19);part(body,'round',gold,0,1.33,0,.291,.043,.291)}
if(role===3)part(body,'taper',wood,-.28,.48,.29,.14,.9,.12,.29)
if(role===2)part(body,'rock',ink,0,.86,-.12,.256,.17,.175)
if(role==1)part(weapon,'ring',gold,0,-1.57,0,.25,.25,.23)
if(role==2)arms[0].add(weapon.clone())
if(role==3)part(arms[0],'ring',wood,0,-.65,0,.32,.8,.6,0,0,1.57)
g.userData={body,arms,legs,cloth,edge};return g}
function gait(g,t,swing,attack=0,ride=0){
let {body,arms,legs,cloth}=g.userData
body.position.y=.96+.013*sin(clock*2.4)+abs(sin(t))*.065*swing
body.rotation.y=-attack*.93;cloth.rotation.x=-.24-.4*swing+.057*sin(clock*4);cloth.rotation.z=.065*sin(clock*3.1)+swing*.095*sin(t*.48)
arms.forEach((arm,i)=>{
let n=(i?1:-1)*sin(t)*swing
arm.rotation.x=-n*.49+(i?attack*2.1:0)+ride*.8
arm.rotation.z=(i?1:-1)*(.15+attack*.73)
legs[i].rotation.x=n*.67+ride*.59
legs[i].rotation.z=(i?1:-1)*ride*.68})}
function steed(beast=false){
let g=group(),coat=beast?0x1b657d:0x8e4532
part(g,'rock',coat,0,1.04,0,.47,.55,1.08)
part(g,'flare',coat,0,1.42,-.72,.36,.98,.36,0,-.52)
part(g,'rock',coat,0,1.82,-1.12,.29,.31,.54,0,-.43)
part(g,'rock',ink,0,1.6,-.63,.19,.56,.29,0,-.53)
part(g,'rock',ink,0,.9,1,.14,.64,.16,0,-.41)
part(g,'rock',wood,0,1.39,0,.52,.24,.54)
let feet=[]
for(let a of [-1,1]){
part(g,'cone',coat,.16*a,2.12,-1,.094,.31,.094)
if(beast)part(g,'gem',glow,.25*a,2.27,-1,.11,.54,.11,-a*.55)
for(let b of [-1,1]){
let leg=group(g,.24*a,1,.59*b);feet.push(leg)
part(leg,'taper',coat,0,-.43,0,.116,.88,.12)
part(leg,'round',ink,0,-.88,0,.124,.22,.14)}}
g.userData.feet=feet;return g}
function warden(id:number,boss:boolean){
let g=group(),c=sites[id][3],hide=[0x40324d,0x20433c,0x375484,0x462338,0x465293,0x934c34,0x30204e][id]
part(g,'rock',hide,0,1.28,0,.89,.96,.56)
part(g,'rock',hide,0,2,-.12,.51,.55,.47)
part(g,'gem',c,0,1.37,-.55,.252,.51,.16)
part(g,'ring',gold,0,1.37,-.55,.48,.48,.5)
for(let a of [-1,1]){
part(g,'gem',glow,a*.2,2,-.537,.16,.043,.04,a*.26)
part(g,'gem',c,a*.45,2.46,0,.18,.64,.19,-a*.4)
part(g,'rock',hide,.46*a,.45,0,.34,.61,.39)
part(g,'rock',hide,a*.96,1.59,0,.54,.5,.51)
part(g,'rock',hide,a*1.23,.95,-.19,.37,.69,.46,.22*a)
part(g,'round',gold,a*1.24,.72,-.17,.417,.15,.463,.22*a)
for(let i=0;i<3;i++)part(g,'gem',c,a*(.8+i*.24),2.16-i*.15,.04,.18,.52,.21,-a*(i*.38+.2))
if(boss)for(let j=0;j<id+1;j++)part(g,'gem',c,a*(.5+j*.31),2.21-j*.21,.53,.36,1.6,.28,-a*(.2+j*.24))}
if(boss)part(g,'ring','!#ffd779',0,1.94,.87,1.65,1.65,1.2)
if(boss)mantle(g,id,c)
g.scale.setScalar(boss?2.45:.69);return g}

function wildcat(){
  const cat=group()
  part(cat,'rock',0x398a83,0,.45,0,.27,.29,.63)
  part(cat,'rock',0x47af99,0,.71,-.41,.31,.32,.34)
  for(const a of [-1,1]){
    part(cat,'leaf',0x236675,a*.19,.99,-.4,.13,.32,.12)
    part(cat,'gem',glow,a*.136,.74,-.71,.063,.036,.042)
    for(const b of [-1,1])part(cat,'taper',0x23526a,a*.15,.22,b*.32,.089,.41,.088)
  }
  part(cat,'taper',0x47af99,0,.66,.64,.085,.72,.082,0,.63)
  return cat
}
function mantle(g,id,c){
  if(id===1)for(let side of [-1,1]){
    for(let i=0;i<4;i++){
      part(g,'taper',0x705039,side*(.58+i*.16),2.7+i*.15,.06,.07,.66,.08,side*-.58)
      part(g,'gem',0x88da5a,side*(.47+i*.16),2.85+i*.15,.06,.08,.24,.09,side*.37)
    }
  }
  if(id===2){
    for(let i=0;i<18;i++){
      let a=i*.27
      part(g,'rock',i%2?0x73b5d3:0x396295,1.84*sin(a),.45+.23*a,2.23*cos(a)+.43,.43,.43,.59)
      part(g,'gem',c,1.84*sin(a),.94+.23*a,2.23*cos(a)+.43,.13,.42,.16)
    }
  }
  if(id===3){
    for(let i=0;i<4;i++)part(g,'flare',0xe75a21,0,.46+i*.25,0,.645,.077,.59)
    part(g,'round',ink,1.67,1.4,-.56,.068,2.7,.06)
    part(g,'taper',0xb13e24,1.67,2.83,-.56,.72,.86,.58)
    part(g,'round',gold,1.67,3.26,-.56,.54,.16,.54)
  }
  if(id===5)for(let i=0;i<7;i++){
    let a=i*.45
    part(g,'gem',gold,cos(a)*.55,2.3+sin(a)*.55,0,.15,.35,.11,a-1.57)
  }
  if(id===6||id===4)for(let s of [-1,1])for(let i=0;i<7;i++){
    part(g,'gem',i%2?c:0x4b4b83,s*(1.5+i*.24),1.33+i*.23,.56,.35,1.24,.19,-s*.65)
  }
}

// Ribbon with a folded hem and a raised spine for the royal crest.
function capeMesh(){
  let geo=new T.BufferGeometry(),pos=[],faces=[],tints=[]
  for(let j=0;j<=7;j++)for(let i=0;i<=12;i++){
    let t=j/7,u=i/6-1,n=j*13+i
    let z=.077+.033*cos(u*PI*4)-.06*u*u
    pos.push(u*(.295+.207*t),-1.13*t-.105*(1-abs(u))*t,z+.034*t*t)
    let value=.68+.31*cos(PI*u*4)+t*.11
    tints.push(value,value,value)
    if(i*j)faces.push(n-14,n-1,n,n-14,n,n-13)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}
