// Sonido: efectos y música de fondo (melodía original) con osciladores, sin archivos externos.
const Sound = {
  muted: false,
  ev: null,
  beep(scene, freq, dur, type = 'square', vol = 0.05) {
    if (this.muted) return
    try {
      const ctx = scene.sound.context
      if (!ctx) return
      const o = ctx.createOscillator(), v = ctx.createGain()
      o.type = type; o.frequency.value = freq; v.gain.value = vol
      o.connect(v); v.connect(ctx.destination)
      o.start(); o.stop(ctx.currentTime + dur)
    } catch (e) { /* sin audio */ }
  },
  startMusic(scene) {
    this.stopMusic()
    const mel = [659, 0, 784, 0, 880, 784, 659, 0, 587, 0, 659, 0, 523, 0, 0, 0, 784, 0, 880, 0, 784, 659, 587, 0, 659, 0, 587, 0, 523, 0, 0, 0]
    const bass = [131, 131, 175, 196]
    let i = 0
    this.ev = scene.time.addEvent({
      delay: 170, loop: true, callback: () => {
        const n = mel[i % mel.length]
        if (n) this.beep(scene, n, 0.13, 'square', 0.02)
        if (i % 4 === 0) this.beep(scene, bass[(i >> 2) % bass.length], 0.3, 'triangle', 0.04)
        i++
      }
    })
  },
  stopMusic() { if (this.ev) { this.ev.remove(); this.ev = null } },
  toggleMute() { this.muted = !this.muted; return this.muted }
}
function beep(scene, freq, dur, type, vol) { Sound.beep(scene, freq, dur, type, vol) }
