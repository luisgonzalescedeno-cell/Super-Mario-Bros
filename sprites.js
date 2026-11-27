/* global */
// Pixel art propio al estilo NES (paleta aproximada), generado por código.

const PAL = {
  K: 0x000000, O: 0xc84c0c, P: 0xfcbcb0, W: 0xffffff, T: 0xf8d8a8,
  R: 0xd83800, B: 0x886600, S: 0xf8a038, Y: 0xf8d838, E: 0xf8b058, C: 0x3cbcfc
}

function px(scene, key, rows, w, h) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false })
  rows.forEach((row, y) => {
    for (let x = 0; x < Math.min(row.length, w); x++) {
      const c = PAL[row[x]]
      if (c !== undefined) g.fillStyle(c).fillRect(x, y, 1, 1)
    }
  })
  g.generateTexture(key, w, h)
  g.destroy()
}

function gfx(scene, key, w, h, draw) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false })
  draw(g)
  g.generateTexture(key, w, h)
  g.destroy()
}

// Mario grande: mismo diseño, torso y piernas estirados (14 x 32)
function bigFrom(r) {
  return r.slice(0, 7)
    .concat(r.slice(7, 12).flatMap(x => [x, x]))
    .concat(Array(5).fill(r[12]))
    .concat([r[13], r[13], r[13], r[14], r[14], r[14], r[15], r[15], r[15], r[15]])
}

