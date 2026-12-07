import { reactive } from 'vue'

const STORAGE_KEY = 'zhiyue_library_app_v1'
const initialData = {
  books: [
    {
      id: 'BK1001',
      title: '人类简史：从动物到上帝',
      author: '尤瓦尔·赫拉利',
      category: '历史文化',
      isbn: '9787508647357',
      total: 8,
      available: 7,
      emoji: '🌍',
      color: '#d8e6db',
    },
    {
      id: 'BK1002',
      title: '设计中的设计',
      author: '原研哉',
      category: '艺术设计',
      isbn: '9787805019212',
      total: 6,
      available: 5,
      emoji: '🎨',
      color: '#f3e1c7',
    },
    {
      id: 'BK1003',
      title: '深入理解计算机系统',
      author: 'Randal E. Bryant',
      category: '计算机',
      isbn: '9787111544937',
      total: 12,
      available: 11,
      emoji: '💻',
      color: '#dce5f8',
    },
    {
      id: 'BK1004',
      title: '百年孤独',
      author: '加西亚·马尔克斯',
      category: '文学小说',
      isbn: '9787544253994',
      total: 10,
      available: 9,
      emoji: '📖',
      color: '#f0dadd',
    },
    {
      id: 'BK1005',
      title: '原则',
      author: '瑞·达利欧',
      category: '经济管理',
      isbn: '9787508684031',
      total: 7,
      available: 7,
      emoji: '📈',
      color: '#e5dfef',
    },
    {
      id: 'BK1006',
      title: '万历十五年',
      author: '黄仁宇',
      category: '历史文化',
      isbn: '9787108009821',
      total: 9,
      available: 8,
      emoji: '🏮',
      color: '#f0dfcc',
    },
    {
      id: 'BK1007',
      title: '算法导论',
      author: 'Thomas H. Cormen',
      category: '计算机',
      isbn: '9787111407010',
      total: 5,
      available: 5,
      emoji: '🧩',
      color: '#d7e8e8',
    },
    {
      id: 'BK1008',
      title: '活着',
      author: '余华',
      category: '文学小说',
      isbn: '9787506365437',
      total: 10,
      available: 9,
      emoji: '🌱',
      color: '#dfebd5',
    },
    {
      id: 'BK1009',
      title: '时间简史',
      author: '史蒂芬·霍金',
      category: '科学技术',
      isbn: '9787535732309',
      total: 5,
      available: 5,
      emoji: '🌌',
      color: '#dcdff2',
    },
    {
      id: 'BK1010',
      title: '置身事内',
      author: '兰小欢',
      category: '经济管理',
      isbn: '9787208171336',
      total: 6,
      available: 6,
      emoji: '🏙️',
      color: '#f2e2d8',
    },
  ],
  readers: [
    {
      id: 'RD2024001',
      name: '林知夏',
      type: '学生',
      phone: '138****2567',
      email: 'linzx@example.com',
      join: '2024-09-12',
    },
    {
      id: 'RD2024002',
      name: '陈一鸣',
      type: '教师',
      phone: '139****8172',
      email: 'chenym@example.com',
      join: '2024-03-08',
    },
    {
      id: 'RD2024003',
      name: '周予安',
      type: '学生',
      phone: '136****9041',
      email: 'zhouya@example.com',
      join: '2024-10-21',
    },
    {
      id: 'RD2024004',
      name: '许清和',
      type: '社会读者',
      phone: '137****3956',
      email: 'xuqh@example.com',
      join: '2025-01-16',
    },
    {
      id: 'RD2024005',
      name: '沈星河',
      type: '学生',
      phone: '135****6421',
      email: 'shenxh@example.com',
      join: '2025-02-09',
    },
    {
      id: 'RD2024006',
      name: '顾南枝',
      type: '教师',
      phone: '139****1568',
      email: 'guzh@example.com',
      join: '2025-05-23',
    },
  ],
  loans: [
    {
      id: 'LN3001',
      bookId: 'BK1001',
      readerId: 'RD2024001',
      borrowDate: daysAgo(2),
      dueDate: daysFrom(28),
      returnDate: '',
      status: 'active',
    },
    {
      id: 'LN3002',
      bookId: 'BK1004',
      readerId: 'RD2024003',
      borrowDate: daysAgo(17),
      dueDate: daysFrom(13),
      returnDate: '',
      status: 'active',
    },
    {
      id: 'LN3003',
      bookId: 'BK1003',
      readerId: 'RD2024002',
      borrowDate: daysAgo(38),
      dueDate: daysAgo(8),
      returnDate: '',
      status: 'overdue',
    },
    {
      id: 'LN3004',
      bookId: 'BK1006',
      readerId: 'RD2024004',
      borrowDate: daysAgo(6),
      dueDate: daysFrom(24),
      returnDate: '',
      status: 'active',
    },
    {
      id: 'LN3005',
      bookId: 'BK1005',
      readerId: 'RD2024005',
      borrowDate: daysAgo(45),
      dueDate: daysAgo(15),
      returnDate: daysAgo(12),
      status: 'returned',
    },
    {
      id: 'LN3006',
      bookId: 'BK1008',
      readerId: 'RD2024006',
      borrowDate: daysAgo(9),
      dueDate: daysFrom(21),
      returnDate: '',
      status: 'active',
    },
    {
      id: 'LN3007',
      bookId: 'BK1002',
      readerId: 'RD2024001',
      borrowDate: daysAgo(32),
      dueDate: daysAgo(2),
      returnDate: '',
      status: 'overdue',
    },
    {
      id: 'LN3008',
      bookId: 'BK1009',
      readerId: 'RD2024003',
      borrowDate: daysAgo(50),
      dueDate: daysAgo(20),
      returnDate: daysAgo(18),
      status: 'returned',
    },
  ],
  reservations: [
    {
      id: 'RSV1001',
      seatId: 'A03',
      readerId: 'RD2024001',
      date: daysFrom(1),
      slot: 'morning',
      status: 'booked',
    },
    {
      id: 'RSV1002',
      seatId: 'A06',
      readerId: 'RD2024002',
      date: daysFrom(1),
      slot: 'morning',
      status: 'booked',
    },
    {
      id: 'RSV1003',
      seatId: 'C04',
      readerId: 'RD2024003',
      date: daysFrom(1),
      slot: 'afternoon',
      status: 'booked',
    },
    {
      id: 'RSV1004',
      seatId: 'D06',
      readerId: 'RD2024004',
      date: daysFrom(1),
      slot: 'afternoon',
      status: 'booked',
    },
    {
      id: 'RSV1005',
      seatId: 'E02',
      readerId: 'RD2024005',
      date: daysFrom(1),
      slot: 'afternoon',
      status: 'booked',
    },
    {
      id: 'RSV1006',
      seatId: 'B02',
      readerId: 'RD2024006',
      date: daysFrom(1),
      slot: 'evening',
      status: 'booked',
    },
    {
      id: 'RSV1007',
      seatId: 'F07',
      readerId: 'RD2024001',
      date: daysFrom(1),
      slot: 'evening',
      status: 'booked',
    },
  ],
}
function dateLocal(d) {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return dateLocal(d)
}
function daysFrom(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return dateLocal(d)
}
function safeLoad() {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const v = JSON.parse(s)
      if (v.books && v.readers && v.loans) return v
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(initialData))
}
let db = safeLoad(),
  modalKind = '',
  editingId = null,
  toastTimer,
  selectedSeatId = null,
  selectedCoverData = null,
  coverReadPending = false
let apiConnected = false,
  apiSyncQueue = Promise.resolve()
if (!Array.isArray(db.reservations))
  db.reservations = JSON.parse(JSON.stringify(initialData.reservations))
