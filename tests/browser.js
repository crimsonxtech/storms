import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'

const data = mkdtempSync(join(tmpdir(), 'storms-browser-'))
const port = process.env.TEST_PORT || '4189'
const server = spawn(process.execPath, ['server/index.js'], {
  env: { ...process.env, STORMS_DATA_DIR: data, HOST: '127.0.0.1', PORT: port },
  stdio: ['ignore', 'pipe', 'inherit'],
})
const errors = []
let browser
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('Server failed to start')
    }),
  ])
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const mobile = width < 800
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(8000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
    })
    await page.goto('http://127.0.0.1:' + port)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width)
    assert.equal(await page.locator('h1').innerText(), 'Ancient stories.\nHuman emotions.')
    assert.equal(await page.locator('.brand img').getAttribute('src'), '/storms.png')
    assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'), '/storms.png')
    assert.equal(await page.locator('#founder-title').innerText(), 'Amireddy\nSiddhartha')
    assert.equal(await page.locator('#founder img').getAttribute('src'), '/media/founder.webp')
    for (const container of ['#menu', 'footer']) {
      const link = page.locator(container + ' .instagram')
      assert.equal((await link.textContent()).trim(), '@storms.of.sid')
      assert.equal(await link.getAttribute('href'), 'https://www.instagram.com/storms.of.sid/#')
    }
    if (mobile) assert.equal(await page.locator('canvas').count(), 0)
    assert.equal(await page.locator('.index .total').innerText(), '04')
    await page.click('[data-scene="-1"]')
    await page.waitForSelector('#scenes img.active[data-key="hanuman"]')
    assert.equal(await page.locator('h1').innerText(), 'He saw Ram.\nHe was home.')
    assert.equal(await page.locator('.index b').innerText(), '04')
    await page.click('[data-scene="1"]')
    await page.waitForSelector('#scenes img.active[data-key="river"]')
    await page.click('[data-scene="1"]')
    await page.waitForFunction(() => document.querySelector('h1').textContent.includes('Two brothers'))
    await page.click('[data-scene="-1"]')
    await page.waitForFunction(() => document.querySelector('.index b').textContent === '01')
    await page.click('.reel')
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0.1)
    assert.ok(await page.locator('video').evaluate((v) => v.muted && Math.abs(v.duration - 30) < 0.1))
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('#player').isHidden())
    assert.equal(await page.locator('.reel').evaluate((el) => getComputedStyle(el).outlineStyle), 'none')
    await page.click('#sound')
    assert.equal(await page.locator('#sound').evaluate((el) => getComputedStyle(el).outlineStyle), 'none')
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'true')
    await page.click('#sound')
    await page.click('#open-menu')
    const menu = page.locator('#menu')
    const fits = () =>
      menu.evaluate((el) => el.clientHeight === el.scrollHeight && el.clientWidth === el.scrollWidth)
    const card = await menu.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished))
      return {
        fraction: el.getBoundingClientRect().height / innerHeight,
        filter: getComputedStyle(el).backdropFilter,
      }
    })
    assert.ok(Math.abs(card.fraction - 0.6) < 0.01)
    assert.match(card.filter, /blur\(/)
    assert.ok(await fits())
    if (mobile) {
      await page.setViewportSize({ width: 568, height: 320 })
      assert.ok(await fits())
      await page.setViewportSize({ width, height })
    }
    await page.mouse.click(width / 2, height - 20)
    assert.ok(await menu.isHidden())
    await page.click('#open-menu')
    await page.click('#menu a[href="#studio"]')
    assert.ok(await menu.isHidden())
    await page.click('.study-tabs button:nth-child(2)')
    assert.ok(await page.locator('#studies .active').evaluate((img) => img.src.endsWith('flame.webp')))
    await page.locator('input[type=range]').press('End')
    assert.equal(
      await page.locator('.compare').evaluate((el) => el.style.getPropertyValue('--split')),
      '100%',
    )
    for (const key of ['river', 'brothers', 'sky', 'hanuman']) {
      await page.click('[data-film="' + key + '"]')
      const first = await page.locator('.still img').getAttribute('src')
      if (key === 'hanuman') {
        assert.equal(await page.locator('#film-title').innerText(), 'When Hanuman Met Ram')
        assert.equal(first, '/media/hanuman.webp')
      }
      await page.click('[data-still="1"]')
      assert.notEqual(await page.locator('.still img').getAttribute('src'), first)
      if (key === 'hanuman') {
        await page.click('[data-still="1"]')
        assert.equal(await page.locator('.still img').getAttribute('src'), '/media/devotion.webp')
      }
      await page.click('#film [data-reel]')
      await page.waitForFunction(() => document.querySelector('video').currentTime > 0.1)
      assert.equal(await page.locator('video track').getAttribute('src'), '/media/' + key + '.vtt')
      if (key === 'hanuman')
        assert.ok(await page.locator('video').evaluate((v) => Math.abs(v.duration - 12) < 0.1))
      await page.click('#player .close')
      await page.click('#film .close')
    }
    await page.click('#open-menu')
    await page.click('#menu a[href="#investment"]')
    await page.waitForFunction(() => document.querySelector('select').selectedIndex === 1)
    assert.equal(await page.locator('option').count(), 8)
    await page.fill('input[name=name]', 'Browser test')
    await page.fill('input[name=reply]', '@demo')
    await page.fill('textarea', 'Test inquiry')
    await page.click('[type=submit]')
    await page.waitForFunction(() => document.querySelector('#feedback').textContent.includes('received'))
    await page.click('footer [data-legal]')
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('#legal').isHidden())
    assert.ok(
      await page.evaluate(() =>
        Array.from(document.images).every((img) => img.naturalWidth > 0 || !img.getAttribute('src')),
      ),
    )
    console.log('Passed', width, height)
    await page.close()
  }
  const db = new DatabaseSync(join(data, 'inquiries.sqlite'), { readOnly: true })
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM inquiries').get().n, 2)
  db.close()
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  server.kill()
  rmSync(data, { recursive: true, force: true })
}
