const saveKey = "aetheryon-v1",
  fresh = () => ({
    name: "Liora",
    role: 0,
    hair: 0,
    skin: 0,
    dye: 0,
    style: 1,
    x: -5,
    z: 58,
    hp: 120,
    mp: 100,
    energy: 100,
    xp: 0,
    level: 1,
    gold: 15,
    ore: 0,
    herbs: 1,
    wood: 0,
    cores: 0,
    potions: 3,
    blade: 0,
    armor: 0,
    skill: 0,
    story: false,
    kills: 0,
    party: [],
    visited: [],
    fallen: [],
    taken: [],
    bag: [],
    equipped: 0,
    event: 0,
    contracts: [],
    sequence: 0,
    vault: false,
  })
let p = fresh(),
  hero = adventurer(),
  mount = steed(),
  mounted = false,
  ride = 0,
  clock = 0,
  angle = 0.15,
  pitch = 0.205,
  zoom = 7.4,
  vy = 0,
  alt = 0,
  attackTime = 0,
  roll = 0,
  shake = 0,
  chain = 0,
  block = false,
  aim = null,
  region = 0,
  mode = "start",
  focus = null,
  mark = null,
  eventTime = 0,
  nextEvent = 38,
  flash = 0
const keys = new Set<string>(),
  cool = [0, 0, 0, 0, 0, 0],
  partyNames = ["Ysol", "Brann", "Mira", "Eiren", "Kaio", "Oriel"],
  allies = [],
  enemies = [],
  things = [],
  fx = [],
  numbers = []
const powers = [
  ["Cleave", "Bulwark", "Charge", "Sunfall", "Oath"],
  ["Flare", "Frost", "Storm", "Meteor", "Nova"],
  ["Twin cut", "Vanish", "Lunge", "Venom", "Eclipse"],
  ["Longshot", "Bloom", "Briar", "Volley", "Moonfang"],
]
const bosses = ["", "Thalrion", "Nytheris", "Vaelgor", "Orison", "The Gilded Maw", "Azrakar"]
const rarity = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"],
  colors = ["#eee", "#89ff92", "#7aeaff", "#d28aff", "#ffba46", "#ff687f"]
const distance = (a, b = p) => hypot(a.x - b.x, a.z - b.z),
  hpMax = () => 120 + 12 * (p.level - 1) + p.armor * 20,
  fragments = () => p.fallen.filter((i) => i < 6).length
function syncHero() {
  scene.remove(hero, mount)
  hero = adventurer(dyes[p.dye], hairs[p.hair], skins[p.skin], p.style, p.role)
  mount = steed(p.level >= 3)
  hero.userData.edge.material = new T.MeshBasicMaterial({ color: colors[p.equipped] })
  for (let e of enemies) if (e.boss) e.hp = p.fallen.includes(e.id) ? 0 : e.max
  for (let a of allies) a.joined = p.party.includes(a.name)
  for (let o of things) if (o.once) o.g.visible = !p.taken.includes(o.key)
}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(p))
  } catch {
    notify("Storage unavailable")
  }
}
function loadGame() {
  let value = localStorage.getItem(saveKey)
  if (!value) return
  p = JSON.parse(value)
  mounted = false
  ride = alt = vy = 0
  angle = 0
  aim = null
  syncHero()
  panel("")
  notify("Chronicle restored")
}
function label() {
  let el = document.createElement("div")
  el.className = "tag"
  $("labels").append(el)
  return el
}
function project(el, pos, dy) {
  let v = pos.clone()
  v.y += dy
  v.project(camera)
  el.hidden = abs(v.x) > 1 || abs(v.y) > 1 || v.z > 1 || v.z < 0
  if (!el.hidden)
    el.style.transform =
      "translate(" +
      floor((1 + v.x) * innerWidth * 0.5) +
      "px," +
      floor((1 - v.y) * innerHeight * 0.5) +
      "px) translate(-50%,-100%)"
}
function foe(x, z, id, boss = false, event = false) {
  let g = warden(id, boss),
    hp = boss ? 310 + id * 55 : 49 + id * 9
  let ring = part(scene, "ring", "!#ff4422", x, 1, z, 1, 1, 1, 0, PI / 2)
  ring.visible = false
  enemies.push({
    g,
    x,
    z,
    id,
    home: { x, z },
    name: boss ? bosses[id] : event ? "Rift invader" : "Hollow",
    hp,
    max: hp,
    boss,
    event,
    ring,
    el: label(),
    timer: 1,
    wind: 0,
    stun: 0,
    dead: 0,
  })
}
for (let i = 1; i < 7; i++) {
  let [, x, z] = sites[i]
  foe(x, z, i, true)
  foe(x + 8, z + 6, i)
  foe(x - 9, z + 7, i)
}
for (let [x, z] of [
  [1, 51],
  [-7, 47],
  [-28, 8],
  [29, 8],
  [56, 40],
  [8, -42],
])
  foe(x, z, 0)