const $ = (id) => document.getElementById(id)
const fmtNum = (n) => Number(n).toLocaleString('zh-CN')
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  )
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch (e) {
    showToast('浏览器存储不可用，本次修改可能不会保留')
  }
  // When served by Spring Boot, keep MySQL as the persistent source of truth.
  if (!apiConnected || !window.location.protocol.startsWith('http')) return
  const snapshot = JSON.stringify(db)
  apiSyncQueue = apiSyncQueue
    .then(async () => {
      if (!apiConnected) return
      const response = await fetch('/api/state', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: snapshot,
      })
      if (response.status === 401) {
        location.replace('/login.html?role=ADMIN')
        throw new Error('登录状态已失效')
      }
      if (!response.ok) throw new Error('HTTP ' + response.status)
    })
    .catch((err) => {
      console.error('MySQL sync failed:', err)
      apiConnected = false
      showToast('数据库同步失败；本次修改暂存在当前浏览器，请检查后端连接')
    })
}
function bookBy(id) {
  return db.books.find((x) => x.id === id)
}
function readerBy(id) {
  return db.readers.find((x) => x.id === id)
}
function currentStatus(loan) {
  if (loan.status === 'returned') return 'returned'
  return loan.dueDate < dateLocal(new Date()) ? 'overdue' : 'active'
}
function statusHtml(s) {
  const map = {
    available: ['available', '可借阅'],
    borrowed: ['borrowed', '借阅中'],
    active: ['available', '借阅中'],
    overdue: ['overdue', '已逾期'],
    returned: ['returned', '已归还'],
  }
  let a = map[s] || map.available
  return `<span class="status ${a[0]}">${a[1]}</span>`
}
function bookThumb(b) {
  return b.coverImage
    ? `<span class="book-thumb" style="background:#f3f6f9;overflow:hidden"><img src="${esc(b.coverImage)}" alt="${esc(b.title || '图书封面')}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit"></span>`
    : `<span class="book-thumb" style="background:${esc(b.color || '#e5eeee')}">${esc(b.emoji || '📚')}</span>`
}
function bookLocation(b) {
  if (!b) return '待设置'
  const floor = Number(b.locationFloor || 0),
    zone = String(b.locationZone || '').toUpperCase(),
    layer = String(b.shelfLayer ?? '').padStart(2, '0'),
    code = String(b.bookCode ?? '').padStart(2, '0')
  if (
    !(floor >= 1 && floor <= 3) ||
    !['A', 'B', 'C', 'D'].includes(zone) ||
    !(Number(layer) >= 1 && Number(layer) <= 5) ||
    !/^\d{2}$/.test(code)
  )
    return '待设置'
  return `${floor}楼${zone}区${layer}${code}`
}
function nextFreeBookCode(currentId = null) {
  const used = new Set(
    db.books
      .filter((b) => String(b.id) !== String(currentId))
      .map((b) => String(b.bookCode ?? ''))
      .filter(Boolean),
  )
  for (let n = 0; n < 100; n++) {
    const code = String(n).padStart(2, '0')
    if (!used.has(code)) return code
  }
  return ''
}
function updateBookLocationPreview() {
  const target = $('bookLocationPreview')
  if (!target) return
  const floor = $('f_locationFloor')?.value || 1,
    zone = $('f_locationZone')?.value || 'A',
    layer = String($('f_shelfLayer')?.value || 1).padStart(2, '0'),
    code = $('f_bookCode')?.value || '00'
  target.innerHTML = `位置预览：<strong>${esc(floor)}楼${esc(zone)}区${esc(layer)}${esc(code)}</strong><span style="display:block;margin-top:4px;font-size:10px">格式：楼层 + 分区 + 两位书架层 + 两位唯一书本编码</span>`
}
function bookCell(b) {
  return `<div class="book-cell">${bookThumb(b)}<div><div class="book-title">${esc(b.title)}</div><div class="book-author">${esc(b.author)}</div></div></div>`
}
function readerName(r) {
  return r
    ? `<span class="reader-name"><span class="reader-avatar">${esc(r.name.slice(0, 1))}</span>${esc(r.name)}</span>`
    : '<span style="color:#9aa6b5">未知读者</span>'
}
function activeLoansForReader(id) {
  return db.loans.filter((l) => l.readerId === id && l.status !== 'returned')
    .length
}
function renderAll() {
  renderBooks()
  renderReaders()
  renderLoans()
  renderDashboard()
  renderStats()
  renderSeats()
}
function renderStats() {
  const total = db.books.reduce((a, b) => a + b.total, 0),
    available = db.books.reduce((a, b) => a + b.available, 0),
    borrowed = total - available,
    active = db.loans.filter((l) => currentStatus(l) !== 'returned'),
    overdue = active.filter((l) => currentStatus(l) === 'overdue').length
  $('totalBooks').textContent = fmtNum(total)
  $('availableBooks').textContent = fmtNum(available)
  $('borrowedBooks').textContent = fmtNum(borrowed)
  $('totalReaders').textContent = fmtNum(db.readers.length)
  $('availablePercent').textContent =
    (total ? (available / total) * 100 : 0).toFixed(1) + '%'
  $('availableBar').style.width = (total ? (available / total) * 100 : 0) + '%'
  $('borrowedBar').style.width = (total ? (borrowed / total) * 100 : 0) + '%'
  $('overdueInline').textContent = overdue + ' 笔逾期'
  $('bookNavCount').textContent = db.books.length
  $('loanNavCount').textContent = active.length
  $('readerTotalSmall').textContent = db.readers.length
  $('readerActiveSmall').textContent = new Set(
    active.map((l) => l.readerId),
  ).size
  $('readerOverdueSmall').textContent = new Set(
    active.filter((l) => currentStatus(l) === 'overdue').map((l) => l.readerId),
  ).size
  $('activeLoansCount').textContent = active.filter(
    (l) => currentStatus(l) === 'active',
  ).length
  $('overdueLoansCount').textContent = overdue
  $('returnedLoansCount').textContent = db.loans.filter(
    (l) => l.status === 'returned',
  ).length
}
function renderDashboard() {
  const list = [...db.loans]
    .sort((a, b) => b.borrowDate.localeCompare(a.borrowDate))
    .slice(0, 5)
  $('recentLoansBody').innerHTML = list
    .map((l) => {
      const b = bookBy(l.bookId) || {
          title: '已删除图书',
          author: '',
          emoji: '📚',
          color: '#eee',
        },
        r = readerBy(l.readerId),
        s = currentStatus(l),
        canRenew =
          l.status !== 'returned' &&
          s !== 'overdue' &&
          Number(l.renewalCount || 0) < 1
      return `<tr><td>${bookCell(b)}</td><td>${readerName(r)}</td><td>${esc(l.borrowDate)}</td><td>${esc(l.dueDate)}</td><td>${statusHtml(s)}</td><td>${l.status !== 'returned' ? `${canRenew ? `<button class="table-action" onclick="renewLoanAdmin('${l.id}')">续借</button>` : ''}<button class="table-action" onclick="returnLoan('${l.id}')">归还</button>` : '<span style="color:#abb5c2">—</span>'}</td></tr>`
    })
    .join('')
  if (!list.length)
    $('recentLoansBody').innerHTML =
      '<tr><td colspan="6"><div class="empty-state">暂无借阅记录</div></td></tr>'
  $('recentFooter').textContent = `共 ${db.loans.length} 条借阅记录`
}
export const catalogue = reactive({
  query: '',
  category: '',
  availability: '',
  books: [],
  total: 0,
})

