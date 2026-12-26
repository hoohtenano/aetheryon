// Decorative layers use an independent seed so art edits do not move encounters.
const detailSeed=seed
seed=6159
const vegetation=[]
function meadow(){
  const blade=new T.BufferGeometry()
  blade.setAttribute('position',new T.Float32BufferAttribute([-.065,0,0,.065,0,0,.09,.47,0,-.06,.47,0,.34,1,0],3))
  blade.setAttribute('color',new T.Float32BufferAttribute([.31,.42,.34,.31,.42,.34,.75,.83,.59,.75,.83,.59,1,1,.75],3))
  blade.setIndex([0,1,2,0,2,3,3,2,4])
  blade.computeVertexNormals()
  let material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  material.onBeforeCompile=windShader
  let cells=new Map()
  for(let n=0;n<14600;n++){
    const x=n<680?rand(24)-14:rand(170)-86,z=n<680?50+rand(15):rand(167)-86
    let id=zone(x,z)
    if(id===2||id===5||id===3||id===6||abs(x-road(z))<2.3||abs(z-8)<2.1||abs(z-34)<6||abs(x)<18&&z<23&&z>-19||abs(abs(x)-61)<2||hypot(x+5,z-58)<.88)continue
    let key=floor(x/20)*64+floor(z/20)
    if(!cells.has(key))cells.set(key,[])
    let blades=cells.get(key)
    for(let j=0;j<7;j++){
      let a=rand(6.28),px=x+rand(.65)-.325,pz=z+rand(.65)-.325
      let d=new T.Object3D()
      d.position.set(px,height(px,pz)-.04,pz)
      d.rotation.y=a
      d.scale.set(.49+rand(.48),.17+rand(.37),1)
      d.updateMatrix()
      blades.push([d.matrix,C(id===1?0x7fec89:0xb8d955).multiplyScalar(.6+rand(.73))])
    }
  }
  for(let blades of cells.values()){
    const b=new T.InstancedMesh(blade,material,blades.length)
    blades.forEach(([m,c],i)=>{b.setMatrixAt(i,m);b.setColorAt(i,c)})
    b.computeBoundingSphere()
    b.receiveShadow=true
    b.userData.range=24
    b.userData.detail=true
    tiles.push(b);scene.add(b)
  }
}
meadow()
function flowers(x,z,c){
  const y=height(x,z)
  for(let i=0;i<4;i++){
    let dx=x+rand(.56),dz=z+rand(.48),h=.23+rand(.37)
    part(land,'leaf',0x408344,dx,y+h*.5,dz,.026,h,.025)
    for(let j=0;j<4;j++){
      let a=PI*.5*j
      part(land,'gem',c,dx+.061*cos(a),y+h,dz+.061*sin(a),.063,.044,.064,0,.34,a)
    }
    part(land,'gem',0xffdc6a,dx,y+h+.027,dz,.041,.051,.043)
  }
}
for(let i=0;i<140;i++){
  let x=i<40?rand(13)-10:-76+rand(32),z=i<40?53+rand(11):rand(26)-10
  if(hypot(x+5,z-58)<1.4||abs(x-road(z))<2.65||abs(z-8)<2)continue
  flowers(x,z,[0xffe5ab,0xfa7238,0xff98bc,0x857bff][i%4])
}
for(const {x,z,s,base} of forest){
  const id=zone(x,z)
  for(let j=0;j<6;j++){
    const a=j*2.4+x,r=.66+j*.19
    const px=x+cos(a)*r,pz=z+sin(a)*r
    if(id!==2)part(land,'fern',j%2?0x608437:0x427445,px,height(px,pz)+.13,pz,.51,.63,.49,0,0,a)
    if(j%2===0)part(land,'crag',id===2?0x889db5:0x646550,px,height(px,pz)-.08,pz,.54,.34,.52,0,0,a)
  }
  if(id===2){
    for(let j=0;j<3;j++){
      let w=s*(.278-j*.044)
      part(land,'spruce',0x345570,x,base+s*(.30+j*.16),z,w,s*.45,w)
    }
  }else if(id===1||id===0){
    for(let j=0;j<4;j++){
      let a=j*1.57
      part(land,'rock',[0x245637,0x509142,0x669f32,0x39755c][j],x+cos(a)*s*.14,base+.35,z+sin(a)*s*.14,.56,.43+rand(.42),.59)
      let root=part(land,'taper',0x5a3f38,x+cos(a)*.4,base+.17,z+sin(a)*.4,.14,1.36,.14,1.19,0,-a)
      root.rotation.order='YXZ'
    }
  }
}
for(let n=0;n<155;n++){
  let x=rand(38)-82,z=-78+rand(46)
  if(zone(x,z)!==2||abs(z+65)<3||abs(x+60)<4)continue
  let s=rand(2.9)+.74
  for(let j=-1;j<2;j++)part(land,'gem',j===0?0x71cdff:0xabf5ff,x+j*.53,height(x,z)+s*.42,z,.41,s*(j?.69:1),.47,-j*.43)
}
for(let i=0;i<125;i++){
  let x=i<60?rand(6)-3:rand(120)-60,z=i<60?45+rand(18):8+rand(3)-1.5
  if(i<60)x+=road(z)
  part(land,'rock',0xa27a52,x,height(x,z)+.015,z,.055+rand(.11),.028,.057)
}
for(let i=0;i<100;i++){
  const a=i*2.4,x=sin(a)*144,z=cos(a)*151,h=14+29*abs(cos(6*a))
  part(land,'crag',0x52627a,x,2,z,22,h,24,0,0,a)
  if(h>30)part(land,'crag',0xd2dfed,x+.082*h,h*.79,z,12,h*.29,13,0,0,a)
}
for(let i=0;i<32;i++){
  const x=-61+i*.93,z=30.2+sin(i*2)
  part(land,'crag',0x58646c,x,8,z,2,8+2*cos(i),1.36,0,0,i)
}
batch()
seed=detailSeed

