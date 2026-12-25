const classes = ["Vanguard", "Spellweaver", "Shadowblade", "Wildwarden"],
  dyes = [0xb91e37, 0x2166a7, 0x702caa, 0x16836c],
  hairs = [0xffe7bb, 0x432233, 0xca622d, 0xe1ebff],
  skins = [0xedaf82, 0x975033, 0x5d3428]
function adventurer(dye = red, hair = hairs[0], skin = skins[0], style = 1, role = 0) {
  let g = group(),
    body = group(g, 0, 0.96),
    legs = [],
    arms = [],
    cloth = group(body, 0, 0.69, 0.23)
  const steel = 0x425579
  part(body, "flare", ink, 0, 0.32, 0, 0.36, 0.68, 0.24)
  part(body, "taper", dye, 0, 0, 0, 0.36, 0.39, 0.29)
  for (let y of [0.08, 0.18, 0.56]) part(body, "round", gold, 0, y, 0, y > 0.5 ? 0.38 : 0.3, 0.052, 0.25)
  part(body, "rock", skin, 0, 0.98, 0, 0.25, 0.311, 0.24)
  part(body, "rock", hair, 0, 1.1, 0.038, 0.298, 0.27, 0.281)
  part(body, "round", dye, 0, 0.76, 0, 0.32, 0.16, 0.29)
  part(body, "round", gold, 0, 0.82, 0, 0.313, 0.035, 0.29)
  if (style) {
    part(body, "rock", gold, 0, 1.22, 0.26, 0.14, 0.12, 0.12)
    part(body, "gem", hair, -0.07, 1.04, 0.39, 0.15, 0.39, 0.14, -0.25, -0.42)
  }
  for (let a of [-1, 1]) {
    let leg = group(g, 0.155 * a, 1, 0),
      arm = group(body, 0.39 * a, 0.61)
    legs.push(leg)
    arms.push(arm)
    part(leg, "flare", ink, 0, -0.26, 0, 0.137, 0.52, 0.137)
    part(leg, "flare", steel, 0, -0.71, 0, 0.142, 0.46, 0.15)
    part(leg, "round", gold, 0, -0.52, 0, 0.15, 0.058, 0.15)
    part(leg, "rock", ink, 0, -0.91, -0.055, 0.158, 0.128, 0.23)
    part(arm, "taper", ink, 0, -0.31, 0, 0.115, 0.59, 0.12)
    part(arm, "rock", gold, 0, -0.04, 0, 0.246, 0.2, 0.28)
    part(arm, "rock", steel, 0, 0.02, 0, 0.24, 0.19, 0.29)
    part(arm, "gem", gold, a * 0.12, 0.14, 0, 0.079, 0.22, 0.105, -a * 0.49)
    part(arm, "flare", steel, 0, -0.49, 0, 0.129, 0.31, 0.13)
    part(arm, "round", gold, 0, -0.6, 0, 0.133, 0.06, 0.133)
    part(arm, "rock", wood, 0, -0.71, 0, 0.12, 0.16, 0.13)
    part(body, "rock", hair, a * 0.215, 0.99, 0.063, 0.078, 0.24, 0.219)
    part(body, "box", ink, a * 0.095, 0.975, -0.217, 0.067, 0.028, 0.029)
    part(cloth, "box", gold, a * 0.377, -0.56, 0.04, 0.035, 1.13, 0.04, a * 0.13)
    part(cloth, "box", gold, a * 0.086, -0.37, 0.078, 0.027, 0.23, 0.035, a * 0.77)
    part(cloth, "box", gold, a * 0.086, -0.53, 0.078, 0.027, 0.23, 0.035, -a * 0.77)
  }
  part(cloth, "taper", dye, 0, -0.58, 0, 0.49, 1.16, 0.105)
  part(cloth, "gem", gold, 0, -0.63, 0.12, 0.046, 0.36, 0.033)
  let weapon = group(arms[1], 0, -0.69, 0)
  weapon.rotation.z = 0.45
  weapon.rotation.x = 1.03
  part(weapon, "round", gold, 0, -0.12, 0, 0.042, 0.73, 0.042)
  part(weapon, "box", gold, 0, -0.24, 0, 0.55, 0.09, 0.1)
  let edge = part(weapon, "gem", "!#a5ffff", 0, -0.93, 0, 0.118, 0.78, 0.069)
  if (role == 0) {
    let shield = part(arms[0], "round", gold, -0.13, -0.44, 0, 0.38, 0.12, 0.38, 1.57)
    part(arms[0], "round", slate, -0.21, -0.44, 0, 0.32, 0.1, 0.32, 1.57)
  }
  if (role == 1) part(weapon, "ring", gold, 0, -1.57, 0, 0.25, 0.25, 0.23)
  if (role == 2) arms[0].add(weapon.clone())
  if (role == 3) part(arms[0], "ring", wood, 0, -0.65, 0, 0.32, 0.8, 0.6, 0, 0, 1.57)
  g.userData = { body, arms, legs, cloth, edge }
  return g
}
function gait(g, t, swing, attack = 0, ride = 0) {
  let { body, arms, legs, cloth } = g.userData
  body.position.y = 0.96 + abs(sin(t)) * 0.065 * swing
  body.rotation.y = -attack * 0.93
  cloth.rotation.x = -0.24 - 0.4 * swing + 0.1 * sin(clock * 4)
  arms.forEach((arm, i) => {
    let n = (i ? 1 : -1) * sin(t) * swing
    arm.rotation.x = -n * 0.49 + (i ? attack * 2.1 : 0) + ride * 0.8
    arm.rotation.z = (i ? 1 : -1) * (0.15 + attack * 0.73)
    legs[i].rotation.x = n * 0.67 + ride * 0.59
    legs[i].rotation.z = (i ? 1 : -1) * ride * 0.68
  })
}
function steed(beast = false) {
  let g = group(),
    coat = beast ? 0x1b657d : 0x8e4532
  part(g, "rock", coat, 0, 1.04, 0, 0.47, 0.55, 1.08)
  part(g, "flare", coat, 0, 1.42, -0.72, 0.36, 0.98, 0.36, 0, -0.52)
  part(g, "rock", coat, 0, 1.82, -1.12, 0.29, 0.31, 0.54, 0, -0.43)
  part(g, "rock", ink, 0, 1.6, -0.63, 0.19, 0.56, 0.29, 0, -0.53)
  part(g, "rock", ink, 0, 0.9, 1, 0.14, 0.64, 0.16, 0, -0.41)
  part(g, "rock", wood, 0, 1.39, 0, 0.52, 0.24, 0.54)
  let feet = []
  for (let a of [-1, 1]) {
    part(g, "cone", coat, 0.16 * a, 2.12, -1, 0.094, 0.31, 0.094)
    if (beast) part(g, "gem", glow, 0.25 * a, 2.27, -1, 0.11, 0.54, 0.11, -a * 0.55)
    for (let b of [-1, 1]) {
      let leg = group(g, 0.24 * a, 1, 0.59 * b)
      feet.push(leg)
      part(leg, "taper", coat, 0, -0.43, 0, 0.116, 0.88, 0.12)
      part(leg, "round", ink, 0, -0.88, 0, 0.124, 0.22, 0.14)
    }
  }
  g.userData.feet = feet
  return g
}
function warden(id: number, boss: boolean) {
  let g = group(),
    c = sites[id][3],
    hide = [0x40324d, 0x20433c, 0x375484, 0x462338, 0x465293, 0x934c34, 0x30204e][id]
  part(g, "rock", hide, 0, 1.28, 0, 0.89, 0.96, 0.56)
  part(g, "rock", hide, 0, 2, -0.12, 0.51, 0.55, 0.47)
  part(g, "gem", c, 0, 1.37, -0.55, 0.252, 0.51, 0.16)
  part(g, "ring", gold, 0, 1.37, -0.55, 0.48, 0.48, 0.5)
  for (let a of [-1, 1]) {
    part(g, "gem", glow, a * 0.2, 2, -0.537, 0.16, 0.043, 0.04, a * 0.26)
    part(g, "gem", c, a * 0.45, 2.46, 0, 0.18, 0.64, 0.19, -a * 0.4)
    part(g, "rock", hide, 0.46 * a, 0.45, 0, 0.34, 0.61, 0.39)
    part(g, "rock", hide, a * 0.96, 1.59, 0, 0.54, 0.5, 0.51)
    part(g, "rock", hide, a * 1.23, 0.95, -0.19, 0.37, 0.69, 0.46, 0.22 * a)
    part(g, "round", gold, a * 1.24, 0.72, -0.17, 0.417, 0.15, 0.463, 0.22 * a)
    for (let i = 0; i < 3; i++)
      part(g, "gem", c, a * (0.8 + i * 0.24), 2.16 - i * 0.15, 0.04, 0.18, 0.52, 0.21, -a * (i * 0.38 + 0.2))
    if (boss)
      for (let j = 0; j < id + 1; j++)
        part(g, "gem", c, a * (0.5 + j * 0.31), 2.21 - j * 0.21, 0.53, 0.36, 1.6, 0.28, -a * (0.2 + j * 0.24))
  }
  if (boss) part(g, "ring", "!#ffd779", 0, 1.94, 0.87, 1.65, 1.65, 1.2)
  if (boss) mantle(g, id, c)
  g.scale.setScalar(boss ? 2.45 : 0.69)
  return g
}

