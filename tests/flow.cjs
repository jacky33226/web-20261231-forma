const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const url = process.argv[2] || 'http://127.0.0.1:49771/'
const errors = []
const action = (k) => '[data-act="' + k + '"]'
const out = process.env.SCREENSHOTS
async function open(ctx, hash = '') {
  const p = await ctx.newPage()
  p.setDefaultTimeout(9000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()])
  })
  p.on('requestfailed', (r) => {
    if (r.failure().errorText !== 'net::ERR_ABORTED') errors.push(r.url())
  })
  await p.goto(url + hash, { timeout: 30000 })
  await p.waitForSelector('nav')
  return p
}
async function check(p, label, axe = false) {
  const w = p.viewportSize().width
  const info = await p.evaluate(() => [
    document.documentElement.scrollWidth,
    ...Array.from(
      document.querySelectorAll('header,main,dialog[open],article,nav,form,.panel,.btn,h1,.chip'),
    )
      .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
      .map((e) => e.outerHTML.slice(0, 105)),
  ])
  assert.ok(info[0] <= w && info.length === 1, label + ' ' + JSON.stringify(info))
  if (out) {
    fs.mkdirSync(out, { recursive: true })
    await p.screenshot({ path: out + '/' + label + '.png', animations: 'disabled' })
  }
  if (axe) {
    await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
    const violations = await p.evaluate(async () =>
      (await axe.run()).violations.map((x) => [
        x.id,
        x.nodes[0].html.slice(0, 100),
        x.nodes[0].failureSummary,
      ]),
    )
    assert.deepEqual(violations, [], label + ' ' + JSON.stringify(violations))
  }
}
async function context(browser, width) {
  return browser.newContext({
    viewport: { width, height: width <= 320 ? 640 : 880 },
    isMobile: width <= 768,
    hasTouch: width <= 768,
    reducedMotion: 'reduce',
    timezoneId: 'America/Los_Angeles',
  })
}
async function failWrites(p) {
  await p.evaluate(() => {
    const original = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = original
      throw new DOMException('Quota', 'QuotaExceededError')
    }
  })
}
async function startup(browser) {
  const ctx = await context(browser, 390)
  await ctx.addInitScript(() => {
    if (!sessionStorage.failed) {
      sessionStorage.failed = '1'
      indexedDB.open = () => {
        throw Error('Unavailable')
      }
    }
  })
  const p = await ctx.newPage()
  await p.goto(url)
  await p.click(action('retry'))
  await p.waitForSelector('nav')
  await ctx.close()
}

