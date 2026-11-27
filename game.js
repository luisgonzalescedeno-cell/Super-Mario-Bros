/* global Phaser */
// Clon estilo Super Mario Bros (NES) hecho con Phaser 3.
// Todos los gráficos se dibujan por código (sin assets externos).

const T = 16                 // tamaño de tile
const COLS = 160             // ancho del nivel en tiles
const WORLD_W = COLS * T
const H = 224                // resolución NES: 256 x 224
const GROUND_ROW = 12        // fila del suelo (y = 192)

const config = {
  type: Phaser.AUTO,
  width: 256,
  height: H,
  backgroundColor: '#6b8cff',
  parent: 'game',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 800 }, debug: false } },
  scene: { preload, create, update }
}

// espera a que cargue la tipografía pixelada (si no hay internet, usa monospace)
const startGame = () => new Phaser.Game(config)
if (document.fonts && document.fonts.load) {
  Promise.race([document.fonts.load('8px "Press Start 2P"'), new Promise(resolve => setTimeout(resolve, 1500))]).then(startGame, startGame)
} else startGame()

// ---------------- utilidades ----------------
function makeTexture(scene, key, w, h, draw) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false })
  draw(g)
  g.generateTexture(key, w, h)
  g.destroy()
}

function beep(scene, freq, dur, type = 'square', vol = 0.05) {
  try {
    const ctx = scene.sound.context
    if (!ctx) return
    const o = ctx.createOscillator()
    const v = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    v.gain.value = vol
    o.connect(v); v.connect(ctx.destination)
    o.start(); o.stop(ctx.currentTime + dur)
  } catch (e) { /* sin audio */ }
}

function drawMario(g, mode) {
  g.fillStyle(0xe52521).fillRect(3, 0, 8, 3).fillRect(2, 2, 11, 1)      // gorra
  g.fillStyle(0xffc89a).fillRect(3, 3, 9, 4)                            // cara
  g.fillStyle(0x6b3b0a).fillRect(3, 3, 2, 3).fillRect(8, 5, 4, 1)      // pelo y bigote
  g.fillStyle(0xe52521).fillRect(2, 7, 10, 3)                           // camiseta
  g.fillStyle(0x2038ec).fillRect(3, 8, 8, 5)                            // overol
  g.fillStyle(0xfcd800).fillRect(4, 9, 1, 1).fillRect(9, 9, 1, 1)       // botones
  g.fillStyle(0x6b3b0a)
  if (mode === 0) g.fillRect(2, 13, 5, 3).fillRect(8, 13, 5, 3)
  if (mode === 1) g.fillRect(0, 13, 5, 3).fillRect(9, 13, 5, 3)
  if (mode === 2) { g.fillRect(1, 12, 5, 3).fillRect(9, 13, 5, 3); g.fillStyle(0xffc89a).fillRect(11, 5, 3, 3) }
}

// ---------------- preload: generar sprites ----------------
function preload() {
  generateTextures(this)
}