function companion(name, x, z, i, civil = false) {
  let g = adventurer(dyes[i % 4], hairs[i % 4], skins[i % 3], i % 2, i % 4)
  allies.push({
    name,
    x,
    z,
    g,
    home: { x, z },
    i,
    el: label(),
    civil,
    joined: false,
    timer: 0,
    hp: 100,
    score: 0,
    path: 0,
  })
}
partyNames.forEach((n, i) => companion(n, [-2, 2, -3, 3, 1, -2][i], [14, 11, 6, 7, 23, 42][i], i))
for (let i = 0; i < 10; i++) companion(i % 3 ? "Citizen" : "Guard", i % 2 ? -5 : 5, rand(20) - 3, i, true)
const stable = steed()
stable.position.set(-3.4, 1, 13)
stable.rotation.y = 1.2
function object(name, x, z, g, once = false) {
  g.position.set(x, ground(x, z), z)
  things.push({ x, z, name, g, key: x + "," + z, once, el: label() })
}
object("Sera · Archivist", 1.65, 16, adventurer(0x027d85, 0xffffff))
things[0].g.rotation.y = PI
object("Forge", 3.58, 9, adventurer(wood))
object("Apothecary", -3.58, 9, adventurer(0x628f4a))
for (let i = 0; i < 7; i++) {
  let [, x, z, c] = sites[i]
  let g = group()
  part(g, "box", wood, 0, 0.44, 0, 1.34, 0.87, 0.86)
  for (let a of [-1, 1]) part(g, "box", gold, 0.45 * a, 0.46, 0, 0.13, 0.98, 0.89)
  crystal(g, 0, 0.93, 0, 0.34, c)
  object("Reliquary", x + 5, z + 4, g, true)
  for (let j = 0; j < 9; j++) {
    let g = group(),
      a = j * 2.39
    if (j % 3 == 0) crystal(g, 0, 0, 0, 1, 0x76e6ff)
    if (j % 3 == 1)
      for (let k = -1; k <= 1; k++) part(g, "gem", 0x9dff43, k * 0.23, 0.49, 0, 0.18, 0.62, 0.14, -k * 0.51)
    if (j % 3 == 2)
      for (let k = 0; k < 3; k++) part(g, "round", wood, 0, 0.2 + k * 0.22, 0, 0.16, 1.18, 0.16, 0, 1.57)
    object(["Ore", "Herb", "Timber"][j % 3], x + sin(a) * 15, z + cos(a) * 16, g, true)
  }
}
let audio,
  muted = false,
  beat = 0,
  melody = 0