async function flow(browser, w, l) {
  const ctx = await context(browser, w)
  const p = await open(ctx),
    label = w + '-' + l,
    audit = w === 1440 && l === 0
  const click = (k) => p.click(action(k))
  try {
    await p.selectOption('#lang', String(l))
    assert.equal(await p.locator('article').count(), 6)
    await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
    await check(p, label, audit)
    await click('filter:2')
    assert.equal(await p.locator('article').count(), 2)
    await p.fill('#q', 'Nothing!')
    await click('reset')
    await p.fill('#q', '色彩')
    assert.equal(await p.locator('article').count(), 1)
    await click('save:1')
    await p.waitForSelector('.star[aria-pressed=true]')
    await p.locator('.hero a').focus()
    await p.keyboard.press('Enter')
    await click('enroll:1:1')
    await p.waitForSelector('video')
    await p.evaluate(async () => {
      const v = document.querySelector('video')
      await v.play()
    })
    await p.waitForFunction(() => document.querySelector('video').currentTime > 0.1)
    await p.evaluate(() => document.querySelector('video').pause())
    await check(p, label + '-lesson', audit)
    await p.fill('#note', '練習 <tag> 60% 🟣')
    await click('next:1:0')
    await p.waitForSelector(action('next:1:1'))
    await p.reload()
    assert.equal(await p.inputValue('#note'), '練習 <tag> 60% 🟣')
    assert.equal(await p.inputValue('#lang'), String(l))
    await click('next:1:1')
    await p.waitForSelector('#test')
    await check(p, label + '-quiz', audit)
    for (const answers of [
      [0, 1, 0],
      [1, 0, 1],
    ]) {
      for (const [i, j] of answers.entries()) await p.check('input[name=q' + i + '][value="' + j + '"]')
      await p.click('#test button')
      await p.waitForSelector('#test[data-attempt="' + (answers[0] + 1) + '"]')
      assert.equal(await p.innerText('.result b'), answers[0] ? '3 / 3' : '0 / 3')
      assert.equal(await p.locator('aside a[href="#course/1/3"]').count(), answers[0])
    }
    await p.click('a[href="#course/1/3"]')
    await p.waitForSelector('.certificate')
    await check(p, label + '-cert', audit)
    const code = await p.innerText('.certificate p:last-of-type')
    const [file] = await Promise.all([p.waitForEvent('download'), click('download:1')])
    assert.ok(fs.readFileSync(await file.path(), 'utf8').includes(code.split(' · ')[1]))
    if (audit) assert.ok((await p.pdf()).length > 5000)
    await p.click('nav [href="#mine"]')
    await click('filter:1')
    assert.equal(await p.locator('article').count(), 1)
    await p.click('article a')
    await p.waitForSelector('.certificate')
    assert.equal(await p.innerText('.certificate p:last-of-type'), code)
  } finally {
    await ctx.close()
  }
}
async function edge(browser) {
  const ctx = await context(browser, 390)
  const skip = await open(ctx, '#course/1')
  const jump = async (hash) => {
    await skip.focus('.skip')
    await skip.keyboard.press('Enter')
    assert.equal(await skip.evaluate(() => document.activeElement.tagName), 'MAIN')
    assert.equal(new URL(skip.url()).hash, hash)
  }
  await jump('#course/1')
  await skip.selectOption('#lang', '1')
  await skip.reload()
  await skip.waitForSelector('.lesson')
  await skip.click('nav [href="#home"]')
  await skip.click(action('save:1'))
  await skip.waitForSelector('.star[aria-pressed=true]')
  await skip.click('nav [href="#mine"]')
  await skip.waitForSelector('.intro')
  await jump('#mine')
  await skip.click(action('filter:1'))
  await skip.selectOption('#lang', '0')
  assert.equal(await skip.locator('article').count(), 1)
  await skip.close()
  const p = await open(ctx, '#studio')
  await p.click(action('create'))
  const fill = (n, v) => p.fill('[name=' + n + ']', v)
  await fill('title', '   ')
  for (const k of ['desc', 'learn', 'exercise', 'question']) await fill(k, k + ' <b> | text')
  await p.click('#editor button')
  await p.waitForSelector('#feedback')
  await fill('title', '課程 <img> & | 日本語')
  await failWrites(p)
  await p.click('#editor button')
  await p.waitForFunction(() => document.querySelector('#feedback')?.textContent.includes('瀏覽器'))
  await p.click('#editor button')
  await p.waitForSelector('dialog', { state: 'hidden' })
  const first = p.locator('.entry').first()
  assert.ok((await first.innerText()).includes('<img>'))
  const host = await open(ctx, '#studio')
  const other = host.locator('.entry').first()
  await first.locator('[data-act^="edit:"]').click()
  await fill('title', 'Old draft')
  await other.locator('[data-act^="publish:"]').click()
  await other.locator('[data-act^="hide:"]').waitFor()
  const conflict = async () => {
    await p.click('#editor button')
    await p.waitForSelector('#feedback')
    assert.equal(await p.inputValue('[name=title]'), 'Old draft')
    assert.ok((await other.innerText()).includes('<img>'))
  }
  await conflict()
  const catalog = await open(ctx)
  assert.equal(await catalog.locator('article').count(), 7)
  await other.locator('[data-act^="hide:"]').click()
  await other.locator('[data-act^="publish:"]').waitFor()
  await p.evaluate(() => (document.querySelector('#feedback').hidden = true))
  await conflict()
  await p.keyboard.press('Escape')
  await catalog.close()
  await host.close()
  await p.reload()
  await first.locator('[data-act^="edit:"]').click()
  await fill('title', 'Design A')
  await p.click('#editor button')
  await first.locator('[data-act^="publish:"]').click()
  await first.locator('[data-act^="hide:"]').waitFor()
  const stale = await open(ctx, '#studio')
  await stale.locator('[data-act^="edit:"]').first().click()
  const q = await open(ctx)
  await q.getByRole('link', { name: /Design A/ }).click()
  await q.click('[data-act^="enroll:"]')
  await q.waitForSelector('#note')
  await stale.click('#editor button')
  await stale.waitForSelector('#feedback')
  await stale.close()
  await first.locator('[data-act^="hide:"]').click()
  await first.locator('[data-act^="publish:"]').waitFor()
  await q.reload()
  assert.match(await q.innerText('main'), /learn <b> \| text/)
  await p.goto(q.url())
  await p.waitForSelector('#note')
  await p.fill('#note', 'draft B')
  await q.fill('#note', 'note A')
  await q.click('[data-act^="note:"]')
  await q.waitForSelector('#notice:not(:empty)')
  await p.click('[data-act^="note:"]')
  await p.waitForSelector('#error')
  await p.click('nav [href="#mine"]')
  await p.click('article a')
  assert.equal(await p.inputValue('#note'), 'draft B')
  await p.click('[data-act^="compare:"]')
  assert.equal(await p.inputValue('#latestNote'), 'note A')
  assert.equal(await p.inputValue('#oldNote'), 'draft B')
  await p.keyboard.press('Escape')
  assert.equal(await p.inputValue('#note'), 'draft B')
  await p.click('[data-act^="compare:"]')
  await p.click('[data-act^="latest:"]')
  assert.equal(await p.inputValue('#note'), 'note A')
  await p.click('[data-act^="note:"]')
  await p.waitForSelector('#notice:not(:empty)')
  await p.click('[data-act^="next:"]')
  await p.waitForSelector('[data-act^="next:"][data-act$=":1"]')
  await p.reload()
  assert.equal(await p.inputValue('#note'), 'note A')
  await p.goto(url + '#course/404')
  await p.waitForSelector('.blank')
  for (let i = 1; i <= 6; i++) {
    const result = await p.evaluate(async (i) => {
      const v = document.createElement('video')
      v.muted = true
      const url = URL.createObjectURL(await (await fetch('films/' + i + '.mp4')).blob())
      v.src = url
      await v.play()
      v.currentTime = 6
      await new Promise((resolve) => (v.onseeked = resolve))
      v.pause()
      URL.revokeObjectURL(url)
      return v.duration > 11 && v.currentTime >= 6 && v.videoWidth === 960
    }, i)
    assert.ok(result)
  }
  console.log('Editor, quota retry, unlisted learning, stale notes, deep links and 6 videos OK')
  await ctx.close()
}
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    await startup(b)
    await edge(b)
    for (const w of [320, 390, 768, 1024, 1440]) {
      const results = await Promise.allSettled([0, 1, 2].map((l) => flow(b, w, l)))
      for (const result of results) if (result.status === 'rejected') throw result.reason
      console.log(w, 'zh-Hant / en / ja OK')
    }
    assert.deepEqual(errors, [])
    console.log('PASS', url)
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
