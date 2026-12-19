import { films, scenes } from './content.js'
import { interests } from './interests.js'
import { setupReels } from './reels.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const offset = (current, step, count) => (current + Number(step) + count) % count
const imagePath = (key) => '/media/' + key + '.webp'

function navigation() {
  const menu = $('#menu')
  $('#open-menu').onclick = () => menu.showModal()
  all('#menu a').forEach((link) => (link.onclick = () => menu.close()))
  all('[data-legal]').forEach((btn) => (btn.onclick = () => $('#legal').showModal()))
  for (const dialog of all('dialog')) {
    dialog.querySelector('.close').onclick = () => dialog.close()
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close()
    })
  }
}

function arrival() {
  const root = $('#scenes')
  $('.index .total').textContent = String(scenes.length).padStart(2, '0')
  $('.line').style.setProperty('--count', scenes.length)
  let current = 0
  function change(step) {
    current = offset(current, step, scenes.length)
    const { title, key } = scenes[current]
    let img = root.querySelector('[data-key="' + key + '"]')
    if (!img) {
      img = new Image()
      img.dataset.key = key
      img.src = imagePath(key)
      img.ariaHidden = 'true'
      img.alt = films[key].stills.find(([id]) => id === key)[1]
      root.insertBefore(img, root.querySelector('canvas'))
    }
    const previous = root.querySelector('img.active')
    const reveal = () => {
      if (scenes[current].key !== key) return
      previous.ariaHidden = 'true'
      img.ariaHidden = 'false'
      previous.classList.remove('active')
      img.classList.add('active')
      $('h1').firstChild.textContent = title[0]
      $('h1 em').textContent = title[1]
      if (!motion.matches)
        $('h1').animate(
          [
            { opacity: 0, translate: '0 10px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 650, easing: 'ease-out' },
        )
      $('.index b').textContent = String(current + 1).padStart(2, '0')
      $('.line').style.setProperty('--step', current * 100 + '%')
    }
    img
      .decode()
      .then(reveal)
      .catch(() => {
        current = scenes.findIndex((s) => s.key === previous.dataset.key)
      })
  }
  root.firstElementChild.dataset.key = 'river'
  all('[data-scene]').forEach((btn) => (btn.onclick = () => change(btn.dataset.scene)))
  $('#arrival').onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) change(e.key === 'ArrowLeft' ? -1 : 1)
  }
  let start
  $('#arrival').addEventListener(
    'touchstart',
    (e) => {
      start = e.touches[0]
    },
    { passive: true },
  )
  $('#arrival').addEventListener(
    'touchend',
    (e) => {
      const end = e.changedTouches[0]
      if (!start || !end) return
      const delta = end.clientX - start.clientX
      if (Math.abs(delta) > 65 && Math.abs(delta) > 2 * Math.abs(end.clientY - start.clientY))
        change(delta > 0 ? -1 : 1)
    },
    { passive: true },
  )
  if (
    !motion.matches &&
    innerWidth > Math.max(800, innerHeight) &&
    !navigator.connection?.saveData &&
    navigator.hardwareConcurrency > 2
  ) {
    import('./atmosphere.js')
      .then(({ atmosphere }) => {
        if (!motion.matches) atmosphere(root, motion)
      })
      .catch(() => {
        /* Keep the static plate when GPU resources are unavailable. */
      })
  }
}