function renderBooks() {
  const { query, category, availability } = catalogue
  const search = query.trim().toLowerCase()
  catalogue.total = db.books.length
  catalogue.books = db.books
    .filter(
      (book) =>
        (!search ||
          [
            book.title,
            book.author,
            book.isbn,
            book.id,
            bookLocation(book),
          ].some((value) =>
            String(value || '')
              .toLowerCase()
              .includes(search),
          )) &&
        (!category || book.category === category) &&
        (!availability ||
          (availability === 'available'
            ? book.available > 0
            : book.available < book.total)),
    )
    .map((book) => ({ ...book, location: bookLocation(book) }))
}
function renderReaders() {
  const q = ($('readerSearch')?.value || '').trim().toLowerCase(),
    type = $('readerType')?.value || ''
  const list = db.readers.filter(
    (r) =>
      (!q ||
        [r.name, r.id, r.phone, r.email, r.qqNumber].some((v) =>
          String(v).toLowerCase().includes(q),
        )) &&
      (!type || r.type === type),
  )
  $('readersBody').innerHTML =
    list
      .map(
        (r) =>
          `<tr><td><div>${readerName(r)}</div><div class="reader-email">${esc(r.email || '未填写邮箱')} · ${r.avatarImage ? '已设置头像' : '默认头像'}</div></td><td>${esc(r.id)}</td><td><span class="category-pill">${esc(r.type)}</span></td><td>${esc(r.phone || '—')}</td><td>${esc(r.qqNumber || '—')}</td><td><strong style="color:${activeLoansForReader(r.id) > 0 ? '#d3933e' : '#536278'}">${activeLoansForReader(r.id)}</strong> 本</td><td>${esc(r.join || '—')}</td><td><button class="table-action" onclick="openModal('reader','${r.id}')">编辑</button><button class="table-action danger" onclick="deleteReader('${r.id}')">删除</button></td></tr>`,
      )
      .join('') ||
    '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">👥</div>没有找到匹配的读者</div></td></tr>'
  $('readerCountTag').textContent = `(${list.length})`
  $('readersFooter').textContent =
    `显示 ${list.length} 位读者，共 ${db.readers.length} 位登记读者`
}
function renderLoans() {
  const q = ($('loanSearch')?.value || '').trim().toLowerCase(),
    st = $('loanStatus')?.value || ''
  const list = [...db.loans]
    .sort((a, b) => b.borrowDate.localeCompare(a.borrowDate))
    .filter((l) => {
      const b = bookBy(l.bookId) || {},
        r = readerBy(l.readerId) || {},
        s = currentStatus(l)
      return (
        (!q ||
          [b.title, b.author, r.name, r.id, l.id].some((v) =>
            String(v || '')
              .toLowerCase()
              .includes(q),
          )) &&
        (!st || s === st)
      )
    })
  $('loansBody').innerHTML =
    list
      .map((l) => {
        const b = bookBy(l.bookId) || {
            title: '已删除图书',
            author: '',
            emoji: '📚',
            color: '#eee',
          },
          r = readerBy(l.readerId),
          s = currentStatus(l),
          canRenew =
            l.status !== 'returned' &&
            s !== 'overdue' &&
            Number(l.renewalCount || 0) < 1
        return `<tr><td>${bookCell(b)}</td><td>${readerName(r)}<div class="reader-email" style="padding-left:41px">${esc(r?.id || '')}</div></td><td>${esc(l.borrowDate)}</td><td>${esc(l.dueDate)}</td><td>${esc(l.returnDate || '—')}</td><td>${statusHtml(s)}<div class="reader-email">${Number(l.renewalCount || 0) ? '已续借 1 次' : '可续借 ' + (canRenew ? '一次' : '—')}</div></td><td>${l.status !== 'returned' ? `${canRenew ? `<button class="table-action" onclick="renewLoanAdmin('${l.id}')">续借 30 天</button>` : ''}<button class="table-action" onclick="returnLoan('${l.id}')">归还</button>` : '<span style="color:#abb5c2">已完成</span>'}</td></tr>`
      })
      .join('') ||
    '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">🗓️</div>没有找到匹配的借阅记录</div></td></tr>'
  $('loanCountTag').textContent = `(${list.length})`
  $('loansFooter').textContent =
    `显示 ${list.length} 条记录，共 ${db.loans.length} 条借阅记录`
}
const SEAT_IDS = Array.from({ length: 6 }, (_, r) =>
  String.fromCharCode(65 + r),
).flatMap((row) =>
  Array.from({ length: 8 }, (_, c) => row + String(c + 1).padStart(2, '0')),
)
const SEAT_SLOTS = [
  { id: 'morning', label: '上午', range: '08:00–12:00', start: '08:00' },
  { id: 'afternoon', label: '下午', range: '13:00–17:00', start: '13:00' },
  { id: 'evening', label: '晚上', range: '18:00–21:00', start: '18:00' },
]
function seatDefaultDate() {
  const today = dateLocal(new Date())
  return SEAT_SLOTS.some((x) => seatSlotOpen(today, x.id)) ? today : daysFrom(1)
}
function seatSlotOpen(date, slotId) {
  if (!date || date < dateLocal(new Date())) return false
  if (date !== dateLocal(new Date())) return true
  const slot = SEAT_SLOTS.find((x) => x.id === slotId)
  if (!slot) return false
  const now = new Date(),
    [h, m] = slot.start.split(':').map(Number)
  return now.getHours() * 60 + now.getMinutes() < h * 60 + m
}
function updateSeatSlotOptions(preferred) {
  const el = $('seatSlot')
  if (!el) return
  const wanted = preferred || el.value
  const date = $('seatDate').value
  el.innerHTML = SEAT_SLOTS.map(
    (x) =>
      `<option value="${x.id}" ${seatSlotOpen(date, x.id) ? '' : 'disabled'}>${x.label} · ${x.range}${seatSlotOpen(date, x.id) ? '' : '（时段已开始/结束）'}</option>`,
  ).join('')
  if (wanted && seatSlotOpen(date, wanted)) el.value = wanted
  else {
    const next = SEAT_SLOTS.find((x) => seatSlotOpen(date, x.id))
    el.value = next ? next.id : ''
  }
}
function seatReservationFor(date, slot, seatId) {
  return db.reservations.find(
    (x) =>
      x.date === date &&
      x.slot === slot &&
      x.seatId === seatId &&
      x.status === 'booked',
  )
}
function renderSeats() {
  if (!$('seatDate')) return
  const date = $('seatDate').value || seatDefaultDate(),
    slot = $('seatSlot').value
  const current = db.reservations.filter(
    (x) => x.date === date && x.slot === slot && x.status === 'booked',
  )
  const booked = new Set(current.map((x) => x.seatId))
  const available = SEAT_IDS.length - booked.size
  $('seatAvailableCount').textContent = slot ? available : '—'
  $('seatBookedCount').textContent = slot ? booked.size : '—'
  $('seatNavCount').textContent = slot ? booked.size : 0
  const seatMap = $('seatMap')
  seatMap.innerHTML = Array.from({ length: 6 }, (_, r) => {
    const row = String.fromCharCode(65 + r)
    return `<div class="seat-row"><div class="seat-row-label">${row}</div>${Array.from(
      { length: 8 },
      (_, c) => {
        const id = row + String(c + 1).padStart(2, '0'),
          res = slot ? seatReservationFor(date, slot, id) : null,
          chosen = id === selectedSeatId
        const cls = res ? 'reserved' : chosen ? 'selected' : 'free'
        const label = res
          ? `座位 ${id}，已由${readerBy(res.readerId)?.name || '读者'}预约`
          : chosen
            ? `座位 ${id}，已选择`
            : `座位 ${id}，可预约`
        return `<button type="button" class="seat-tile ${cls}" aria-label="${esc(label)}" title="${esc(label)}" ${res ? 'disabled' : ''} onclick="selectSeat('${id}')"><span class="seat-tile-icon">${res ? '●' : chosen ? '✓' : '▦'}</span><span class="seat-tile-id">${id}</span></button>`
      },
    ).join('')}</div>`
  }).join('')
  const dateText = date || '未选择日期',
    slotObj = SEAT_SLOTS.find((x) => x.id === slot)
  $('seatMapSubtitle').textContent = slotObj
    ? `${dateText} · ${slotObj.label} ${slotObj.range} · 点击绿色座位进行选择`
    : `${dateText} · 今日可预约时段已结束，请选择其他日期`
  const selected =
    selectedSeatId && slot
      ? seatReservationFor(date, slot, selectedSeatId)
      : null
  if (selectedSeatId && selected) selectedSeatId = null
  $('selectedSeatName').textContent = selectedSeatId
    ? `座位 ${selectedSeatId}`
    : '尚未选择座位'
  $('selectedSeatCard').classList.toggle('has-selection', !!selectedSeatId)
  const readerSelect = $('seatReader'),
    oldReader = readerSelect.value
  readerSelect.innerHTML =
    db.readers
      .map(
        (r) =>
          `<option value="${esc(r.id)}">${esc(r.name)} · ${esc(r.id)}</option>`,
      )
      .join('') || '<option value="">请先登记读者</option>'
  if (db.readers.some((r) => r.id === oldReader)) readerSelect.value = oldReader
  $('seatBookButton').disabled = !(
    selectedSeatId &&
    slot &&
    db.readers.length &&
    seatSlotOpen(date, slot)
  )
  $('seatListSubtitle').textContent = slotObj
    ? `${dateText} · ${slotObj.label}时段`
    : '当前没有可预约时段'
  $('seatListCount').textContent = current.length
  const list = $('seatReservationList')
  list.innerHTML =
    [...current]
      .sort((a, b) => a.seatId.localeCompare(b.seatId))
      .map((r) => {
        const person = readerBy(r.readerId)
        return `<div class="seat-reservation-item"><div class="seat-reservation-main"><span class="reservation-seat-tag">${esc(r.seatId)}</span><div class="seat-reservation-person"><strong>${esc(person?.name || '未知读者')}</strong><small>${esc(person?.id || r.readerId)} · ${esc(slotObj?.label || '')}</small></div></div><button class="table-action danger" onclick="cancelSeatReservation('${esc(r.id)}')">取消</button></div>`
      })
      .join('') ||
    '<div class="seat-empty"><div>🪑</div><span>该时段还没有预约</span><small>选择一个绿色座位，开始预约吧</small></div>'
}
function selectSeat(id) {
  const date = $('seatDate').value,
    slot = $('seatSlot').value
  if (!slot || !seatSlotOpen(date, slot))
    return showToast('该时段已不可预约，请更换日期或时段')
  if (seatReservationFor(date, slot, id))
    return showToast('这个座位已被预约，请选择其他座位')
  selectedSeatId = id
  renderSeats()
}
async function reloadServerState() {
  const response = await fetch('/api/state', {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
  if (response.status === 401) {
    location.replace('/login.html?role=ADMIN')
    throw new Error('登录已失效')
  }
  if (!response.ok)
    throw new Error('刷新数据库数据失败（HTTP ' + response.status + '）')
  const remote = await response.json()
  db = {
    books: remote.books || [],
    readers: remote.readers || [],
    loans: remote.loans || [],
    reservations: remote.reservations || [],
  }
  apiConnected = true
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch (e) {}
  renderAll()
}
async function createSeatReservation() {
  const date = $('seatDate').value,
    slot = $('seatSlot').value,
    readerId = $('seatReader').value
  if (!selectedSeatId) return showToast('请先选择一个座位')
  if (!readerId)
    return showToast('当前没有可选择的读者，请先到“读者管理”登记读者并刷新页面')
  if (!readerBy(readerId))
    return showToast('所选读者不存在，请刷新页面后重新选择')
  if (!date) return showToast('请先选择预约日期')
  if (!slot) return showToast('该日期没有可预约时段，请更换日期')
  if (!seatSlotOpen(date, slot))
    return showToast('该时段已不可预约，请更换日期或时段')
  if (seatReservationFor(date, slot, selectedSeatId))
    return showToast('该座位刚刚被预约，请重新选择')
  if (
    db.reservations.some(
      (x) =>
        x.date === date &&
        x.slot === slot &&
        x.readerId === readerId &&
        x.status === 'booked',
    )
  )
    return showToast('该读者在此日期和时段已有预约')
  const seat = selectedSeatId
  if (apiConnected) {
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seatId: seat, readerId, date, slot }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok)
        throw new Error(data.message || data.detail || '预约失败，请刷新后重试')
      selectedSeatId = null
      await reloadServerState()
      showToast(`座位 ${seat} 预约成功`)
    } catch (err) {
      showToast(err.message || '预约失败')
    }
    return
  }
  const n =
    db.reservations.reduce(
      (m, x) => Math.max(m, Number((x.id.match(/\d+$/) || ['1000'])[0])),
      1000,
    ) + 1
  db.reservations.unshift({
    id: 'RSV' + n,
    seatId: seat,
    readerId,
    date,
    slot,
    status: 'booked',
    createdAt: new Date().toISOString(),
  })
  selectedSeatId = null
  persist()
  renderAll()
  showToast(`座位 ${seat} 预约成功`)
}
async function cancelSeatReservation(id) {
  const r = db.reservations.find((x) => x.id === id && x.status === 'booked')
  if (!r) return
  if (!confirm(`确定取消座位 ${r.seatId} 的预约吗？`)) return
  if (apiConnected) {
    try {
      const response = await fetch(
        '/api/reservations/' + encodeURIComponent(id),
        { method: 'DELETE', credentials: 'same-origin' },
      )
      const data = await response.json().catch(() => ({}))
      if (!response.ok)
        throw new Error(data.message || data.detail || '取消预约失败')
      if (selectedSeatId === r.seatId) selectedSeatId = null
      await reloadServerState()
      showToast(`座位 ${r.seatId} 的预约已取消`)
    } catch (err) {
      showToast(err.message || '取消预约失败')
    }
    return
  }
  r.status = 'cancelled'
  r.cancelledAt = new Date().toISOString()
  if (selectedSeatId === r.seatId) selectedSeatId = null
  persist()
  renderAll()
  showToast(`座位 ${r.seatId} 的预约已取消`)
}
function initSeatSystem() {
  const dateInput = $('seatDate'),
    slotSelect = $('seatSlot')
  dateInput.min = dateLocal(new Date())
  dateInput.value = seatDefaultDate()
  slotSelect.value = 'afternoon'
  updateSeatSlotOptions('afternoon')
  dateInput.addEventListener('change', () => {
    selectedSeatId = null
    updateSeatSlotOptions()
    renderSeats()
  })
  slotSelect.addEventListener('change', () => {
    selectedSeatId = null
    renderSeats()
  })
}
const pageNames = {
  dashboard: '首页',
  books: '图书管理',
  readers: '读者管理',
  loans: '借阅管理',
  seats: '座位预约',
  feedback: '用户反馈',
  community: '书籍讨论与评分',
  settings: '系统设置',
}
function navigate(page) {
  document
    .querySelectorAll('.nav-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.page === page))
  $('dashboardPage').classList.toggle('hidden', page !== 'dashboard')
  document
    .querySelectorAll('.section-page')
    .forEach((s) => s.classList.remove('active'))
  if (page !== 'dashboard') $(page + 'Page').classList.add('active')
  $('headerTitle').textContent = pageNames[page]
  $('breadcrumb').textContent = pageNames[page]
  if (page === 'feedback') loadAdminFeedback()
  if (page === 'community') loadAdminCommunity()
  if (page === 'loans') loadAdminRenewalRequests()
  if (page === 'settings') checkDatabaseHealth()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const field = (name, label, type = 'text', opts = {}) => ({
  name,
  label,
  type,
  ...opts,
})
function addCoverPicker(book) {
  const holder = document.createElement('div')
  holder.className = 'field full'
  holder.id = 'coverUploadField'
  holder.innerHTML = `<label for="bookCoverFile">自定义图书封面（可选）</label><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div id="coverPreviewBox" style="width:76px;height:100px;border:1px dashed #cbd5e1;border-radius:8px;background:${esc(book.color || '#eef3f6')};display:grid;place-items:center;overflow:hidden;color:#8190a2;font-size:24px">📚</div><div style="flex:1;min-width:180px"><input id="bookCoverFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" style="padding:8px"><div style="font-size:10px;color:#8a98aa;line-height:1.7;margin-top:6px">支持 JPG、PNG、WEBP、GIF，单张不超过 2 MB。图片会随图书信息保存到数据库。</div><button type="button" id="clearBookCover" class="secondary-btn" style="margin-top:7px;padding:7px 10px">移除封面，使用图标</button></div></div>`
  return holder
}
function updateCoverPreview() {
  const box = $('coverPreviewBox')
  if (!box) return
  const b = editingId ? bookBy(editingId) : null
  if (selectedCoverData) {
    box.innerHTML = `<img src="${esc(selectedCoverData)}" alt="封面预览" style="width:100%;height:100%;object-fit:cover">`
  } else {
    box.textContent = b?.emoji || '📚'
    box.style.background = b?.color || '#eef3f6'
  }
}
function makeField(f, value = '') {
  const id = 'f_' + f.name
  let html
  if (f.type === 'select') {
    html = `<select id="${id}" name="${f.name}" ${f.required ? 'required' : ''}>${(f.options || []).map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`
  } else {
    html = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(value)}" placeholder="${esc(f.placeholder || '请输入' + f.label)}" ${f.required ? 'required' : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''} ${f.pattern ? `pattern="${f.pattern}"` : ''} ${f.maxlength ? `maxlength="${f.maxlength}"` : ''}>`
  }
  return `<div class="field ${f.full ? 'full' : ''}"><label for="${id}">${esc(f.label)}${f.required ? ' *' : ''}</label>${html}</div>`
}
function openModal(kind, id = null) {
  modalKind = kind
  editingId = id
  selectedCoverData = null
  coverReadPending = false
  const editing = id !== null
  let title = '',
    sub = '',
    fields = [],
    data = {}
  if (kind === 'book') {
    data = editing
      ? bookBy(id)
      : {
          title: '',
          author: '',
          category: '文学小说',
          isbn: '',
          total: 1,
          emoji: '📚',
          color: '#dcebe8',
          locationFloor: 1,
          locationZone: 'A',
          shelfLayer: 1,
          bookCode: nextFreeBookCode(),
        }
    data = {
      ...data,
      locationFloor: data.locationFloor || 1,
      locationZone: data.locationZone || 'A',
      shelfLayer: data.shelfLayer || 1,
      bookCode: data.bookCode ?? nextFreeBookCode(id),
    }
    title = editing ? '编辑图书' : '新增图书'
    sub = '完善图书资料与精确馆藏位置。书本编码为全馆唯一两位数字（00–99）。'
    fields = [
      field('title', '图书名称', 'text', { required: true, full: true }),
      field('author', '作者', 'text', { required: true }),
      field('category', '图书分类', 'select', {
        required: true,
        options: [
          '文学小说',
          '计算机',
          '经济管理',
          '历史文化',
          '科学技术',
          '艺术设计',
          '其他',
        ].map((x) => ({ value: x, label: x })),
      }),
      field('isbn', 'ISBN 编号', 'text'),
      field('total', '馆藏数量', 'number', { required: true, min: 1 }),
      field('locationFloor', '所在楼层', 'select', {
        required: true,
        options: [1, 2, 3].map((x) => ({ value: String(x), label: x + ' 楼' })),
      }),
      field('locationZone', '所在分区', 'select', {
        required: true,
        options: ['A', 'B', 'C', 'D'].map((x) => ({
          value: x,
          label: x + ' 区',
        })),
      }),
      field('shelfLayer', '书架层', 'select', {
        required: true,
        options: [1, 2, 3, 4, 5].map((x) => ({
          value: String(x),
          label: '第 ' + x + ' 层',
        })),
      }),
      field('bookCode', '书本编码（两位且唯一）', 'text', {
        required: true,
        pattern: '[0-9]{2}',
        maxlength: 2,
        placeholder: '00–99',
      }),
      field('emoji', '封面图标', 'select', {
        options: [
          '📚',
          '📖',
          '🌍',
          '🎨',
          '💻',
          '📈',
          '🏮',
          '🧩',
          '🌱',
          '🌌',
        ].map((x) => ({ value: x, label: x })),
      }),
    ]
  } else if (kind === 'reader') {
    data = editing
      ? readerBy(id)
      : {
          name: '',
          type: '学生',
          phone: '',
          email: '',
          join: dateLocal(new Date()),
        }
    title = editing ? '编辑读者' : '新增读者'
    sub = '建立读者档案，方便办理图书借还'
    fields = [
      field('name', '读者姓名', 'text', { required: true }),
      field('type', '读者类型', 'select', {
        required: true,
        options: ['学生', '教师', '社会读者'].map((x) => ({
          value: x,
          label: x,
        })),
      }),
      field('phone', '联系电话', 'tel'),
      field('email', '电子邮箱', 'email'),
      field('join', '注册日期', 'date', { required: true, full: true }),
    ]
  } else if (kind === 'loan') {
    data = {
      bookId: db.books.find((b) => b.available > 0)?.id || '',
      readerId: db.readers[0]?.id || '',
      borrowDate: dateLocal(new Date()),
      dueDate: daysFrom(30),
    }
    title = '办理图书借阅'
    sub = '请选择读者与可借图书，默认借期为 30 天'
    fields = [
      field('readerId', '借阅读者', 'select', {
        required: true,
        full: true,
        options: db.readers.map((r) => ({
          value: r.id,
          label: r.name + ' · ' + r.id,
        })),
      }),
      field('bookId', '选择图书', 'select', {
        required: true,
        full: true,
        options: db.books
          .filter((b) => b.available > 0)
          .map((b) => ({
            value: b.id,
            label: b.title + '（可借 ' + b.available + ' 本）',
          })),
      }),
      field('borrowDate', '借阅日期', 'date', { required: true }),
      field('dueDate', '应还日期', 'date', { required: true }),
    ]
    if (!db.readers.length || !db.books.some((b) => b.available > 0)) {
      showToast(!db.readers.length ? '请先登记读者' : '当前没有可借阅图书')
      return
    }
  }
  $('modalTitle').textContent = title
  $('modalSub').textContent = sub
  $('modalFields').innerHTML = fields
    .map((f) => makeField(f, data?.[f.name] ?? ''))
    .join('')
  if (kind === 'book') {
    const preview = document.createElement('div')
    preview.className = 'field full'
    preview.innerHTML =
      '<div id="bookLocationPreview" class="location-preview"></div>'
    $('modalFields').appendChild(preview)
    ;[
      'f_locationFloor',
      'f_locationZone',
      'f_shelfLayer',
      'f_bookCode',
    ].forEach((fid) =>
      $(fid)?.addEventListener('input', updateBookLocationPreview),
    )
    ;[
      'f_locationFloor',
      'f_locationZone',
      'f_shelfLayer',
      'f_bookCode',
    ].forEach((fid) =>
      $(fid)?.addEventListener('change', updateBookLocationPreview),
    )
    updateBookLocationPreview()
    selectedCoverData = data.coverImage || null
    $('modalFields').appendChild(addCoverPicker(data))
    updateCoverPreview()
    $('bookCoverFile').addEventListener('change', (e) => {
      const file = e.target.files?.[0]
      if (!file) return
      if (
        !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(
          file.type,
        )
      ) {
        e.target.value = ''
        return showToast('请选择 JPG、PNG、WEBP 或 GIF 图片')
      }
      if (file.size > 2 * 1024 * 1024) {
        e.target.value = ''
        return showToast('封面图片不能超过 2 MB')
      }
      coverReadPending = true
      const reader = new FileReader()
      reader.onload = () => {
        selectedCoverData = String(reader.result || '')
        coverReadPending = false
        updateCoverPreview()
      }
      reader.onerror = () => {
        coverReadPending = false
        showToast('图片读取失败，请重新选择')
      }
      reader.readAsDataURL(file)
    })
    $('clearBookCover').addEventListener('click', () => {
      selectedCoverData = ''
      $('bookCoverFile').value = ''
      updateCoverPreview()
    })
  }
  $('modalError').style.display = 'none'
  $('modalSubmit').textContent = kind === 'loan' ? '确认借阅' : '保存信息'
  $('modalBackdrop').classList.add('show')
  setTimeout(() => $('modalFields').querySelector('input,select')?.focus(), 50)
}
function closeModal() {
  $('modalBackdrop').classList.remove('show')
}

function nextId(prefix, items) {
  let max =
    items.reduce(
      (m, x) => Math.max(m, Number((x.id.match(/\d+$/) || ['0'])[0])),
      0,
    ) + 1
  return prefix + String(max).padStart(prefix === 'BK' ? 4 : 7, '0')
}
function nextLoanId() {
  return (
    'LN' +
    String(
      db.loans.reduce(
        (m, x) => Math.max(m, Number(x.id.replace(/\D/g, ''))),
        3000,
      ) + 1,
    )
  )
}
function deleteBook(id) {
  const b = bookBy(id)
  if (db.loans.some((l) => l.bookId === id))
    return showToast('该图书存在借阅历史，暂不能删除')
  if (!confirm(`确定删除《${b.title}》吗？此操作无法撤销。`)) return
  db.books = db.books.filter((x) => x.id !== id)
  persist()
  renderAll()
  showToast('图书已删除')
}
function deleteReader(id) {
  const r = readerBy(id)
  if (
    db.loans.some((l) => l.readerId === id) ||
    db.reservations.some((x) => x.readerId === id)
  )
    return showToast('该读者存在借阅或座位预约历史，暂不能删除')
  if (!confirm(`确定删除读者「${r.name}」吗？`)) return
  db.readers = db.readers.filter((x) => x.id !== id)
  persist()
  renderAll()
  showToast('读者档案已删除')
}
function returnLoan(id) {
  const l = db.loans.find((x) => x.id === id)
  if (!l || l.status === 'returned') return
  const b = bookBy(l.bookId)
  if (!confirm(`确认归还《${b?.title || '该图书'}》？`)) return
  l.status = 'returned'
  l.returnDate = dateLocal(new Date())
  if (b) b.available = Math.min(b.total, b.available + 1)
  persist()
  renderAll()
  showToast('归还成功，馆藏库存已更新')
}
async function renewLoanAdmin(id) {
  const loan = db.loans.find((x) => x.id === id)
  if (!loan || loan.status === 'returned')
    return showToast('该借阅记录不可续借')
  const status = currentStatus(loan)
  if (status === 'overdue')
    return showToast('已逾期的图书不能在线续借，请联系管理员')
  if (Number(loan.renewalCount || 0) >= 1)
    return showToast('每笔借阅记录只允许续借一次')
  if (apiConnected) {
    try {
      const response = await fetch(
        '/api/loans/' + encodeURIComponent(id) + '/renew',
        { method: 'POST', credentials: 'same-origin' },
      )
      const data = await response.json().catch(() => ({}))
      if (!response.ok)
        throw new Error(data.message || data.detail || '续借失败')
      await reloadServerState()
      showToast('续借成功，应还日期已延长 30 天')
    } catch (e) {
      showToast(e.message)
    }
    return
  }
  const d = new Date(loan.dueDate + 'T12:00:00')
  d.setDate(d.getDate() + 30)
  loan.dueDate = dateLocal(d)
  loan.renewalCount = 1
  loan.status = 'active'
  persist()
  renderAll()
  showToast('本地演示：续借成功，应还日期延长 30 天')
}
function showToast(message) {
  $('toastMessage').textContent = message
  $('toast').classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2000)
}
let popconfirmResolver = null
function askPopconfirm(title, message, confirmText = '确认删除') {
  $('popconfirmTitle').textContent = title
  $('popconfirmMessage').textContent = message
  $('popconfirmOkay').textContent = confirmText
  $('popconfirmModal').classList.add('show')
  return new Promise((resolve) => {
    popconfirmResolver = resolve
  })
}
function finishPopconfirm(result) {
  $('popconfirmModal').classList.remove('show')
  if (popconfirmResolver) {
    const resolve = popconfirmResolver
    popconfirmResolver = null
    resolve(result)
  }
}

