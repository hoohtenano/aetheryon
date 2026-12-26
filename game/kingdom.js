const gold=0xfbbd4d,stone=0xede0c2,slate=0x293e69,wood=0x693636,red=0xb72336,ink=0x20213e,glow='!#fff69a'
const walls=[]
function wall(x,z,w,d,h){walls.push({x,z,w:w/2+.33,d:d/2+.33,h})}
function flag(g,x,y,z,s){
part(g,'round',gold,x,y,z,.045*s,3*s,.045*s)
part(g,'gem',gold,x,y+1.6*s,z,.135*s,.31*s,.135*s)
part(g,'box',red,x+.83*s,y+.82*s,z,1.7*s,.82*s,.07*s,.12)
part(g,'gem',gold,x+.62*s,y+.8*s,z+.05*s,.22*s,.32*s,.06*s)}
function lancet(parent,x,y,z,r){
  const g=group(parent,x,y,z)
  g.scale.setScalar(r)
  for(const side of [-1,1]){
    part(g,'taper',stone,side*.52,-.64,0,.081,1.34,.081)
    part(g,'round',gold,side*.52,0,0,.117,.098,.118)
    for(let j=0;j<6;j++){
      const a=(j+.5)*.19
      part(g,'box',j===5?gold:stone,side*(.92*cos(a)-.4),.92*sin(a),0,.137,.195,.174,side*a)
    }
  }
  part(g,'gem',gold,0,.9,0,.094,.19,.1)
}
function spire(x,z,h,r){
let g=group(land,x,1,z)
wall(x,z,1.7*r,1.7*r,h)
part(g,'round',stone,0,h/2,0,r,h,r)
for(let y of [.5,h*.56,h-.5,h])part(g,'round',0xbf9774,0,y,0,r*1.16,.35,r*1.16)
for(let i=0;i<10;i++){
let b=group(g);b.rotation.y=i*.6283
lancet(b,0,h*.844,r+.103,.59)
part(b,'box',slate,0,h*.76,r,.49,h*.22,.13)
part(b,'box',glow,0,h*.76,r+.08,.13,h*.16,.05)
part(b,'box',stone,0,h+.24,r,.65,.7,.45)}
for(let i=0;i<3;i++){
let s=r*(1.45-i*.35)
part(g,'cone',i===0?slate:0x28548a,0,h+r*(1.5+i*.75),0,s,r*2.9,s)
part(g,'round',gold,0,h+r*(.06+i*.75),0,s,.14,s)}
flag(g,0,h+r*3.23,0,r*.79)}
for(let i=-2;i<=2;i++){
spire(i*4.3,-21+abs(i)*2,29-abs(i)*6,3.1-abs(i)*.42)
spire(i*6+2,-28,18+rand(9),2)}
for(let sign of [-1,1]){
part(land,'box',stone,sign*10,5,-12,14,9,3);wall(sign*10,-12,14,3,10)
for(let i=0;i<9;i++)part(land,'box',stone,sign*(3+i*1.6),10,-12,.96,1,3)
spire(sign*4,-10,12,2.25);spire(sign*16,-12,10,2)
spire(sign*10,20,7,1.75)
for(let i=0;i<6;i++)part(land,'box',0xb5a694,sign*(4+i*2.1),2.4,21,2.1,3,1.3)
wall(sign*9,21,12,1.3,4)}
lancet(land,0,5.52,-9.32,3.43)
for(const a of [-1,1]){
  for(let j=0;j<4;j++){
    const x=a*(5.1+2.72*j)
    part(land,'taper',stone,x,5,-10.22,.38,8,.39)
    part(land,'round',gold,x,8.76,-10.22,.41,.26,.42)
    part(land,'box',red,x,6.4,-9.825,1.04,4.31,.09)
    part(land,'gem',gold,x,6.6,-9.75,.32,1.17,.06)
  }
}
part(land,'box',stone,0,9,-11,6,4,3)
function house(x,z,s,rot=0){
let g=group(land,x,height(x,z)-.22,z);g.scale.setScalar(s);g.rotation.y=rot
wall(x,z,5*s,5*s,7*s)
part(g,'box',0xffda99,0,2.28,0,5,4.7,5)
for(let y of [.45,2.65,4.55])part(g,'box',wood,0,y,0,5.32,.22,5.32)
for(let i=0;i<4;i++){
let b=group(g);b.rotation.y=i*PI/2
for(let dx of [-2.42,-.75,.75,2.42])part(b,'box',wood,dx,2.4,2.53,.17,4.6,.16)
for(let dx of [-1.55,0,1.55]){
part(b,'box',wood,dx,3.57,2.55,.86,1.26,.12)
part(b,'box',glow,dx,3.57,2.63,.56,.99,.08)
part(b,'box',wood,dx,3.57,2.71,.08,1,.09)}
lancet(b,0,2.03,2.676,1.29)
for(let side of [-1,1]){
  part(b,'box',wood,side*1.58,1.46,2.557,.138,2.44,.154,side*.58)
  part(b,'box',wood,side*1.58,3.13,2.94,1.46,.082,.84)
  part(b,'box',wood,side*1.58,3.62,3.32,1.49,.071,.072)
  for(let j=-2;j<3;j++)part(b,'box',wood,side*1.58+j*.306,3.39,3.32,.059,.49,.059)
}
part(b,'box',wood,0,1.3,2.54,1.28,2.42,.15)}
let roof=rand()>.52?0xb8492d:slate
for(let a of [-1,1]){
for(let j=0;j<11;j++)part(g,'box',roof,a*(.16+.29*j),7.098-j*.254,0,.52,.094,6.08,-a*.59)
part(g,'box',roof,1.55*a,5.58,0,4.35,.31,6,-a*.72)
for(let i=-3;i<=3;i++)part(g,'box',wood,1.55*a,5.63,i,4.46,.18,.12,-a*.72)}
part(g,'leaf',stone,0,5.68,0,3.52,3.08,3.52,0,0,.785)
part(g,'box',wood,0,7.04,0,.32,.3,6.3)
part(g,'box',0xab745e,1.74,6.1,-1,.69,2.2,.78)}
for(let a of [-1,1]){
for(let z of [-5,2,14])house(a*9,z,1.08,-a*PI/2)
for(let z of [-20,-10,0,15,24])house(a*(21+rand(5)),z,1+rand(.4))
for(let i=0;i<3;i++)house(81+i*7,77,.85)
let g=group(land,a*4.9,1,9);g.rotation.y=-a*PI/2
part(g,'box',wood,0,.55,0,4,1,1.32)
for(let x of [-1.9,1.9])part(g,'round',wood,x,1.4,0,.08,2.8,.08)
for(let i=-4;i<=4;i++){
let c=i%2?stone:a==1?0x167681:red
part(g,'box',c,i*.51,2.77,0,.51,.12,2.7,0,.26)
part(g,'taper',c,i*.51,2.27,1.3,.29,.39,.16)
for(let j=0;j<3;j++)part(g,'rock',[red,gold,0x8cce38][j],i*.43,1.15,j*.32-.31,.18)}}
part(land,'box',0xb29976,0,.81,34,7,.94,18)
for(let a of [-1,1])for(let i=0;i<=6;i++){
let z=25+i*3
part(land,'box',stone,3.25*a,.59,z,.69,3,.73)
if(i<6)part(land,'box',wood,3.25*a,1.72,z+1.5,.23,.23,3)
if(i%3==0)flag(land,a*3.25,3.21,z,1)}
for(let i=0;i<92;i++){
let a=rand(6.28),x=sin(a)*(141+rand(56)),z=cos(a)*(157+rand(48)),s=24+rand(52)
for(let j=0;j<3;j++)part(land,'cone',[0x465777,0x8997ba,0xfffaff][j],x,s*(.45+j*.139),z,43-j*12,s*(1-j*.28),45-j*12,.12,0,a)}
for(let i=0;i<36;i++){
rand(350);rand(53);rand(80)
for(let j=0;j<6;j++){rand(28);rand(4);rand(4)}}
const falls=[]
function cascade(x,y,z,w){
part(land,'box',0x48dbea,x,y/2,z,w,y,.58)
for(let i=0;i<w*4;i++){
let m=part(scene,'box',i%2?'!#95fbff':'!#ddffff',x+rand(w)-w/2,rand(y),z+.37,.05+rand(.18),rand(y*.25),.1)
falls.push([m,y])
part(land,'rock',0xd7ffff,x+rand(w*1.5)-w*.75,.4,z+rand(2),1,rand(1.8),1)}}
for(let i=0;i<17;i++){
let x=-61+i*1.8,h=16+rand(9)
part(land,'round',0x4e5667,x,h*.5,29,3,h,3)
part(land,'round',0x73a741,x,h,29,3,.68,3)
wall(x,29,4,5,h)}
cascade(-39,20,32.1,9);cascade(-48,22,32.2,3)
for(let [x,y,z,r] of [[-28,26,-6,6],[33,26,4,7],[47,37,-17,4],[-48,37,-33,5],[85,36,2,7]]){
part(land,'cone',0x49516c,x,y-r*.75,z,r,r*1.6,r,PI)
part(land,'rock',0x75b953,x,y,z,r*1.07,r*.25,r)
for(let j=0;j<7;j++)part(land,'gem',0x4b5170,x+rand(r*2)-r,y-rand(r*2.5),z+rand(r),.4,1.45,.55)
for(let a of [-1,1])part(land,'round',stone,x+a*r*.38,y+.55*r,z,.69,.92*r,.69)
part(land,'box',stone,x,y+r,z,r,.88,2)
crystal(land,x,y+r,z,2,0x6cfaff)
part(land,'ring','!#ffd580',x,y+r*.62,z,r*.82,r*.82,.72)
if(r>=6)cascade(x,y,z+r,2.8)}
for(let i=0;i<570;i++){
let x=rand(210)-105,z=rand(176)-88,id=zone(x,z)
if(abs(x-road(z))<6||abs(x)<13&&z>42||abs(z-8)<4||abs(z+65)<4||abs(abs(x)-62)<5||abs(x)<28&&z<45||abs(z-34)<7||sites.some(([,a,b])=>hypot(x-a,z-b)<12))continue
let s=3+rand(7)
if([3,5,6].includes(id))crystal(land,x,height(x,z)-1,z,s*.6,sites[id][3])
else if(rand()<.27&&id!=2)crown(x,z,s,id==0||id==4)
else pine(x,z,s)}
for(let a of [-1,1]){crown(a*13,58,9,true);pine(a*11,55,5);pine(a*13,56,9);flag(land,a*11, height(a*11,58)+2,58,1.25)}
for(let i=0;i<11800;i++){
let x=rand(190)-95,z=rand(185)-100
if(i<2400){x=rand(30)-15;z=45+rand(31)}
if(abs(z-8)<2||abs(x)<19&&z<23&&z>-25||abs(z-34)<6||abs(x-road(z))<2.45||hypot(x+5,z-61)<1.8||abs(abs(x)-62)<2)continue
let y=height(x,z),s=rand(.47)+.1,id=zone(x,z)
if(rand()<.09)part(land,'rock',0x817b73,x,y-.12,z,s*1.3,s,s)
else if(id<2||id==4){
part(land,'leaf',rand()<.46?0xb9d945:0x639b28,x,y+.12,z,.14,s*1.42,.11,.28)
if(rand()<.24)part(land,'rock',[0xffbf19,0xfffcce,0xed81db,0x9967ff][floor(rand(4))],x,y+.33,z,.11,.12,.11)}}
for(let [i,[name,x,z,c]] of sites.entries()){
if(!i)continue
let g=group(land,x,height(x,z),z-6)
for(let j=-3;j<=3;j++){
let a=j*.66
part(g,'taper',i==6?ink:stone,sin(a)*10,3.5,-cos(a)*9,1.3,7,1.3)
part(g,'round',gold,sin(a)*10,7,-cos(a)*9,1.48,.55,1.48)}
part(g,'ring',gold,0,6,-7,5,5,4)
crystal(g,0,2,-7,4,c)
if(i===5)for(let j=0;j<17;j++)part(g,'box',0xe6a757,20,j,-18,26-j*1.5,1,26-j*1.5)
if(i===3)for(let j=0;j<45;j++){const dx=sin(j*.24)*3+11;part(g,"rock","!#ff5920",dx,height(x+dx,z+j-28)-height(x,z)+.14,j-22,2,.23,2)}
}
batch()
const birds=[]
for(let i=0;i<9;i++){
let g=group()
for(let a of [-1,1])part(g,'leaf',ink,a*.47,0,0,.12,1.08,.24,a*1.14)
birds.push(g)}
const sparks=new T.BufferGeometry()
let dust=[]
for(let i=0;i<500;i++)dust.push(rand(40)-20,rand(14)-4,rand(40)-20)
sparks.setAttribute('position',new T.Float32BufferAttribute(dust,3))
const pollen=new T.Points(sparks,new T.PointsMaterial({color:0xffeda4,size:.064}))
scene.add(pollen)
// Raised causeway to the star shrine and a roofless sanctuary in the dunes.
for(let i=0;i<15;i++){
  let x=35+i*2
  for(let z of [5,11]){
    let y=ground(x,z)
    part(land,'round',stone,x,y+.52,z,.22,1.19,.22)
    part(land,'gem',glow,x,y+1.27,z,.23,.38,.23)
    if(i<14)part(land,'box',gold,x+1,y+.84,z,2.35,.09,.13,Math.atan((ground(x+2,z)-y)/2))
  }
}
for(let i=-5;i<=5;i++){
  for(let a of [-1,1]){
    let x=70+a*13,z=69+i*2.6
    if(i!==0)part(land,'box',0xce8747,x,1.9,z,1.8,4+rand(2),2.5)
    if(abs(i)>1)part(land,'box',0xe3a456,70+i*2.6,1.9,69+a*13,2.5,5,1.8)
  }
}
for(let a of [-1,1])for(let x of [-1,1]){
  let g=group(land,70+x*12,0,69+a*12)
  part(g,'taper',0x67313b,0,4.5,0,2,10,2)
  crystal(g,0,9,0,1.7,gold)
}
batch()
