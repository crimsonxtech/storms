import { films } from './content.js'

export function setupReels() {
  const audio = document.querySelector('#sound')
  const player = document.querySelector('#player')
  const video = player.querySelector('video')
  const status = player.querySelector('.video-status')
  let context, level
  function ambience() {
    context = new AudioContext()
    level = context.createGain()
    level.gain.value = 0
    level.connect(context.destination)
    for (const hz of [73.42, 110, 146.83, 147.1, 220]) {
      const note = context.createOscillator()
      note.frequency.value = hz
      note.connect(level)
      note.start()
    }
  }
  const enabled = () => audio.ariaPressed === 'true'
  function mix() {
    if (!context) return
    const active = enabled() && !player.open && !document.hidden
    level.gain.setTargetAtTime(active ? 0.028 : 0, context.currentTime, 0.2)
  }
  audio.onclick = () => {
    if (!context) ambience()
    context.resume()
    audio.ariaPressed = String(!enabled())
    audio.lastElementChild.textContent = enabled() ? 'Sound on' : 'Sound off'
    mix()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause()
    mix()
  })
  document.querySelectorAll('[data-reel]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.reel
      const title = films[key]?.title || 'Storms of Sid'
      player.querySelector('.label').textContent = title + '   /   Concept reel'
      status.textContent = 'Loading…'
      video.muted = !enabled()
      video.poster = '/media/' + (films[key]?.stills[0][0] || 'river') + '.webp'
      video.querySelector('track').src = '/media/' + key + '.vtt'
      video.src = '/media/' + key + '.mp4'
      player.showModal()
      mix()
      video.play().catch(() => {
        if (player.open && !video.error) status.textContent = 'Press play to start.'
      })
    }
  })
  video.onplaying = () => {
    status.textContent = ''
  }
  video.onwaiting = () => {
    status.textContent = 'Buffering…'
  }
  video.onerror = () => {
    status.textContent = 'This reel could not load. You can still browse the film stills in the archive.'
  }
  player.addEventListener('close', () => {
    video.pause()
    video.removeAttribute('src')
    video.load()
    mix()
  })
}
