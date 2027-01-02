const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)
const box = v => `viewBox="${v.join(' ')}" style="--r:${v[2]}/${v[3]}"`
let P, D, F, L, floor, code, shots = [], shot = 0

// every word of the page itself; room names and points come from data/
const WORDS = {
  en: { page: 'Special Intelligence Agency: map progress', skip: 'Skip to the room', plan: 'Buildings, floors and rooms', done: 'Finished', work: 'In work now', later: 'Not finished yet', finished: 'Finished rooms', latest: 'Latest update', earlier: 'Earlier updates', new: 'New', changed: 'Updated', lang: 'Language',
    building: 'Building', back: 'Back to the plan', photo: (i, r) => `Photo ${i} of ${r}`, photos: 'Photo', close: 'Close', prev: 'Previous photo', next: 'Next photo', soon: 'The film and the photos of this room appear here when it is done.', first: 'A first version of this part already stands in the map; the final one follows, and its film and photos appear here.', open: 'Open',
    count: (n, c) => [n && `${n} new room${n > 1 ? 's' : ''}`, c && `${c} updated`].filter(Boolean).join(', ') },
  fr: { page: 'Special Intelligence Agency\u00a0: avancement de la map', skip: 'Aller à la pièce', plan: 'Bâtiments, étages et pièces', done: 'Terminé', work: 'En cours', later: 'Pas encore terminé', finished: 'Pièces terminées', latest: 'Dernière mise à jour', earlier: 'Mises à jour précédentes', new: 'Nouveau', changed: 'Mis à jour', lang: 'Langue',
    building: 'Bâtiment', back: 'Retour au plan', photo: (i, r) => `Photo ${i}, ${r}`, photos: 'Photo', close: 'Fermer', prev: 'Photo précédente', next: 'Photo suivante', soon: 'La vidéo et les photos de cette pièce apparaîtront ici quand elle sera terminée.', first: 'Une première version de cette partie est déjà en place dans la map\u00a0; la version finale suivra, avec sa vidéo et ses photos ici.', open: 'Voir\u00a0:',
    count: (n, c) => [n && `${n} nouvelle${n > 1 ? 's' : ''} pièce${n > 1 ? 's' : ''}`, c && `${c} mise${c > 1 ? 's' : ''} à jour`].filter(Boolean).join(', ') },
}
const t = k => WORDS[L][k], tr = s => L === 'fr' && F[s] || s, textOf = d => L === 'fr' && d.fr || d
function speak(l) {
  L = l; document.documentElement.lang = l; document.title = t('page'); document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); document.querySelectorAll('[data-label]').forEach(e => e.setAttribute('aria-label', t(e.dataset.label)))
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.lang === l))
}

const roomsOf = f => P.floors[f].rooms
const homeOf = c => Object.keys(P.floors).find(f => roomsOf(f).some(r => r.code === c && !r.home))
const roomOf = c => roomsOf(homeOf(c)).find(r => r.code === c)
const doneOf = c => D.rooms.find(r => r.code === c || r.also?.includes(c))
const stateOf = c => doneOf(c) ? 'done' : D.work.includes(c) ? 'work' : ''
const nameOf = c => { const d = doneOf(c); return d?.code === c ? textOf(d).title : tr(roomOf(c).name) }   // a room filmed with another one keeps its own name
const freshOf = c => { const d = doneOf(c), i = d && D.updates[0]?.items.find(q => q.code === d.code); return i ? i.new ? 'new' : 'changed' : '' }
const tag = c => freshOf(c) ? `<i class="tag ${freshOf(c)}">${t(freshOf(c))}</i>` : ''
const buildingOf = f => P.buildings.find(b => b.floors.includes(f))
const placeOf = c => { const f = homeOf(c); return f === 'OUT' ? tr(P.floors[f].name) : `${t('building')} ${f[0]}, ${tr(P.floors[f].name).toLowerCase()}` }