function tone(f = 520, d = 0.13, type = "sine", vol = 0.05, end = f) {
  if (!audio || muted) return
  let o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime
  o.type = type
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(end, t + d)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g).connect(audio.destination)
  o.start()
  o.stop(t + d)
}
function soundtrack(dt, boss) {
  beat -= dt
  if (beat > 0) return
  beat = boss ? 0.26 : 0.54
  let n = melody++ % 16,
    f = [147, 131, 165, 110, 196, 123, 98][region],
    r = [1, 1.5, 2, 2.25, 1.5, 3, 2.5, 2, 1.33, 2, 3, 4, 3, 2, 1.5, 1.12][n]
  if (n % 4 === 0) {
    tone(f * 0.5, 3, "triangle", 0.055)
    tone(f * 1.5, 2, "sine", 0.026)
  }
  tone(f * r, 1.8, "sine", 0.043)
  if (boss) tone(90, 0.32, "triangle", 0.11, 31)
}
let notice = 0
function notify(s) {
  $("toast").textContent = s
  notice = 2.15
}
function earn(xp, gold) {
  p.xp += xp
  p.gold += gold
  while (p.xp >= 80 * p.level) {
    p.xp -= 80 * p.level
    p.level++
    p.hp = hpMax()
    p.mp = 100
    if (p.level === 3) {
      scene.remove(mount)
      mount = steed(true)
    }
    tone(650, 1, "sine", 0.1, 1250)
  }
}
function burst(x, y, z, c, n = 15) {
  for (let i = 0; i < n; i++) {
    let b = fx.find((o) => o.t <= 0)
    if (!b) {
      b = { m: part(scene, "gem", glow, 0, 0, 0, 0.1) }
      b.m.material = b.m.material.clone()
      fx.push(b)
    }
    b.t = 0.35 + rand(0.42)
    b.m.visible = true
    b.m.material.color.set(c)
    b.m.position.set(x, y, z)
    b.v = V(rand(10) - 5, rand(8), rand(10) - 5)
  }
}
function hit(e, d, heroHit = true) {
  if (e.hp <= 0) return
  let crit = rand() < 0.17
  d = Math.round(d * (crit ? 1.8 : 1))
  e.hp -= d
  if (heroHit) {
    tone(182, 0.23, "triangle", 0.16, 36)
    shake = 0.087
    burst(e.x, ground(e.x, e.z) + 1, e.z, crit ? gold : 0x66ffff)
  }
  let el = label()
  el.className = "damage"
  el.textContent = d + (crit ? " ✦" : "")
  numbers.push({ el, v: e.g.position.clone(), t: 0.85 })
  if (e.hp > 0) return
  if (aim === e) aim = null
  e.wind = 0
  e.dead = 30
  e.ring.visible = false
  e.g.visible = false
  e.el.hidden = true
  if (distance(e) > 32 && !heroHit) return
  p.kills++
  p.cores++
  earn(e.boss ? 200 : 40, e.boss ? 72 : 9)
  let rank = e.boss ? min(5, 1 + fragments()) : floor(rand(3))
  p.bag.push(rank)
  notify("+" + (e.boss ? 200 : 40) + " XP   ·   " + rarity[rank] + " sky steel   ·   I to equip")
  if (e.boss) {
    p.fallen.push(e.id)
    tone(320, 2, "sine", 0.18, 960)
    notify(e.id === 6 ? "The sky is whole" : "Fragment reclaimed   ✦   " + fragments() + " / 5")
    if (e.id === 6) panel("ending")
  }
  save()
}
let guard = 0
function strike(k) {
  if (mode || cool[k] > 0 || (k > 3 && p.level < k - 2)) return
  let cost = k ? 10 + k * 3 : 0
  if (p.mp < cost) {
    notify("Mana is recovering")
    return
  }
  p.mp -= cost
  cool[k] = k ? 2 + k * 0.94 : [0.39, 0.59, 0.26, 0.51][p.role]
  attackTime = 0.4
  chain = (chain + 1) % 3
  let ranged = p.role % 2 || k > 0,
    range = ranged ? 23 : 5.7
  let targets = enemies
    .filter((e) => e.hp > 0 && distance(e) < range && (!e.boss || (p.story && (e.id != 6 || fragments() === 5))))
    .sort((a, b) => distance(a) - distance(b))
  let e = targets.includes(aim) ? aim : targets.find((t) => t.boss) || targets[0]
  if (k === 2) {
    guard = 3
    if (p.role == 3) p.hp = min(hpMax(), p.hp + 35)
  }
  tone(k ? 480 : 122, 0.31, "triangle", 0.078, k ? 1040 : 48)
  let c = [0xffd448, 0x5afcff, 0xdc74ff, 0x9cff63][p.role]
  if (k) burst(p.x, hero.position.y + 1, p.z, c, 34)
  if (!e) return
  aim = e
  hero.rotation.y = Math.atan2(p.x - e.x, p.z - e.z)
  if (ranged) {
    let v = e.g.position.clone().sub(hero.position)
    for (let j = 0; j < 32; j++)
      burst(
        p.x + (v.x * j) / 32,
        hero.position.y + 1 + ((v.y + (e.boss ? 2 : 0)) * j) / 32,
        p.z + (v.z * j) / 32,
        c,
        1,
      )
  }
  for (let a of targets)
    if (a === e || (k >= 4 && distance(a, e) < 10) || (k === 1 && distance(a, e) < 5)) {
      if (k === 3 || (p.role == 1 && k === 2)) a.stun = 0.8
      hit(
        a,
        ([19, 17, 13, 15][p.role] + p.blade * 4 + p.level * 2 + p.skill * 3 + p.equipped * 5) *
          (k ? 1.4 + k * 0.36 : chain ? 1 : 1.6),
      )
    }
}