let adminRenewalRequests = []
async function loadAdminRenewalRequests() {
  const tbody = $('renewalRequestsBody')
  if (!tbody) return
  try {
    const response = await fetch('/api/admin/renewal-requests?status=all', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
    const data = await response.json().catch(() => [])
    if (!response.ok)
      throw new Error(data.message || data.detail || '读取续借申请失败')
    adminRenewalRequests = Array.isArray(data) ? data : []
    const pendingCount = adminRenewalRequests.filter(
      (r) => r.status === 'pending',
    ).length
    $('renewalRequestCount').textContent =
      `（${pendingCount} 条待处理 / ${adminRenewalRequests.length} 条）`
    tbody.innerHTML = adminRenewalRequests.length
      ? adminRenewalRequests
          .map((r) => {
            const statusLabel =
              r.status === 'pending'
                ? '待审批'
                : r.status === 'approved'
                  ? '已同意'
                  : '已拒绝'
            const badge =
              r.status === 'pending'
                ? 'status borrowed'
                : r.status === 'approved'
                  ? 'status available'
                  : 'status overdue'
            return `<tr><td>${esc(r.createdAt || '—')}</td><td><strong>${esc(r.readerName || '读者')}</strong><div class="reader-email">${esc(r.readerId || '')}</div></td><td><strong>${esc(r.bookTitle || r.loanId)}</strong><div class="reader-email">借阅编号 ${esc(r.loanId)}</div></td><td>${esc(r.dueDate || '—')}</td><td><strong>${Number(r.requestedDays || 30)} 天</strong></td><td><span class="${badge}">${statusLabel}</span></td><td style="white-space:normal;min-width:180px">${esc(r.adminReply || '—')}</td><td>${r.status === 'pending' ? `<button class="table-action" onclick="processRenewalRequest(${Number(r.id)},'approve')">同意</button><button class="table-action danger" onclick="processRenewalRequest(${Number(r.id)},'reject')">拒绝</button>` : '<span class="reader-email">已处理</span>'}</td></tr>`
          })
          .join('')
      : '<tr><td colspan="8"><div class="empty-state">暂无续借申请</div></td></tr>'
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state">${esc(e.message)}</div></td></tr>`
    showToast(e.message)
  }
}
async function processRenewalRequest(id, decision) {
  const approve = decision === 'approve'
  const title = approve ? '同意续借申请' : '拒绝续借申请'
  const request = adminRenewalRequests.find((r) => Number(r.id) === Number(id))
  const days = Number(request?.requestedDays || 30)
  const message = approve
    ? `确认将该借阅记录应还日期延长 ${days} 天吗？读者将收到处理结果。`
    : '确认拒绝这次续借申请吗？读者会收到拒绝结果。'
  if (!(await askPopconfirm(title, message, approve ? '同意续借' : '确认拒绝')))
    return
  try {
    const response = await fetch(
      `/api/admin/renewal-requests/${id}/${decision}`,
      {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body:
          decision === 'reject'
            ? JSON.stringify({ adminReply: '管理员暂未批准本次续借申请' })
            : '{}',
      },
    )
    const data = await response.json().catch(() => ({}))
    if (!response.ok)
      throw new Error(data.message || data.detail || '处理续借申请失败')
    showToast(
      approve
        ? `已同意续借 ${Number(data.renewalDays || days)} 天，读者将收到通知`
        : '已拒绝申请，读者将收到通知',
    )
    await Promise.all([loadAdminRenewalRequests(), reloadServerState()])
  } catch (e) {
    showToast(e.message)
  }
}

let adminFeedback = []
async function loadAdminFeedback() {
  try {
    const response = await fetch(
      '/api/admin/feedback?status=' +
        encodeURIComponent($('feedbackStatusFilter')?.value || 'all'),
      { credentials: 'same-origin', cache: 'no-store' },
    )
    const data = await response.json().catch(() => [])
    if (!response.ok)
      throw new Error(data.message || data.detail || '读取反馈失败')
    adminFeedback = Array.isArray(data) ? data : []
    $('feedbackNavCount').textContent = adminFeedback.filter(
      (f) => f.status === 'new',
    ).length
    $('feedbackCountTag').textContent = `（${adminFeedback.length} 条）`
    $('feedbackBody').innerHTML = adminFeedback.length
      ? adminFeedback
          .map(
            (f) =>
              `<tr><td>${esc(f.createdAt || '—')}</td><td><strong>${esc(f.username || '读者')}</strong><div class="reader-email">${esc(f.readerId || f.role || '')}</div></td><td style="white-space:normal;min-width:260px;max-width:460px"><strong>${esc(f.subject)}</strong><div style="margin-top:6px;line-height:1.7;color:#718198">${esc(f.content)}</div></td><td><select class="filter-select" id="feedback-status-${f.id}"><option value="new" ${f.status === 'new' ? 'selected' : ''}>待处理</option><option value="processing" ${f.status === 'processing' ? 'selected' : ''}>处理中</option><option value="resolved" ${f.status === 'resolved' ? 'selected' : ''}>已解决</option></select></td><td style="min-width:190px;white-space:normal"><textarea id="feedback-reply-${f.id}" rows="2" maxlength="3000" placeholder="给用户的回复…" style="width:100%;border:1px solid #e4eaf1;border-radius:7px;padding:8px;font:inherit">${esc(f.adminReply || '')}</textarea></td><td><button class="table-action" onclick="saveFeedback(${f.id})">保存处理</button></td></tr>`,
          )
          .join('')
      : '<tr><td colspan="6" class="empty-state">暂无反馈消息</td></tr>'
  } catch (e) {
    showToast(e.message)
  }
}
async function saveFeedback(id) {
  const status = $('feedback-status-' + id).value,
    adminReply = $('feedback-reply-' + id).value.trim()
  try {
    const response = await fetch('/api/admin/feedback/' + id, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, adminReply }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || data.detail || '保存失败')
    showToast('反馈处理状态已保存')
    await loadAdminFeedback()
  } catch (e) {
    showToast(e.message)
  }
}

