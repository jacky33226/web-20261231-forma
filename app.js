'use strict'
const explore = '探索課程|Explore|コースを探す',
  mine = '我的學習|My learning|マイ学習',
  manage = '課程管理|Studio|コース管理'
const saved = '收藏|Saved|保存済み',
  cert = '完課證書|Certificate|修了証',
  quiz = '課後測驗|Quiz|テスト',
  start = '開始學習|Start learning|学習を始める',
  resume = '繼續學習|Resume|学習を続ける'
const nav = [
  ['home', explore],
  ['mine', mine],
  ['studio', manage],
]
const demo =
  '示範學院 · 學習資料只保存在此瀏覽器|Demo academy · Data stays in this browser|デモ教材 · データはこのブラウザ内のみに保存されます'
const topics = [
  ['video', '觀念示範|Concepts|基本の考え方'],
  ['notebook-pen', '動手練習|Practice|実践'],
  ['list-checks', quiz],
  ['award', cert],
]
const level = '入門|Beginner|初級'
const yes = '正確|True|正しい',
  no = '錯誤|False|誤り'
const getAll = (d = D) => [...courses, ...d.custom]
const get = (id, d) => getAll(d).find((c) => c.id === id)
const value = (c, s) => esc(c.builtin ? t(s) : s)
const field = (c, k) => value(c, c[k])
const pct = (p) => (p?.cert ? 100 : p?.done === 2 ? 67 : p?.done === 1 ? 33 : 0)
const revision = (c, d = D) => (c.builtin ? (d.visibility?.[c.id] ?? 1) : c.rev)
const published = (d, c) => !!c && !d.hidden.includes(c.id)
const accessible = (d, c) => published(d, c) || !!(c && d.study[c.id])
const searchLabel = '搜尋課程|Search courses|コースを検索'
const empty = '找不到相符課程|No matching courses|該当するコースはありません'
let type = 0,
  filter = '',
  tab = 0,
  lastView = '',
  drafts = {},
  quizDrafts = {}
