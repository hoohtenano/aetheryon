const $=(id:string)=>document.getElementById(id) as any
const scene=new T.Scene(), camera=new T.PerspectiveCamera(64,1,.07,490), renderer=new T.WebGLRenderer({antialias:true,canvas:$('view')})
let quality=2
const settings=Array(6).fill(quality)
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix(); renderer.setPixelRatio([.58,.8,1,1.3][settings[0]]);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=settings[1]>0; if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true}
resize();onresize=resize
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.outputColorSpace=T.SRGBColorSpace
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
// A small panoramic sky card supplies cool reflections and a warm horizon on metal.
const reflection=new Uint8Array(128*64*4)
for(let y=0;y<64;y++)for(let x=0;x<128;x++){
  const f=Math.exp(-((y-35)**2)/52),daylight=y>31?1:.22
  reflection.set([48*daylight+181*f,91*daylight+117*f,153*daylight+54*f,255],4*(x+y*128))
}
scene.environment=new T.DataTexture(reflection,128,64)
scene.environment.mapping=T.EquirectangularReflectionMapping
scene.environment.needsUpdate=true
scene.environmentIntensity=.46
const hemi=new T.HemisphereLight(0xfffaff,0xb6a1bd,1.56),sun=new T.DirectionalLight(0xffe4b5,2)
scene.add(hemi,sun,sun.target)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:145})
sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.025;sun.shadow.bias=-.00018;sun.shadow.radius=2.1
scene.fog=new T.FogExp2(0xccdcf4,.007)
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=(c:any)=>new T.Color(c),{sin,cos,PI,hypot,abs,min,max,floor}=Math,clamp=(v,a,b)=>min(b,max(a,v))
let seed=231
function rand(n=1){seed=seed*16807%2147483647;return n*seed/2147483647}
function group(parent=scene,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const sky=new T.Mesh(new T.SphereGeometry(410,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:1}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day;
void main(){
vec3 d=normalize(v);float h=max(0.,d.y);
float s=distance(d,normalize(vec3(-.47,.34,-1.)));
vec3 c=mix(vec3(1.,.88,.69),vec3(.09,.52,.82),smoothstep(-.08,.36,h));
c=mix(c,vec3(.045,.19,.51),smoothstep(.25,.92,h));
c+=vec3(1.,.67,.29)*(.09/(s+.025)+1.-smoothstep(.046,.05,s));
c=mix(vec3(.055,.08,.22)+.08*c,c,day);
gl_FragColor=vec4(c,1.);}`}))
scene.add(sky)
const geos={rock:new T.DodecahedronGeometry(1),gem:new T.OctahedronGeometry(1),cone:new T.ConeGeometry(1,1,9),box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,12),taper:new T.CylinderGeometry(.65,1,1,10),flare:new T.CylinderGeometry(1,.55,1,10),ring:new T.TorusGeometry(1,.05,6,40),leaf:new T.ConeGeometry(1,1,4)}
geos.pebble=new T.IcosahedronGeometry(1)
const materials=new Map()
function part(g,k,c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0){
if(!materials.has(c))materials.set(c,typeof c==='string'&&c.startsWith('!')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.82}))
let m=new T.Mesh(k==="rock"&&w<.72&&g===land?geos.pebble:geos[k],materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);g.add(m);m.castShadow=m.receiveShadow=true;return m}
const land=group(),tiles=[]
// Generate seamless linear albedo, tangent-space normals and packed AO/roughness/metalness.
const surfaces=new Map(),finished=new Set()
let textureLevel=2
function bake(kind){
  if(surfaces.has(kind))return surfaces.get(kind)
  const n=[64,128,256,512][textureLevel],size=n*n,h=new Float32Array(size)
  const diffuse=new Uint8Array(size*4),normal=new Uint8Array(size*4),orm=new Uint8Array(size*4)
  const metal=kind==='metal',block=kind==='masonry',cloth=kind==='brocade',timber=kind==='oak'
  let state=4242
  for(let i=0;i<size;i++){
    const u=i%n/n,v=floor(i/n)/n
    const grain=(state=state*16807%2147483647)/2147483647
    const wave=sin(PI*2*(u*3+v*4))*.06+cos(PI*2*(u*7-v*2))*.04
    let relief=.63+wave+.24*grain
    if(block){
      const row=floor(v*8),x=(u*4+.5*(row%2))%1,y=v*8%1
      relief*=.43+.57*clamp(min(x,1-x,y*.53,(1-y)*.53)*28+grain*.22,0,1)
      relief+=.055*sin(row*13+floor(u*4+.5*(row%2))*9)
    }else if(timber)relief+=.13*sin(PI*40*u+wave*18+sin(v*PI*2))-.22*((u*5)%1<.03?1:0)
    else if(cloth)relief=.83+.09*cos(80*PI*u)*sin(80*PI*v)+grain*.08
    else if(metal)relief=.86+grain*.09+.04*sin(PI*86*v+wave)-.21*(abs(sin(PI*4*u+sin(v*PI*6)))<.09?1:0)
    else if(kind==='leather')relief=.64+grain*.21+.08*sin(PI*20*u+wave*35)
    h[i]=clamp(relief,.12,1)
  }
  for(let i=0;i<size;i++){
    const x=i%n,j=i*4,r=h[i]
    const dx=h[i-x+(x+n-1)%n]-h[i-x+(x+1)%n],dy=h[(i+size-n)%size]-h[(i+n)%size]
    const inv=127/hypot(dx,dy,.69)
    diffuse.set([255*r,255*r,255*r,255],j)
    normal.set([128+dx*inv,128+dy*inv,128+.69*inv,255],j)
    orm.set([155+100*r,255-89*r,metal?255*r:0,255],j)
  }
  const result=[diffuse,normal,orm].map(data=>{
    const map=new T.DataTexture(data,n,n)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true
    map.minFilter=T.LinearMipmapLinearFilter
    map.magFilter=T.LinearFilter
    map.anisotropy=textureLevel+1
    map.needsUpdate=true
    return map
  })
  surfaces.set(kind,result)
  return result
}
function finish(mat,kind){
  if(!kind||!mat.isMeshStandardMaterial)return
  const [map,normalMap,packed]=bake(kind)
  mat.userData.finish=kind
  Object.assign(mat,{map,normalMap,aoMap:packed,metalnessMap:packed,roughnessMap:packed,
    roughness:kind==='metal'?.43:kind==='leather'?.88:1,metalness:kind==='metal'?.81:0})
  mat.normalScale.setScalar(kind==='metal'?.24:.59)
  finished.add(mat)
  mat.needsUpdate=true
}
function finishType(m,actor=false){
  const c=m.material.color.getHex(),geo=m.geometry
  if(!m.material.isMeshStandardMaterial)return ''
  if(actor){
    if(geo===geos.cape)return 'brocade'
    if(geo===geos.shell||geo===geos.cuirass||c===0xfbbd4d||c===0xc4d6e3)return 'metal'
    if(c===0x603527||geo===geos.boot)return 'leather'
    return ''
  }
  if(c===0xede0c2||c===0xb5a694||c===0xffda99)return 'masonry'
  if(c===0x693636||c===0x553139||c===0x593e39||c===0x51313b)return 'oak'
  if(geo===geos.rock||geo===geos.crag)return 'mineral'
  return ''
}
function embroider(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 panel=vec2(abs(vMapUv.x-.5)*2.,1.-vMapUv.y);
    float hem=min(1.-panel.x,(1.-panel.y)*2.);
    float crest=abs(panel.x+abs(panel.y-.405)*2.65-.37);
    float wing=abs(panel.x+panel.y*2.3-1.45);
    float thread=min(min(abs(hem-.05),abs(hem-.118)*1.9),min(crest,wing+step(.51,panel.y)));
    float needle=abs(panel.x)+abs(panel.y-.52)*.26;
    float filigree=1.-smoothstep(.012,.034,min(thread,needle));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.57,.16),filigree);
  `)
}
function batch(){
land.updateMatrixWorld(true)
let buckets=new Map()
land.traverse(m=>{if(!m.isMesh)return
let p=V().setFromMatrixPosition(m.matrixWorld),key=[m.geometry.id,m.material.type,finishType(m),floor(p.x/48),floor(p.z/48)].join()
if(!buckets.has(key))buckets.set(key,[])
buckets.get(key).push(m)})
for(let list of buckets.values()){
let first=list[0],mat=first.material.clone();mat.color.set(0xffffff)
finish(mat,finishType(first))
if([geos.spruce,geos.bough,geos.fern].includes(first.geometry)){
  mat.side=T.DoubleSide
  mat.vertexColors=true
  mat.onBeforeCompile=windShader
}
if(first.geometry===geos.gem||first.geometry===geos.ring){mat.roughness=.28;mat.metalness=.13}
let b=new T.InstancedMesh(first.geometry,mat,list.length),size=0
list.forEach((m,i)=>{b.setMatrixAt(i,m.matrixWorld);b.setColorAt(i,m.material.color);size=max(size,m.matrixWorld.getMaxScaleOnAxis())})
if(first.geometry===geos.leaf&&size<1) mat.onBeforeCompile=windShader; b.castShadow=size>1&&size<40;b.receiveShadow=true;b.computeBoundingSphere();b.userData.range=size<.65?36:size<3?105:350;b.userData.size=size;b.userData.plant=[geos.fern,geos.leaf].includes(first.geometry);scene.add(b);tiles.push(b)}
land.clear()}
const sites=[['Eldoria',0,12,0xffce79],['Emerald Wilds',-64,0,0x63edb6],['Frostveil',-58,-65,0xbaf5ff],['Ashen Dominion',60,-62,0xff7456],['Celestial Archipelago',72,2,0x8ddfff],['Sunscar Desert',70,69,0xffca65],['The Abyss',0,-98,0xcf87ff]]
function zone(x,z){let id=0,best=Infinity;sites.forEach(([,a,b],i)=>{let l=hypot(x-a,z-b);if(l<best){id=i;best=l}});return id}
function road(z){return z>43?sin((z-43)*.19)*3.3:0}
function height(x,z){
let hill=clamp((z-42)/16,0,1),skyland=clamp((x-34)/30,0,1)*clamp((45-abs(z))/25,0,1)
let river=clamp((8-abs(z-34))/4,0,1)*clamp((53-abs(x))/14,0,1)
const ridges=clamp((abs(x)-19)/21,0,1)*clamp((abs(abs(x)-61)-3)/8,0,1)*clamp((min(abs(z-8),abs(z+65),abs(z-34))-6)/6,0,1)
return 1+ridges*(.28*sin(.61*x+.47*z)+.14*cos(1.13*z-.51*x))+hill*hill*(3-2*hill)*12+skyland*16-3*river+clamp((abs(x)-11)/22,0,1)*(1.15*sin(x*.15)*cos(z*.2)+.65*sin(z*.31+x*.12))}
function ground(x,z){return abs(x)<3.4&&abs(z-34)<9?1.28:height(x,z)}
const grass=[0x8fba40,0x3b9751,0xd9f0ff,0x623d42,0x70b79a,0xeab45e,0x433361]
const terrainMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.96})
finish(terrainMaterial,'earth')
function splitGround(positions,colors){
  for(let i=0;i<246;i+=48)for(let j=0;j<240;j+=48){
    const pos=[],col=[],idx=[]
    for(let row=i;row<=min(246,i+48);row++)for(let x=j;x<=j+48;x++){
      const n=(row*241+x)*3,k=pos.length/3
      pos.push(positions[n],positions[n+1],positions[n+2])
      col.push(colors[n],colors[n+1],colors[n+2])
      if(row>i&&x>j)idx.push(k-50,k-1,k,k-50,k,k-49)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    const uv=[]
    for(let i=0;i<pos.length;i+=3)uv.push(pos[i]/3,pos[i+2]/3)
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,terrainMaterial)
    scene.add(mesh);mesh.receiveShadow=true
  }
}
function terrain(){
let points=[],colors=[]
for(let i=0;i<=246;i++)for(let j=0;j<=240;j++){
let x=j-120,z=i-132,h=height(x,z),id=zone(x,z),n=points.length/3
points.push(x,h,z)
let col=C(grass[id]).multiplyScalar(.76+rand(.34)+.12*sin(x*.4+z*.22))
if(h<.6&&abs(z-34)<10)col=C(0xe4ce98)
if(abs(x-road(z))<2.3+rand(.65)||abs(z-8)<2&&abs(x)<71||abs(x-62)<2&&abs(z)<68||abs(x+60)<2&&z<8&&z>-66||abs(z+65)<2&&abs(x)<63||abs(x)<12&&z>-9&&z<15)col=C(id===0&&z<16?0xc6aa88:id===2?0xa6b6ca:id===3?0x9f5854:0xd9b072).multiplyScalar(.72+rand(.34))
colors.push(...col.toArray())}
splitGround(points,colors)}
terrain()
const water=part(scene,'box',0x1abecb,0,-.15,34,102,.2,12);water.material.roughness=.17;water.castShadow=false
function crystal(g,x,y,z,s,c){
part(g,'gem',c,x,y+s,z,s*.42,s,s*.42)
part(g,'gem','!#fff6bf',x,y+s*1.18,z+s*.32,.08*s,.46*s,.08*s)}
// Overlap radial fans of bent leaves around a common branch, all in one instanced mesh.
function fronds(count,conifer=false){
  const points=[],colors=[],faces=[]
  for(let i=0;i<count;i++){
    const a=i*2.39996,t=i/count,r=conifer?1.18-.84*t:.75+.29*sin(i*17)
    const y=conifer?t-.38:.31*cos(13*i),w=conifer?.31:.24
    const index=points.length/3
    for(const [along,side,rise] of [[0,0,0],[.64,-w,.08],[.62,0,.19],[.64,w,.08],[1,0,conifer?-.14:.12]]){
      points.push(cos(a)*along*r-side*sin(a),y+rise,sin(a)*along*r+side*cos(a))
      const value=.42+along*.43+.12*sin(i*11)
      colors.push(value,value+.06,value*.83)
    }
    for(const j of [0,1,2,0,2,3,1,4,2,2,4,3])faces.push(index+j)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  return geo
}
geos.spruce=fronds(38,true)
geos.bough=fronds(42)
geos.fern=fronds(13)
geos.crag=new T.IcosahedronGeometry(1,2)
const ridgePositions=geos.crag.attributes.position
for(let i=0;i<ridgePositions.count;i++){
  let x=ridgePositions.getX(i),y=ridgePositions.getY(i),z=ridgePositions.getZ(i)
  const erosion=1+.091*sin(14*y+x*3)+.084*cos(7*z+11*x)
  ridgePositions.setXYZ(i,x*erosion+.16*y,y+.11*sin(5*x+3*z),z*erosion)
}
geos.crag.computeVertexNormals()
const forest=[]
function pine(x,z,s){
forest.push({x,z,s,base:height(x,z)})
let g=group(land,x,height(x,z)-.2,z),ice=zone(x,z)==2
part(g,'round',0x593e39,0,s*.31,0,s*.055,s*.62,s*.055)
for(let i=0;i<4;i++)part(g,'spruce',ice?0xd4ecff:[0x144e4f,0x17605a,0x267657,0x45905c][i],0,s*(.39+i*.16),0,s*(.29-i*.044),s*.47,s*(.29-i*.044),0,0,rand(6))}
function crown(x,z,s,gold){
forest.push({x,z,s,base:height(x,z)})
let g=group(land,x,height(x,z)-.2,z)
part(g,'taper',0x553139,0,s*.36,0,s*.08,s*.74,s*.08)
for(let i=0;i<10;i++){
let a=i*2.4,r=rand(.34)*s
part(g,'taper',0x51313b,cos(a)*r*.48,s*.53,sin(a)*r*.48,s*.029,s*.45,s*.029,-r/s*2,0,-a).rotation.order='YXZ'
part(g,'bough',(gold?[0xc85821,0xff9225,0xffc832,0xffdc58]:[0x196353,0x37864e,0x78ae38,0xafd548])[floor(i/3)],cos(a)*r,s*(.61+i*.035),sin(a)*r,s*.27,s*.21,s*.28,rand(.5),rand(.3))}}

// Keep articulated transforms on the CPU. Submit visible bones together by shape.
const skeletonBatches = new Map()
const boneCache=new WeakMap()
function collectBones(root){
  const bones=[]
  root.traverse(m=>{
    if(!m.isMesh)return
    m.layers.disable(0)
    const key=m.geometry.id+'-'+m.material.type+finishType(m,true)
    bones.push({m,key})
  })
  boneCache.set(root,bones)
  return bones
}
function drawActors(roots){
  for(const bucket of skeletonBatches.values()) bucket.count=0
  for(const root of roots){
    if(!root.visible) continue
    root.updateMatrixWorld(true)
    const bones=boneCache.get(root)||collectBones(root)
    for(const {m,key} of bones){
      let b=skeletonBatches.get(key)
      if(!b){
        let mat=m.material.clone()
        mat.color.set(0xffffff)
        if(m.geometry===geos.cape){
          mat.onBeforeCompile=embroider
          mat.vertexColors=true
          mat.side=T.DoubleSide
          mat.emissive.set(0x250710)
          mat.flatShading=false
        }else if(m.material.isMeshStandardMaterial){
          mat.roughness=.39
          mat.metalness=.12
          mat.emissive.set(0x0d0c1d)
        }
        if(m.material.isMeshStandardMaterial&&![geos.gem,geos.rock,geos.box].includes(m.geometry))mat.flatShading=false
        finish(mat,finishType(m,true))
        b=new T.InstancedMesh(m.geometry,mat,2048)
        b.count=0
        b.frustumCulled=false
        b.castShadow=b.receiveShadow=true
        skeletonBatches.set(key,b)
        scene.add(b)
      }
      b.setMatrixAt(b.count,m.matrixWorld)
      b.setColorAt(b.count++,m.material.color)
    }
  }
  for(const b of skeletonBatches.values()){
    if(!b.count)continue
    b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16)
    b.instanceColor.clearUpdateRanges();b.instanceColor.addUpdateRange(0,b.count*3)
    b.instanceMatrix.needsUpdate=true
    b.instanceColor.needsUpdate=true
  }
}
function windShader(shader){
  shader.uniforms.windTime=windTime
  shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed = position;
    transformed.x += (position.y+.5)*.078*sin(windTime*2.+instanceMatrix[3].x*.4+instanceMatrix[3].z*.65);
  `)
}
const windTime={value:0}