// Authenticate before showing the administrator workspace. file:// access remains a local-only prototype.
async function logout() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    })
  } catch (e) {}
  location.replace('/login.html?role=ADMIN')
}
async function changePassword() {
  const oldPassword = prompt('请输入当前密码')
  if (oldPassword === null) return
  const newPassword = prompt('请输入新密码（至少 8 位）')
  if (newPassword === null) return
  if (newPassword.length < 8) return showToast('新密码至少需要 8 位')
  try {
    const response = await fetch('/api/auth/change-password', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oldPassword, newPassword }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok)
      throw new Error(data.message || data.detail || '密码修改失败')
    showToast('密码修改成功')
  } catch (err) {
    showToast(err.message || '密码修改失败')
  }
}
let adminCommunityState = { books: [], discussions: [] }
function searchHomeCatalog(value) {
  const q = (
    typeof value === 'string' ? value : $('homeSearchInput')?.value || ''
  ).trim()
  if (!q) return showToast('请输入书名、作者或 ISBN 关键词')
  navigate('books')
  catalogue.query = q
  renderBooks()
}
function openBookCategory(encoded) {
  const category = decodeURIComponent(encoded)
  navigate('books')
  catalogue.category = category
  renderBooks()
}
function openHomeBook(encoded) {
  const id = decodeURIComponent(encoded)
  navigate('books')
  catalogue.query = id
  renderBooks()
}
function renderHomeCollection() {
  const scores = new Map(
    (adminCommunityState.books || []).map((x) => [x.bookId, x]),
  )
  const popular = [...db.books]
    .sort((a, b) => {
      const sa = scores.get(a.id) || {},
        sb = scores.get(b.id) || {}
      return (
        Number(sb.averageScore || 0) - Number(sa.averageScore || 0) ||
        Number(sb.ratingCount || 0) - Number(sa.ratingCount || 0) ||
        Number(b.available || 0) - Number(a.available || 0)
      )
    })
    .slice(0, 5)
  const colors = ['blue', 'mint', 'amber', 'violet', 'rose']
  $('homePopularBooks').innerHTML = popular.length
    ? popular
        .map((b, i) => {
          const score = scores.get(b.id) || {}
          const artwork = b.coverImage
            ? `<img src="${esc(b.coverImage)}" alt="${esc(b.title)}封面">`
            : `<span style="background:${esc(b.color || '#e8efff')}">${esc(b.emoji || '📚')}</span>`
          return `<button class="popular-book" onclick="openHomeBook('${encodeURIComponent(b.id)}')"><div class="popular-cover ${colors[i % colors.length]}">${artwork}</div><strong>${esc(b.title)}</strong><small>${esc(b.author || '未知作者')}</small><span class="popular-score">★ ${Number(score.averageScore || 0).toFixed(1)} <i>${Number(score.ratingCount || 0)} 评</i></span><em>${Number(b.available) > 0 ? '可借 ' + b.available + ' 本' : '暂不可借'}</em></button>`
        })
        .join('')
    : '<div class="home-empty">暂无馆藏数据</div>'
  const counts = {}
  db.books.forEach((b) => {
    const c = b.category || '其他'
    counts[c] = (counts[c] || 0) + 1
  })
  const categoryIcons = ['📘', '🏛️', '🧠', '🎨', '🌱', '✦']
  $('homeCategories').innerHTML =
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(
        ([category, count], i) =>
          `<button class="category-shortcut ${colors[i % colors.length]}" onclick="openBookCategory('${encodeURIComponent(category)}')"><span>${categoryIcons[i % categoryIcons.length]}</span><strong>${esc(category)}</strong><small>${count} 种图书</small></button>`,
      )
      .join('') || '<div class="home-empty">暂无分类数据</div>'
}
async function loadAdminCommunity() {
  try {
    const response = await fetch('/api/admin/community', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok)
      throw new Error(data.message || data.detail || '读取社区信息失败')
    adminCommunityState = {
      books: data.books || [],
      discussions: data.discussions || [],
    }
    renderHomeCollection()
    const scores = adminCommunityState.books.filter(
      (b) => Number(b.ratingCount) > 0,
    )
    $('adminCommunityRatings').innerHTML = scores.length
      ? scores
          .slice(0, 12)
          .map(
            (b, i) =>
              `<article class="rating-admin-card"><div class="rating-rank">${String(i + 1).padStart(2, '0')}</div><div class="rating-admin-cover">${b.coverImage ? `<img src="${esc(b.coverImage)}" alt="封面">` : '📚'}</div><div class="rating-admin-info"><strong>${esc(b.title)}</strong><small>${esc(b.author || '未知作者')}</small><div><span class="rating-admin-star">★ ${Number(b.averageScore || 0).toFixed(2)}</span><span class="rating-admin-count">${Number(b.ratingCount || 0)} 人评分</span></div><small>${Number(b.discussionCount || 0)} 条观点</small></div></article>`,
          )
          .join('')
      : '<div class="home-empty">还没有评分记录，读者评分后会在这里显示。</div>'
    $('adminDiscussionCount').textContent =
      `（${adminCommunityState.discussions.length} 条）`
    $('adminDiscussionsBody').innerHTML = adminCommunityState.discussions.length
      ? adminCommunityState.discussions
          .map(
            (d) =>
              `<tr><td><strong>${esc(d.bookTitle || d.bookId)}</strong><div class="reader-email">${esc(d.bookId || '')}</div></td><td>${esc(d.readerName || '读者')}<div class="reader-email">${esc(d.readerId || '')}</div></td><td class="discussion-cell">${esc(d.content)}</td><td>${esc(d.createdAt || '—')}</td><td><button class="table-action danger" onclick="deleteAdminDiscussion(${Number(d.id)})">删除</button></td></tr>`,
          )
          .join('')
      : '<tr><td colspan="5" class="empty-state">暂无书友观点</td></tr>'
  } catch (e) {
    renderHomeCollection()
    if ($('adminDiscussionsBody'))
      $('adminDiscussionsBody').innerHTML =
        `<tr><td colspan="5" class="empty-state">${esc(e.message)}</td></tr>`
  }
}
async function deleteAdminDiscussion(id) {
  if (
    !(await askPopconfirm(
      '删除书友观点',
      '确定删除这条书友观点吗？删除后无法恢复。',
    ))
  )
    return
  try {
    const response = await fetch('/api/admin/community/discussions/' + id, {
      method: 'DELETE',
      credentials: 'same-origin',
    })
    if (!response.ok) {
      const d = await response.json().catch(() => ({}))
      throw new Error(d.message || d.detail || '删除失败')
    }
    showToast('讨论内容已删除')
    await loadAdminCommunity()
  } catch (e) {
    showToast(e.message)
  }
}
async function checkDatabaseHealth() {
  const node = $('databaseHealthText')
  if (!node) return
  node.textContent = '正在检测数据库连接…'
  try {
    const response = await fetch('/api/health', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || data.status !== 'UP')
      throw new Error(data.message || '数据库未连接')
    node.textContent = '连接正常 · Spring Boot 已成功连接 MySQL。'
    showToast('数据库连接正常')
  } catch (e) {
    node.textContent = '连接失败：请检查 MySQL 服务与 application.properties。'
    showToast('数据库连接检测失败')
  }
}