function render() {
  let [view, id, section] = location.hash.slice(1).split('/')
  if (!view || view === 'main') view = 'home'
  if (view !== lastView) {
    filter = ''
    type = 0
    lastView = view
  }
  const c = get(id),
    p = D.study[id],
    active = view === 'course' ? (p ? 'mine' : 'home') : view
  shell('Forma', nav, active, demo)
  document.title =
    'Forma · ' +
    (view === 'course' && c
      ? c.builtin
        ? t(c.title)
        : c.title
      : t(nav.find((a) => a[0] === active)?.[1] || explore))
  if (view === 'home' || view === 'mine') catalog(view === 'mine')
  else if (view === 'studio') studio()
  else if (view === 'course' && accessible(D, c)) lesson(c, p, section)
  else
    main.innerHTML = `<div class="blank"><h1>${t('此課程無法開啟|Course unavailable|コースが見つかりません')}</h1>${link('home', 'arrow-left', explore)}</div>`
}
function catalog(personal) {
  const ongoing = Object.values(D.study).filter((x) => !x.cert).length
  const awards = Object.values(D.study).length - ongoing
  main.innerHTML = `<div class="wrap">
 ${
   personal
     ? `<div class="intro"><h1>${t(mine)}</h1><p>${ongoing} ${t('進行中|in progress|学習中')}　·　${awards} ${t('已完課|completed|修了')}</p></div>`
     : `<section class="hero"><div class="copy"><div class="eyebrow">${icon('sparkles')} ${t('本週精選課程|Featured course|今週のおすすめ')}</div><h1>${field(courses[0], 'title')}</h1><p>${field(courses[0], 'desc')}</p><a class="btn ink" href="#course/1">${t(D.study[1] ? resume : start)}${icon('arrow-right')}</a></div><img alt="" src="hero.svg"></section>`
 }
 <section class="library"><div class="row toolbar"><h2>${t(personal ? '學習紀錄|Library|学習記録' : explore)}</h2>
 <label class="search">${icon('search')}<input type="search" id="q" aria-label="${t(searchLabel)}" placeholder="${t(searchLabel)}" value="${esc(filter)}"></label></div>
 <div class="tabs">${(personal ? ['已加入|Enrolled|受講中', saved, '已完課|Completed|修了'] : types).map((s, i) => btn('filter:' + i, '', s, 'chip', 'aria-pressed="' + ((personal ? tab : type) === i) + '"')).join('')}</div>
 <div id="grid" class="grid"></div></section></div>`
  if (D.hidden.includes('1')) $('.hero')?.remove()
  $('#q').oninput = (e) => {
    filter = e.target.value
    list(personal)
  }
  list(personal)
}
function list(personal) {
  const norm = (s) => s.normalize('NFKC').toLowerCase().trim()
  const items = getAll().filter((c) => {
    if (personal) {
      if (
        (tab === 0 && !D.study[c.id]) ||
        (tab === 1 && (!D.saved.includes(c.id) || !accessible(D, c))) ||
        (tab === 2 && !D.study[c.id]?.cert)
      )
        return false
    } else if (!published(D, c) || (type && c.type !== type)) return false
    return norm(c.title + ' ' + c.desc).includes(norm(filter))
  })
  $('#grid').innerHTML =
    items
      .map((c) => {
        const p = D.study[c.id],
          marked = D.saved.includes(c.id)
        return `<article class="card">
 <a href="#course/${c.id}"><img class="cover" src="art-${c.art}.svg" alt="">
 <div class="body"><div class="meta">${t(types[c.type])}<span>•</span>${t(level)}</div>
 <h3>${field(c, 'title')}</h3>
 ${p ? progress(p) : `<div class="sub">${icon('book-open')}2 ${t('單元|lessons|レッスン')}<span></span>${icon('list-checks')}1 ${t(quiz)}</div>`}</div></a>
 ${btn('save:' + c.id, 'bookmark', '', 'round star', `aria-label="${t('收藏課程|Bookmark|保存')} ${field(c, 'title')}" aria-pressed="${marked}"`)}</article>`
      })
      .join('') ||
    `<div class="blank"><h3>${t(personal && !filter ? '這裡還沒有課程|No courses here yet|まだコースはありません' : empty)}</h3>${personal ? link('home', 'arrow-right', explore) : btn('reset', 'refresh-cw', '重設搜尋|Clear filters|リセット')}</div>`
}
function progress(p) {
  return `<div class="meter"><progress aria-label="${t('學習進度|Progress|進捗')}" max="100" value="${pct(p)}"></progress><b>${pct(p)}%</b></div>`
}
function lesson(c, p, part) {
  const index = p ? Math.min(p.cert ? 3 : p.done, /^[0-3]$/.test(part) ? +part : p.cert ? 3 : p.done) : 0
  const id = c.id
  const text = field(c, index === 1 ? 'exercise' : 'learn')
  let content = ''
  if (!p) {
    content = `<img src="art-${c.art}.svg" alt="" class="preview"><h2>${t('課程簡介|About this course|概要')}</h2><p>${field(c, 'desc')}</p>
 <p>${t('完成兩個單元並通過測驗，即可領取示範證書。|Complete both lessons and pass the quiz to get a demo certificate.|二つのレッスンを終え、テストに合格するとデモ修了証がもらえます。')}</p>
 ${btn('enroll:' + id + ':' + revision(c), 'play', start)}`
  } else if (index < 2) {
    const note = drafts[id]?.value ?? p.note
    content = `${index === 0 && c.builtin ? `<video aria-label="${field(c, 'title')}" controls playsinline preload="metadata" src="films/${c.art}.mp4" poster="art-${c.art}.svg"></video><small>${t('無聲示範 · 下方附完整講解|Silent demo · Text explanation below|無音デモ・下に解説があります')}</small>` : ''}
 <h2>${t(topics[index][1])}</h2><p class="prose">${text}</p>
 <div class="notes"><label for="note">${icon('notebook-pen')}${t('課程筆記|Course notes|ノート')}</label><textarea id="note" rows="3" maxlength="2500">${esc(note)}</textarea>
 <div class="actions">${btn('note:' + id, '', '儲存筆記|Save notes|ノートを保存', 'btn soft')}${btn('compare:' + id, '', '比對最新版|Compare notes|最新版と比較', 'btn soft')}</div></div>
 ${btn('next:' + id + ':' + index, 'check', index < p.done ? '下一步|Continue|次へ' : '完成單元並繼續|Complete and continue|完了して次へ')}`
  } else if (index === 2) {
    content = `<h2>${t(quiz)}</h2><p>${t('答對至少三分之二即可通過，可重複挑戰。|Get at least two thirds correct. Unlimited retries.|3 分の 2 以上で合格。何度でも挑戦できます。')}</p>
 ${p.answers ? `<div class="result">${t('最近成績|Last score|前回の得点')} <b>${p.score} / ${c.quiz.length}</b> · ${t(p.score * 3 >= c.quiz.length * 2 ? '已通過|Passed|合格' : '請再試一次|Try again|再挑戦')}</div>` : ''}
 ${p.cert ? link('course/' + id + '/3', 'award', cert) : ''}
 <form id="test" data-id="${id}" data-attempt="${p.attempt}">
 ${c.quiz
   .map(
     (
       [q, answer],
       i,
     ) => `<fieldset><legend>${i + 1}. ${value(c, q)}</legend>${[yes, no].map((s, j) => `<label class="choice"><input type="radio" required name="q${i}" value="${1 - j}" ${String(quizDrafts[id]?.['q' + i]) === String(1 - j) ? 'checked' : ''}>${t(s)}</label>`).join('')}
 ${p.answers ? `<small>${t('上次回答|Previous answer|前回の回答')} · ${t(p.answers[i] ? yes : no)}　${t(p.answers[i] === answer ? '答對|Correct|正解' : '答錯|Incorrect|不正解')}</small>` : ''}</fieldset>`,
   )
   .join('')}
 <button class="btn">${t('送出評分|Submit quiz|採点する')}</button></form>`
  } else {
    content = `<div class="certificate"><div>Forma　✳　${t('設計學院|Design Academy|デザインスクール')}</div><h2>${t(cert)}</h2><p>${t('示範學員已完成|Demo student completed|デモ受講者が修了')}</p><h3>${field(c, 'title')}</h3><p>${p.cert.date} · ${p.cert.code}</p><small>${t('學習紀錄，非正式資格認證|For practice only · No accreditation|学習記録用・公的資格ではありません')}</small></div>
 <div class="actions">${btn('print', 'printer', '列印或存 PDF|Print or save PDF|印刷・PDF 保存')}${btn('download:' + id, 'download', '下載 SVG|Download SVG|SVG ダウンロード', 'btn soft')}</div>`
  }
  main.innerHTML = `<div class="wrap lesson">${link('home', 'arrow-left', explore, 'plain')}<h1>${field(c, 'title')}</h1><div class="split">
 <aside class="panel"><b>${t('課程大綱|Course outline|コース内容')}</b>${progress(p)}
 ${topics.map(([k, s], i) => (!p || i > (p.cert ? 3 : p.done) ? `<span class="step">${icon('lock')}${t(s)}</span>` : `<a class="step" href="#course/${id}/${i}" ${i === index ? 'aria-current="step"' : ''}>${icon(i < p.done || (i === 2 && p.cert) ? 'circle-check' : k)}${t(s)}</a>`)).join('')}</aside>
 <section class="panel content" data-course="${id}">${content}</section></div></div>`
  if ($('#note')) {
    $('#note').value = drafts[id]?.value ?? p.note
    $('#note').oninput = (e) => (drafts[id] = { value: e.target.value, rev: +e.target.dataset.rev })
    $('#note').dataset.rev = drafts[id]?.rev ?? p.noteRev
  }
  if ($('#test'))
    $('#test').onchange = (e) => (quizDrafts[id] = Object.fromEntries(new FormData(e.currentTarget)))
}
function studio() {
  main.innerHTML = `<div class="wrap"><div class="intro row"><h1>${t(manage)}</h1>${btn('create', 'plus', '新增課程|New course|新規コース')}</div><p>${t('建立文字課程與是非題。有人加入後即鎖定教材，下架仍可繼續學習。|Create text courses with a true/false quiz. Enrollment locks content. Existing students retain access after unlisting.|文章教材と正誤問題を作成します。受講開始後は編集不可。非公開後も受講者は学習を続けられます。')}</p>
 <div class="panel">${[...D.custom, ...courses]
   .map((c) => {
     const live = published(D, c)
     return `<div class="row entry"><div><small>${t(live ? '已發布|Published|公開中' : '未公開|Private|非公開')} · ${t(types[c.type])}</small><h3>${field(c, 'title')}</h3></div><div class="actions">
 ${!c.builtin && !D.study[c.id] ? btn('edit:' + c.id, 'pencil', '編輯|Edit|編集', 'btn soft') : ''}
 ${btn((live ? 'hide:' : 'publish:') + c.id + ':' + revision(c), live ? 'eye-off' : 'eye', live ? '下架|Unlist|非公開にする' : '發布|Publish|公開', live ? 'btn soft' : 'btn')}</div></div>`
   })
   .join('')}</div></div>`
}
function editor(c) {
  const input = (key, label, lines = 0) =>
    `<label>${t(label)}${lines ? `<textarea rows="${lines}" name="${key}" required maxlength="3000">${esc(c?.[key])}</textarea>` : `<input name="${key}" required maxlength="80" value="${esc(c?.[key])}">`}</label>`
  modal(
    manage,
    `<form id="editor" data-id="${c?.id || ''}" data-rev="${c?.rev || 0}">${input('title', '課名|Title|コース名')}
 <label>${t('分類|Category|分類')}<select name="type">${types
   .slice(1)
   .map((s, i) => opt(i + 1, t(s), c?.type))
   .join('')}</select></label>
 ${input('desc', '簡介|Overview|概要', 2)}${input('learn', '教材|Reading|教材', 3)}${input('exercise', '練習|Exercise|練習', 2)}
 ${input('question', '是非題|True or false statement|正誤問題')}<label>${t('正解|Answer|正解')}<select name="answer">${opt(1, t(yes), c?.answer)}${opt(0, t(no), c?.answer)}</select></label>
 <button class="btn">${t('儲存為草稿|Save as draft|下書き保存')}</button></form>`,
  )
}
function submit(form, data) {
  const { id, rev, attempt } = form.dataset
  if (form.id === 'editor') {
    for (const key of Object.keys(data))
      if (!(data[key] = data[key].trim()))
        return warn('請勿只填空白|Enter text, not just spaces|空白のみは無効です')
    commit((d) => {
      const c = get(id, d)
      valid(!id || (c && !c.builtin && +rev === c.rev && !d.study[id]))
      const next = {
        ...data,
        type: +data.type,
        id: id || uid(),
        art: +data.type + 1,
        quiz: [[data.question, +data.answer]],
        rev: +rev + 1,
      }
      if (c) Object.assign(c, next)
      else d.custom.unshift(next)
      if (!d.hidden.includes(next.id)) d.hidden.push(next.id)
    })
  } else if (form.id === 'test') {
    commit(
      (d) => {
        const c = get(id, d),
          p = d.study[id]
        valid(p?.done === 2 && p.attempt === +attempt)
        const answers = c.quiz.map((q, i) => +data['q' + i])
        valid(answers.every((x) => x === 0 || x === 1))
        p.answers = answers
        p.score = c.quiz.filter((q, i) => q[1] === answers[i]).length
        p.attempt++
        if (p.score * 3 >= c.quiz.length * 2 && !p.cert)
          p.cert = {
            date: new Date(Date.now() + 28800000).toISOString().slice(0, 10),
            code: 'FA-' + uid().slice(0, 8).toUpperCase(),
          }
      },
      () => {
        delete quizDrafts[id]
        render()
        main.focus()
        window.scrollTo(0, 0)
      },
    )
  }
}
async function compareNotes(id) {
  const input = $('#note')
  let latest
  try {
    latest = (await transact()).study[id]
  } catch {
    return warn(blocked)
  }
  if (!input.isConnected || dlg.open || !latest) return
  modal(
    '比對筆記|Compare notes|ノートの比較',
    `<div class="notes">
  <label>${t('本頁草稿，可先複製|Your draft · copy before replacing|下書き・先にコピーできます')}<textarea rows="4" id="oldNote" readonly></textarea></label>
  <label>${t('已儲存的最新版|Latest saved note|保存済みの最新版')}<textarea rows="4" id="latestNote" readonly></textarea></label>
  <div class="actions">${btn('latest:' + id + ':' + latest.noteRev, '', '捨棄草稿，使用最新版|Discard draft and load latest|下書きを破棄して最新版を使う')}${btn('close', '', '保留草稿|Keep draft|下書きを保持', 'btn soft')}</div></div>`,
  )
  $('#oldNote').value = input.value
  $('#latestNote').value = latest.note
}
function action(k, id, arg, b) {
  if (k === 'compare') return compareNotes(id)
  if (k === 'latest') {
    const input = $('#note')
    input.value = $('#latestNote').value
    input.dataset.rev = arg
    drafts[id] = { value: input.value, rev: +arg }
    $('#error').hidden = true
    closeDialog()
    input.focus()
    return
  }
  if (k === 'filter' || k === 'reset') {
    const personal = location.hash === '#mine'
    if (personal) tab = +id
    else type = +id || 0
    if (k === 'reset') filter = ''
    catalog(personal)
    $('.chip[aria-pressed=true]').focus({ preventScroll: true })
    return
  }
  if (k === 'create') return editor()
  if (k === 'edit') {
    if (D.study[id]) {
      render()
      warn(changed)
      return
    }
    return editor(get(id))
  }
  if (k === 'hide' || k === 'publish')
    return commit((d) => {
      const c = get(id, d)
      valid(c && revision(c, d) === +arg && published(d, c) === (k === 'hide'))
      if (c.builtin) {
        d.visibility ??= {}
        d.visibility[id] = +arg + 1
      } else c.rev++
      if (k === 'hide') d.hidden.push(id)
      else d.hidden = d.hidden.filter((x) => x !== id)
    })
  if (k === 'save') {
    const on = b.getAttribute('aria-pressed') === 'true'
    return commit(
      (d) => {
        valid(accessible(d, get(id, d)))
        d.saved = d.saved.filter((x) => x !== id)
        if (!on) d.saved.push(id)
      },
      () => {
        render()
        $('[data-act="save:' + id + '"]')?.focus({ preventScroll: true })
      },
    )
  }
  if (k === 'enroll')
    return commit(
      (d) => {
        const c = get(id, d)
        valid(published(d, c) && revision(c, d) === +arg)
        d.study[id] ??= { done: 0, note: '', noteRev: 0, attempt: 0 }
      },
      () => go('course/' + id + '/0'),
    )
  if (k === 'next' || k === 'note') {
    const note = $('#note').value,
      rev = +$('#note').dataset.rev
    return commit(
      (d) => {
        const p = d.study[id]
        valid(
          p && p.noteRev === rev,
          '其他分頁已更新筆記。草稿已保留，請按「比對最新版」選擇要使用的版本。|Another tab saved notes. Your draft is kept. Select Compare notes to review both versions.|別のタブで更新されました。下書きは保持されています。「最新版と比較」で確認してください。',
        )
        if (p.note !== note) {
          p.note = note
          p.noteRev++
        }
        if (k === 'next') {
          valid(+arg <= p.done && +arg < 2)
          p.done = Math.max(p.done, +arg + 1)
        }
      },
      () => {
        if (drafts[id]?.value === note) delete drafts[id]
        if (k === 'next') go('course/' + id + '/' + (+arg + 1))
        else {
          $('#note').dataset.rev = D.study[id].noteRev
          notice('筆記已儲存|Notes saved|保存しました')
        }
      },
    )
  }
  if (k === 'download') {
    const c = get(id),
      p = D.study[id].cert
    const title = c.builtin ? t(c.title) : c.title
    const lines = Array.from(title).reduce((r, v, i) => {
      if (i % 23 === 0) r.push('')
      r[r.length - 1] += v
      return r
    }, [])
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="840"><rect width="1200" height="840" fill="#f3efff"/><rect x="42" y="42" width="1116" height="756" stroke="#5141ce" stroke-width="4" fill="none"/><g text-anchor="middle" font-family="sans-serif" fill="#232038" font-size="30"><text x="600" y="145">Forma · ${t('示範學員|Demo student|デモ受講者')}</text><text x="600" y="260" font-size="76">${t(cert)}</text>${lines.map((s, i) => `<text x="600" y="${380 + i * 60}" font-size="40">${esc(s)}</text>`).join('')}<text x="600" y="700">${p.date} · ${p.code}</text><text x="600" y="753" font-size="22">${t('示範用途|Demo only|デモ用')}</text></g></svg>`
    download(new Blob([svg], { type: 'image/svg+xml' }), p.code + '.svg')
  }
}
boot()