// a name fits on one line, on two, a little smaller, or stays off the drawing
function label(r, size) {
  const name = r.short || nameOf(r.code), wide = s => s.length * size * .48, [w, h] = r.fit, [x, y] = r.at, put = (s, dy) => `<text x="${x}" y="${y + dy}" font-size="${size}">${esc(s)}</text>`
  if (wide(name) <= w && size <= h) return put(name, size * .35)
  const words = name.split(' '), cut = words.map((_, i) => [words.slice(0, i).join(' '), words.slice(i).join(' ')]).slice(1).sort((a, b) => Math.max(...a.map(s => s.length)) - Math.max(...b.map(s => s.length)))[0]
  return cut && Math.max(...cut.map(wide)) <= w && size * 2.3 <= h ? put(cut[0], -size * .2) + put(cut[1], size * .95) : ''
}
const named = (r, size) => [r, ...(r.more || []).map(m => ({ ...r, ...m }))].map(q => label(q, size) || label(q, size * .85) || label(q, size * .74)).join('')
// plain = the buildings on the site, lines and gates = drawn on top, none of them a link
const drawing = (f, size) => `<defs><pattern id="tread" width=".6" height=".6" patternUnits="userSpaceOnUse"><path d="M0 0V.6" stroke="#46525f" stroke-width=".16"/></pattern></defs><path class="slab" d="${P.floors[f].slab}"/><path class="doors" d="${P.floors[f].doors}"/>${(P.floors[f].plain || []).map(q => `<path class="plain" d="${q.d}"/><text x="${q.at[0]}" y="${q.at[1] + size * .6}" font-size="${size * 1.7}">${q.id}</text>`).join('')}` +
  roomsOf(f).map(r => `<a href="#${r.code}" tabindex="-1" data-code="${r.code}" class="${r.kind} ${stateOf(r.code)} ${freshOf(r.code) && 'fresh'} ${r.code === code ? 'on' : ''}"><title>${esc(nameOf(r.code))}</title><path class="room" d="${r.d}"/>${r.kind === 'stair' ? `<path class="mark" fill="url(#tread)" d="${r.d}"/>` : ''}${r.kind === 'stair' ? '' : named(r, size)}</a>`).join('') + `<path class="lines" d="${P.floors[f].lines || ''}"/><path class="gates" d="${P.floors[f].gates || ''}"/>`
const mini = c => { const f = P.floors[homeOf(c)]; return `<svg class="mini" ${box(f.view)} aria-hidden="true"><path d="${f.slab}"/><path class="on ${roomOf(c).kind}" d="${roomOf(c).d}"/></svg>` }