function generateTextures(scene) {
  // ---------- bloques ----------
  gfx(scene, 'ground', 16, 16, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 0, 16, 16)
    g.fillStyle(0xfcbcb0).fillRect(0, 0, 16, 1).fillRect(0, 0, 1, 7).fillRect(8, 8, 1, 8).fillRect(0, 8, 8, 1).fillRect(8, 0, 1, 1)
    g.fillStyle(0x000000).fillRect(0, 7, 16, 1).fillRect(7, 0, 1, 7).fillRect(3, 8, 1, 8).fillRect(12, 8, 1, 8).fillRect(15, 0, 1, 7).fillRect(0, 15, 16, 1)
  })
  gfx(scene, 'brick', 16, 16, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 0, 16, 16)
    g.fillStyle(0xfcbcb0).fillRect(0, 0, 16, 1).fillRect(0, 4, 16, 1).fillRect(0, 8, 16, 1).fillRect(0, 12, 16, 1)
    g.fillStyle(0x000000).fillRect(0, 3, 16, 1).fillRect(0, 7, 16, 1).fillRect(0, 11, 16, 1).fillRect(0, 15, 16, 1)
      .fillRect(7, 0, 1, 3).fillRect(3, 4, 1, 3).fillRect(11, 4, 1, 3).fillRect(7, 8, 1, 3).fillRect(3, 12, 1, 3).fillRect(11, 12, 1, 3)
  })
  gfx(scene, 'q', 16, 16, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 0, 16, 16)
    g.fillStyle(0xf8b868).fillRect(1, 1, 14, 14)
    g.fillStyle(0x000000).fillRect(2, 2, 1, 1).fillRect(13, 2, 1, 1).fillRect(2, 13, 1, 1).fillRect(13, 13, 1, 1)
    const Q = ['.OOOO.', 'OOOOOO', 'OO..OO', '....OO', '..OOO.', '..OO..', '......', '..OO..', '..OO..']
    Q.forEach((row, y) => { for (let x = 0; x < 6; x++) if (row[x] === 'O') g.fillStyle(0x000000).fillRect(5 + x + 1, 3 + y + 1, 1, 1) })
    Q.forEach((row, y) => { for (let x = 0; x < 6; x++) if (row[x] === 'O') g.fillStyle(0xc84c0c).fillRect(5 + x, 3 + y, 1, 1) })
  })
  gfx(scene, 'used', 16, 16, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 0, 16, 16)
    g.fillStyle(0xfc9838).fillRect(0, 0, 16, 1).fillRect(0, 0, 1, 16)
    g.fillStyle(0x000000).fillRect(2, 2, 1, 1).fillRect(13, 2, 1, 1).fillRect(2, 13, 1, 1).fillRect(13, 13, 1, 1).fillRect(15, 0, 1, 16).fillRect(0, 15, 16, 1)
  })
  gfx(scene, 'stair', 16, 16, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 0, 16, 16)
    g.fillStyle(0xfcbcb0).fillTriangle(0, 0, 16, 0, 0, 16)
    g.fillStyle(0xc84c0c).fillRect(2, 2, 12, 12)
    g.fillStyle(0x000000).fillTriangle(16, 0, 16, 16, 0, 16).fillStyle(0xc84c0c).fillRect(2, 2, 12, 12)
    g.fillStyle(0x000000).fillRect(14, 0, 2, 16).fillRect(0, 14, 16, 2)
  })
  for (let h = 2; h <= 4; h++) {
    gfx(scene, 'pipe' + h, 32, 16 * h, g => {
      g.fillStyle(0x000000).fillRect(0, 0, 32, 14).fillRect(2, 14, 28, 16 * h - 14)
      g.fillStyle(0x00a800).fillRect(1, 1, 30, 12).fillRect(3, 14, 26, 16 * h - 14)
      g.fillStyle(0xb8f818).fillRect(3, 2, 5, 10).fillRect(5, 14, 5, 16 * h - 14)
      g.fillStyle(0x006800).fillRect(24, 2, 6, 10).fillRect(23, 14, 5, 16 * h - 14)
    })
  }

  // ---------- Mario ----------
  const TOP = [
    '....RRRRR.....', '...RRRRRRRRR..', '...BBBSSBS....', '..BSBSSSBSSS..', '..BSBBSSSBSSS.', '..BBSSSSBBBB..',
    '....SSSSSSS...', '...BBRBBB.....', '..BBBRBBRBBB..', '.BBBBRRRRBBBB.', '.SSBRYRRYRBSS.', '.SSSRRRRRRSSS.'
  ]
  const IDLE = TOP.concat(['.SSRRRRRRRRSS.', '...RRR..RRR...', '..BBB....BBB..', '.BBBB....BBBB.'])
  const RUN = TOP.concat(['...RRRRRRRR...', '..BRRR..RRR...', '.BBB....RRBB..', '.BBB.....BBBB.'])
  const JUMP = TOP.slice(0, 8).concat([
    '..BBBRBBRBBBSS', '.BBBBRRRRBBBSS', '.SSBRYRRYRBBS.', '..SRRRRRRRR...',
    '...RRRRRRRR...', '.BBRRR...RRR..', 'BBB.......BBB.', 'BB.........BB.'
  ])
  px(scene, 'mario', IDLE, 14, 16)
  px(scene, 'mario_run', RUN, 14, 16)
  px(scene, 'mario_jump', JUMP, 14, 16)
  const BIGTOP = [
    '....RRRRR.....', '...RRRRRRRRR..', '...RRRRRRRRRR.', '...BBBSSBS....', '..BSBSSSBSSS..', '..BSBBSSSBSSS.',
    '..BBSSSSBBBB..', '...BSSSSSSS...', '....SSSSSS....', '..BBRRBBBRBB..', '.BBBBRBBBRBBB.', 'BBBBBRRRRRBBBB',
    'BBBBRRYRRYRBBB', 'SSBBRRRRRRRBSS', 'SSSBRRRRRRRBSS', 'SSSRRRRRRRRSSS', 'SS.RRRRRRRR.SS', '...RRRRRRRR...',
    '..RRRRRRRRRR..', '..RRRRRRRRRR..'
  ]
  const rows = (t, n) => Array(n).fill(t)
  px(scene, 'mario_big', BIGTOP.concat(rows('..RRRR..RRRR..', 8), rows('.BBBBB..BBBBB.', 1), rows('BBBBBB..BBBBBB', 3)), 14, 32)
  px(scene, 'mario_big_run', BIGTOP.concat(rows('..RRRR..RRRR..', 3), rows('.RRRR....RRRR.', 3), rows('RRRR......RRRR', 2), rows('BBBB......BBBB', 4)), 14, 32)
  px(scene, 'mario_big_jump', BIGTOP.slice(0, 11).concat(['BBBBBRRRRRBBSS', 'BBBBRRYRRYRBSS', 'SSBBRRRRRRRBS.'], BIGTOP.slice(14), rows('..RRRR..RRRR..', 2), rows('.RRRR....RRRR.', 3), rows('RRRR......RRRR', 3), rows('BBB........BBB', 4)).slice(0, 32), 14, 32)

  // ---------- enemigos y objetos ----------
  const G = [
    '......BBBB......', '....BBBBBBBB....', '...BBBBBBBBBB...', '..BBBBBBBBBBBB..', '.BBBKKBBBBKKBBB.',
    '.BBWWKKBBKKWWBB.', 'BBBWWWKBBKWWWBBB', 'BBBWKWWBBWWKWBBB', 'BBBBBBBBBBBBBBBB', '.BBBBBTTTTBBBBB.',
    '..BBBTTTTTTBB...', '....TTTTTTTT....', '...TTTTTTTTTT...', '..KKKTTTTTKKK...'
  ]
  px(scene, 'goomba', G.concat(['.KKKKK....KKKKK.', '.KKKK......KKKK.']), 16, 16)
  px(scene, 'goomba2', G.concat(['..KKKK....KKKK..', '.KKKKKK..KKKKKK.']), 16, 16)
  px(scene, 'goomba_flat', [
    '....BBBBBBBB....', '..BBBBBBBBBBBB..', '.BBKKBBBBBBKKBB.', 'BBBBBBBBBBBBBBBB',
    '..TTTTTTTTTTTT..', '.KKKKTTTTTTKKKK.', 'KKKKKK....KKKKKK'
  ], 16, 8)
  px(scene, 'mushroom', [
    '......EEEE......', '....EEEEEEEE....', '...EERREEEEEE...', '..EEERREEEERREE.', '.EEEEEEEEEERRREE',
    'EEERREEEEEEERREE', 'EERRREEEERREEEEE', 'EEERREEEERRREEEE', '.EEEEEEEEEEEEEE.', '...TTKTTTTKTT...',
    '....TTKTTKTT....', '....TTTTTTTT....', '....TTTTTTTT....', '.....TTTTTT.....'
  ], 16, 16)
  const coinShape = (g, w) => {
    const x = (8 - w) / 2
    g.fillStyle(0xc84c0c).fillRect(x + 1, 0, Math.max(w - 2, 1), 14).fillRect(x, 2, w, 10)
    g.fillStyle(0xf8b838).fillRect(x + 1, 2, Math.max(w - 2, 1), 10)
    if (w > 4) g.fillStyle(0xc84c0c).fillRect(3, 4, 2, 6)
  }
  ;[8, 6, 4, 6].forEach((w, i) => gfx(scene, 'coin_' + i, 8, 14, g => coinShape(g, w)))
  gfx(scene, 'coin', 8, 14, g => coinShape(g, 8))
  gfx(scene, 'coin_hud', 5, 8, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 1, 5, 6).fillRect(1, 0, 3, 8)
    g.fillStyle(0xf8b838).fillRect(1, 1, 3, 6)
    g.fillStyle(0xc84c0c).fillRect(2, 2, 1, 4)
  })

  // ---------- decorado ----------
  const CL = [
    '......WWWW...WWWWW...WWWW......', '....WWWWWWW.WWWWWWW.WWWWWWW....', '...WWWWWWWWWWWWWWWWWWWWWWWWW...',
    '..WWWWWWWWWWWWWWWWWWWWWWWWWWW..', '.WWWWWWWWWWWWWWWWWWWWWWWWWWWWW.'
  ].concat(Array(4).fill('WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW'), [
    'WWWCCWWWWCCWWWWCCWWWWCCWWWWCCWW', '.WCCCWCWWCCCWCWWCCCWCWWCCCWCCW.', '..CCCCCC.CCCCCCC.CCCCCCC.CCCC..', '....CC.....CC......CC......CC..'
  ])
  px(scene, 'cloud', CL, 32, 13)
  gfx(scene, 'hill', 80, 35, g => {
    for (let y = 0; y < 35; y++) {
      const half = Math.min(40, 4 + Math.floor(y * 1.05))
      g.fillStyle(0x000000).fillRect(40 - half, y, half * 2, 1)
      g.fillStyle(0x00a800).fillRect(41 - half, y, half * 2 - 2, 1)
    }
    g.fillStyle(0x000000).fillRect(31, 12, 3, 6).fillRect(47, 12, 3, 6).fillRect(39, 22, 3, 6)
  })
  gfx(scene, 'bush', 48, 16, g => {
    g.fillStyle(0x000000).fillEllipse(10, 11, 22, 14).fillEllipse(24, 8, 26, 18).fillEllipse(38, 11, 22, 14).fillRect(8, 12, 32, 4)
    g.fillStyle(0xb8f818).fillEllipse(10, 11, 20, 12).fillEllipse(24, 8, 24, 16).fillEllipse(38, 11, 20, 12).fillRect(8, 11, 32, 5)
    g.fillStyle(0x58d800).fillRect(6, 9, 2, 1).fillRect(20, 5, 2, 1).fillRect(34, 9, 2, 1).fillRect(12, 13, 2, 1).fillRect(28, 13, 2, 1)
  })

  // ---------- meta ----------
  gfx(scene, 'pole', 4, 160, g => { g.fillStyle(0x80d010).fillRect(1, 0, 2, 160) })
  gfx(scene, 'flagtop', 8, 8, g => { g.fillStyle(0x00a800).fillCircle(4, 4, 4) })
  gfx(scene, 'flagcloth', 16, 14, g => {
    g.fillStyle(0xffffff).fillTriangle(0, 7, 16, 0, 16, 14)
    g.fillStyle(0x00a800).fillCircle(10, 7, 3)
  })
  gfx(scene, 'castle', 80, 80, g => {
    g.fillStyle(0xc84c0c).fillRect(0, 32, 80, 48).fillRect(20, 0, 40, 34)
    ;[0, 24, 48, 68].forEach(x => g.fillStyle(0x6b88ff).fillRect(x + 8, 32, 8, 6)) // almenas inferiores (huecos)
    ;[20, 34, 48].forEach(x => g.fillStyle(0x6b88ff).fillRect(x + 4, 0, 6, 5))      // almenas superiores
    g.fillStyle(0x000000)
    for (let y = 4; y < 80; y += 4) g.fillRect(y < 34 ? 20 : 0, y, y < 34 ? 40 : 80, 1)
    g.fillStyle(0x000000).fillRect(28, 12, 7, 12).fillRect(45, 12, 7, 12).fillRect(32, 58, 16, 22).fillCircle(40, 58, 8)
  })
}
