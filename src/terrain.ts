const $ = (id: string) => document.getElementById(id) as any
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.07, 490),
  renderer = new T.WebGLRenderer({ antialias: true, canvas: $("view") })
let quality = 2
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio([0.58, 0.8, 1, 1.3][quality])
  renderer.setSize(innerWidth, innerHeight)
  renderer.shadowMap.enabled = quality > 0
}
resize()
onresize = resize
renderer.shadowMap.type = T.PCFShadowMap
const hemi = new T.HemisphereLight(0xfffaff, 0xb6a1bd, 1.56),
  sun = new T.DirectionalLight(0xffe4b5, 2)
scene.add(hemi, sun, sun.target)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 145 })
sun.shadow.mapSize.set(1536, 1536)
sun.shadow.normalBias = 0.035
sun.shadow.bias = -0.00035
scene.fog = new T.FogExp2(0xccdcf4, 0.007)
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  C = (c: any) => new T.Color(c),
  { sin, cos, PI, hypot, abs, min, max, floor } = Math,
  clamp = (v, a, b) => min(b, max(a, v))
let seed = 231
function rand(n = 1) {
  seed = (seed * 16807) % 2147483647
  return (n * seed) / 2147483647
}
function group(parent = scene, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const sky = new T.Mesh(
  new T.SphereGeometry(410, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { day: { value: 1 } },
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `
varying vec3 v;uniform float day;
void main(){
vec3 d=normalize(v);float h=max(0.,d.y);
float s=distance(d,normalize(vec3(-.47,.34,-1.)));
vec3 c=mix(vec3(1.,.88,.69),vec3(.09,.52,.82),smoothstep(-.08,.36,h));
c=mix(c,vec3(.045,.19,.51),smoothstep(.25,.92,h));
c+=vec3(1.,.67,.29)*(.09/(s+.025)+1.-smoothstep(.046,.05,s));
c=mix(vec3(.055,.08,.22)+.08*c,c,day);
gl_FragColor=vec4(c,1.);}`,
  }),
)
scene.add(sky)
const geos = {
  rock: new T.DodecahedronGeometry(1),
  gem: new T.OctahedronGeometry(1),
  cone: new T.ConeGeometry(1, 1, 9),
  box: new T.BoxGeometry(),
  round: new T.CylinderGeometry(1, 1, 1, 12),
  taper: new T.CylinderGeometry(0.65, 1, 1, 10),
  flare: new T.CylinderGeometry(1, 0.55, 1, 10),
  ring: new T.TorusGeometry(1, 0.05, 6, 40),
  leaf: new T.ConeGeometry(1, 1, 4),
}
const materials = new Map()
function part(g, k, c, x, y, z, w, h = w, d = w, rz = 0, rx = 0, ry = 0) {
  if (!materials.has(c))
    materials.set(
      c,
      typeof c === "string" && c.startsWith("!")
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.82 }),
    )
  let m = new T.Mesh(geos[k], materials.get(c))
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  m.rotation.set(rx, ry, rz)
  g.add(m)
  m.castShadow = m.receiveShadow = true
  return m
}
const land = group(),
  tiles = []