async function startApp() {
  if (!window.location.protocol.startsWith('http')) {
    initSeatSystem()
    renderAll()
    document.body.classList.remove('auth-pending')
    showToast('当前为 file:// 本地演示模式；不会写入服务器 MySQL')
    return
  }
  try {
    const authResponse = await fetch('/api/auth/me', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!authResponse.ok) {
      location.replace('/login.html?role=ADMIN')
      return
    }
    const auth = await authResponse.json()
    if (!auth.authenticated) {
      location.replace('/login.html?role=ADMIN')
      return
    }
    if (auth.role !== 'ADMIN') {
      location.replace('/user.html')
      return
    }
    $('adminProfileName').textContent = auth.displayName || auth.username
    $('adminTopAvatar').textContent = (
      auth.displayName ||
      auth.username ||
      '管'
    ).slice(0, 1)
    const response = await fetch('/api/state', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (response.status === 401) {
      location.replace('/login.html?role=ADMIN')
      return
    }
    if (!response.ok)
      throw new Error('无法读取服务器数据，HTTP ' + response.status)
    const remote = await response.json()
    if (
      !Array.isArray(remote.books) ||
      !Array.isArray(remote.readers) ||
      !Array.isArray(remote.loans)
    )
      throw new Error('服务器返回的数据格式不正确')
    db = {
      books: remote.books,
      readers: remote.readers,
      loans: remote.loans,
      reservations: Array.isArray(remote.reservations)
        ? remote.reservations
        : [],
    }
    apiConnected = true
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
    } catch (e) {}
    initSeatSystem()
    renderAll()
    document.body.classList.remove('auth-pending')
    loadAdminCommunity()
    showToast('已登录管理员端，数据连接 Spring Boot + MySQL')
  } catch (err) {
    console.error('Cannot initialize administrator workspace:', err)
    showToast('无法加载管理数据，请检查 Spring Boot 与 MySQL 后刷新页面。')
    document.body.classList.remove('auth-pending')
  }
}

