// Cache the fixed biome grid so the minimap only paints cells inside its viewport.
const biomeGrid=[]
for(let x=-120;x<120;x+=4)for(let z=-132;z<112;z+=4){
  const color=['#56774d','#245c51','#92b5c1','#883f38','#3d8285','#c19249','#453755'][zone(x,z)]
  biomeGrid.push({x,z,color})
}
function mapDraw(canvas,full=false){
let ctx=canvas.getContext('2d'),w=canvas.width,s=full?w/242:1.46
ctx.fillStyle="#183f56";ctx.fillRect(0,0,w,w)
ctx.save();ctx.translate(w/2,w/2);ctx.scale(s,s);ctx.translate(full?0:-p.x,full?10:-p.z)
const extent=w/(2*s)+5
for(const cell of biomeGrid){
  if(!full&&(abs(cell.x-p.x)>extent||abs(cell.z-p.z)>extent))continue
  ctx.fillStyle=cell.color;ctx.fillRect(cell.x,cell.z,4.5,4.5)
}
ctx.fillStyle='#2595c0';ctx.fillRect(-49,28,99,12)
ctx.strokeStyle='#edc488';ctx.lineWidth=2.2
ctx.beginPath();ctx.moveTo(0,-105);for(let i=-104;i<=92;i++)ctx.lineTo(road(i),i)
ctx.moveTo(-67,8);ctx.lineTo(72,8);ctx.moveTo(-60,8);ctx.lineTo(-60,-65);ctx.lineTo(62,-65);ctx.lineTo(62,69);ctx.lineTo(70,69);ctx.stroke()
for(let [i,[name,x,z]] of sites.entries()){
ctx.fillStyle=p.fallen.includes(i)?'#74ffd8':'#ffe290';ctx.save();ctx.translate(x,z);ctx.rotate(.785);ctx.fillRect(-3,-3,6,6);ctx.restore()
if(full){ctx.font='bold 6px Georgia';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(name,x,z-6)}}
for(let e of enemies)if(e.hp>0){ctx.fillStyle='#ff524c';ctx.fillRect(e.x-1.5,e.z-1.5,3,3)}
if(mark){ctx.strokeStyle='white';ctx.beginPath();ctx.arc(mark.x,mark.z,4,0,PI*2);ctx.stroke()}
ctx.translate(p.x,p.z);ctx.rotate(-angle);ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#123';ctx.lineWidth=1;ctx.stroke();ctx.restore()
ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 13px Georgia';ctx.fillText('N',w/2,15)}
const tuning=['Resolution','Shadows','View distance','Vegetation','Textures','Effects']
const levels=['Low','Medium','High','Ultra']
function optionsPanel(){
  return '<div class=tuning>'+tuning.map((label,i)=>{
    const list=i===0?['58%','80%','100%','130%']:i===1?['Off','768','1536','2048']:levels
    return '<label>'+label+'<select id=tune'+i+'>'+list.map((n,j)=>'<option '+(j===settings[i]?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
  }).join('')+'</div>'
}
function applyGraphics(){
  resize()
  const size=[512,768,1536,2048][settings[1]]
  if(sun.shadow.mapSize.x!==size){
    sun.shadow.map?.dispose()
    sun.shadow.map=null
    sun.shadow.mapSize.set(size,size)
  }
  if(textureLevel!==settings[4]){
    textureLevel=settings[4]
    for(const maps of surfaces.values())for(const map of maps)map.dispose()
    surfaces.clear()
    for(const mat of finished)finish(mat,mat.userData.finish)
  }
  rippleMap.anisotropy=1+settings[5]
  rippleMap.needsUpdate=true
  water.material.normalScale.setScalar([.28,.55,.78,1][settings[5]])
}
function sigil(index){
  const d=[
    'M9 22L23 3L29 3L28 9L11 24ZM5 17L15 27M3 29L9 23',
    'M16 3L28 8L26 21L16 29L6 21L4 8ZM16 8L21 16L16 22L11 16Z',
    'M19 2L6 18H14L12 30L26 12H18Z',
    'M16 2L20 12L30 16L20 20L16 30L12 20L2 16L12 12ZM6 6L9 9M23 23L26 26',
    'M16 3Q29 18 24 24Q16 33 8 24Q3 18 10 10L12 17ZM16 17Q9 26 16 28Q23 26 16 17Z'
  ][index]
  return '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" class=gearIcon aria-hidden=true><path d="'+d+'"/></svg>'
}
function panel(m       ){
if(m==="controls")back=mode;mode=m;keys.clear();block=false
$('shade').hidden=!m;$('hud').hidden=!!m;$('shade').className=m
if(!m)return
if(document.pointerLockElement)document.exitPointerLock()
let html="",acts=[]
function btn(title,fn,active=false){acts.push(fn);return '<button class="'+(active?'active':'')+'" id=b'+acts.length+'>'+title+'</button>'}
let go=(label,id)=>btn(label,()=>panel(id))
function trade(label,cost,fn){return btn(label,()=>{if(p.gold>=cost){p.gold-=cost;fn();save();tone();panel(m)}else $('status').textContent='Insufficient gold'})}
if(m==='start')html='<b>✦　 REALMS OF THE SHATTERED SKY</b><h1>AETHERYON</h1><p>Five fallen stars. A kingdom held aloft by a thread.</p><br>'+go('Begin journey','create')+(localStorage.getItem(saveKey)?btn('Continue',loadGame):'')+go('Controls','controls')
if(m==='create'){
html='<h2>Bind your star</h2><input id=name maxlength=16 value="'+p.name+'"><br>'+classes.map((n,i)=>btn(n,()=>{p.role=i;p.dye=i;panel(m)},p.role===i)).join('')+'<p>'+['Heavy blade · Guard against the storm','Ranged elements · Freeze groups','Quick blades · Chain critical strikes','Long range · Heal with Bloom'][p.role]+'</p>'
for(let [k,options] of Object.entries({style:['Crop','High tail'],hair:['Wheat','Umber','Ember','Silver'],skin:['Sand','Copper','Earth'],dye:['Rose','Ocean','Iris','Jade']}))html+='<div>'+options.map((n,i)=>btn(n,()=>{p[k]=i;panel(m)},p[k]===i)).join('')+'</div>'
html+='<hr>'+btn('Enter Eldoria',()=>{syncHero();panel('');save()})+go('Controls','controls')}
if(m==='pause')html='<h2>Wayfarer’s rest</h2>'+go('Resume','')+go('Atlas','map')+go('Gear','gear')+go('Guild','guild')+go('Controls','controls')+btn('Save',()=>{save();panel('');notify('Chronicle saved')})+btn('Load',loadGame)+'<hr>Rendering<br>'+['Low','Medium','High','Ultra'].map((n,i)=>btn(n,()=>{quality=i;settings.fill(i);applyGraphics();panel(m)},settings.every(v=>v===i))).join('')+btn(muted?'Enable sound':'Mute',()=>{muted=!muted;panel(m)})
if(m==='pause')html+=optionsPanel()
if(m==='controls')html='<h2>Field guide</h2>WASD move · Shift sprint · Alt walk · Space jump<br>Drag mouse to orbit · Wheel zoom · Q evade · H ride<br>Left click attack · Hold right guard · Tab target<br>1–5 class arts · F drink tonic · E talk or gather<br>M atlas · I gear · C talents · G guild · J journal · Esc pause<p>Approach Sera past the bridge. Invite two AI heroes at the guild. Gather crystals, herbs and timber. Fight near your target. Evade the red circles. Arts 4 and 5 awaken at levels 2 and 3.</p>'+go('Back',back)
if(m==='map')html='<h2>Atlas of the sundering</h2><canvas id=atlas width=540 height=540></canvas>Click to set a beacon · Travel to discovered shrines<br>'+p.visited.map(i=>btn(sites[i][0],()=>{p.x=sites[i][1];p.z=sites[i][2]+7;alt=vy=roll=0;resetView();panel('')})).join('')
if(m==='sera')html='<h2>Sera, keeper of names</h2>“The stars fell like rain. Each took a name with it. Defeat the five wardens and carry their fragments north through the castle. Call the Dawn Guild before you face Azrakar.”<p>'+btn('Accept · The lost constellation',()=>{p.story=true;panel('');save();notify('Hunt the five wardens   ·   M for atlas')})+'</p>'
if(m==='journal')html='<h2>The lost constellation</h2>'+(p.story?'Reclaim the stars, then ride north to the Abyss.':'Speak to Sera at the south gate.')+sites.slice(1).map(([n],i)=>'<p>'+(p.fallen.includes(i+1)?'✓':'◇')+' '+n+'　·　'+bosses[i+1]+'</p>').join('')+'<hr>Hunt · '+p.kills+' fallen　|　Explorer · '+p.visited.length+'/7 shrines　|　Chests · '+p.taken.filter(k=>things.some(o=>o.key===k&&o.name==='Reliquary')).length+'/7'
if(m==='guild')html='<h2>Dawn Guild</h2>Local AI adventurers · choose two allies'+allies.filter(a=>!a.civil).sort((a,b)=>b.score-a.score).map(a=>'<div>'+btn(a.joined?'Release':'Invite',()=>{if(a.joined)p.party=p.party.filter(n=>n!==a.name);else if(p.party.length<2){p.party.push(a.name);a.x=p.x+2;a.z=p.z+2}a.joined=p.party.includes(a.name);panel(m);save()})+a.name+' · '+classes[a.i%4]+' · Lv '+(a.i+2)+' · '+a.score+' kills</div>').join('')
if(m==='skills')html='<h2>'+classes[p.role]+' · Lv '+p.level+'</h2>'+powers[p.role].map((n,i)=>'<p>'+(i+1)+'　'+n+'　·　'+(p.level<i-1?'Locked':'Ready to learn in battle')+'</p>').join('')+'Mastery '+p.skill+' · +3 attack per point '+(p.skill<p.level?trade('Train · 12 gold',12,()=>p.skill++):'Level up to train')
if(['gear','Forge','Apothecary'].includes(m)){
html='<h2>'+(m==='gear'?'Pack & equipment':m)+'</h2>'+p.gold+' gold · '+p.ore+' ore · '+p.wood+' wood · '+p.herbs+' herbs · '+p.cores+' cores · '+p.potions+' tonics<hr>Blade +'+p.blade+'　Armor +'+p.armor+'　'+rarity[p.equipped]+' steel<hr>'
if(m==='gear')html+=p.bag.map((r,i)=>'<div style="color:'+colors[r]+'">'+sigil(0)+rarity[r]+' steel +'+5*r+trade('Equip',0,()=>{p.bag[i]=p.equipped;p.equipped=r;hero.userData.edge.material.color.set(colors[r])})+trade('Sell '+(r+1)*6,0,()=>{p.gold+=(r+1)*6;p.bag.splice(i,1)})+'</div>').join('')+'<p>Upgrade at the east stall. Brew at the west stall.</p>'
if(m==='Forge')html+=trade('Buy ore · 8',8,()=>p.ore++)+trade('Buy wood · 6',6,()=>p.wood++)+(p.ore&&p.cores?trade('Temper blade · 15',15,()=>{p.ore--;p.cores--;p.blade++}):' Blade needs ore and a core. ')+(p.wood?trade('Reinforce armor · 15',15,()=>{p.wood--;p.armor++}):' Armor needs wood.')
if(m==='Apothecary')html+=trade('Tonic · 9',9,()=>p.potions++)+(p.herbs?trade('Brew two · 1 herb',0,()=>{p.herbs--;p.potions+=2}):'')}
if(m==='ending')html='<h2>The sixth dawn</h2>The sky knits itself together. From below, a thousand lanterns answer the stars. Sera opens her book to a blank page and writes your name.<p>Guardian of the Shattered Sky · '+p.name+'</p>'+go('Return to the realms','')
if(m==="journal")html+="<hr><h3>Guild contracts</h3><div id=contracts></div>"
$('menu').innerHTML=(['start','create','ending'].includes(m)?'':'<button id=close>×</button>')+html+'<div id=status></div>'
if(m==='pause')tuning.forEach((_,i)=>{
  const control=$('tune'+i)
  control.onchange=()=>{settings[i]=control.selectedIndex;applyGraphics();panel(m)}
})
if(m==="journal")contracts()
if($('close'))$('close').onclick=()=>panel(m==='controls'?back:'')
acts.forEach((fn,i)=>$('b'+(i+1)).onclick=()=>{tone(660);fn()})
if($('name'))$('name').oninput=e=>p.name=e.target.value.replace(/[^a-zA-Z0-9 -]/g,'')||'Liora'
if(m==='map'){let a=$('atlas');mapDraw(a,true);a.onclick=e=>{mark={x:e.offsetX/a.clientWidth*242-121,z:e.offsetY/a.clientHeight*242-131};panel('')}}}
let back='start'
panel('start')