function drawPlan() {
  const b = buildingOf(floor), f = P.floors[floor], svg = $('#floor')
  $('#site').setAttribute('viewBox', P.site.view.join(' ')); $('#site').style.setProperty('--r', `${P.site.view[2]}/${P.site.view[3]}`)
  $('#site').innerHTML = `<a href="#OUT" tabindex="-1" class="land ${floor === 'OUT' ? 'on' : ''}"><path d="${P.site.land}"/><path class="fence" d="${P.site.fence}"/><path class="gates" d="${P.site.gates}"/></a>` + P.buildings.filter(q => P.site.shapes[q.id]).map(q => { const s = P.site.shapes[q.id]; return `<a href="#${q.floors[0]}" tabindex="-1" class="${q === b ? 'on' : ''}"><path d="${s.d}"/><text x="${s.at[0]}" y="${s.at[1] + 5.5}">${q.id}</text></a>` }).join('')
  $('#buildings').innerHTML = P.buildings.map(q => `<a href="#${q.floors[0]}" ${q === b ? 'class="on" aria-current="true"' : ''}><b>${P.site.shapes[q.id] ? q.id : `<svg viewBox="${P.site.view.join(' ')}" aria-hidden="true"><path d="${P.site.land}"/></svg>`}</b>${tr(q.name)}</a>`).join('')
  $('#floors').hidden = b.floors.length < 2; $('#floors').innerHTML = b.floors.map(q => `<a href="#${q}" ${q === floor ? 'class="on" aria-current="true"' : ''}>${tr(P.floors[q].name)}</a>`).join('')
  svg.setAttribute('viewBox', f.view.join(' ')); svg.style.aspectRatio = f.view[2] / f.view[3]; svg.style.maxWidth = f.view[3] > f.view[2] ? `${760 * f.view[2] / f.view[3]}px` : ''; svg.innerHTML = drawing(floor, 12 * f.view[2] / svg.clientWidth)
  $('#rooms').innerHTML = roomsOf(floor).filter(r => !r.home).map(r => `<li><a href="#${r.code}" data-code="${r.code}" class="${stateOf(r.code)} ${r.code === code ? 'on' : ''}" ${r.code === code ? 'aria-current="true"' : ''}>${esc(nameOf(r.code))}${tag(r.code)}</a></li>`).join('')
}
// the room and its neighbours, large, until its film exists
function closeUp(c) {
  const r = roomOf(c), f = homeOf(c), n = r.d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2), w = Math.max(Math.max(...xs) - Math.min(...xs) + 14, (Math.max(...ys) - Math.min(...ys) + 9) * 16 / 9, 30), x = (Math.max(...xs) + Math.min(...xs)) / 2, y = (Math.max(...ys) + Math.min(...ys)) / 2
  return `<svg class="close" viewBox="${x - w / 2} ${y - w * 9 / 32} ${w} ${w * 9 / 16}" aria-hidden="true">${drawing(f, 13 * w / $('#stage').clientWidth)}</svg>`
}
function drawRoom(play) {
  const d = doneOf(code), top = `<div class="title"><div><h1>${esc(nameOf(code))}</h1><p>${placeOf(code)}${tag(code)}</p></div><a href="#${homeOf(code)}" class="to-plan" aria-label="${t('back')}">${mini(code)}</a></div>`, newest = D.rooms[0]
  shots = d?.stills || []
  $('#stage').innerHTML = d ? `${top}<video controls playsinline muted loop preload="none" poster="${d.poster}?v=${d.v}" src="${d.film}?v=${d.v}"></video>
    <div class="stills">${shots.map((s, i) => `<button data-shot="${i}" aria-label="${esc(t('photo')(i + 1, nameOf(code)))}"><img src="${s.replace('.webp', '-s.webp')}?v=${d.v}" alt="" width="480" height="270"></button>`).join('')}</div>
    <ul class="points">${textOf(d).points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`
    : `${top}${closeUp(code)}<p class="wait">${t(stateOf(code) === 'work' ? 'work' : 'later')}. ${t(roomOf(code).first ? 'first' : 'soon')}</p>${newest ? `<a class="go" href="#${newest.code}">${t('open')} ${esc(nameOf(newest.code))}</a>` : ''}`
  if (d && play) $('#stage video').play().catch(() => {})
}
const place = () => L === 'fr' ? 'fr-FR' : 'en-GB'
const dayOf = s => new Date(s).toLocaleDateString(place(), { day: 'numeric', month: 'long' }), timeOf = s => new Date(s).toLocaleTimeString(place(), { hour: '2-digit', minute: '2-digit' })
// what the last update brought; the ones before it stay folded
function drawNews() {
  const [last, ...old] = D.updates; if (!last) return
  const fresh = last.items.filter(i => i.new).length, when = u => `<time datetime="${u.at}">${dayOf(u.at)}, ${timeOf(u.at)}</time>`
  $('#news').innerHTML = `<div class="when"><h2>${t('latest')}</h2><p>${when(last)}</p><p>${t('count')(fresh, last.items.length - fresh)}</p></div>
    <ul>${last.items.map(i => `<li><a href="#${i.code}">${tag(i.code)}<span><b>${esc(nameOf(i.code))}</b>${i[L] ? esc(i[L]) : ''}</span></a></li>`).join('')}</ul>
    ${old.length ? `<details><summary>${t('earlier')}</summary>${old.map(u => `<p>${when(u)}<span>${u.items.map(i => `<a href="#${i.code}">${esc(nameOf(i.code))}</a>`).join('')}</span></p>`).join('')}</details>` : ''}`
}
function drawCards() {
  $('#finished').hidden = D.rooms.length < 2
  $('#cards').innerHTML = D.rooms.map(r => `<a class="card" href="#${r.code}"><span><img src="${r.poster}?v=${r.v}" alt="" loading="lazy" width="960" height="540">${tag(r.code)}</span><div><div style="display:block;padding:0"><h3>${esc(nameOf(r.code))}</h3><p>${placeOf(r.code)}</p><p>${dayOf(r.date)}</p></div>${mini(r.code)}</div></a>`).join('')
}