export const actions = {
  renderBooks,
  deleteBook,
  cancelSeatReservation,
  changePassword,
  checkDatabaseHealth,
  closeModal,
  createSeatReservation,
  deleteAdminDiscussion,
  deleteReader,
  loadAdminCommunity,
  loadAdminFeedback,
  loadAdminRenewalRequests,
  logout,
  navigate,
  openBookCategory,
  openHomeBook,
  openModal,
  processRenewalRequest,
  renewLoanAdmin,
  returnLoan,
  saveFeedback,
  searchHomeCatalog,
  selectSeat,
  showToast,
}

export function mountWorkflows() {
  document
    .querySelectorAll('.nav-btn')
    .forEach((b) => b.addEventListener('click', () => navigate(b.dataset.page)))
  ;['readerSearch', 'readerType'].forEach((id) =>
    $(id).addEventListener('input', renderReaders),
  )
  ;['loanSearch', 'loanStatus'].forEach((id) =>
    $(id).addEventListener('input', renderLoans),
  )
  $('globalSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value.trim()
      if (!q) return
      const book = db.books.find((b) =>
        [b.title, b.author, b.isbn, b.id].some((v) =>
          String(v).toLowerCase().includes(q.toLowerCase()),
        ),
      )
      const reader = db.readers.find((r) =>
        [r.name, r.id, r.phone].some((v) =>
          String(v).toLowerCase().includes(q.toLowerCase()),
        ),
      )
      if (book) {
        navigate('books')
        catalogue.query = q
        renderBooks()
      } else if (reader) {
        navigate('readers')
        $('readerSearch').value = q
        renderReaders()
      } else {
        navigate('loans')
        $('loanSearch').value = q
        renderLoans()
      }
    }
  })
  $('modalBackdrop').addEventListener('click', (e) => {
    if (e.target === $('modalBackdrop')) closeModal()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal()
  })
  $('modalForm').addEventListener('submit', (e) => {
    e.preventDefault()
    const fd = new FormData(e.target),
      v = Object.fromEntries(fd.entries())
    const error = (msg) => {
      $('modalError').textContent = msg
      $('modalError').style.display = 'block'
    }
    $('modalError').style.display = 'none'
    if (modalKind === 'book') {
      if (coverReadPending) return error('封面图片正在读取，请稍候再保存。')
      if (
        !['1', '2', '3'].includes(String(v.locationFloor)) ||
        !['A', 'B', 'C', 'D'].includes(String(v.locationZone)) ||
        !['1', '2', '3', '4', '5'].includes(String(v.shelfLayer))
      )
        return error('请选择有效的楼层、分区和书架层。')
      if (!/^\d{2}$/.test(String(v.bookCode || '')))
        return error('书本编码必须是两位数字（00–99）。')
      if (
        db.books.some(
          (b) =>
            String(b.bookCode) === String(v.bookCode) &&
            String(b.id) !== String(editingId),
        )
      )
        return error('该书本编码已被其他图书使用，请选择未使用的编码。')
      v.locationFloor = Number(v.locationFloor)
      v.shelfLayer = Number(v.shelfLayer)
      v.locationZone = String(v.locationZone).toUpperCase()
      const total = Number(v.total)
      if (!Number.isInteger(total) || total < 1)
        return error('馆藏数量必须是大于 0 的整数。')
      if (editingId) {
        const b = bookBy(editingId)
        const borrowed = b.total - b.available
        if (total < borrowed)
          return error(`馆藏数量不能小于当前借出数量（${borrowed} 本）。`)
        Object.assign(b, v, {
          total,
          available: total - borrowed,
          coverImage: selectedCoverData || null,
        })
      } else {
        const book = {
          ...v,
          id: nextId('BK', db.books),
          total,
          available: total,
          color: ['#dcebe8', '#dce5f8', '#f3e1c7', '#f0dadd', '#e5dfef'][
            Math.floor(Math.random() * 5)
          ],
          coverImage: selectedCoverData || null,
        }
        db.books.unshift(book)
      }
      showToast(editingId ? '图书信息已更新' : '已成功新增图书')
    } else if (modalKind === 'reader') {
      if (editingId) {
        Object.assign(readerBy(editingId), v)
      } else {
        db.readers.unshift({ ...v, id: nextId('RD', db.readers) })
      }
      showToast(editingId ? '读者信息已更新' : '已成功新增读者')
    } else if (modalKind === 'loan') {
      const b = bookBy(v.bookId),
        r = readerBy(v.readerId)
      if (!b || b.available <= 0)
        return error('该图书已无可借库存，请重新选择。')
      if (!r) return error('请选择有效的读者。')
      if (v.dueDate < v.borrowDate) return error('应还日期不能早于借阅日期。')
      b.available--
      db.loans.unshift({
        id: nextLoanId(),
        bookId: v.bookId,
        readerId: v.readerId,
        borrowDate: v.borrowDate,
        dueDate: v.dueDate,
        returnDate: '',
        status: 'active',
      })
      showToast('借阅登记成功，记得提醒读者按时归还')
    }
    persist()
    closeModal()
    renderAll()
  })
  $('popconfirmCancel').addEventListener('click', () => finishPopconfirm(false))
  $('popconfirmOkay').addEventListener('click', () => finishPopconfirm(true))
  $('popconfirmModal').addEventListener('click', (e) => {
    if (e.target === $('popconfirmModal')) finishPopconfirm(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('popconfirmModal').classList.contains('show'))
      finishPopconfirm(false)
  })
  $('feedbackStatusFilter')?.addEventListener('change', loadAdminFeedback)
  Object.assign(window, {
    cancelSeatReservation,
    deleteAdminDiscussion,
    deleteReader,
    openBookCategory,
    openHomeBook,
    openModal,
    processRenewalRequest,
    renewLoanAdmin,
    returnLoan,
    saveFeedback,
    selectSeat,
    showToast,
    navigate,
  })
  startApp()
}