function pennant(parent,x,y,z,size,c){
  let flag=group(parent,x,y,z)
  flag.scale.setScalar(size)
  part(flag,'box',gold,0,.07,0,1.48,.095,.1)
  part(flag,'box',c,0,-.97,0,1.15,2,.065)
  part(flag,'gem',c,0,-1.96,0,.81,.81,.04,0,0,PI*.25)
  for(const side of [-1,1]){
    part(flag,'box',gold,.51*side,-.97,.047,.043,2,.02)
    part(flag,'box',gold,.15*side,-.69,.08,.046,.5,.03,side*.69)
    part(flag,'box',gold,.15*side,-1.06,.08,.046,.5,.03,-side*.69)
  }
  part(flag,'gem',glow,0,-1.05,.08,.072,.58,.025)
}
function lantern(parent,x,y,z,s){
  let g=group(parent,x,y,z);g.scale.setScalar(s)
  part(g,'flare',glow,0,0,0,.23,.53,.23)
  for(let sign of [-1,1]){
    part(g,'box',wood,sign*.172,0,.1,.035,.62,.05)
    part(g,'round',gold,0,sign*.27,0,.26,.08,.26)
  }
  part(g,'cone',slate,0,.42,0,.34,.27,.34)
  part(g,'gem',gold,0,.58,0,.064,.18,.064)
}
function capitalDetails(){
  // Crest of the shattered star above the gate.
  part(land,'box',slate,0,9,-9.4,4.6,3.7,.32)
  for(let i=0;i<12;i++){
    let a=PI*i/6
    part(land,'gem',gold,sin(a)*1.65,9+cos(a)*1.65,-9.1,.17,i%2?.49:.93,.19,-a)
  }
  part(land,'ring',gold,0,9,-9,1.43,1.43,2)
  crystal(land,0,7.79,-8.9,1.23,0x44e4ff)
  for(let side of [-1,1]){
    for(let x of [4,8.4,12.7,16]){
      let y=x===4?7.3:x===16?6.5:5.25
      pennant(land,side*x,y+1.7,x===4?-7.54:-9.53,1.38,x===4?red:0x1a5476)
    }
    for(let i=0;i<3;i++){
      let x=side*(5+i*3),z=-18+i*1.3
      part(land,'taper',stone,x,10,z,1.36,18-i*2,1.3)
      part(land,'cone',0x214f81,x,22-i*1.6,z,1.87,9,1.87)
      part(land,'gem',gold,x,26.4-i*1.6,z,.23,1.46,.23)
    }
    for(let i=0;i<12;i++){
      let x=side*(3.55+i*1.03)
      part(land,'box',stone,x,4.03,21.1,.6,.59,1.5)
      part(land,'box',0x745544,x,3.64,21.04,1.05,.19,1.52)
    }
    for(let z of [25,34,43])lantern(land,side*3.12,2.73,z,.9)
    for(let z of [-5,2,14]){
      const front=group(land,side*6.14,1,z)
      front.rotation.y=-side*PI*.5
      for(let n of [-1,1]){
        part(front,'box',wood,n*1.78,1.41,.06,.13,2.27,.13,-n*.78)
        part(front,'box',wood,n*1.73,3.17,.2,1.28,.13,.56)
        part(front,'box',0x81803e,n*1.73,3.32,.24,1.08,.19,.34)
        lantern(front,n*1.04,2.02,.43,.76)
      }
      for(let j=0;j<4;j++)part(front,'box',0x563239,0,4.94+j*.67,-.53-j*.76,6.45,.09,.11)
    }
    for(let z of [5,12,17]){
      let x=side*5.72
      for(let j=0;j<3;j++){
        let dx=x+side*(j%2)*.6,y=1.38+floor(j/2)*.74
        part(land,'box',0xa3673b,dx,y,z,.67,.69,.67)
        for(let k of [-1,1])part(land,'box',0x5a392d,dx,y,z+.35,.073,.88,.052,k*.785)
      }
    }
    for(let i=0;i<11;i++){
      let x=side*(3.87+i*1.7),z=18.3
      part(land,'box',wood,x,1.48,z,.17,1.24,.17)
      part(land,'box',0xac7844,x,1.73,z,1.72,.12,.14)
    }
    for(let z of [54,49,45]){
      let x=road(z)+side*3.83
      part(land,'taper',wood,x,height(x,z)+.76,z,.146,1.8,.15)
      lantern(land,x,height(x,z)+1.94,z,.87)
    }
  }
  for(let i=-7;i<=7;i++){
    let x=i*.67,y=5.77+x*x*.047
    part(land,'box',wood,x,y,11,.7,.034,.036,.092*x)
    part(land,'leaf',[red,0xffb029,0x147281][(i+9)%3],x,y-.39,11,.31,.8,.07,PI)
  }
}
capitalDetails()
function celestialRuins(){
  for(let [x,y,z,r] of [[-28,26,-6,6],[33,26,4,7],[47,37,-17,4],[-48,37,-33,5],[85,36,2,7]]){
    const g=group(land,x,y,z)
    for(let j=0;j<10;j++){
      const a=j*PI/5,px=cos(a)*r*.77,pz=sin(a)*r*.77
      part(g,'gem',0x364567,px,-r*.28,pz,.84,r*(.54+.23*cos(a*4)),.8)
      part(g,'cone',0x277457,px,r*.25,pz,.78,2.26,.79)
      if(j%2===0)part(g,'gem',0x80efff,px,-r*1.1,pz,.23,1.01,.32)
    }
    for(let s of [-1,1]){
      part(g,'cone',slate,s*r*.38,1.19*r,0,1,r*.43,1)
      part(g,'gem',gold,s*r*.38,1.42*r,0,.13,.85,.12)
    }
    part(g,'ring',gold,0,-r*.38,0,r*.96,r*.96,2,0,1.28,.43)
  }
  for(let i=1;i<sites.length;i++){
    let [,x,z,c]=sites[i],y=height(x,z)
    let ruin=group(land,x,y+6,z-13)
    part(ruin,'ring',c,0,0,0,4.63,4.63,1.25)
    for(let j=0;j<16;j++){
      let a=j*PI/8
      part(ruin,'gem',j%2?gold:c,5.34*sin(a),5.34*cos(a),0,.21,j%2?.45:1,.3,-a)
    }
    for(let j=-3;j<=3;j++){
      let a=j*.66,px=x+sin(a)*10,pz=z-6-cos(a)*9
      for(let h of [1.1,5.9])part(land,'round',0x836048,px,y+h,pz,1.19,.27,1.19)
      part(land,'cone',slate,px,y+8.48,pz,1.62,2.48,1.62)
      part(land,'gem',c,px,y+9.98,pz,.32,.85,.32)
      if(i===1)for(let k=0;k<6;k++)part(land,'rock',0x4c8e3a,px+sin(k),y+6.87-.65*k,pz+cos(k),.67,.86,.65)
    }
  }
}
celestialRuins()
batch()