// Sun arcs follow the attack direction, with the brightest ridge at the cutting edge.
const arcs = []
for (let i = 0; i < 3; i++) {
  const arc = new T.Mesh(
    new T.TorusGeometry(1, 0.016 + i * 0.014, 6, 48, 4.6),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  )
  scene.add(arc)
  arcs.push(arc)
}
function animateStrike() {
  for (let [i, a] of arcs.entries()) {
    a.visible = attackTime > 0
    if (!a.visible) continue
    a.material.color.set([0xffbd31, 0x36dfff, 0xff65ef, 0x56ffb2][p.role])
    a.material.opacity = attackTime * 2.1
    a.position.copy(hero.position).add(V(-sin(hero.rotation.y), 1.14, -cos(hero.rotation.y)))
    a.rotation.set(1.34 + i * 0.24, attackTime, attackTime * 10 + i * 0.75)
    a.scale.setScalar(3.5 - attackTime * 5 + i * 0.16)
  }
}

const seals = ["Dawn", "Noon", "Dusk"]
for (let i = 0; i < 3; i++) {
  let g = group()
  part(g, "taper", wood, 0, 1, 0, 0.65, 2, 0.65)
  crystal(g, 0, 2, 0, 1, [0xff9046, 0xffdd72, 0x906ac5][i])
  object(seals[i], 78 + i * 6, 46, g)
}
const hazard = part(scene, "ring", "!#ff432b", 70, 1, 69, 4, 4, 1, 0, PI / 2)
let trapTimer = 0
function sunVault(dt) {
  let inside = hypot(p.x - 70, p.z - 69) < 13
  hazard.visible = inside && !p.fallen.includes(5)
  if (!hazard.visible) return
  trapTimer += dt
  let radius = trapTimer * 3.5
  hazard.position.y = ground(70, 69) + 0.32
  hazard.scale.set(radius, radius, 1.7)
  if (abs(hypot(p.x - 70, p.z - 69) - radius) < 0.3 && roll <= 0 && alt < 0.35 && guard <= 0) {
    p.hp -= dt * 82
    shake = 0.14
  }
  if (radius > 13) trapTimer = 0
}
function activateSeal(o) {
  if (p.vault) {
    notify("Sun cache already opened")
    return
  }
  let i = seals.indexOf(o.name)
  if (i !== (p.sequence || 0)) {
    p.sequence = 0
    notify("The stones dim. Follow the sun from its rising.")
    return
  }
  p.sequence = i + 1
  burst(o.x, o.g.position.y + 2, o.z, gold, 35)
  tone(390 + i * 170, 0.67)
  if (i < 2) {
    notify("Sun cipher  ·  " + (i + 1) + " / 3")
    return
  }
  p.vault = true
  p.bag.push(4)
  earn(140, 70)
  save()
  notify("Sun cache  ·  Legendary sky steel")
}
function contracts() {
  const quests = [
    ["Clear the roads", p.kills, 5, 42],
    ["Survey the realms", p.visited.length, 7, 120],
    ["Sun cipher · east of the desert road", p.vault ? 3 : p.sequence || 0, 3, 52],
    ["Recover lost caches", things.filter((o) => o.name === "Reliquary" && p.taken.includes(o.key)).length, 3, 72],
    ["For the apothecary", p.taken.length, 5, 35],
  ]
  const root = $("contracts")
  for (let [idx, [title, n, total, reward]] of quests.entries()) {
    let el = document.createElement("button")
    let done = p.contracts?.includes(idx)
    el.textContent =
      title + " · " + (done ? "Complete" : n >= total ? "Claim " + reward + " gold" : n + " / " + total)
    el.disabled = done || n < total
    el.onclick = () => {
      p.contracts ??= []
      p.contracts.push(idx)
      earn(reward, reward)
      save()
      panel("journal")
    }
    root.append(el)
  }
}

