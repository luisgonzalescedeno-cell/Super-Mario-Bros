/* global Phaser, Store, generateTextures */
// Pantalla de título con récord y controles.
class MenuScene extends Phaser.Scene {
  constructor() { super('Menu') }
  preload() { generateTextures(this) }
  create() {
    const f = '"Press Start 2P", monospace'
    const txt = (y, t, size = 8, color = '#fff') => this.add.text(128, y, t, { fontSize: size + 'px', fontFamily: f, color, align: 'center', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5)
    for (let c = 0; c < 4; c++) this.add.image(c * 70 + 10, 24 + (c % 2) * 18, 'cloud').setOrigin(0, 0)
    this.add.image(0, 192, 'hill').setOrigin(0, 1)
    this.add.image(170, 192, 'bush').setOrigin(0, 1)
    for (let c = 0; c < 16; c++) { this.add.image(c * 16 + 8, 200, 'ground'); this.add.image(c * 16 + 8, 216, 'ground') }
    txt(62, 'SUPER MARIO', 16, '#ffd84a')
    txt(84, 'PHASER', 16, '#ffffff')
    this.add.image(128, 176, 'mario')
    txt(112, 'RECORD ' + String(Store.high()).padStart(6, '0'))
    const start = txt(136, 'PRESIONA ENTER\nO TOCA LA PANTALLA')
    this.tweens.add({ targets: start, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 })
    txt(160, 'FLECHAS/AWD mover  SHIFT correr\nESPACIO saltar  P pausa  M sonido', 6)
    const go = () => this.scene.start('Game')
    this.input.keyboard.once('keydown-ENTER', go)
    this.input.keyboard.once('keydown-SPACE', go)
    this.input.once('pointerdown', go)
  }
}
