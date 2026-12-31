'use strict'
const $ = (s) => document.querySelector(s),
  main = $('main'),
  dlg = $('dialog')
const langs = ['zh-Hant', 'en', 'ja']
let lang = 0,
  D,
  db,
  pending = false,
  channel,
  timer
const t = (s) => s.split('|')[lang] ?? s
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const icon = (k) =>
  k
    ? `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
    : ''
const link = (url, k, label, cls = 'btn') => `<a class="${cls}" href="#${url}">${icon(k)}${t(label)}</a>`
const btn = (key, k, label, cls = 'btn', extra = '') =>
  `<button type="button" class="${cls}" data-act="${key}" ${extra}>${icon(k)}${t(label)}</button>`
const opt = (v, label, selected) =>
  `<option value="${v}" ${v == selected ? 'selected' : ''}>${esc(label)}</option>`
const uid = () => crypto.randomUUID()
const changed =
  '資料已變更，請重新開啟。|Data changed. Please reopen this view.|データが変更されました。開き直してください。'
const blocked =
  '無法存取瀏覽器資料，請確認權限與空間後重試。|Check browser storage permissions and space, then retry.|保存領域と権限を確認して、もう一度お試しください。'
const retry = '重新載入|Reload|再読み込み'
const valid = (ok, msg = changed) => {
  if (!ok) throw new Error(msg)
}
function notice(msg) {
  clearTimeout(timer)
  $('#notice').textContent = t(msg)
  timer = setTimeout(() => ($('#notice').textContent = ''), 4000)
}
function warn(msg) {
  const el = dlg.open ? $('#feedback') : $('#error')
  el.hidden = false
  el.textContent = t(msg)
  el.scrollIntoView({ block: 'nearest' })
}
function closeDialog() {
  if (dlg.open) {
    dlg.close()
    dlg.replaceChildren()
  }
}
function modal(title, body, cls = '') {
  closeDialog()
  dlg.className = cls
  dlg.innerHTML = `<div class="row"><h2 id="dialogTitle">${t(title)}</h2>${btn('close', 'x', '', 'round', 'aria-label="' + t('關閉|Close|閉じる') + '"')}</div>${body}<div id="feedback" role="alert" hidden></div>`
  dlg.showModal()
}
dlg.oncancel = (e) => {
  e.preventDefault()
  closeDialog()
}
function shell(brand, nav, active, copy) {
  document.documentElement.lang = langs[lang]
  $('header').innerHTML =
    `<div class="wrap top"><a class="skip" href="#main">${t('跳至內容|Skip to content|本文へ')}</a><a class="logo" href="#home"><img alt="" src="mark.svg">${brand}</a><nav>${nav.map(([path, label, k]) => `<a href="#${path}" ${active === path ? 'aria-current="page"' : ''}>${icon(k)}${t(label)}</a>`).join('')}</nav><label class="language">${icon('globe')}${['繁中', 'EN', '日本語'][lang]}${icon('chevron-down')}<select id="lang" aria-label="${t('語言|Language|言語')}">${['繁體中文', 'English', '日本語'].map((s, i) => opt(i, s, lang)).join('')}</select></label></div>`
  $('footer').innerHTML = `<div class="wrap"><b>${brand}</b> © 2026 <span>${t(copy)}</span></div>`
  $('.skip').onclick = (event) => {
    event.preventDefault()
    main.focus()
    main.scrollIntoView({ block: 'start' })
  }
  $('#lang').onchange = (e) => {
    lang = Number(e.target.value)
    try {
      localStorage.setItem(site + '.language', lang)
    } catch {
      warn(blocked)
    }
    render()
  }
}
function go(path) {
  closeDialog()
  if (location.hash === '#' + path) route()
  else location.hash = path
}
function route() {
  if (location.hash === '#main') {
    main.focus()
    return
  }
  closeDialog()
  $('#error').hidden = true
  render()
  window.scrollTo(0, 0)
  main.focus({ preventScroll: true })
}
function download(blob, file) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = file
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 20000)
}
// Resolve only after the database commits. Each writer sees the latest snapshot.
function transact(edit) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('app', edit ? 'readwrite' : 'readonly'),
      store = tx.objectStore('app')
    const request = store.get('state')
    let next, error
    request.onsuccess = () => {
      try {
        next = request.result ?? initial()
        if (edit) {
          edit(next)
          store.put(next, 'state')
        }
      } catch (e) {
        error = e
        tx.abort()
      }
    }
    tx.onabort = () => reject(error || tx.error)
    tx.oncomplete = () => resolve(next)
  })
}
async function commit(edit, after) {
  if (pending) return
  const path = location.hash,
    box = dlg.firstElementChild,
    from = main.firstElementChild
  const current = () =>
    path === location.hash && box === dlg.firstElementChild && from === main.firstElementChild
  pending = true
  try {
    D = await transact(edit)
  } catch (e) {
    if (current()) warn(e instanceof DOMException ? blocked : e.message)
    return
  } finally {
    pending = false
  }
  channel?.postMessage('refresh')
  if (!current()) {
    sync()
    return
  }
  $('#error').hidden = true
  closeDialog()
  if (after) after()
  else render()
}
async function sync() {
  if (!db || pending) return
  try {
    const next = await transact()
    if (pending) return
    D = next
    if (!dlg.open && !main.querySelector('form,video,textarea')) render()
    else if (!dlg.open) notice(changed)
  } catch {
    warn(blocked)
  }
}
function boot() {
  try {
    lang = Number(localStorage.getItem(site + '.language')) || 0
    if (!langs[lang]) lang = 0
  } catch {}
  const failed = () => {
    document.documentElement.lang = langs[lang]
    main.innerHTML = `<div class="wrap blank"><h1>${t(blocked)}</h1>${btn('retry', '', retry)}</div>`
    $('main button').onclick = () => location.reload()
  }
  try {
    const r = indexedDB.open(site, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('app')
    r.onerror = r.onblocked = failed
    r.onsuccess = async () => {
      db = r.result
      db.onversionchange = () => {
        db.close()
        failed()
      }
      try {
        D = await transact()
      } catch {
        return failed()
      }
      if ('BroadcastChannel' in window) {
        channel = new BroadcastChannel(site)
        channel.onmessage = sync
      }
      window.addEventListener('pageshow', (e) => {
        if (e.persisted) sync()
      })
      window.onhashchange = route
      document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]')
        if (!b) return
        const [k, id, arg] = b.dataset.act.split(':')
        if (k === 'close') closeDialog()
        else if (k === 'print') window.print()
        else action(k, id, arg, b)
      })
      document.addEventListener('submit', (e) => {
        e.preventDefault()
        if (!pending) submit(e.target, Object.fromEntries(new FormData(e.target)))
      })
      render()
    }
  } catch {
    failed()
  }
}
