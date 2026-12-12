let audio: AudioContext | undefined

// Initialize audio only in response to a user action, never on page load.
export function enableAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => undefined)
    return true
  } catch {
    return false
  }
}

export function chime() {
  if (!audio || audio.state !== 'running') return
  const time = audio.currentTime
  const gain = audio.createGain()
  const tone = audio.createOscillator()
  tone.frequency.setValueAtTime(659, time)
  tone.frequency.setValueAtTime(880, time + 0.12)
  gain.gain.setValueAtTime(0.001, time)
  gain.gain.exponentialRampToValueAtTime(0.13, time + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.42)
  tone.connect(gain).connect(audio.destination)
  tone.start(time)
  tone.stop(time + 0.44)
}