function batch() {
  land.updateMatrixWorld(true)
  let buckets = new Map()
  land.traverse((m) => {
    if (!m.isMesh) return
    let p = V().setFromMatrixPosition(m.matrixWorld),
      key = [m.geometry.id, m.material.type, floor(p.x / 48), floor(p.z / 48)].join()
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(m)
  })
  for (let list of buckets.values()) {
    let first = list[0],
      mat = first.material.clone()
    mat.color.set(0xffffff)
    let b = new T.InstancedMesh(first.geometry, mat, list.length),
      size = 0
    list.forEach((m, i) => {
      b.setMatrixAt(i, m.matrixWorld)
      b.setColorAt(i, m.material.color)
      size = max(size, m.matrixWorld.getMaxScaleOnAxis())
    })
    if (first.geometry === geos.leaf && size < 1) mat.onBeforeCompile = windShader
    b.castShadow = size > 0.5
    b.receiveShadow = true
    b.computeBoundingSphere()
    b.userData.range = size < 0.6 ? 65 : size < 3 ? 125 : 350
    scene.add(b)
    tiles.push(b)
  }
  land.clear()
}
const sites = [
  ["Eldoria", 0, 12, 0xffce79],
  ["Emerald Wilds", -64, 0, 0x63edb6],
  ["Frostveil", -58, -65, 0xbaf5ff],
  ["Ashen Dominion", 60, -62, 0xff7456],
  ["Celestial Archipelago", 72, 2, 0x8ddfff],
  ["Sunscar Desert", 70, 69, 0xffca65],
  ["The Abyss", 0, -98, 0xcf87ff],
]
function zone(x, z) {
  let id = 0,
    best = Infinity
  sites.forEach(([, a, b], i) => {
    let l = hypot(x - a, z - b)
    if (l < best) {
      id = i
      best = l
    }
  })
  return id
}
function road(z) {
  return z > 43 ? sin((z - 43) * 0.19) * 3.3 : 0
}
function height(x, z) {
  let hill = clamp((z - 42) / 16, 0, 1),
    skyland = clamp((x - 34) / 30, 0, 1) * clamp((45 - abs(z)) / 25, 0, 1)
  let river = clamp((8 - abs(z - 34)) / 4, 0, 1) * clamp((53 - abs(x)) / 14, 0, 1)
  return (
    1 +
    hill * hill * (3 - 2 * hill) * 12 +
    skyland * 16 -
    3 * river +
    clamp((abs(x) - 11) / 22, 0, 1) * (1.15 * sin(x * 0.15) * cos(z * 0.2) + 0.65 * sin(z * 0.31 + x * 0.12))
  )
}
function ground(x, z) {
  return abs(x) < 3.4 && abs(z - 34) < 9 ? 1.28 : height(x, z)
}
const grass = [0x86b448, 0x358760, 0xe4f7ff, 0x623d42, 0x70b79a, 0xeab45e, 0x433361]
function terrain() {
  let points = [],
    colors = [],
    indices = []
  for (let i = 0; i <= 246; i++)
    for (let j = 0; j <= 240; j++) {
      let x = j - 120,
        z = i - 132,
        h = height(x, z),
        id = zone(x, z),
        n = points.length / 3
      points.push(x, h, z)
      let col = C(grass[id]).multiplyScalar(0.76 + rand(0.34) + 0.12 * sin(x * 0.4 + z * 0.22))
      if (h < 0.6) col = C(0xe4ce98)
      if (
        abs(x - road(z)) < 2.3 + rand(0.65) ||
        (abs(z - 8) < 2 && abs(x) < 71) ||
        (abs(x - 62) < 2 && abs(z) < 68) ||
        (abs(x + 60) < 2 && z < 8 && z > -66) ||
        (abs(z + 65) < 2 && abs(x) < 63) ||
        (abs(x) < 12 && z > -9 && z < 15)
      )
        col = C(id === 0 && z < 16 ? 0xc4aa88 : 0xd9b072).multiplyScalar(0.72 + rand(0.34))
      colors.push(...col.toArray())
      if (i * j) indices.push(n - 242, n - 1, n, n - 242, n, n - 241)
    }
  let geo = new T.BufferGeometry()
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3))
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  let m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }))
  scene.add(m)
  m.receiveShadow = true
}
terrain()
const water = part(scene, "box", 0x1abecb, 0, -0.15, 34, 102, 0.2, 12)
water.material.roughness = 0.17
water.castShadow = false
function crystal(g, x, y, z, s, c) {
  part(g, "gem", c, x, y + s, z, s * 0.42, s, s * 0.42)
  part(g, "gem", "!#fff6bf", x, y + s * 1.18, z + s * 0.32, 0.08 * s, 0.46 * s, 0.08 * s)
}
function pine(x, z, s) {
  let g = group(land, x, height(x, z) - 0.2, z),
    ice = zone(x, z) == 2
  part(g, "round", 0x593e39, 0, s * 0.31, 0, s * 0.055, s * 0.62, s * 0.055)
  for (let i = 0; i < 4; i++)
    part(
      g,
      "cone",
      ice ? 0xd4ecff : [0x144e4f, 0x17605a, 0x267657, 0x45905c][i],
      0,
      s * (0.39 + i * 0.16),
      0,
      s * (0.29 - i * 0.044),
      s * 0.47,
      s * (0.29 - i * 0.044),
      0,
      0,
      rand(6),
    )
}
function crown(x, z, s, gold) {
  let g = group(land, x, height(x, z) - 0.2, z)
  part(g, "taper", 0x553139, 0, s * 0.36, 0, s * 0.08, s * 0.74, s * 0.08)
  for (let i = 0; i < 10; i++) {
    let a = i * 2.4,
      r = rand(0.34) * s
    part(
      g,
      "taper",
      0x51313b,
      cos(a) * r * 0.48,
      s * 0.53,
      sin(a) * r * 0.48,
      s * 0.029,
      s * 0.45,
      s * 0.029,
      (-r / s) * 2,
      0,
      -a,
    ).rotation.order = "YXZ"
    part(
      g,
      "rock",
      (gold ? [0xc85821, 0xff9225, 0xffc832, 0xffdc58] : [0x196353, 0x37864e, 0x78ae38, 0xafd548])[floor(i / 3)],
      cos(a) * r,
      s * (0.61 + i * 0.035),
      sin(a) * r,
      s * 0.27,
      s * 0.21,
      s * 0.28,
      rand(0.5),
      rand(0.3),
    )
  }
}

// Keep articulated transforms on the CPU. Submit visible bones together by shape.
const skeletonBatches = new Map()
function drawActors(roots) {
  for (const bucket of skeletonBatches.values()) bucket.count = 0
  for (const root of roots) {
    if (!root.visible) continue
    root.updateMatrixWorld(true)
    root.traverse((m) => {
      if (!m.isMesh) return
      m.layers.disable(0)
      const key = m.geometry.id + "-" + m.material.type
      let b = skeletonBatches.get(key)
      if (!b) {
        let mat = m.material.clone()
        mat.color.set(0xffffff)
        b = new T.InstancedMesh(m.geometry, mat, 2048)
        b.count = 0
        b.frustumCulled = false
        b.castShadow = b.receiveShadow = true
        skeletonBatches.set(key, b)
        scene.add(b)
      }
      b.setMatrixAt(b.count, m.matrixWorld)
      b.setColorAt(b.count++, m.material.color)
    })
  }
  for (const b of skeletonBatches.values()) {
    b.instanceMatrix.needsUpdate = true
    b.instanceColor.needsUpdate = true
  }
}
function windShader(shader) {
  shader.uniforms.windTime = windTime
  shader.vertexShader =
    "uniform float windTime;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
    vec3 transformed = position;
    transformed.x += (position.y+.5)*.18*sin(windTime*2.+instanceMatrix[3].x*.4+instanceMatrix[3].z*.65);
  `,
    )
}
const windTime = { value: 0 }
