/* global Phaser, T, H, GROUND_ROW, addScore, popScore, beep, die, shrinkMario */
// Enemigos al estilo de la imagen de referencia: sprites, hitboxes e IA propia por tipo.
const EPAL = { K: 0x000000, W: 0xffffff, G: 0x00a800, L: 0x80d010, Y: 0xf8d838, B: 0xb85818, T: 0xf8b878, F: 0xf8d8a8, R: 0xd82800, D: 0x2a2a7a, H: 0x7070d8 }
const SHELL_V = 190
const sym = rows => rows.map(s => s + s.split('').reverse().join(''))

// tipo: textura, animación, hitbox (w, h, desplazamiento), velocidad, IA
const ENEMY = {
  goomba: { tex: 'gb1', anim: 'gb-walk', w: 12, h: 12, ox: 2, oy: 4, spd: 28, chase: true, sight: 90, ledge: false },
  koopa: { tex: 'kp1', anim: 'kp-walk', w: 12, h: 18, ox: 2, oy: 4, spd: 25, chase: false, ledge: true },
  buzzy: { tex: 'bz1', anim: 'bz-walk', w: 12, h: 10, ox: 2, oy: 2, spd: 30, chase: false, ledge: false },
  spiny: { tex: 'sp1', anim: 'sp-walk', w: 12, h: 9, ox: 2, oy: 2, spd: 36, chase: true, sight: 110, ledge: true, spiky: true }
}
const SPAWNS = [['goomba', 22], ['goomba', 40], ['koopa', 51], ['goomba', 53], ['goomba', 80], ['buzzy', 82], ['koopa', 97], ['goomba', 99], ['spiny', 111], ['goomba', 113], ['koopa', 126]]
const PIPES = { 38: 3, 46: 4, 57: 4, 128: 2 } // columna: alto, donde vive una planta piraña

function epx(scene, key, rows, w) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false })
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = EPAL[row[x]]; if (c !== undefined) g.fillStyle(c).fillRect(x, y, 1, 1) } })
  g.generateTexture(key, w, rows.length); g.destroy()
}

function generateEnemyTextures(scene) {
  // Goomba
  const gTop = ['.....KKK', '...KKKBB', '..KBBBBB', '.KBBBBBB', '.KBKKBBB', 'KBBBKKWW', 'KBBBWWWK', 'KBBBWWWK', 'KBBBBBBB', '.KBBBBBB', '..KKTTTT', '....KTTT', '....KTTT']
  epx(scene, 'gb1', sym(gTop.concat(['..KKKKTT', '.KKKKK..', '..KKKK..'])), 16)
  epx(scene, 'gb2', sym(gTop.concat(['..KKKKTT', '..KKKKK.', '.KKKKKK.'])), 16)
  epx(scene, 'gbflat', sym(['....KBBB', '..KBBBBB', '.KBBKWBB', 'KBBBBBBB', '.KKTTTTT', '.KKKTTTT', 'KKKKKKKK']), 16)
  // Koopa Troopa (verde, mira a la izquierda)
  const kTop = ['....KKKK........', '...KYYYYK.......', '..KYYYYYYK......', '..KYWWKYYK......', '..KYWKKYYK......', '..KYYYYYYK......', '...KKYYYKKKKK...', '....KYYKGGGGGK..',
    '...KYYYKGLLGGGK.', '..KYYYYKGLLLGGK.', '..KYYYYKGGLLGGGK', '..KYYYYKGGGGGGGK', '..KYYYKKGLLLLGGK', '...KYYKGGLLLLGGK', '...KYYKGGGLLGGGK', '...KYYKKGGGGGKK.',
    '...KYYYYYYYYYYK.', '...KKYYYYYYYYKK.', '....KKKKKKKKKK..', '...KYYYYKYYYYK..']
  epx(scene, 'kp1', kTop.concat(['..KYYYYYKYYYYYK.', '..KYYYYK.KYYYYK.', '.KKKKKKK.KKKKKK.', '................']), 16)
  epx(scene, 'kp2', kTop.concat(['...KYYYYKYYYYK..', '..KKYYYK.KYYYKK.', '..KKKKK...KKKKK.', '................']), 16)
  epx(scene, 'shell', sym(['....KKKK', '..KKGGLL', '.KGGLLGG', 'KGGLGGGL', 'KGLLGGLL', 'KGGGLLGG', 'KKKKKKKK', 'KYYYYYYY', '.KYKYYKY', '..KKKKKK']), 16)
  // Planta piraña
  const pTop = ['...KKKKK', '..KRRRRR', '.KRRWWRR', '.KRRWWRR', 'KRRRRRRR', 'KRRRRRRR']
  const pStem = ['.....KGG', '.....KGL', '....KGGL', '..KKKGGL', '.KGGKGGL', '.KGGGGGL', '..KKGGGL', '....KGGL'].concat(Array(6).fill('.....KGL'))
  epx(scene, 'pl1', sym(pTop.concat(['KKKKKKKK', '.KWWWWWW', '.KRRRRRR', '..KKRRRR'], pStem)), 16)
  epx(scene, 'pl2', sym(pTop.concat(['KRRRRRRR', 'KKKKKKKK', '.KRRRRRR', '..KKRRRR'], pStem)), 16)
  // Buzzy Beetle
  const bTop = ['................', '.....KKKKKK.....', '...KKDDDDDDKK...', '..KDDDHHDDDDDK..', '.KDDHHHDDDDDDDK.', '.KDHHDDDDDDDDDK.', '.KDDDDDDDDDDDDK.', 'KDDDDDDDDDDDDDDK', 'KKKKKKKKKKKKKKKK', '.KFFFFFFFFFFFFK.']
  epx(scene, 'bz1', bTop.concat(['..KKFFKKKKFFKK..', '...KKK....KKK...']), 16)
  epx(scene, 'bz2', bTop.concat(['..KKKFFKKFFKKK..', '....KKK..KKK....']), 16)
  // Spiny
  const sTop = ['...W...W...W....', '..WWW.WWW.WWW...', '..KRRRRRRRRRRK..', '.KRRRWRRRWRRRRK.', 'KRRRRRRRRRRRRRRK', 'KKKKKKKKKKKKKKKK', '.KYYKFFFFFFFFK..', '.KYWKFFFFFFFFK..', '..KKKKKKKKKKK...']
  epx(scene, 'sp1', sTop.concat(['..KFFK...KFFK...', '.KKKKK..KKKKK...']), 16)
  epx(scene, 'sp2', sTop.concat(['...KFFK.KFFK....', '..KKKKK.KKKKK...']), 16)
}