function go(first) {
  const h = location.hash.slice(1), was = floor, narrow = matchMedia('(max-width:1080px)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, show = s => $(s).scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
  if (h === 'stage') return
  if (P.floors[h]) { floor = h; if (first) code = D.rooms[0]?.code || roomsOf(h)[0].code }
  else { code = homeOf(h) ? h : D.rooms[0]?.code || 'a03'; floor = homeOf(code) }
  drawPlan(); if (first || homeOf(h)) drawRoom(!first)
  if (was && was !== floor) { $('#floor').classList.remove('swap'); void $('#floor').getBoundingClientRect(); $('#floor').classList.add('swap') }
  if (!first && homeOf(h) && (narrow || $('#stage').getBoundingClientRect().top < 0)) show('#stage')
}
function open(i) { shot = (i + shots.length) % shots.length; $('#photo img').src = `${shots[shot]}?v=${doneOf(code).v}`; if (!$('#photo').open) $('#photo').showModal() }

addEventListener('hashchange', () => go())
addEventListener('click', e => {
  const s = e.target.closest('[data-shot]'), back = e.target.closest('.to-plan'), again = e.target.closest(`a[href="${location.hash}"]`)
  if (s) open(+s.dataset.shot)
  if (back) $('#plan').scrollIntoView({ block: 'start', behavior: 'smooth' })
  else if (again) { e.preventDefault(); go() }
})
for (const [t, on] of [['pointerover', true], ['pointerout', false]]) addEventListener(t, e => { const a = e.target.closest?.('#plan [data-code]'); if (a) document.querySelectorAll(`#plan [data-code="${a.dataset.code}"]`).forEach(q => q.classList.toggle('near', on)) })
$('#exit').onclick = () => $('#photo').close(); $('#back').onclick = () => open(shot - 1); $('#next').onclick = () => open(shot + 1)
$('#photo').onclick = e => { if (e.target === $('#photo')) $('#photo').close() }
addEventListener('keydown', e => { if ($('#photo').open && e.key.startsWith('Arrow')) open(shot + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1)) })
new ResizeObserver(() => P && drawPlan()).observe($('#plan'))

// language: the link (?lang=fr), then the last choice, then the browser
const asked = new URLSearchParams(location.search).get('lang'), kept = (() => { try { return localStorage.getItem('lang') } catch { return null } })()
speak([asked, kept, navigator.language?.slice(0, 2)].find(l => WORDS[l]) || 'en')
$('#lang').onclick = e => {
  const l = e.target.closest('button')?.lang; if (!l || l === L) return
  speak(l); try { localStorage.setItem('lang', l) } catch {}
  const u = new URL(location); u.searchParams.set('lang', l); history.replaceState(null, '', u)
  if (P) { const v = $('#stage video'), at = v?.currentTime, on = v && !v.paused; drawNews(); drawPlan(); drawRoom(on); drawCards(); if (at) $('#stage video').currentTime = at }
}

Promise.all(['data/plan.json', 'data/rooms.json', 'data/fr.json'].map(u => fetch(u, { cache: 'no-cache' }).then(r => r.json()))).then(([p, d, f]) => {
  P = p; D = d; F = f; drawNews(); go(true); drawCards()
})