function wildcat() {
  const cat = group()
  part(cat, "rock", 0x398a83, 0, 0.45, 0, 0.27, 0.29, 0.63)
  part(cat, "rock", 0x47af99, 0, 0.71, -0.41, 0.31, 0.32, 0.34)
  for (const a of [-1, 1]) {
    part(cat, "leaf", 0x236675, a * 0.19, 0.99, -0.4, 0.13, 0.32, 0.12)
    part(cat, "gem", glow, a * 0.136, 0.74, -0.71, 0.063, 0.036, 0.042)
    for (const b of [-1, 1]) part(cat, "taper", 0x23526a, a * 0.15, 0.22, b * 0.32, 0.089, 0.41, 0.088)
  }
  part(cat, "taper", 0x47af99, 0, 0.66, 0.64, 0.085, 0.72, 0.082, 0, 0.63)
  return cat
}
function mantle(g, id, c) {
  if (id === 1)
    for (let side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        part(g, "taper", 0x705039, side * (0.58 + i * 0.16), 2.7 + i * 0.15, 0.06, 0.07, 0.66, 0.08, side * -0.58)
        part(g, "gem", 0x88da5a, side * (0.47 + i * 0.16), 2.85 + i * 0.15, 0.06, 0.08, 0.24, 0.09, side * 0.37)
      }
    }
  if (id === 2) {
    for (let i = 0; i < 18; i++) {
      let a = i * 0.27
      part(
        g,
        "rock",
        i % 2 ? 0x73b5d3 : 0x396295,
        1.84 * sin(a),
        0.45 + 0.23 * a,
        2.23 * cos(a) + 0.43,
        0.43,
        0.43,
        0.59,
      )
      part(g, "gem", c, 1.84 * sin(a), 0.94 + 0.23 * a, 2.23 * cos(a) + 0.43, 0.13, 0.42, 0.16)
    }
  }
  if (id === 3) {
    for (let i = 0; i < 4; i++) part(g, "flare", 0xe75a21, 0, 0.46 + i * 0.25, 0, 0.645, 0.077, 0.59)
    part(g, "round", ink, 1.67, 1.4, -0.56, 0.068, 2.7, 0.06)
    part(g, "taper", 0xb13e24, 1.67, 2.83, -0.56, 0.72, 0.86, 0.58)
    part(g, "round", gold, 1.67, 3.26, -0.56, 0.54, 0.16, 0.54)
  }
  if (id === 5)
    for (let i = 0; i < 7; i++) {
      let a = i * 0.45
      part(g, "gem", gold, cos(a) * 0.55, 2.3 + sin(a) * 0.55, 0, 0.15, 0.35, 0.11, a - 1.57)
    }
  if (id === 6 || id === 4)
    for (let s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        part(
          g,
          "gem",
          i % 2 ? c : 0x4b4b83,
          s * (1.5 + i * 0.24),
          1.33 + i * 0.23,
          0.56,
          0.35,
          1.24,
          0.19,
          -s * 0.65,
        )
      }
}
