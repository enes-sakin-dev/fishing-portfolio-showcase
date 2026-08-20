class AudioManager {
  audio: HTMLAudioElement | null = null
  last = { bass: 0, level: 0 }
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private dataArray: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(0))
  private smoothBass = 0
  private smoothLevel = 0

  init(audio: HTMLAudioElement) {
    this.audio = audio
  }

  // Must be called after a user gesture (same requirement as AudioContext)
  ensureContext() {
    if (!this.audio) return
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    this.ctx = new AudioContext()
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = 0.8
    const source = this.ctx.createMediaElementSource(this.audio)
    source.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)
    this.dataArray = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount))
  }

  // Returns { bass: 0-1, level: 0-1 } — smoothed each call
  tick(): { bass: number; level: number } {
    if (!this.analyser) return { bass: 0, level: 0 }

    this.analyser.getByteFrequencyData(this.dataArray)

    // Bass: first 6 bins (~20–150 Hz)
    let bassSum = 0
    for (let i = 0; i < 6; i++) bassSum += this.dataArray[i]
    const rawBass = bassSum / (6 * 255)

    // Overall level
    let total = 0
    for (let i = 0; i < this.dataArray.length; i++) total += this.dataArray[i]
    const rawLevel = total / (this.dataArray.length * 255)

    this.smoothBass  = this.smoothBass  * 0.78 + rawBass  * 0.22
    this.smoothLevel = this.smoothLevel * 0.82 + rawLevel * 0.18

    this.last = { bass: this.smoothBass, level: this.smoothLevel }
    return this.last
  }
}

export const audioManager = new AudioManager()