function spawnEnemies(scene) {
  const A = (k, a, b, r) => { if (!scene.anims.exists(k)) scene.anims.create({ key: k, frames: [{ key: a }, { key: b }], frameRate: r, repeat: -1 }) }
  A('gb-walk', 'gb1', 'gb2', 6); A('kp-walk', 'kp1', 'kp2', 5); A('bz-walk', 'bz1', 'bz2', 6); A('sp-walk', 'sp1', 'sp2', 8); A('pl-bite', 'pl1', 'pl2', 4)
  scene.enemies = scene.physics.add.group()
  SPAWNS.forEach(([kind, c]) => {
    const d = ENEMY[kind]
    const e = scene.enemies.create(c * T, 130, d.tex)
    Object.assign(e, { kind, orig: kind, dir: -1, awake: false, dying: false, moving: false, spiky: !!d.spiky })
    e.body.setSize(d.w, d.h, false); e.body.setOffset(d.ox, d.oy)
    e.anims.play(d.anim)
  })
  scene.physics.add.collider(scene.enemies, scene.solids)
  // los caparazones en movimiento atraviesan a los demás (los elimina el overlap)
  scene.physics.add.collider(scene.enemies, scene.enemies, null, (a, b) => !(a.moving || b.moving || a.dying || b.dying))
  scene.physics.add.overlap(scene.enemies, scene.enemies, (a, b) => {
    const s = a.moving && a.kind === 'shell' ? a : (b.moving && b.kind === 'shell' ? b : null)
    const o = s === a ? b : a
    if (s && o !== s && !o.dying && o.kind !== 'shell') killEnemy(scene, o)
  })
  // plantas piraña: salen y entran del tubo; no salen si Mario está encima
  scene.plants = scene.physics.add.group({ allowGravity: false, immovable: true })
  Object.entries(PIPES).forEach(([col, h]) => {
    const x = col * T + 16, top = (GROUND_ROW - h) * T
    const pl = scene.plants.create(x, top, 'pl1').setOrigin(0.5, 0).setDepth(-1)
    pl.body.setSize(10, 16, false); pl.body.setOffset(3, 0); pl.body.enable = false
    pl.anims.play('pl-bite'); pl.up = false
    scene.time.addEvent({
      delay: 2400, loop: true, callback: () => {
        if (scene.dead || scene.paused) return
        if (!pl.up && Math.abs(scene.player.x - x) < 28) return
        pl.up = !pl.up
        if (pl.up) pl.body.enable = true
        scene.tweens.add({ targets: pl, y: pl.up ? top - 22 : top, duration: 500, onComplete: () => { if (!pl.up) pl.body.enable = false } })
      }
    })
  })
  scene.physics.add.overlap(scene.player, scene.plants, () => hurtMario(scene))
}

