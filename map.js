const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)
const box = v => `viewBox="${v.join(' ')}" style="--r:${v[2]}/${v[3]}"`
let P, D, floor, code, shots = [], shot = 0

const roomsOf = f => P.floors[f].rooms
const homeOf = c => Object.keys(P.floors).find(f => roomsOf(f).some(r => r.code === c && !r.home))
const roomOf = c => roomsOf(homeOf(c)).find(r => r.code === c)
const doneOf = c => D.rooms.find(r => r.code === c || r.also?.includes(c))
const stateOf = c => doneOf(c) ? 'done' : D.work.includes(c) ? 'work' : ''
const nameOf = c => doneOf(c)?.title || roomOf(c).name
const buildingOf = f => P.buildings.find(b => b.floors.includes(f))
const placeOf = c => { const f = homeOf(c); return `Building ${f[0]}, ${P.floors[f].name.toLowerCase()}` }

// a name fits on one line, on two, a little smaller, or stays off the drawing
function label(r, size) {
  const name = doneOf(r.code)?.title || r.name, wide = s => s.length * size * .48, [w, h] = r.fit, [x, y] = r.at, put = (s, dy) => `<text x="${x}" y="${y + dy}" font-size="${size}">${esc(s)}</text>`
  if (wide(name) <= w && size <= h) return put(name, size * .35)
  const words = name.split(' '), cut = words.map((_, i) => [words.slice(0, i).join(' '), words.slice(i).join(' ')]).slice(1).sort((a, b) => Math.max(...a.map(s => s.length)) - Math.max(...b.map(s => s.length)))[0]
  return cut && Math.max(...cut.map(wide)) <= w && size * 2.3 <= h ? put(cut[0], -size * .2) + put(cut[1], size * .95) : ''
}
const named = (r, size) => label(r, size) || label(r, size * .85) || label(r, size * .74)
const drawing = (f, size) => `<defs><pattern id="tread" width=".6" height=".6" patternUnits="userSpaceOnUse"><path d="M0 0V.6" stroke="#46525f" stroke-width=".16"/></pattern></defs><path class="slab" d="${P.floors[f].slab}"/><path class="doors" d="${P.floors[f].doors}"/>` +
  roomsOf(f).map(r => `<a href="#${r.code}" tabindex="-1" data-code="${r.code}" class="${r.kind} ${stateOf(r.code)} ${r.code === code ? 'on' : ''}"><title>${esc(nameOf(r.code))}</title><path class="room" d="${r.d}"/>${r.kind === 'stair' ? `<path class="mark" fill="url(#tread)" d="${r.d}"/>` : ''}${r.kind === 'stair' ? '' : named(r, size)}</a>`).join('')
const mini = c => { const f = P.floors[homeOf(c)]; return `<svg class="mini" ${box(f.view)} aria-hidden="true"><path d="${f.slab}"/><path class="on" d="${roomOf(c).d}"/></svg>` }

function drawPlan() {
  const b = buildingOf(floor), f = P.floors[floor], svg = $('#floor')
  $('#site').setAttribute('viewBox', P.site.view.join(' ')); $('#site').style.setProperty('--r', `${P.site.view[2]}/${P.site.view[3]}`)
  $('#site').innerHTML = P.buildings.map(q => { const s = P.site.shapes[q.id]; return `<a href="#${q.floors[0]}" tabindex="-1" class="${q === b ? 'on' : ''}"><path d="${s.d}"/><text x="${s.at[0]}" y="${s.at[1] + 4}">${q.id}</text></a>` }).join('')
  $('#buildings').innerHTML = P.buildings.map(q => `<a href="#${q.floors[0]}" ${q === b ? 'class="on" aria-current="true"' : ''}><b>${q.id}</b>${q.name}</a>`).join('')
  $('#floors').innerHTML = b.floors.map(q => `<a href="#${q}" ${q === floor ? 'class="on" aria-current="true"' : ''}>${P.floors[q].name}</a>`).join('')
  svg.setAttribute('viewBox', f.view.join(' ')); svg.style.aspectRatio = f.view[2] / f.view[3]; svg.innerHTML = drawing(floor, 12 * f.view[2] / svg.clientWidth)
  $('#rooms').innerHTML = roomsOf(floor).filter(r => !r.home).map(r => `<li><a href="#${r.code}" data-code="${r.code}" class="${stateOf(r.code)} ${r.code === code ? 'on' : ''}" ${r.code === code ? 'aria-current="true"' : ''}>${esc(nameOf(r.code))}</a></li>`).join('')
}
// the room and its neighbours, large, until its film exists
function closeUp(c) {
  const r = roomOf(c), f = homeOf(c), n = r.d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2), w = Math.max(Math.max(...xs) - Math.min(...xs) + 14, (Math.max(...ys) - Math.min(...ys) + 9) * 16 / 9, 30), x = (Math.max(...xs) + Math.min(...xs)) / 2, y = (Math.max(...ys) + Math.min(...ys)) / 2
  return `<svg class="close" viewBox="${x - w / 2} ${y - w * 9 / 32} ${w} ${w * 9 / 16}" aria-hidden="true">${drawing(f, 13 * w / $('#stage').clientWidth)}</svg>`
}
function drawRoom(play) {
  const d = doneOf(code), top = `<div class="title"><div><h1>${esc(nameOf(code))}</h1><p>${placeOf(code)}</p></div><a href="#${homeOf(code)}" class="to-plan" aria-label="Back to the plan">${mini(code)}</a></div>`, newest = D.rooms[0]
  shots = d?.stills || []
  $('#stage').innerHTML = d ? `${top}<video controls playsinline muted loop preload="none" poster="${d.poster}?v=${d.v}" src="${d.film}?v=${d.v}"></video>
    <div class="stills">${shots.map((s, i) => `<button data-shot="${i}" aria-label="Photo ${i + 1} of ${esc(d.title)}"><img src="${s.replace('.webp', '-s.webp')}?v=${d.v}" alt="" width="480" height="270"></button>`).join('')}</div>
    <ul class="points">${d.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`
    : `${top}${closeUp(code)}<p class="wait">${stateOf(code) === 'work' ? 'In work now.' : 'Not finished yet.'} The film and the photos of this room appear here when it is done.</p>${newest ? `<a class="go" href="#${newest.code}">Open ${esc(newest.title)}</a>` : ''}`
  if (d && play) $('#stage video').play().catch(() => {})
}
const dayOf = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
function drawCards() {
  $('#finished').hidden = D.rooms.length < 2
  $('#cards').innerHTML = D.rooms.map(r => `<a class="card" href="#${r.code}"><span><img src="${r.poster}?v=${r.v}" alt="" loading="lazy" width="960" height="540"></span><div><div style="display:block;padding:0"><h3>${esc(r.title)}</h3><p>${placeOf(r.code)}</p><p>${dayOf(r.date)}</p></div>${mini(r.code)}</div></a>`).join('')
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

Promise.all(['data/plan.json', 'data/rooms.json'].map(u => fetch(u, { cache: 'no-cache' }).then(r => r.json()))).then(([p, d]) => {
  P = p; D = d; $('#updated').textContent = `Updated ${dayOf(d.updated)}`; go(true); drawCards()
})
