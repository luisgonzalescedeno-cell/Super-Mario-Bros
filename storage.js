// Récord guardado en el navegador (si localStorage no está disponible, simplemente no se guarda)
const Store = {
  high() { try { return Number(localStorage.getItem('smp_high')) || 0 } catch (e) { return 0 } },
  saveHigh(n) { try { if (n > this.high()) localStorage.setItem('smp_high', String(n)) } catch (e) { /* sin guardado */ } }
}