// ---------------- create ----------------
function create() {
  const reg = this.registry
  if (reg.get('lives') === undefined) { reg.set('lives', 3); reg.set('score', 0); reg.set('coins', 0) }

  this.dead = false
  this.won = false
  this.timeLeft = 400
  this.isBig = false
  this.locked = false
  this.invuln = false
  if (!this.anims.exists('coin-spin')) {
    this.anims.create({ key: 'coin-spin', frames: [0, 1, 2, 3].map(i => ({ key: 'coin_' + i })), frameRate: 8, repeat: -1 })
    this.anims.create({ key: 'goomba-walk', frames: [{ key: 'goomba' }, { key: 'goomba2' }], frameRate: 6, repeat: -1 })
  }

  this.physics.world.setBounds(0, 0, WORLD_W, H)
  this.physics.world.setBoundsCollision(true, true, true, false)
  this.cameras.main.setBounds(0, 0, WORLD_W, H)

  const gy = GROUND_ROW * T
  // decoración (nubes, colinas, arbustos)
  ;[8, 19, 36, 56, 67, 84, 103, 119].forEach((c, i) => this.add.image(c * T, 28 + (i % 2) * 22, 'cloud').setOrigin(0, 0))
  ;[0, 48, 96, 144].forEach(c => this.add.image(c * T, gy, 'hill').setOrigin(0, 1))
  ;[11, 41, 59, 89, 107, 137].forEach(c => this.add.image(c * T, gy, 'bush').setOrigin(0, 1))

  // ---- bloques sólidos ----
  this.solids = this.physics.add.staticGroup()
  const gaps = [[69, 71], [86, 89], [120, 122]]
  for (let c = 0; c < COLS; c++) {
    if (gaps.some(([a, b]) => c >= a && c < b)) continue
    this.solids.create(c * T + 8, GROUND_ROW * T + 8, 'ground')
    this.solids.create(c * T + 8, (GROUND_ROW + 1) * T + 8, 'ground')
  }
  const add = (c, r, key, isQ) => {
    const b = this.solids.create(c * T + 8, r * T + 8, key)
    if (isQ) b.isQ = true
    return b
  }
  ;[[16, 8], [21, 8], [23, 8], [22, 4], [78, 8], [94, 8], [106, 8], [108, 4], [112, 8]].forEach(([c, r]) => { const b = add(c, r, 'q', true); if ((c === 21 && r === 8) || c === 94 || c === 112) b.item = 'mushroom' })
  ;[[20, 8], [22, 8], [24, 8], [77, 8], [79, 8], [100, 8], [101, 8], [102, 8], [110, 8], [114, 8]].forEach(([c, r]) => add(c, r, 'brick'))
  // tuberías [columna, alto en tiles]
  ;[[28, 2], [38, 3], [46, 4], [57, 4], [128, 2]].forEach(([c, h]) => {
    this.solids.create(c * T + 16, (GROUND_ROW - h) * T + (h * T) / 2, 'pipe' + h)
  })
  // escalera final
  for (let s = 1; s <= 8; s++) for (let k = 0; k < s; k++) add(132 + s - 1, GROUND_ROW - 1 - k, 'stair')

  // monedas sueltas (grupo estático con animación) y hongos
  this.looseCoins = this.physics.add.staticGroup()
  ;[[12, 9], [13, 9], [14, 9], [26, 7], [27, 7], [44, 5], [45, 5], [63, 9], [64, 9], [73, 6], [74, 6], [75, 6], [96, 6], [97, 6], [116, 9], [117, 9]]
    .forEach(([c, r]) => this.looseCoins.create(c * T + 8, r * T + 8, 'coin_0').anims.play('coin-spin'))
  this.mushrooms = this.physics.add.group()

  // meta: bandera y castillo
  const poleX = 146 * T
  this.add.image(150 * T, gy, 'castle').setOrigin(0, 1)
  this.add.image(poleX + 2, 3 * T - 4, 'flagtop')
  this.flagCloth = this.add.image(poleX - 6, 3 * T + 4, 'flagcloth')
  this.add.image(poleX, GROUND_ROW * T, 'pole').setOrigin(0.5, 1)
  this.add.image(poleX, GROUND_ROW * T, 'stair').setOrigin(0.5, 1)
  this.flag = this.physics.add.staticImage(poleX, GROUND_ROW * T - 80, 'pole')
  this.flag.setVisible(false)

  // ---- jugador ----
  this.player = this.physics.add.sprite(40, 150, 'mario')
  this.player.setCollideWorldBounds(true)
  this.physics.add.collider(this.player, this.solids, hitBlock, null, this)
  this.cameras.main.startFollow(this.player, true, 0.15, 0)
  this.cameras.main.setDeadzone(40, H)

  // ---- enemigos ----
  this.enemies = this.physics.add.group()
  ;[22, 40, 51, 53, 80, 82, 97, 99, 111, 113, 126].forEach(c => {
    const e = this.enemies.create(c * T, 140, 'goomba')
    e.active_ = false
    e.anims.play('goomba-walk')
  })
  this.physics.add.collider(this.enemies, this.solids)
  this.physics.add.collider(this.enemies, this.enemies)
  this.physics.add.overlap(this.player, this.enemies, hitEnemy, null, this)
  this.physics.add.collider(this.mushrooms, this.solids)
  this.physics.add.overlap(this.player, this.mushrooms, collectMushroom, null, this)
  this.physics.add.overlap(this.player, this.looseCoins, (p, coin) => {
    popScore(this, coin, 200)
    coin.destroy()
    this.registry.set('coins', this.registry.get('coins') + 1)
    addScore(this, 200)
    beep(this, 988, 0.08); beep(this, 1319, 0.25)
  })
  this.physics.add.overlap(this.player, this.flag, winLevel, null, this)

  // ---- controles ----
  this.cursors = this.input.keyboard.createCursorKeys()
  this.keys = this.input.keyboard.addKeys('W,A,D,SPACE,SHIFT,X')
  this.input.addPointer(2)

  // ---- HUD ----
  const style = { fontSize: '8px', fontFamily: '"Press Start 2P", monospace', color: '#ffffff' }
  const hud = (x, txt) => this.add.text(x, 8, txt, style).setScrollFactor(0).setDepth(20)
  this.hudMario = hud(24, '')
  this.hudCoins = hud(104, ''); this.hudCoins.y = 16; this.add.image(99, 20, 'coin_hud').setScrollFactor(0).setDepth(20)
  this.hudWorld = hud(144, 'WORLD\n 1-1')
  this.hudTime = hud(200, '')

  refreshHud(this)

  // pantalla negra de introducción: WORLD 1-1 / Mario x vidas
  this.locked = true
  this.physics.pause()
  const intro = [
    this.add.rectangle(128, 112, 256, 224, 0x000000).setScrollFactor(0).setDepth(100),
    this.add.text(128, 80, 'WORLD 1-1', { fontSize: '8px', fontFamily: '"Press Start 2P", monospace', color: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(101),
    this.add.image(106, 116, 'mario').setScrollFactor(0).setDepth(101),
    this.add.text(124, 116, 'x  ' + this.registry.get('lives'), { fontSize: '8px', fontFamily: '"Press Start 2P", monospace', color: '#fff' }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(101)
  ]
  this.time.delayedCall(1800, () => {
    intro.forEach(o => o.destroy())
    this.physics.resume()
    this.locked = false
  })

  // temporizador (en SMB un "segundo" dura ~0.4 s)
  this.time.addEvent({
    delay: 400, loop: true, callback: () => {
      if (this.dead || this.won || this.locked) return
      this.timeLeft--
      refreshHud(this)
      if (this.timeLeft <= 0) die(this)
    }
  })
}

function refreshHud(scene) {
  const r = scene.registry
  scene.hudMario.setText('MARIO\n' + String(r.get('score')).padStart(6, '0'))
  scene.hudCoins.setText('x' + String(r.get('coins')).padStart(2, '0'))
  scene.hudTime.setText('TIME\n ' + String(Math.max(0, scene.timeLeft)).padStart(3, '0'))
}

function addScore(scene, n) {
  scene.registry.set('score', scene.registry.get('score') + n)
  refreshHud(scene)
}

// golpear bloques "?" desde abajo
function hitBlock(player, block) {
  if (this.dead || !block.isQ || block.used) return
  if (player.body.touching.up && block.body.touching.down) {
    block.used = true
    block.setTexture('used')
    if (block.item === 'mushroom') { spawnMushroom(this, block); return }
    const coin = this.add.image(block.x, block.y - 16, 'coin')
    this.tweens.add({ targets: coin, y: block.y - 56, duration: 250, yoyo: false, onComplete: () => coin.destroy() })
    this.registry.set('coins', this.registry.get('coins') + 1)
    addScore(this, 200)
    popScore(this, block, 200)
    beep(this, 988, 0.08); beep(this, 1319, 0.25)
  }
}

function hitEnemy(player, enemy) {
  if (this.dead || this.won || this.locked || enemy.squished) return
  if (player.body.velocity.y > 0 && player.y < enemy.y - 6) {
    // aplastar goomba
    enemy.squished = true
    enemy.anims.stop()
    enemy.setTexture('goomba_flat')
    enemy.body.enable = false
    enemy.y += 4
    this.time.delayedCall(500, () => enemy.destroy())
    player.setVelocityY(-200)
    addScore(this, 100)
    popScore(this, enemy, 100)
    beep(this, 200, 0.12, 'square', 0.07)
  } else {
    if (this.invuln) return
    if (this.isBig) shrinkMario(this)
    else die(this)
  }
}

function die(scene) {
  if (scene.dead || scene.won) return
  scene.dead = true
  const lives = scene.registry.get('lives') - 1
  scene.registry.set('lives', lives)
  scene.player.setTexture('mario_jump')
  scene.player.body.checkCollision.none = true
  scene.player.setVelocity(0, -300)
  beep(scene, 330, 0.15); beep(scene, 262, 0.2); beep(scene, 196, 0.4)
  refreshHud(scene)
  if (lives <= 0) {
    msg(scene, 'GAME OVER')
    scene.registry.set('lives', 3); scene.registry.set('score', 0); scene.registry.set('coins', 0)
  }
  scene.time.delayedCall(2200, () => scene.scene.restart())
}

function winLevel() {
  if (this.won || this.dead) return
  this.won = true
  this.player.setVelocity(0, 0)
  this.player.body.allowGravity = false
  const bonus = Math.max(0, this.timeLeft) * 50
  addScore(this, 1000 + bonus)
  beep(this, 523, 0.15); beep(this, 659, 0.15); beep(this, 784, 0.3)
  // la tela baja por el asta y Mario también
  this.tweens.add({ targets: this.flagCloth, y: GROUND_ROW * T - 14, duration: 900 })
  this.tweens.add({ targets: this.player, y: GROUND_ROW * T - 8, duration: 900 })
  msg(this, 'NIVEL COMPLETADO\nBONUS TIEMPO: ' + bonus)
  this.registry.set('lives', 3); this.registry.set('score', 0); this.registry.set('coins', 0)
  this.time.delayedCall(3500, () => this.scene.restart())
}

function msg(scene, text) {
  scene.add.text(128, 90, text, { fontSize: '10px', fontFamily: '"Press Start 2P", monospace', color: '#fff', align: 'center', stroke: '#000', strokeThickness: 3 })
    .setOrigin(0.5).setScrollFactor(0).setDepth(30)
}

// ---------------- update (cada frame) ----------------
function update() {
  const p = this.player
  const cam = this.cameras.main

  // activar goombas cuando entran en pantalla; borrar los que caen
  this.enemies.getChildren().forEach(e => {
    if (!e.active_ && e.x < cam.scrollX + 256 + 24) { e.active_ = true; e.setVelocityX(-28) }
    if (e.active_ && !e.squished) {
      if (e.body.blocked.left) e.setVelocityX(28)
      else if (e.body.blocked.right) e.setVelocityX(-28)
    }
    if (e.y > H + 30) e.destroy()
  })

  this.mushrooms.getChildren().forEach(m => {
    if (!m.body.allowGravity) return
    if (m.body.blocked.left) m.setVelocityX(40)
    else if (m.body.blocked.right) m.setVelocityX(-40)
    if (m.y > H + 30) m.destroy()
  })

  if (this.dead || this.won || this.locked) return

  const onFloor = p.body.blocked.down
  let left = this.cursors.left.isDown || this.keys.A.isDown
  let right = this.cursors.right.isDown || this.keys.D.isDown
  let jump = this.cursors.up.isDown || this.keys.W.isDown || this.keys.SPACE.isDown
  const run = this.keys.SHIFT.isDown || this.keys.X.isDown

  // táctil: mitad de arriba = saltar, abajo izquierda/derecha = mover
  this.input.manager.pointers.forEach(ptr => {
    if (!ptr.isDown) return
    if (ptr.y < this.scale.displaySize.height / 2) jump = true
    else if (ptr.x < this.scale.displaySize.width / 2) left = true
    else right = true
  })

  const max = run ? 150 : 95
  let target = 0
  if (left) { target = -max; p.flipX = true }
  else if (right) { target = max; p.flipX = false }
  p.setVelocityX(Phaser.Math.Linear(p.body.velocity.x, target, onFloor ? 0.2 : 0.1))
  if (!left && !right && Math.abs(p.body.velocity.x) < 5) p.setVelocityX(0)

  if (jump && onFloor) { p.setVelocityY(-320); beep(this, 523, 0.14) }
  if (!jump && p.body.velocity.y < -90) p.setVelocityY(-90) // salto variable

  // animación
  const pre = this.isBig ? 'mario_big' : 'mario'
  if (!onFloor) p.setTexture(pre + '_jump')
  else if (Math.abs(p.body.velocity.x) > 10) p.setTexture(Math.floor(this.time.now / 90) % 2 ? pre + '_run' : pre)
  else p.setTexture(pre)

  if (p.y > H + 20) die(this)
}

// ---------------- clase 2: puntos, hongo, Mario grande ----------------
function popScore(scene, obj, n) {
  const t = scene.add.text(obj.x, obj.y - 8, String(n), { fontSize: '8px', fontFamily: '"Press Start 2P", monospace', color: '#fff' }).setOrigin(0.5).setDepth(15)
  scene.tweens.add({
    targets: t, y: t.y - 36, duration: 500,
    onComplete: () => scene.tweens.add({ targets: t, alpha: 0, duration: 200, onComplete: () => t.destroy() })
  })
}

function spawnMushroom(scene, block) {
  const m = scene.mushrooms.create(block.x, block.y, 'mushroom')
  m.body.allowGravity = false
  m.setDepth(-1)
  beep(scene, 392, 0.15)
  scene.tweens.add({
    targets: m, y: block.y - 16, duration: 300,
    onComplete: () => { m.setDepth(0); m.body.allowGravity = true; m.setVelocityX(40) }
  })
}

function collectMushroom(player, m) {
  if (this.dead || this.won || this.locked) return
  popScore(this, m, 1000)
  m.destroy()
  addScore(this, 1000)
  beep(this, 523, 0.1); beep(this, 659, 0.1); beep(this, 784, 0.2)
  if (!this.isBig) growMario(this)
}

function growMario(scene) {
  const p = scene.player
  scene.locked = true
  scene.physics.pause()
  let i = 0
  const blink = scene.time.addEvent({ delay: 100, loop: true, callback: () => p.setTexture(i++ % 2 ? 'mario' : 'mario_big') })
  scene.time.delayedCall(1000, () => {
    blink.remove()
    scene.isBig = true
    p.setTexture('mario_big')
    p.body.setSize(14, 32)
    p.y -= 8 // mantiene los pies en el suelo
    scene.physics.resume()
    scene.locked = false
  })
}

function shrinkMario(scene) {
  const p = scene.player
  scene.isBig = false
  scene.invuln = true
  p.setTexture('mario')
  p.body.setSize(14, 16)
  p.y += 8
  beep(scene, 330, 0.1); beep(scene, 262, 0.2)
  scene.tweens.add({ targets: p, alpha: 0.3, duration: 100, yoyo: true, repeat: 12, onComplete: () => { p.alpha = 1; scene.invuln = false } })
}
