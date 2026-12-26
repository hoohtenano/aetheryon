// Boom length reacts immediately to obstruction, recovering more slowly than the orbit.
const rig={yaw:angle,tilt:pitch,reach:zoom,space:zoom,blend:0,root:V(),view:-.072}
let manualUntil=0
function resetView(){
  angle=manualUntil=shake=0
  aim=focus=null
  tick=0
  Object.assign(rig,{yaw:angle,tilt:pitch,reach:zoom,space:zoom,blend:0,view:.018-pitch})
  rig.root.set(p.x,ground(p.x,p.z),p.z)
}
const ease=(frequency,dt)=>1-Math.exp(-frequency*dt)
const wrapAngle=a=>Math.atan2(sin(a),cos(a))
const treesByCell=new Map()
function cellKey(x,z){return floor(x/12)*128+floor(z/12)}
for(const tree of forest){
  let key=cellKey(tree.x,tree.z)
  if(!treesByCell.has(key))treesByCell.set(key,[])
  treesByCell.get(key).push(tree)
}
function clearBoom(start,end){
  const axis=end.clone().sub(start),len=axis.length()
  const pt=V()
  let free=len
  for(let t=.18;t<len;t+=.14){
    pt.copy(start).addScaledVector(axis,t/len)
    if(pt.y<ground(pt.x,pt.z)+.24||blocked(pt.x,pt.z,pt.y)){
      free=max(.18,t-.16)
      break
    }
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const grove=treesByCell.get(cellKey(start.x+i*12,start.z+j*12))
    if(!grove)continue
    for(const tree of grove){
      const dx=tree.x-start.x,dz=tree.z-start.z
      const t=clamp((dx*axis.x+dz*axis.z)/max(.001,axis.x**2+axis.z**2),0,1)
      const level=(start.y+axis.y*t-tree.base)/tree.s
      if(level<0||level>1.13)continue
      const radius=.19+tree.s*(level<.23?.08:.29-.17*level)
      const side2=(dx-axis.x*t)**2+(dz-axis.z*t)**2
      if(side2<radius**2&&dx*dx+dz*dz>radius**2)
        free=min(free,max(.45,len*t-Math.sqrt(radius**2-side2)))
    }
  }
  return free/len
}
function followHero(dt,boss){
  let target=aim?.hp>0&&distance(aim)<18?aim:boss&&distance(boss)<13&&p.story?boss:null
  const tight=target&&clock>manualUntil&&!ride
  rig.blend+=((tight?1:0)-rig.blend)*ease(6,dt)
  const fight=rig.blend
  let desired=angle
  if(tight){
    const direction=Math.atan2(p.x-target.x,p.z-target.z)
    desired+=wrapAngle(direction+.33-angle)*fight
  }
  rig.yaw+=wrapAngle(desired-rig.yaw)*ease(15,dt)
  rig.tilt+=(pitch-rig.tilt)*ease(13,dt)
  hero.scale.setScalar(.925)
  const focus=hero.position
  if(rig.root.distanceTo(focus)>3)rig.root.copy(focus)
  rig.root.lerp(focus,ease(23,dt))
  const moving=keys.has('w')||keys.has('s')||keys.has('a')||keys.has('d')
  const desiredReach=zoom+(moving?.25:0)*(1-fight)+ride*.45-min(.51,zoom-3.8)*fight
  rig.reach+=(desiredReach-rig.reach)*ease(6,dt)
  const y=rig.yaw,r=rig.reach,tilt=rig.tilt
  const shoulder=.52+.06*fight
  const pivot=rig.root.clone().add(V(0,1.47+ride*.29,0))
  const desiredEye=pivot.clone().add(V(sin(y)*cos(tilt)*r+cos(y)*shoulder,
    sin(tilt)*r,-sin(y)*shoulder+cos(y)*cos(tilt)*r))
  const limit=clearBoom(pivot,desiredEye)*r
  rig.space=min(limit,rig.space+(r-rig.space)*ease(5,dt))
  hero.visible=rig.space>1.02
  if(!hero.visible)mount.visible=false
  camera.position.copy(pivot).lerp(desiredEye,rig.space/r)
  camera.position.x+=sin(clock*96)*shake
  camera.position.y+=sin(clock*117)*shake*.47
  shake*=Math.exp(-14*dt)
  let elevation=.018-tilt-.05*ride
  if(tight){
    const delta=target.g.position.y+(target.boss?3.55:1.18)-camera.position.y
    const framed=Math.atan2(delta,distance(target)+rig.space)
    elevation+=(clamp(framed,-.23,target.boss?.006:.02)-elevation)*fight*.83
  }
  rig.view+=(elevation-rig.view)*ease(13,dt)
  camera.rotation.set(rig.view,y-.115,0,'YXZ')
  camera.fov=63+fight*(target?.boss?6.4:1.7)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

// A tileable four-octave noise field shared by clouds, the river and ground.
function weatherField(){
  const w=256,rgba=new Uint8Array(w*w*4)
  let state=183
  for(let channel=0;channel<4;channel++){
    const size=[8,16,32,128][channel]
    const noise=Array.from({length:size*size},()=>((state=state*16807%2147483647)/2147483647))
    const smooth=t=>t*t*(3-2*t)
    const lookup=(i,j)=>noise[(j%size)*size+(i%size)]
    for(let y=0;y<w;y++)for(let x=0;x<w;x++){
      const u=x*size/w,v=y*size/w,i=floor(u),j=floor(v),a=smooth(u-i),b=smooth(v-j)
      let val=(1-b)*(lookup(i,j)*(1-a)+lookup(i+1,j)*a)+b*(lookup(i,j+1)*(1-a)+lookup(i+1,j+1)*a)
      rgba[4*(x+w*y)+channel]=floor(val*255)
    }
  }
  let tex=new T.DataTexture(rgba,w,w)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}
const field=weatherField()
const skyU=sky.material.uniforms
Object.assign(skyU,{
  air:{value:new T.Color()}, zenith:{value:new T.Color()},
  cloudField:{value:field}, time:windTime,smog:{value:0}
})
sky.material.fragmentShader=`
uniform sampler2D cloudField;
uniform vec3 air,zenith;
uniform float time,day,smog;
varying vec3 v;
float bank(vec2 uv){
  vec4 n=texture2D(cloudField,uv);
  return dot(n,vec4(.49,.30,.16,.05));
}
void main(){
  vec3 d=normalize(v);
  float h=max(.0,d.y);
  float s=length(d-normalize(vec3(-.49,.38,-1.)));
  vec3 haze=mix(air,zenith,1.-exp(-h*4.2));
  vec2 plane=d.xz/(h+.045)*.17+vec2(time*.0018,0.);
  float n=bank(plane)*.81+bank(plane*2.96)*.19;
  float clouds=smoothstep(.49,.59,n)*smoothstep(.01,.15,h);
  float edge=smoothstep(.49,.60,n)-smoothstep(.55,.68,n);
  vec3 cloud=mix(air*.83,vec3(1.,.99,.94),.35+edge*.68);
  vec3 c=mix(haze,cloud,clouds*(1.-smog*.50));
  c+=vec3(1.,.65,.26)*(.034/(s+.02)+1.-smoothstep(.036,.039,s));
  c=mix(vec3(.035,.06,.18)+.11*c,c,day);
  gl_FragColor=vec4(c,1.);
}`
const moods=[
  [0xffe6af,0xd1e5ff,0x9886ad,0xffecd6,0x92b6ed,0x1165ac,.0066,2.53,1.49],
  [0xffedaa,0xaffffa,0x6e70a3,0xc3f7d5,0x59b6b0,0x1f6ca8,.0125,2.32,1.31],
  [0xfff3e0,0xbddfff,0x849aca,0xd4f4ff,0x659ed2,0x224996,.009,2.07,1.32],
  [0xff782f,0xffb488,0x632951,0xff8e50,0xbb5553,0x291934,.015,2.5,.96],
  [0xffe7ae,0xb9f7ff,0xa695c1,0xffe7ff,0x9fbbef,0x5537bc,.006,2.5,1.6],
  [0xffc665,0xfff0cf,0xae7271,0xffd395,0xffb37a,0x247dc5,.009,2.5,1.48],
  [0xc490ff,0x8c98ff,0x563174,0xbd68cc,0x7654bb,0x191632,.017,2.1,1.17]
].map(row=>row.map((v,i)=>i<6?C(v):v))
const rim=new T.DirectionalLight(0xffebbd,.96)
rim.position.set(-4,2,-6)
scene.add(rim)
const haloMap=(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48)
  for(let [x,y] of [[0,1],[.16,.56],[.38,.23],[.63,.06],[1,0]])gradient.addColorStop(x,'rgba(255,255,255,'+y+')')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96)
  return new T.CanvasTexture(canvas)
})()
function aura(parent,x,y,z,color,size,opacity=.5){
  const sprite=new T.Sprite(new T.SpriteMaterial({color,map:haloMap,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.position.set(x,y,z)
  sprite.scale.setScalar(size)
  parent.add(sprite)
  return sprite
}
const effects=group()
for(const [x,y,z] of [[-28,32,-6],[33,33,4],[-48,42,-33],[47,41,-17],[85,43,2]]){
  aura(effects,x,y,z+1,0x72faff,13,.61)
}
for(let [,x,z,c] of sites.slice(1))aura(effects,x,height(x,z)+6,z-12,c,15,.77)
const fogTint=C(0x92b6ed)
let lit=false
function lightRealms(dt){
  let k=lit?ease(2.2,dt):1
  lit=true
  let [key,ambient,bounce,air,haze,high,density,power,fill]=moods[region]
  const day=clamp(.82+.59*cos(clock*.016),.23,1)
  skyU.day.value=day
  skyU.smog.value+=((region===3?1:0)-skyU.smog.value)*k
  skyU.air.value.lerp(air.clone().convertLinearToSRGB(),k)
  skyU.zenith.value.lerp(high.clone().convertLinearToSRGB(),k)
  sun.target.position.copy(hero.position)
  const sunset=1-abs(day-.57)*2.4
  const warmth=clamp(sunset,0,1)
  scene.environmentIntensity=.18+.29*day
  sun.position.copy(hero.position).add(V(-48,47-28*warmth,19))
  key=key.clone().lerp(C(0xff8647),warmth*.75)
  skyU.air.value.lerp(C(0xffab75).convertLinearToSRGB(),warmth*k*.72)
  sun.color.lerp(key,k);sun.intensity+=(power*day-sun.intensity)*k
  hemi.color.lerp(ambient,k);hemi.groundColor.lerp(bounce,k)
  hemi.intensity+=(fill*(day*.76+.24)-hemi.intensity)*k
  rim.color.lerp(key,k);rim.intensity=day*.94
  scene.fog.density+=(density-scene.fog.density)*k
  fogTint.lerp(haze,k)
  scene.fog.color.copy(fogTint).multiplyScalar(day)
  effects.visible=settings[5]>0
  const shaft=V(-49,38,-100).add(camera.position).project(camera)
  const light=$('sunlight')
  light.style.opacity=settings[5]>0&&shaft.z<1&&abs(shaft.x)<1.5?String(.42*day):'0'
  light.style.backgroundPosition=((1-shaft.x)*50)+'% '+((1+shaft.y)*50)+'%'
}

function addSurface(material,code){
  material.customProgramCacheKey=()=>code
  material.onBeforeCompile=shader=>{
    shader.uniforms.field={value:field}
    shader.uniforms.time=windTime
    shader.vertexShader='varying vec3 terrainPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      terrainPos=(modelMatrix*vec4(transformed,1.)).xyz;
      #include <project_vertex>`)
    shader.fragmentShader='varying vec3 terrainPos; uniform sampler2D field; uniform float time;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)
  }
}
addSurface(terrainMaterial,`
  vec2 loc=terrainPos.xz;
  vec4 detail=texture2D(field,loc*.144);
  vec4 broad=texture2D(field,loc*.033);
  float grassHue=smoothstep(.0,.15,diffuseColor.g-diffuseColor.r);
  diffuseColor.rgb*=.74+.31*broad.g+.13*detail.r+.22*detail.a+.13*(detail.b-.5);
  diffuseColor.rgb+=grassHue*vec3(.12,.062,.018)*(broad.b-.5);
  float snow=smoothstep(.50,.77,diffuseColor.b);
  diffuseColor.rgb+=snow*vec3(.1,.18,.23)*smoothstep(.79,.94,detail.a);
  if(abs(loc.x)<12.&&loc.y>-9.&&loc.y<15.){
    vec2 block=loc*vec2(1.25,2.6);
    block.x+=mod(floor(block.y),2.)*.5;
    vec2 border=abs(fract(block+.03*detail.xy)-.5);
    float grout=smoothstep(.405,.496,max(border.x,border.y));
    diffuseColor.rgb*=1.05-.31*grout;
  }
`)
water.material=water.material.clone()
// Surface slopes are advected independently of the shore colour.
const current=new Uint8Array(128*128*4)
for(let i=0;i<128*128;i++){
  const a=(i%128)*PI/64,b=floor(i/128)*PI/64
  current.set([128+21*cos(4*a+b)+12*sin(a-7*b),128+38*sin(6*b+2*cos(3*a))+17*sin(a-7*b),246,255],4*i)
}
const rippleMap=new T.DataTexture(current,128,128)
rippleMap.wrapS=rippleMap.wrapT=T.RepeatWrapping
rippleMap.magFilter=rippleMap.minFilter=T.LinearFilter
rippleMap.repeat.set(23,5)
rippleMap.needsUpdate=true
water.material.normalMap=rippleMap
water.material.flatShading=false
water.material.envMapIntensity=1.42
const spray=falls.filter((_,i)=>i%3===0).map(([m],i)=>{
  const puff=aura(effects,m.position.x,1,m.position.z+.26,0xc6eeff,3,.29)
  puff.material.blending=T.NormalBlending
  return {puff,anchor:m.position,phase:i*.263}
})
function animateRiver(){
  rippleMap.offset.set(clock*.115%1,clock*.039%1)
  for(const {puff,anchor,phase} of spray){
    const t=(clock*.42+phase)%1
    puff.position.set(anchor.x+sin(phase+clock)*t,.52+2*t,anchor.z+t)
    puff.scale.setScalar(2+4*t)
    puff.material.opacity=.39*sin(t*PI)
  }
}
water.material.roughness=.19
water.material.metalness=.24
addSurface(water.material,`
  vec2 coord=terrainPos.xz;
  vec4 stream=texture2D(field,coord*vec2(.045,.19)-vec2(time*.046,0.));
  float chop=texture2D(field,coord*vec2(.12,.56)+vec2(time*.06,.012)).g;
  float shore=smoothstep(4.9,5.84,abs(coord.y-34.)+stream.g*.6);
  float depth=clamp((6.-abs(coord.y-34.))*.5,0.,1.);
  float fresnel=pow(1.-clamp(normalize(cameraPosition-terrainPos).y,0.,1.),4.);
  float sparkle=smoothstep(.77,.96,.68*chop+.32*stream.g);
  diffuseColor.rgb=mix(vec3(.012,.19,.32),vec3(.055,.77,.73),stream.r*.67+shore*.52);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.109,.176),depth*.44);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.81,.99),.38*fresnel);
  diffuseColor.rgb+=vec3(.72,.92,1.)*(sparkle+shore*stream.b*.68+smoothstep(.72,.92,stream.b)*.24);
`)

// Small, depth-tested pools of soft shade ground feet on the low preset, too.
const contact=new T.InstancedMesh(new T.PlaneGeometry(1,1),
  new T.MeshBasicMaterial({map:haloMap,color:0x110d24,transparent:true,opacity:.82,depthWrite:false}),96)
contact.frustumCulled=false
scene.add(contact)
function footShadows(){
  contact.count=0
  for(const actor of [hero,stable,...allies.map(a=>a.g),...things.map(o=>o.g),...enemies.map(e=>e.g)]){
    if(!actor.visible||distance(actor.position)>25||contact.count>=96)continue
    const {x,z}=actor.position
    const t=new T.Object3D(),s=actor===hero&&mounted?2.8:actor.scale.x*1.96
    t.position.set(x,ground(x,z)+.052,z)
    t.scale.set(s,s*.93,1)
    t.rotation.set(-PI/2-Math.atan(ground(x,z+.5)-ground(x,z-.5)),0,Math.atan(ground(x+.5,z)-ground(x-.5)),'ZXY')
    t.updateMatrix();contact.setMatrixAt(contact.count++,t.matrix)
  }
  contact.instanceMatrix.needsUpdate=true
}

const fireLight=new T.PointLight(0xff6a1e,0,20,1.5)
scene.add(fireLight)
const smoke=[]
for(let j=0;j<14;j++){
  let plume=aura(scene,71,1,-64,0x322536,10,.36)
  plume.material.blending=T.NormalBlending
  smoke.push(plume)
}
function volcanicAir(){
  const active=region===3&&settings[5]>0
  fireLight.visible=active
  fireLight.position.set(71+sin(p.z*.24)*3,2.6,p.z)
  fireLight.intensity=27+6*sin(clock*5)
  smoke.forEach((sprite,i)=>{
    sprite.visible=active
    if(!active)return
    const y=(clock*1.9+i*5.23)%12
    sprite.position.set(71+3*sin(i*.7)+y*.21,1+y,-83+i*3)
    sprite.scale.setScalar(y*.74+3)
    sprite.material.opacity=.48*sin(PI*y/12)
  })
}

// Project telegraphs onto sampled terrain, keeping the lethal edge visible on slopes.
function dangerZone(enemy,radius){
  const segments=64
  if(!enemy.warning){
    const indices=[],alpha=[],geo=new T.BufferGeometry()
    for(let i=0;i<=segments;i++){
      const n=i*4
      alpha.push(.08,.12,.32,.96)
      if(i)for(let j=0;j<3;j++)indices.push(n+j-4,n+j,n+j+1,n+j-4,n+j+1,n+j-3)
    }
    geo.setIndex(indices)
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array((segments+1)*12),3))
    geo.setAttribute('density',new T.Float32BufferAttribute(alpha,1))
    const mat=new T.ShaderMaterial({
      transparent:true,side:T.DoubleSide,depthWrite:false,
      uniforms:{t:windTime},
      vertexShader:`
      attribute float density;
      varying float intensity;
      void main(){
        intensity=density;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`
      varying float intensity;
      uniform float t;
      void main(){
        gl_FragColor=vec4(1.,.09+intensity*.28,.055,intensity*(.88+.12*sin(t*12.)));
      }`
    })
    enemy.warning=new T.Mesh(geo,mat)
    enemy.warning.frustumCulled=false
    scene.add(enemy.warning)
  }
  enemy.warning.visible=true
  const pos=enemy.warning.geometry.attributes.position
  for(let i=0;i<=segments;i++){
    const a=i*PI*2/segments
    for(let j=0;j<4;j++){
      let d=j===0?0:j===1?radius*.64:j===2?radius-.21:radius
      let x=enemy.x+sin(a)*d,z=enemy.z+cos(a)*d
      pos.setXYZ(i*4+j,x,ground(x,z)+.13,z)
    }
  }
  pos.needsUpdate=true
}
const flashPool=[]
function impact(e,critical){
  let light=flashPool.find(o=>o.life<=0)
  if(!light){
    if(flashPool.length>=8)return
    light={sprite:aura(scene,0,0,0,0xffc860,5),life:0}
    flashPool.push(light)
  }
  const v=hero.position.clone().sub(e.g.position).normalize()
  light.sprite.position.copy(e.g.position).addScaledVector(v,e.boss?1.7:.54)
  light.sprite.position.y+=e.boss?3.17:1.04
  light.sprite.material.color.set(critical?0xffbf39:0x7eeaff)
  light.life=.38
  light.sprite.visible=true
  e.recoil=.26
}
const pulse=new T.Mesh(new T.RingGeometry(.91,1,64),new T.MeshBasicMaterial({
  transparent:true,opacity:.65,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false
}))
scene.add(pulse)
pulse.rotation.x=-PI*.5
const trailLight=aura(scene,0,0,0,0xffbb44,4)
const sparksMesh=new T.InstancedMesh(geos.gem,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),512)
sparksMesh.frustumCulled=false
scene.add(sparksMesh)
function feedback(dt){
  pulse.visible=trailLight.visible=attackTime>0
  if(pulse.visible){
    const s=1-attackTime/.4
    pulse.position.copy(hero.position)
    pulse.position.y+=.13+.25*s
    pulse.scale.setScalar(.82+3*s)
    pulse.material.opacity=.77*(1-s)
    pulse.material.color.copy(arcs[0].material.color)
    trailLight.material.color.copy(pulse.material.color)
    trailLight.position.copy(hero.position).add(V(-sin(hero.rotation.y),1,-cos(hero.rotation.y)))
    trailLight.material.opacity=.43*(1-s)
  }
  for(const f of flashPool){
    f.life-=dt
    f.sprite.visible=f.life>0
    if(f.sprite.visible){
      f.sprite.material.opacity=2.92*f.life
      f.sprite.scale.setScalar(6.35-6*f.life)
    }
  }
  sparksMesh.count=0
  for(const f of fx){
    if(f.t<=0)continue
    f.t-=dt
    f.m.position.addScaledVector(f.v,dt)
    f.v.y-=dt*16
    f.m.scale.set(.067,.33,.067).multiplyScalar(max(.005,f.t))
    f.m.rotation.z=-f.v.x*.22
    f.m.rotation.x=f.v.z*.22
    f.m.updateMatrix()
    if(sparksMesh.count>=sparksMesh.instanceMatrix.count)continue
    sparksMesh.setMatrixAt(sparksMesh.count,f.m.matrix)
    sparksMesh.setColorAt(sparksMesh.count++,f.m.material.color)
  }
  sparksMesh.instanceMatrix.needsUpdate=true
  if(sparksMesh.instanceColor)sparksMesh.instanceColor.needsUpdate=true
}

const distantShapes=new Map([
  [geos.spruce,fronds(10,true)],
  [geos.bough,fronds(11)],
  [geos.fern,fronds(5)],
  [geos.crag,geos.rock],
  [geos.round,new T.CylinderGeometry(1,1,1,7)],
  [geos.cone,new T.ConeGeometry(1,1,6)],
  [geos.taper,new T.CylinderGeometry(.65,1,1,6)],
  [geos.rock,geos.pebble],
  [geos.ring,new T.TorusGeometry(1,.05,4,24)]
])
function updateDetail(){
  const scale=[.52,.78,1,1.15][settings[2]]
  for(const b of tiles){
    const center=b.boundingSphere.center.distanceTo(hero.position)
    const edge=center-b.boundingSphere.radius
    const data=b.userData
    b.visible=edge<data.range*scale
    if(data.detail||data.plant){
      const density=[.16,.44,.76,1][settings[3]]
      b.count=floor(b.instanceMatrix.count*density*clamp(1-max(0,edge-8)/31,.16,1))
      b.visible=b.visible&&b.count>0
    }
    if(!b.visible)continue
    if(!data.high){
      data.high=b.geometry
      data.low=distantShapes.get(data.high)||data.high
      data.casts=b.castShadow
    }
    const far=center>scale*(47+b.boundingSphere.radius*.45)
    b.geometry=far?data.low:data.high
    b.castShadow=data.casts&&edge<29
  }
}

const spellLight=new T.PointLight(0xffffff,0,7,2)
scene.add(spellLight)
const filament=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
filament.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(25*3),3))
filament.frustumCulled=false
scene.add(filament)
function spellFx(){
  const strength=attackTime/.4
  spellLight.position.copy(hero.position).add(V(-sin(hero.rotation.y),1.48,-cos(hero.rotation.y)))
  spellLight.color.copy(arcs[0].material.color)
  spellLight.intensity=settings[5]>0?strength*12:0
  filament.visible=!!(attackTime&&aim&&aim.hp>0&&p.role!==0)
  if(!filament.visible)return
  const line=filament.geometry.attributes.position
  const endpoint=aim.g.position.clone()
  endpoint.y+=aim.boss?3.25:1
  for(let i=0;i<25;i++){
    const t=i/24,point=V().lerpVectors(spellLight.position,endpoint,t)
    const amp=sin(t*PI)
    if(p.role===1)point.y+=amp*.34*sin(clock*81+i*19)
    if(p.role===2)point.x+=amp*.56*cos(clock*24+t*11)
    if(p.role===3)point.y+=amp*1.16
    line.setXYZ(i,point.x,point.y,point.z)
  }
  line.needsUpdate=true
  filament.material.color.copy(spellLight.color)
  filament.material.opacity=strength
}