function timeline() {
  const studies = all('#studies img')
  const tabs = all('.study-tabs button')
  const studio = $('#studio')
  const header = $('header')
  const bar = $('#progress')
  let lastStep = -1
  function show(i) {
    tabs.forEach((btn, j) => {
      btn.ariaPressed = String(j === i)
      studies[j].classList.toggle('active', i === j)
      studies[j].ariaHidden = String(i !== j)
    })
  }
  show(0)
  tabs.forEach((btn, i) => (btn.onclick = () => show(i)))
  function scroll() {
    header.classList.toggle('condensed', scrollY > 65)
    bar.style.transform = 'scaleX(' + scrollY / (document.documentElement.scrollHeight - innerHeight) + ')'
    const rect = studio.getBoundingClientRect()
    const travel = rect.height - studio.firstElementChild.offsetHeight
    if (travel <= 1) return
    const step = Math.max(0, Math.min(2, Math.floor((-3 * rect.top) / travel)))
    if (step !== lastStep) show(step)
    lastStep = step
  }
  addEventListener('scroll', scroll, { passive: true })
  addEventListener('resize', scroll)
  scroll()
  const input = $('.compare input')
  input.oninput = () => input.parentNode.style.setProperty('--split', input.value + '%')
}

function archive() {
  const dialog = $('#film')
  const img = $('.still img')
  const coverWidths = { memory: 1122, brothers: 1254, sky: 1254, hanuman: 1672 }
  let film, index
  function still(step) {
    index = offset(index, step, film.stills.length)
    const [key, alt] = film.stills[index]
    img.src = imagePath(key)
    img.alt = alt
  }
  all('[data-film]').forEach((btn) => {
    const key = btn.dataset.film
    const cover = new Image()
    const coverKey = films[key].stills[0][0]
    cover.loading = 'lazy'
    if (coverWidths[coverKey]) {
      cover.sizes = '(max-width: 800px) 86vw, (max-aspect-ratio: 1/1) 86vw, 66vw'
      cover.srcset = `${imagePath(coverKey + '-sm')} 800w, ${imagePath(coverKey)} ${coverWidths[coverKey]}w`
    }
    cover.src = imagePath(coverKey)
    cover.alt = ''
    btn.append(cover)
    btn.onclick = () => {
      film = films[key]
      index = 0
      still(0)
      $('#film-title').textContent = film.title
      $('.synopsis').textContent = film.synopsis
      $('.meta').textContent = film.meta
      $('#film [data-reel]').dataset.reel = key
      dialog.showModal()
      dialog.scrollTop = 0
    }
  })
  all('[data-still]').forEach((btn) => (btn.onclick = () => still(btn.dataset.still)))
  dialog.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') still(-1)
    if (e.key === 'ArrowRight') still(1)
  }
}

function inquiries() {
  const form = $('#contact')
  const select = form.elements.interest
  const feedback = $('#feedback')
  const submit = form.querySelector('[type=submit]')
  Object.keys(interests).forEach((label) => select.add(new Option(label, label)))
  function update() {
    $('#invitation').textContent = interests[select.value]
    feedback.textContent = ''
  }
  select.onchange = update
  function destination() {
    if (location.hash === '#investment') {
      select.selectedIndex = 1
      $('#collaborate').scrollIntoView()
      select.focus({ preventScroll: true })
    } else if (location.hash === '#contact') {
      select.selectedIndex = select.length - 1
    } else return
    update()
  }
  all('a[href="#investment"], a[href="#contact"]').forEach((a) => {
    a.addEventListener('click', () => {
      if (location.hash === a.hash) destination()
    })
  })
  window.addEventListener('hashchange', destination)
  destination()
  update()
  form.onsubmit = async (event) => {
    event.preventDefault()
    const payload = Object.fromEntries(new FormData(form))
    if (Object.values(payload).some((value) => !value.trim())) {
      feedback.textContent = 'Please enter a value in every field.'
      return
    }
    submit.disabled = true
    feedback.textContent = 'Sending…'
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      })
      if (res.status === 429) {
        feedback.textContent = 'Too many messages. Please try again in a few minutes.'
        return
      }
      if (res.status !== 201 || !(await res.json()).saved) throw new Error()
      form.reset()
      update()
      feedback.textContent = 'Thank you. The studio has received your inquiry.'
    } catch {
      feedback.textContent = 'We couldn’t confirm delivery. Please check your connection and try again.'
    } finally {
      submit.disabled = false
    }
  }
}

navigation()
arrival()
timeline()
archive()
inquiries()
setupReels()