function patrol(a, dt) {
  if (a.i < 2 || a.civil) return null
  const itinerary = [
    { x: 0, z: 8 },
    { x: 0, z: 24 },
    { x: 0, z: 41 },
    { x: 0, z: 24 },
    { x: -3, z: 9 },
    { x: -28, z: 8 },
    { x: -62, z: 8 },
    { x: -30, z: 8 },
    { x: 4, z: 9 },
  ]
  let point = itinerary[a.path]
  if (distance(a, point) < 1) {
    a.path = (a.path + 1) % itinerary.length
    if (a.path === 0) a.score++
  }
  return point
}

const familiar = wildcat()
familiar.visible = false
let bite = 0
function spiritBond(dt) {
  familiar.visible = p.role === 3
  if (!familiar.visible) return
  let o = familiar.position
  let enemy = aim && aim.hp > 0 && distance(aim) < 16 ? aim : null
  let x = enemy ? enemy.x + 1 : p.x - 1.4 * cos(angle),
    z = enemy ? enemy.z + 1 : p.z + 1.4 * sin(angle)
  o.x += (x - o.x) * min(1, dt * 5)
  o.z += (z - o.z) * min(1, dt * 5)
  o.y = ground(o.x, o.z) + 0.06 * abs(sin(clock * 11))
  familiar.rotation.y = Math.atan2(o.x - x, o.z - z)
  bite -= dt
  if (enemy && distance(o, enemy) < 2.6 && bite < 0) {
    bite = 1.2
    hit(enemy, 6 + p.level, false)
  }
}
const hazards = []
function warning(e) {
  if (!e.boss) return
  let count = [0, 3, 4, 6, 8, 5, 10][e.id]
  for (let i = 0; i < count; i++) {
    let a = (PI * 2 * i) / count + clock
    let x = p.x + 5.4 * cos(a),
      z = p.z + 5.4 * sin(a)
    const o = hazards.find((h) => h.left <= 0) || {
      ring: part(scene, "ring", "!#ff8849", 0, 0, 0, 2, 2, 0.55, 0, PI / 2),
    }
    if (!hazards.includes(o)) hazards.push(o)
    Object.assign(o, { x, z, left: 0.93 + 0.13 * i, color: sites[e.id][3] })
    o.ring.position.set(x, ground(x, z) + 0.23, z)
    o.ring.visible = true
  }
}
function resolveHazards(dt) {
  for (const h of hazards) {
    if (h.left <= 0) continue
    h.left -= dt
    if (h.left <= 0) {
      h.ring.visible = false
      burst(h.x, h.ring.position.y, h.z, h.color)
      if (distance(h) < 2 && roll <= 0 && guard <= 0 && alt < 0.7) p.hp -= block ? 4 : 15
    }
  }
}
function windAudio() {
  let buffer = audio.createBuffer(1, 2 * audio.sampleRate, audio.sampleRate),
    samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain()
  filter.type = "lowpass"
  source.buffer = buffer
  source.loop = true
  source.connect(filter).connect(gain).connect(audio.destination)
  gain.gain.value = 0
  source.start()
  return () => {
    const river = clamp(1 - abs(p.z - 34) / 14, 0, 1)
    gain.gain.setTargetAtTime(muted || mode ? 0 : 0.048 + river * 0.08, audio.currentTime, 0.3)
    filter.frequency.setTargetAtTime(330 + river * 970 + sin(clock * 0.71) * 120, audio.currentTime, 0.3)
  }
}
let ambience
