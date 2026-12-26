function interact(){
if(!focus)return
let o=focus
if(seals.includes(o.name))return activateSeal(o)
if(!o.once){panel(o.name.startsWith('Sera')?'sera':o.name);return}
o.g.visible=false;p.taken.push(o.key)
if(o.name==='Reliquary'){earn(45,40);p.bag.push(3)}else p[{Ore:'ore',Herb:'herbs',Timber:'wood'}[o.name]]++
notify(o.name==='Reliquary'?'Epic steel · 40 gold':o.name+' collected');tone(720,.56);focus=null;save()}
function unlockSound(){if(!audio){audio=new AudioContext();ambience=windAudio()};if(audio.state==='suspended')audio.resume()}
addEventListener('pointerdown',unlockSound)
onkeydown=e=>{
if(e.target instanceof HTMLInputElement)return
unlockSound()
let k=e.key.toLowerCase()
if(k==='tab')e.preventDefault()
if(e.repeat)return
let menu={i:'gear',g:'guild',c:'skills',j:'journal',m:'map',escape:'pause'}[k]
if(mode){if(mode==='controls'&&k==='escape')panel(back);else if(!['start','create'].includes(mode)&&(k==='escape'||menu===mode))panel('');return}
if(menu)return panel(menu)
keys.add(k)
if(k===' '&&alt===0)vy=7.4
if(k==='q'&&p.energy>=22){roll=.32;p.energy-=22;tone(280,.33,'sine',.05,55)}
if(k==='h'){mounted=!mounted;tone(114,.44,'triangle',.1,240)}
if(k==='e')interact()
if(k==='f'&&p.potions&&p.hp<hpMax()){p.potions--;p.hp=min(hpMax(),p.hp+70);burst(p.x,hero.position.y,p.z,0x77ffbb)}
if(k==='tab'){let near=enemies.filter(e=>e.hp>0&&distance(e)<30);aim=near[(near.indexOf(aim)+1)%near.length]}
if(+k>=1&&+k<=5)strike(+k)}
onkeyup=e=>keys.delete(e.key.toLowerCase())
oncontextmenu=e=>e.preventDefault()
let drag=0
$('view').onpointerdown=e=>{drag=0;if(e.button===2)block=true}
onpointermove=e=>{if(mode||!e.buttons)return
if(clock>manualUntil&&rig.blend>.1)angle=rig.yaw
manualUntil=clock+1.2;drag+=abs(e.movementX)+abs(e.movementY);angle-=e.movementX*.005;pitch=clamp(pitch+e.movementY*.004,-.28,1.15)}
onpointerup=e=>{if(e.button===2)block=false;if(e.target===$('view')&&e.button===0&&drag<6)strike(0)}
onwheel=e=>{if(!mode)zoom=clamp(zoom+e.deltaY*.003,3.8,6.5)}
onblur=()=>{keys.clear();block=false}
const held=k=>+keys.has(k)
function blocked(x,z,y){return walls.some(w=>abs(x-w.x)<w.w&&abs(z-w.z)<w.d&&w.h>y)}
let steps=0,step=0
function move(dt){
let dx=held('d')-held('a'),dz=held('s')-held('w'),moving=!!(dx||dz||roll>0),sprint=held('shift')&&p.energy>1&&moving,swim=ground(p.x,p.z)<-1
if(roll>0&&!dx&&!dz)dz=-1
let speed=roll>0?18:swim?3:mounted?14:sprint?9:held('alt')?2.1:5.7
p.energy=clamp(p.energy+(sprint&&!mounted?-16:12)*dt,0,100);p.mp=min(100,p.mp+dt*5);p.hp=min(hpMax(),p.hp+dt*1.3)
if(moving){
let turn=Math.atan2(-dx,-dz)+angle
if(attackTime<.21)hero.rotation.y=turn
let x=clamp(p.x-sin(turn)*speed*dt,-106,106),z=clamp(p.z-cos(turn)*speed*dt,-116,97)
if(!blocked(x,p.z,1))p.x=x
if(!blocked(p.x,z,1))p.z=z
steps+=dt*speed*1.73
if(steps>step){step=steps+(mounted?4:3.14);tone(mounted?84:61,.09,'triangle',.052,29)}}
vy-=dt*20;alt=max(0,alt+vy*dt);if(!alt)vy=0
ride=clamp(ride+(mounted&&!swim?1:-1)*dt*4,0,1)
let y=max(-1,ground(p.x,p.z))+alt
hero.position.set(p.x,y+ride*.99,p.z)
hero.rotation.x=roll>0?-sin(roll*9)*.86:0
gait(hero,steps,moving?1-ride:0,sin(attackTime*7.85),ride)
mount.visible=ride>0;mount.position.set(p.x,y,p.z);mount.rotation.y=hero.rotation.y;mount.scale.setScalar(max(.01,ride))
mount.userData.feet.forEach((leg,i)=>leg.rotation.x=moving?sin(steps*.56+i*2)*.48:0)
region=zone(p.x,p.z)
for(let i=0;i<sites.length;i++)if(!p.visited.includes(i)&&hypot(p.x-sites[i][1],p.z-sites[i][2])<13){
p.visited.push(i);earn(30,8);notify('Discovered   ·   '+sites[i][0]);save()}
if(mark&&distance(mark)<3)mark=null}
function chase(a,t,d){
let l=distance(a,t)||1;a.x+=(t.x-a.x)*d/l;a.z+=(t.z-a.z)*d/l
a.g.rotation.y=Math.atan2(a.x-t.x,a.z-t.z)}
// Reuse the two rift actors and their GPU resources between invasions.
function closeRift(){
  for(const e of enemies)if(e.event){
    e.hp=e.wind=0
    e.g.visible=false
    e.el.hidden=true
    if(e.warning)e.warning.visible=false
    if(aim===e)aim=null
  }
}
function simulate(dt){
nextEvent-=dt
if(eventTime>0&&(eventTime-=dt)<=0)closeRift()
if(nextEvent<0){nextEvent=106;eventTime=35;p.event++
const pool=enemies.filter(e=>e.event)
for(let a of [-1,1]){
  const x=clamp(p.x+a*7,-102,102),z=max(-116,p.z-10)
  const e=pool.pop()
  if(!e){foe(x,z,region,false,true);continue}
  if(e.id!==region){scene.remove(e.g);e.g=warden(region,false)}
  const hp=49+region*9
  Object.assign(e,{x,z,home:{x,z},id:region,hp,max:hp,timer:1,wind:0,stun:0,recoil:0})
}
notify('Rift invasion   ·   Defend the road')}
for(let a of allies){
let target=a.home,run=false,near=distance(a),attack=0
a.timer-=dt
if(a.joined){
let i=p.party.indexOf(a.name)*2-1
target={x:p.x+i*2.3*cos(angle)-sin(angle)*1.7,z:p.z-i*2.3*sin(angle)-cos(angle)*1.7}
if(near>34){a.x=target.x;a.z=target.z}}
else{target={x:a.home.x+sin(clock*.38+a.i)*1.7,z:a.home.z+cos(clock*.27+a.i)*4.3}}
if(!a.civil){
if(!a.joined)target=patrol(a,dt)||target
let e=enemies.filter(e=>e.hp>0&&distance(e,a)<(a.joined?15:6)&&(!e.boss||a.joined&&p.story&&distance(e)<16&&(e.id!=6||fragments()===5))).sort((e,f)=>distance(e,a)-distance(f,a))[0]
if(a.joined&&p.story){
  let giant=enemies.find(t=>t.boss&&t.hp>0&&distance(t)<13&&(t.id!==6||fragments()===5))
  if(giant)e=giant
}
if(e){
target=e
if(distance(e,a)<(a.i%2?10:e.boss?4.6:3)){
chase(a,e,0);target=a
if(a.joined&&e.boss){
  const bearing=Math.atan2(p.x-e.x,p.z-e.z)
  const offset=p.party.indexOf(a.name)===0?-1.23:1.14
  target={x:e.x+sin(bearing+offset)*4,z:e.z+cos(bearing+offset)*4}
}
if(a.timer<=0){
a.timer=1.7;hit(e,6+a.i,false);if(e.hp<=0)a.score++
burst(e.x,e.g.position.y+1,e.z,0xffda66,5)
if(a.joined&&a.i%2)p.hp=min(hpMax(),p.hp+7)}
attack=a.timer>1.35?1:0}}}
if(distance(a,target)>.4){run=true;chase(a,target,dt*(a.joined?min(18,5+distance(a,target)):1.45))}
a.g.position.set(a.x,max(ground(a.x,a.z),-.95),a.z)
a.g.visible=near<43
if(a.g.visible)gait(a.g,clock*8+a.i,+run,attack)
a.el.hidden=true
}
let boss=null
for(let e of enemies){
let l=distance(e)
if(e.warning)e.warning.visible=false;e.el.hidden=true;e.ring.visible=false;e.g.visible=e.hp>0&&l<67
if(e.hp<=0){
if(!e.boss&&!e.event&&(e.dead-=dt)<0&&l>18){e.hp=e.max;Object.assign(e,e.home)}
continue}
if(!e.g.visible)continue
let active=!e.boss||p.story&&(e.id!==6||fragments()===5),rage=e.hp<e.max*.5,r=e.boss?rage?9:7:3.4
if(e.boss)animateWarden(e,rage)
if(e.boss&&l<24)boss=e
e.timer-=dt;e.stun-=dt
if(e.stun<=0&&active){
if(e.wind>0){
e.wind-=dt;dangerZone(e,r)
if(e.wind<=0){
burst(e.x,e.g.position.y+.4,e.z,sites[e.id][3],32);tone(93,.46,'sawtooth',.047,27)
if(l<r&&roll<=0&&guard<=0&&alt<1.1){
p.hp-=(e.boss?rage?39:28:13)*(block?.23:1)*(p.role===0?.8:1);shake=.107}
e.timer=rage?.83:1.42}}
else if(l<(e.boss?25:12)&&distance(e,e.home)<27){
if(l<r-.6&&e.timer<=0){e.wind=e.boss?1.25:.82;if(rage)warning(e)}
else if(l>r*.51)chase(e,p,dt*(rage?3.9:2.56))}
else if(distance(e,e.home)>.6)chase(e,e.home,dt*2)}
e.g.position.set(e.x,ground(e.x,e.z)+.09*sin(clock*3),e.z)
e.recoil=max(0,(e.recoil||0)-dt);e.g.rotation.x=(e.wind>0?-.14:0)+.33*e.recoil;e.g.rotation.z=sin(e.recoil*23)*e.recoil*.31
 }
if(p.hp<=0){rescue();boss=null}
soundtrack(dt,boss)
return boss}
function projectActors(){
for(const a of allies)if(!a.civil&&distance(a)<9&&(a.joined||a.i<2)){
  a.el.textContent=a.name+' · AI '+(2+a.i);project(a.el,a.g.position,2.37)
}
for(const e of enemies)if(e.hp>0&&!e.boss&&distance(e)<10){e.el.innerHTML=(aim===e?'◆ ':'')+e.name+meter(e.hp/e.max,'#ff7058');project(e.el,e.g.position,2.46)}}
function rescue(){p.hp=hpMax();p.x=0;p.z=19;alt=vy=roll=ride=0;mounted=mount.visible=false;region=0;resetView();hero.position.copy(rig.root);p.gold=max(0,p.gold-5);notify('Rescued by the guild   ·   −5 gold')}
function meter(f,c){return '<i><em style="background:'+c+';width:'+clamp(f*100,0,100)+'%"></em></i>'}
function projectObjects(){
focus=null
for(let o of things){
o.el.hidden=true
if(!o.g.visible)continue
let l=distance(o)
if(l<3.4&&(!focus||l<distance(focus)))focus=o
if(l<(o.once?3.5:20)){
o.el.textContent=(o.name.startsWith('Sera')?'✦ ':'◇ ')+o.name;project(o.el,o.g.position,o.once?1.8:o.name.startsWith("Sera")?2.8:3.8)}}
}
function hud(boss){
$('prompt').hidden=!focus
if(focus)$('prompt').textContent='E　'+focus.name
$('stats').innerHTML='<b>✦ '+p.name+'</b>　<small>LV '+p.level+'　'+classes[p.role]+'</small>'+meter(p.hp/hpMax(),'#ed5549')+meter(p.mp/100,'#50caff')+meter(p.energy/100,'#a4da62')
$('compass').textContent=sites[region][0].toUpperCase()
$('party').innerHTML=p.party.map(n=>'◆ '+n+'　· AI').join('<br>')
let dest=mark||(!p.story?things[0]:enemies.filter(e=>e.boss&&e.hp>0&&(e.id!=6||fragments()===5)).sort((a,b)=>distance(a)-distance(b))[0])
$('task').innerHTML='<b>✦　'+(p.fallen.includes(6)?'The sixth dawn':p.story?'The lost constellation':'A call from Eldoria')+'</b><br>'+(dest?(mark?'Beacon':p.story?'Defeat '+dest.name:'Meet Sera past the bridge')+'　'+Math.round(distance(dest))+' m':'Guardian of the realms')+'<br><small>'+(p.story?fragments()+' / 5　Fragments':'J　Quest journal')+'</small>'+(eventTime>0?'<br>⚔ Rift invasion':'')
$('boss').innerHTML=boss?boss.name+(boss.id===6&&fragments()<5?' · Sealed':!p.story?' · Speak to Sera':'')+meter(boss.hp/boss.max,'#f45151'):''
$('bar').innerHTML=[0,1,2,3,4].map(sigil).map((s,i)=>'<div><span>'+powers[p.role][i]+'</span>'+(i-1>p.level?'×':cool[i+1]>0?Math.ceil(cool[i+1]):s)+'<small>'+(i+1)+'</small></div>').join('')
mapDraw($('mini'))}
let last=performance.now(),tick=0,auto=0
function advance(now){
let dt=clamp((now-last)/1000,0,.075);last=now
if(mode&&mode!=='start'&&mode!=='create'){return}
clock+=dt;let boss=null
windTime.value=clock
atmosphere(dt)
if(!mode){
attackTime=max(0,attackTime-dt);roll=max(0,roll-dt);guard=max(0,guard-dt);notice-=dt;if(notice<=0)$('toast').textContent=''
cool.forEach((v,i)=>cool[i]=max(0,v-dt))
move(dt);sunVault(dt);spiritBond(dt);resolveHazards(dt);boss=simulate(dt)
if((auto+=dt)>12){save();auto=0}}
else{hero.position.set(p.x,ground(p.x,p.z),p.z);mount.visible=false;allies.forEach(a=>a.g.position.set(a.x,ground(a.x,a.z),a.z))}
followHero(dt,boss)
if(!mode){projectActors();projectObjects()}
birds.forEach((b,i)=>{b.position.set(-14+i*1.87+sin(clock*.24)*12,26+sin(i*6.9)*1.3+sin(clock+i),-6-i*1.2);b.children.forEach((w,j)=>w.rotation.z=(j?1:-1)*(1.45+.43*sin(clock*4+i)))})
pollen.position.copy(hero.position);pollen.position.y+=sin(clock);pollen.rotation.y=clock*.05
sky.position.copy(camera.position)
lightRealms(dt)
for(let [m,y] of falls){m.position.y-=dt*13;if(m.position.y<0)m.position.y=y}
animateRiver()
water.position.y=-.15+sin(clock*2)*.04
updateDetail()
feedback(dt)
for(let i=numbers.length-1;i>=0;i--){let n=numbers[i];n.t-=dt;project(n.el,n.v,3-n.t);if(n.t<0){n.el.remove();numbers.splice(i,1)}}
if(!mode&&(tick-=dt)<=0){hud(boss);tick=.08}
animateStrike();spellFx()
footShadows();volcanicAir()
drawActors([hero,mount,stable,familiar,...allies.map(a=>a.g),...enemies.map(e=>e.g),...things.filter(o=>!o.once).map(o=>o.g),...birds])
}
function frame(now){ambience?.();advance(now);if(!mode||mode==="start"||mode==="create")renderer.render(scene,camera);requestAnimationFrame(frame)}
requestAnimationFrame(frame)

const weatherCloud=new T.BufferGeometry()
let drops=[]
for(let i=0;i<1000;i++)drops.push(rand(36)-18,rand(24)-8,rand(36)-18)
weatherCloud.setAttribute('position',new T.Float32BufferAttribute(drops,3))
let weather=new T.Points(weatherCloud,new T.PointsMaterial({color:0xffffff,size:.09,transparent:true,opacity:.72}))
scene.add(weather)
function atmosphere(dt){
  let snow=region===2,ash=region===3
  weather.visible=snow||ash||sin(clock*.11)<-.72
  if(!weather.visible)return
  weather.material.color.set(ash?0xff9140:snow?0xffffff:0x88baff)
  weather.position.copy(hero.position)
  let attr=weatherCloud.attributes.position
  for(let i=0;i<attr.count;i++){
    let y=attr.getY(i)-dt*(ash?-2:snow?2.4:17)
    attr.setY(i,y<-7?14:y>15?-6:y)
  }
  attr.needsUpdate=true
}