function updateEnemies(scene) {
  const cam = scene.cameras.main, p = scene.player, now = scene.time.now
  scene.enemies.getChildren().forEach(e => {
    if (e.y > H + 30) { e.destroy(); return }
    if (e.dying) return
    if (!e.awake) { if (e.x < cam.scrollX + 256 + 24) e.awake = true; else return }
    const onFloor = e.body.blocked.down
    if (e.kind === 'shell') {
      if (e.moving) { if (e.body.blocked.left) e.setVelocityX(SHELL_V); else if (e.body.blocked.right) e.setVelocityX(-SHELL_V) }
      else if (now > e.reviveAt) reviveShell(e)
      return
    }
    const d = ENEMY[e.kind]
    if (e.body.blocked.left) e.dir = 1; else if (e.body.blocked.right) e.dir = -1
    // persigue a Mario si está cerca y a una altura parecida
    const dx = p.x - e.x
    const chasing = d.chase && !scene.dead && Math.abs(dx) < d.sight && Math.abs(p.y - e.y) < 50
    if (chasing) e.dir = dx < 0 ? -1 : 1
    // se detiene en el borde de un precipicio en vez de caer
    if (d.ledge && onFloor && !scene.physics.overlapRect(e.x + e.dir * 10, e.body.bottom + 2, 2, 2, false, true).length) e.dir *= -1
    e.setVelocityX(e.dir * d.spd * (chasing ? 1.4 : 1))
    e.flipX = e.dir > 0
  })
}

function hurtMario(scene) {
  if (scene.dead || scene.won || scene.locked || scene.invuln) return
  if (scene.isBig) shrinkMario(scene); else die(scene)
}

function hitEnemy(player, e) {
  if (this.dead || this.won || this.locked || e.dying) return
  const stomp = player.body.velocity.y > 0 && player.body.bottom - e.body.top < 10
  const now = this.time.now
  if (e.kind === 'shell') {
    if (now < (e.grace || 0)) return
    if (!e.moving) { // patear el caparazón
      e.moving = true; e.grace = now + 250
      e.setVelocityX(player.x < e.x ? SHELL_V : -SHELL_V)
      addScore(this, 400); popScore(this, e, 400); beep(this, 300, 0.08)
      if (stomp) player.setVelocityY(-200)
    } else if (stomp) { // detenerlo de un pisotón
      e.moving = false; e.setVelocityX(0); e.reviveAt = now + 6000; e.grace = now + 250
      player.setVelocityY(-200); addScore(this, 100)
    } else hurtMario(this)
    return
  }
  if (stomp && !e.spiky) stompEnemy(this, e, player); else hurtMario(this)
}

function stompEnemy(scene, e, player) {
  player.setVelocityY(-200); addScore(scene, 100); popScore(scene, e, 100); beep(scene, 200, 0.12, 'square', 0.07)
  e.anims.stop()
  if (e.kind === 'goomba') {
    e.dying = true; e.setTexture('gbflat'); e.body.enable = false; e.y += 4
    scene.time.delayedCall(500, () => e.destroy())
    return
  }
  const oh = e.height
  e.kind = 'shell'; e.setTexture('shell'); e.y += (oh - e.height) / 2
  if (e.orig === 'buzzy') e.setTint(0x7a7aff)
  e.body.setSize(12, 9, false); e.body.setOffset(2, 1)
  e.setVelocityX(0); e.moving = false; e.grace = scene.time.now + 250; e.reviveAt = scene.time.now + 6000
}

function reviveShell(e) {
  const d = ENEMY[e.orig], oh = e.height
  e.kind = e.orig; e.clearTint(); e.setTexture(d.tex); e.y -= (e.height - oh) / 2 + 1
  e.body.setSize(d.w, d.h, false); e.body.setOffset(d.ox, d.oy)
  e.anims.play(d.anim, true); e.dir = -1
}

function killEnemy(scene, e) {
  e.dying = true; e.body.checkCollision.none = true; e.anims.stop()
  e.setVelocity(0, -160); e.flipY = true
  addScore(scene, 100); popScore(scene, e, 100); beep(scene, 260, 0.1, 'square', 0.06)
  scene.time.delayedCall(1500, () => e.destroy())
}
