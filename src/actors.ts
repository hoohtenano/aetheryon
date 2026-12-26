geos.cape=capeMesh()
const classes=['Vanguard','Spellweaver','Shadowblade','Wildwarden'],dyes=[0xb91e37,0x2166a7,0x702caa,0x16836c],hairs=[0xffe7bb,0x432233,0xca622d,0xe1ebff],skins=[0xedaf82,0x975033,0x5d3428]
// Profiles are horizontal sections measured from the joint, bottom to top.
function profile(rows){
  return new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),20)
}
geos.visage=profile([[-.176,0],[-.169,.052],[-.128,.099],[-.052,.132],[.012,.138],[.043,.135],[.108,.132],[.165,.098],[.2,0]])
geos.shell=profile([[-.12,0],[-.12,.91],[-.095,1],[-.07,.94],[.019,.86],[.093,.65],[.145,.29],[.155,0]])
geos.cuirass=profile([[-.05,0],[0,.207],[.14,.193],[.31,.229],[.51,.307],[.599,.299],[.661,.206],[.68,0]])
geos.thigh=profile([[-.53,0],[-.47,.082],[-.28,.109],[-.14,.128],[0,.124],[.1,0]])
geos.boot=profile([[-.47,0],[-.43,.082],[-.34,.076],[-.19,.106],[-.091,.113],[-.057,.101],[0,.079],[.04,0]])
geos.bead=new T.SphereGeometry(1,12,8)
geos.lock=profile([[-.33,0],[-.19,.46],[-.088,.87],[.015,1],[.118,.68],[.16,0]])
function adventurer(dye=red,hair=hairs[0],skin=skins[0],style=1,role=0){
  const g=group(),body=group(g,0,.96),legs=[],arms=[],knees=[],elbows=[],cloth=group(body,0,.65,.178)
  const steel=[0x556b87,0x41407c,0x313348,0x305855][role],hide=0x603527
  part(body,'cuirass',steel,0,0,0,1,1,.72)
  for(let i=0;i<4;i++){
    const r=.308-i*.025
    part(body,'shell',steel,0,-.073+.075*i,0,r,.47,r*.73)
    part(body,'round',gold,0,-.12+.075*i,0,r,.012,r*.74)
  }
  part(body,'round',hide,0,.143,0,.239,.084,.17)
  part(body,'box',gold,0,.147,-.178,.126,.084,.026)
  part(body,'round',skin,0,.753,0,.09,.24,.091)
  part(body,'visage',skin,0,.962,-.021,1,1,1.09)
  part(body,'bead',skin,0,.92,-.171,.022,.042,.026)
  part(body,'bead',0x9a5246,0,.873,-.145,.037,.008,.009)
  part(body,'bead',hair,0,1.055,.016,.164,.146,.176)
  for(let j=-6;j<=6;j++){
    let a=j*.32
    part(body,'lock',hair,sin(a)*.14,1.035,.013+cos(a)*.129,.045,.62+.14*sin(j*3.65),.055,sin(a)*.2,-.21*cos(a))
  }
  if(style){
    part(body,'round',gold,0,1.035,.21,.063,.08,.072,0,1.31)
    for(let i=-2;i<=2;i++)part(body,'lock',hair,i*.023,.958,.281,.046,1+.11*cos(i),.061,.18+i*.091,-.29)
  }
  for(let i=0;i<3;i++)part(body,'bead',i===1?gold:dye,0,.674+.03*i,0,.259-.026*i,.062,.204-.016*i,.083*i)
  for(const a of [-1,1]){
    part(body,'bead',skin,a*.133,.944,0,.024,.049,.031)
    part(body,'bead',ink,a*.055,.961,-.16,.022,.009,.009)
    part(body,'bead',hair,a*.057,.984,-.157,.035,.006,.007,a*.14)
    const leg=group(g,.135*a,1),knee=group(leg,0,-.475)
    const arm=group(body,.313*a,.573),elbow=group(arm,0,-.345)
    legs.push(leg);arms.push(arm);knees.push(knee);elbows.push(elbow)
    part(leg,'thigh',ink,0,0,0,1)
    part(knee,'boot',hide,0,0,0,1,1,1.12)
    part(knee,'bead',hide,0,-.444,-.056,.11,.086,.185)
    part(knee,'bead',ink,0,-.491,-.054,.111,.036,.19)
    part(knee,'shell',steel,0,-.076,-.038,.116,1,.112)
    part(knee,'gem',gold,0,-.101,-.145,.036,.142,.014)
    part(arm,'thigh',ink,0,0,0,.78,.71,.86)
    part(elbow,'boot',steel,0,0,0,.85,.696,.91)
    part(elbow,'bead',hide,0,-.362,0,.076,.106,.087)
    for(let i=0;i<4;i++)part(elbow,'bead',hide,-a*.054,-.39,-.054+i*.035,.031,.065,.019)
    for(let y of [-.081,-.266])part(elbow,'round',gold,0,y,0,y<-.2?.074:.1,.025,y<-.2?.08:.106)
    const width=[.22,.152,.143,.167][role]
    for(let i=0;i<3;i++){
      let x=a*(.069-.034*i),y=-.148+i*.09,r=width-i*.011
      part(arm,'shell',steel,x,y,0,r,.795,r*1.18,-a*.14)
      part(arm,'round',gold,x,y-.08,0,r,.017,r*1.18,-a*.14)
    }
    for(let j=0;j<3;j++){
      part(arm,'gem',gold,a*(.066+j*.038),.081-j*.022,.049,.029,.145-j*.022,.049,-a*(.32+j*.24))
      part(arm,'bead',gold,(j-1)*.064,.009,.185-abs(j-1)*.024,.014)
    }
    part(arm,'gem',gold,0,.03,width*1.11,.052,.092,.03)
    part(arm,'gem','!#99efff',0,.03,width*1.22,.027,.059,.018)
    part(body,'box',hide,a*.242,.08,.113,.114,.147,.087,a*.21)
    part(body,'bead',gold,a*.242,.097,.161,.021)
    part(body,'bead',gold,a*.208,.576,-.163,.063,.063,.031)
  }
  part(cloth,'cape',dye,0,0,0,1)
  const weapon=group(elbows[1],0,-.36,0)
  weapon.rotation.set(1.41,0,.68)
  part(weapon,'round',hide,0,-.075,0,.032,.61,.032)
  const length=[.77,.62,.39,.51][role]
  part(weapon,'gem',role===1?gold:0xc4d6e3,0,-.29-length,0,.091,length,.037)
  const edge=part(weapon,'gem','!#afffff',0,-.29-length,0,.024,length,.042)
  for(let a of [-1,1])part(weapon,'gem',gold,a*.119,-.304,0,.042,.175,.045,a*1.21)
  part(weapon,'gem',gold,0,.236,0,.059,.094,.055)
  if(role===0){
    const shield=group(elbows[0],-.131,-.177,0)
    shield.rotation.y=-1.09
    part(shield,'bead',gold,0,0,0,.323,.44,.071)
    part(shield,'bead',steel,0,0,.02,.301,.42,.074)
    part(shield,'ring',gold,0,0,.083,.189,.256,.12)
    for(let i=0;i<8;i++)part(shield,'gem',gold,0,0,.094,.03,i%2?.17:.247,.018,i*PI/4)
    part(shield,'gem','!#95efff',0,0,.118,.063,.086,.027)
  }
  if(role===1){
    part(body,'shell',slate,0,1.18,.01,.368,.54,.357,-.1)
    part(body,'cone',slate,.052,1.401,0,.201,.62,.211,-.25)
    part(body,'round',gold,0,1.206,0,.202,.037,.212,-.1)
    part(weapon,'ring',gold,0,-1.529,0,.194,.245,.211)
    part(weapon,'gem','!#98deff',0,-1.529,0,.074,.136,.074)
  }
  if(role===2){
    elbows[0].add(weapon.clone())
    part(body,'bead',ink,0,.855,-.113,.156,.084,.108)
  }
  if(role===3){
    part(arms[0],'ring',wood,0,-.65,0,.32,.8,.6,0,0,1.57)
    part(body,'taper',hide,-.291,.408,.294,.107,.775,.116,.38)
    for(let i=0;i<5;i++)part(body,'gem',0xe4ca96,-.436+i*.035,.85,.3,.023,.165,.03,.38)
  }
  g.userData={body,arms,legs,cloth,edge,knees,elbows}
  return g
}
function gait(g,t,swing,attack=0,ride=0){
let {body,arms,legs,cloth}=g.userData
body.position.y=.96+.013*sin(clock*2.4)+abs(sin(t))*.065*swing
body.rotation.y=-attack*.93;cloth.rotation.x=-.24-.4*swing+.057*sin(clock*4);cloth.rotation.z=.065*sin(clock*3.1)+swing*.095*sin(t*.48)
arms.forEach((arm,i)=>{
let n=(i?1:-1)*sin(t)*swing
let leap=g===hero?clamp(alt*1.6,0,1):0
g.userData.knees[i].rotation.x=-.08-.82*max(0,(i?1:-1)*cos(t))*swing-.71*leap-.66*ride
g.userData.elbows[i].rotation.x=.19+.42*swing+.39*attack
arm.rotation.x=-n*.49+(i?attack*2.1:0)+ride*.8
arm.rotation.z=(i?1:-1)*(.15+attack*.73)
legs[i].rotation.x=n*.67+ride*.59+leap*(i?.24:.82)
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
// Swept, tapering horns with a ridged keratin surface.
function horn(side){
  const curve=new T.CatmullRomCurve3([V(),V(side*.26,.23,.04),V(side*.38,.54,.2),V(side*.31,.89,.13),V(side*.21,1,-.09)])
  const geo=new T.TubeGeometry(curve,24,.19,9,false),pos=geo.attributes.position
  for(let j=0;j<=24;j++){
    const center=curve.getPointAt(j/24)
    for(let i=0;i<10;i++){
      const k=j*10+i,point=V().fromBufferAttribute(pos,k)
      point.sub(center).multiplyScalar((1-j/25)*(j%2?.89:1)).add(center)
      pos.setXYZ(k,point.x,point.y,point.z)
    }
  }
  geo.computeVertexNormals()
  return geo
}
geos.leftHorn=horn(-1)
geos.rightHorn=horn(1)
function regalia(g,id,c,hide){
  const halo=group(g,0,1.45,.78),fists=[]
  for(const a of [-1,1]){
    part(g,a<0?'leftHorn':'rightHorn',gold,a*.31,2.28,-.095,1+.053*id)
    part(g,'shell',hide,a*.193,2.136,-.457,.265,.61,.149,a*.31)
    part(g,'gem','!#ffad51',a*.19,2.015,-.586,.133,.036,.044,a*.32)
    for(let i=0;i<5;i++){
      part(g,'shell',i%2?hide:0x45536a,a*(.563-i*.056),1.42-i*.165,-.27,.345,1.13,.31,-a*.42)
      part(g,'gem',gold,a*(.563-i*.056),1.39-i*.165,-.576,.038,.153,.038,-a*.42)
    }
    const fist=group(g,a*.983,1.59)
    fists.push(fist)
    part(fist,'boot',hide,a*.19,-.13,-.11,3.33,2.83,3.43,-a*.22)
    for(let i=0;i<3;i++){
      part(fist,'shell',i===1?gold:hide,a*.065,-.18+i*.168,-.012,.606-.08*i,1.47,.593-i*.08,-a*.26)
      part(fist,'lock',gold,a*(.14+i*.155),-1.04,-.38,.088,1.31,.112,0,.29)
    }
  }
  for(let j=0;j<12;j++){
    let a=j*PI/6
    part(halo,'gem',j%2?c:glow,sin(a)*1.87,cos(a)*1.87,0,.073,.273,.061,-a)
  }
  const core=part(g,'bead','!#c6ffff',0,1.37,-.702,.11,.207,.081)
  g.userData={halo,fists,core}
}
function animateWarden(e,rage){
  const {halo,fists,core}=e.g.userData
  const wind=clamp(e.wind/.43,0,1)
  halo.rotation.z=clock*.28
  halo.scale.lerp(V(1,1,1).multiplyScalar(rage?1.29:1),.13)
  core.scale.setScalar((rage?.21:.134)+.027*sin(clock*7)+.073*wind)
  fists.forEach((arm,i)=>arm.rotation.x=wind*1.55+.17*sin(clock*2.8+i*PI)+e.recoil*1.6)
}
function warden(id:number,boss:boolean){
let g=group(),c=sites[id][3],hide=[0x40324d,0x20433c,0x375484,0x462338,0x465293,0x934c34,0x30204e][id]
part(g,boss?'bead':'rock',hide,0,1.28,0,.89,.96,.56)
part(g,boss?'bead':'rock',hide,0,2,-.12,.51,.55,.47)
part(g,'gem',c,0,1.37,-.55,.252,.51,.16)
part(g,'ring',gold,0,1.37,-.55,.48,.48,.5)
for(let a of [-1,1]){
part(g,'gem',glow,a*.2,2,-.537,.16,.043,.04,a*.26)
part(g,'gem',c,a*.45,2.46,0,.18,.64,.19,-a*.4)
part(g,'rock',hide,.46*a,.45,0,.34,.61,.39)
if(!boss){part(g,'rock',hide,a*.96,1.59,0,.54,.5,.51)
part(g,'rock',hide,a*1.23,.95,-.19,.37,.69,.46,.22*a)
part(g,'round',gold,a*1.24,.72,-.17,.417,.15,.463,.22*a)}
for(let i=0;i<3;i++)part(g,'gem',c,a*(.8+i*.24),2.16-i*.15,.04,.18,.52,.21,-a*(i*.38+.2))
if(boss)for(let j=0;j<id+1;j++)part(g,'gem',c,a*(.5+j*.31),2.21-j*.21,.53,.36,1.6,.28,-a*(.2+j*.24))}
if(boss)part(g,'ring','!#ffd779',0,1.94,.87,1.65,1.65,1.2)
if(boss){mantle(g,id,c);regalia(g,id,c,hide)}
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
  const geo=new T.PlaneGeometry(1,1,48,64),pos=geo.attributes.position,colors=[]
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)*2,t=.5-pos.getY(i),a=abs(u)
    const fold=cos(PI*u*5+.64*sin(6*t))
    pos.setXYZ(i,u*(.265+.176*t),-t*(1.09+.167*(1-a)),.051+.031*fold+.075*t*t-.035*u*u)
    const v=.8+.16*fold
    colors.push(v,v,v)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}
