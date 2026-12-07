import { reactive } from 'vue'
import { request } from '../api.js'

const $ = (id) => document.getElementById(id)
let me = null,
  books = [],
  loans = [],
  reservations = [],
  bookedSeats = [],
  selectedSeat = null,
  communityScore = 0,
  bookRatingMap = {}
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const futureDay = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  )
async function api(url, options) {
  try {
    return await request(url, options)
  } catch (error) {
    if (error.status === 401) {
      location.replace('/login.html?role=USER')
      throw new Error('登录状态已失效，请重新登录')
    }
    throw error
  }
}
let toastTimer = null
function toast(message) {
  const node = $('globalToast') || $('seatMessage')
  node.textContent = message
  node.classList.add('show')
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => node.classList.remove('show'), 2000)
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
let activeBorrowBookId = null
async function logout() {
  try {
    await api('/api/auth/logout', { method: 'POST' })
  } finally {
    sessionStorage.removeItem('zhiyue_due_reminder_shown')
    location.replace('/login.html?role=USER')
  }
}
function setMe(user) {
  me = user
  $('readerName').textContent = user.displayName || user.username
  $('readerCode').textContent = `读者账号 · ${user.readerId || ''}`
  $('avatar').textContent = (user.displayName || user.username || '读').slice(
    0,
    1,
  )
  $('welcome').textContent = `欢迎回来，${user.displayName || user.username}`
  api('/api/auth/profile')
    .then((p) => {
      const avatar = $('avatar')
      if (p.avatarImage) {
        avatar.innerHTML = ''
        const img = document.createElement('img')
        img.src = p.avatarImage
        img.alt = '个人头像'
        img.style.cssText =
          'width:100%;height:100%;object-fit:cover;border-radius:50%'
        avatar.appendChild(img)
      }
    })
    .catch(() => {})
}
function searchReaderBooks(term) {
  catalogue.query = term
  renderBooks()
  document
    .getElementById('catalogue')
    .scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function openCommunityBook(bookId) {
  const select = $('communityBook')
  const book = books.find((b) => b.id === bookId)
  if (!book || ![...select.options].some((o) => o.value === bookId)) {
    toast('未找到这本书的评论入口，请刷新后重试')
    return
  }
  select.value = bookId
  $('communityCurrentBook').textContent =
    `${book.title} · ${book.author || '未知作者'}`
  const section = $('bookCommunity')
  section.classList.add('community-focused')
  section.scrollIntoView({ behavior: 'smooth', block: 'start' })
  loadCommunity()
  setTimeout(() => section.classList.remove('community-focused'), 2200)
}
export const catalogue = reactive({ query: '', available: null, books: null })

function renderBooks() {
  const query = catalogue.query.trim().toLowerCase()
  catalogue.available = books.reduce(
    (count, book) => count + Number(book.available || 0),
    0,
  )
  catalogue.books = books
    .filter((book) =>
      [book.title, book.author, book.isbn, book.id, book.category].some(
        (value) =>
          String(value || '')
            .toLowerCase()
            .includes(query),
      ),
    )
    .map((book) => ({
      ...book,
      location: bookLocation(book),
      rating: Number(bookRatingMap[book.id]?.averageScore || 0).toFixed(1),
      ratingCount: Number(bookRatingMap[book.id]?.ratingCount || 0),
      available: Number(book.available || 0),
      borrowed: loans.some(
        (loan) => loan.bookId === book.id && loan.status !== 'returned',
      ),
      pending: borrowingBookIds.has(book.id),
    }))
}

const borrowingBookIds = new Set()
function previewBorrowDueDate() {
  const days = Number($('borrowDaysSelect').value || 30),
    d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  $('borrowDuePreview').textContent =
    `预计应还日期：${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}（借阅 ${days} 天）`
}
function borrowSearchBook(bookId) {
  const book = books.find((b) => b.id === bookId)
  if (!book) return toast('未找到这本书，请刷新馆藏后重试')
  if (Number(book.available || 0) < 1) return toast('这本书当前没有可借库存')
  if (loans.some((l) => l.bookId === bookId && l.status !== 'returned'))
    return toast('你已经借阅这本书且尚未归还，请归还后再借')
  if (borrowingBookIds.has(bookId)) return
  activeBorrowBookId = bookId
  $('borrowTitle').textContent = '立即借阅'
  $('borrowBookSummary').textContent =
    `《${book.title}》 · ${book.author || '未知作者'} · 当前可借 ${book.available} 本 · 取书位置：${bookLocation(book)}`
  $('borrowDaysSelect').value = '30'
  previewBorrowDueDate()
  $('borrowModal').classList.add('show')
}
async function confirmBorrowSelection() {
  const bookId = activeBorrowBookId,
    book = books.find((b) => b.id === bookId)
  if (!book) return toast('未找到这本书，请刷新馆藏后重试')
  if (borrowingBookIds.has(bookId)) return
  const borrowDays = Number($('borrowDaysSelect').value || 30)
  if (![7, 14, 30, 60].includes(borrowDays))
    return toast('请选择有效的借阅期限')
  borrowingBookIds.add(bookId)
  $('confirmBorrow').disabled = true
  $('confirmBorrow').textContent = '正在提交…'
  try {
    const created = await api('/api/my/loans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, borrowDays }),
    })
    const [newBooks, newLoans] = await Promise.all([
      api('/api/books'),
      api('/api/my/loans'),
    ])
    books = newBooks
    loans = newLoans
    renderBooks()
    renderLoans()
    $('borrowModal').classList.remove('show')
    activeBorrowBookId = null
    toast(
      `《${book.title}》借阅成功，应还日期：${created.dueDate || '已登记'}；取书位置：${bookLocation(book)}`,
    )
  } catch (err) {
    toast(err.message || '借阅失败，请稍后重试')
  } finally {
    borrowingBookIds.delete(bookId)
    $('confirmBorrow').disabled = false
    $('confirmBorrow').textContent = '确认借阅'
    renderBooks()
  }
}

function renderCommunityBookOptions() {
  const el = $('communityBook')
  const old = el.value
  el.innerHTML = books
    .map(
      (b) =>
        `<option value="${esc(b.id)}">${esc(b.title)} · ${esc(b.author)}</option>`,
    )
    .join('')
  if (books.some((b) => b.id === old)) el.value = old
  if (books.length) loadCommunity()
}
function setRatingStars(score) {
  communityScore = Number(score) || 0
  document.querySelectorAll('.rating-star').forEach((btn) => {
    const n = Number(btn.dataset.score)
    btn.classList.toggle('active', n <= communityScore)
    btn.textContent = n <= communityScore ? '★' : '☆'
    btn.setAttribute('aria-pressed', String(n === communityScore))
  })
}
async function loadCommunity() {
  const id = $('communityBook').value
  if (!id) return
  const selectedBook = books.find((b) => b.id === id)
  if ($('communityCurrentBook'))
    $('communityCurrentBook').textContent = selectedBook
      ? `${selectedBook.title} · ${selectedBook.author || '未知作者'}`
      : '请选择一本图书'
  const eligible = loans.some((l) => String(l.bookId) === String(id))
  $('submitDiscussion').disabled = !eligible
  $('submitRating').disabled = !eligible
  $('discussionContent').disabled = !eligible
  $('discussionMessage').textContent = eligible
    ? '你有这本书的借阅记录，可以发表观点。'
    : '请先借阅过这本书，归还后仍可发表评论与评分。'
  $('discussionContent').placeholder = eligible
    ? '这本书带给你什么启发？请友善交流（最多 1000 字）'
    : '请先借阅过这本书，再发表阅读观点'
  try {
    const data = await api(`/api/community/books/${encodeURIComponent(id)}`)
    $('communityAverage').textContent =
      Number(data.averageScore || 0).toFixed(2) + ' / 5'
    $('communityCount').textContent = `${data.ratingCount || 0} 人评分`
    $('deleteMyRating').style.display =
      Number(data.myRating || 0) > 0 ? 'inline-flex' : 'none'
    bookRatingMap[id] = {
      averageScore: Number(data.averageScore || 0),
      ratingCount: Number(data.ratingCount || 0),
    }
    renderBooks()
    setRatingStars(data.myRating || 0)
    $('discussionList').innerHTML = (data.discussions || []).length
      ? data.discussions
          .map(
            (d) =>
              `<article class="community-comment"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><strong>${esc(d.readerName || '读者')}</strong>${me && d.readerId === me.readerId ? `<button type="button" class="danger" onclick="deleteMyDiscussion(${Number(d.id)})">删除我的观点</button>` : ''}</div><p>${esc(d.content)}</p><small>${esc(d.createdAt || '')}</small></article>`,
          )
          .join('')
      : '<div class="empty">还没有书友发表观点，来做第一个分享的人吧。</div>'
  } catch (e) {
    toast(e.message)
  }
}
async function submitBookRating() {
  const id = $('communityBook').value
  if (!id) return toast('请先选择图书')
  if (!communityScore) return toast('请先选择 1 到 5 星评分')
  if (!loans.some((l) => String(l.bookId) === String(id)))
    return toast('你尚未借阅过这本书，请先完成借阅后再评分')
  try {
    await api(`/api/community/books/${encodeURIComponent(id)}/rating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: communityScore }),
    })
    toast('评分已保存，平均分已更新')
    await loadCommunity()
  } catch (e) {
    toast(e.message)
  }
}
async function submitDiscussion() {
  const id = $('communityBook').value,
    content = $('discussionContent').value.trim()
  if (!id) return toast('请先选择图书')
  if (!loans.some((l) => String(l.bookId) === String(id)))
    return toast('请先借阅过这本书，再发表评论')
  if (!content) return toast('请填写你的阅读观点')
  try {
    await api(`/api/community/books/${encodeURIComponent(id)}/discussions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })
    $('discussionContent').value = ''
    toast('观点发表成功')
    await loadCommunity()
  } catch (e) {
    toast(e.message)
  }
}
async function deleteMyRating() {
  const id = $('communityBook').value
  if (!id) return
  if (
    !(await askPopconfirm(
      '删除我的评分',
      '确定删除你对这本书的评分吗？删除后平均分会重新计算。',
    ))
  )
    return
  try {
    await api(`/api/community/books/${encodeURIComponent(id)}/rating`, {
      method: 'DELETE',
    })
    communityScore = 0
    setRatingStars(0)
    toast('你的评分已删除')
    await loadCommunity()
  } catch (e) {
    toast(e.message)
  }
}
async function deleteMyDiscussion(id) {
  if (
    !(await askPopconfirm(
      '删除我的观点',
      '确定删除这条阅读观点吗？删除后无法恢复。',
    ))
  )
    return
  try {
    await api(`/api/community/discussions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    toast('阅读观点已删除')
    await loadCommunity()
  } catch (e) {
    toast(e.message)
  }
}

async function loadMyFeedback() {
  try {
    const list = await api('/api/my/feedback')
    $('myFeedbackList').innerHTML = list.length
      ? list
          .map(
            (f) =>
              `<article class="community-comment"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><strong>${esc(f.subject)}</strong><span class="pill ${f.status === 'resolved' ? '' : 'out'}">${f.status === 'resolved' ? '已解决' : f.status === 'processing' ? '处理中' : '待处理'}</span></div><p>${esc(f.content)}</p>${f.adminReply ? `<div style="background:#eaf7f4;border-radius:8px;padding:10px;font-size:12px;line-height:1.7"><strong>管理员回复：</strong>${esc(f.adminReply)}</div>` : ''}<small>${esc(f.createdAt || '')}</small></article>`,
          )
          .join('')
      : '<div class="empty">还没有提交过反馈。</div>'
  } catch (e) {
    $('myFeedbackList').innerHTML = `<div class="empty">${esc(e.message)}</div>`
  }
}
async function submitFeedback(e) {
  e.preventDefault()
  const subject = $('feedbackSubject').value.trim(),
    content = $('feedbackContent').value.trim()
  if (!subject || !content) return toast('请填写反馈主题和内容')
  try {
    const result = await api('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, content }),
    })
    $('feedbackMessage').textContent = result.message || '已发送给管理员'
    $('feedbackForm').reset()
    toast('反馈已发送给管理员')
    await loadMyFeedback()
  } catch (err) {
    $('feedbackMessage').textContent = err.message
    toast(err.message)
  }
}

function bookLocation(b) {
  if (!b) return '管理员尚未设置'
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
    return '管理员尚未设置'
  return `${floor}楼${zone}区${layer}${code}`
}
function loanBook(loan) {
  return books.find((b) => String(b.id) === String(loan.bookId)) || null
}
function loanStatus(loan) {
  if (loan.status === 'returned') return 'returned'
  return loan.dueDate < today() ? 'overdue' : 'active'
}
function daysUntil(dateText) {
  if (!dateText) return null
  return Math.round(
    (Date.parse(dateText + 'T00:00:00Z') - Date.parse(today() + 'T00:00:00Z')) /
      86400000,
  )
}
function renderLoans() {
  const bookMap = new Map(books.map((b) => [String(b.id), b]))
  const orderedLoans = [...loans] // 后端 /api/my/loans 已按 created_at DESC、borrow_date DESC 排序；保留服务器时间顺序，避免前端只按日期重新排序。
  $('loansBody').innerHTML = orderedLoans.length
    ? orderedLoans
        .map((l) => {
          const b = bookMap.get(String(l.bookId))
          const status = loanStatus(l)
          const label =
            status === 'returned'
              ? '已归还'
              : status === 'overdue'
                ? '已逾期'
                : '借阅中'
          const renewalCount = Number(l.renewalCount || 0),
            pending = renewalRequests.some(
              (r) =>
                String(r.loanId) === String(l.id) && r.status === 'pending',
            ),
            canRenew = status === 'active' && renewalCount < 1
          const remaining = daysUntil(l.dueDate)
          const dueNote =
            status === 'returned'
              ? '已完成'
              : status === 'overdue'
                ? `已逾期 ${Math.abs(remaining || 0)} 天`
                : remaining === 0
                  ? '今天到期'
                  : `剩余 ${remaining} 天`
          return `<tr><td><button type="button" class="loan-title-link" onclick="showLoanDetail('${esc(l.id)}')">${esc(b?.title || l.bookId)}</button><div class="muted" style="margin-top:4px;font-size:10px">${esc(l.id)}</div><div class="loan-location-line">📍 ${esc(bookLocation(b))}</div></td><td>${esc(l.borrowDate)}</td><td>${esc(l.dueDate)}</td><td>${esc(l.returnDate || '—')}</td><td><span class="status ${status}">${label}</span><div class="renewal-note">${esc(dueNote)} · ${renewalCount ? '已续借 1 次' : pending ? '续借申请待审批' : canRenew ? '可申请续借' : '不可续借'}</div></td><td><div style="display:flex;gap:6px;align-items:center"><button type="button" class="loan-detail-btn" onclick="showLoanDetail('${esc(l.id)}')">查看明细</button>${canRenew ? (pending ? '<button type="button" class="renew-btn" disabled>等待审批</button>' : `<button type="button" class="renew-btn" onclick="openRenewalModal('${esc(l.id)}')">申请续借</button>`) : ''}</div></td></tr>`
        })
        .join('')
    : '<tr><td colspan="6" class="empty">暂无借阅记录</td></tr>'
  $('activeLoanCount').textContent = loans.filter(
    (l) => l.status !== 'returned',
  ).length
}
let detailLoanId = null,
  renewingLoanId = null
function showLoanDetail(id) {
  const loan = loans.find((x) => String(x.id) === String(id))
  if (!loan) return toast('未找到借阅记录，请刷新后重试')
  detailLoanId = String(id)
  const book = loanBook(loan) || {
    title: loan.bookId,
    author: '—',
    category: '—',
    isbn: '—',
  }
  const status = loanStatus(loan)
  const remaining = daysUntil(loan.dueDate)
  const label =
    status === 'returned'
      ? '已归还'
      : status === 'overdue'
        ? '已逾期'
        : '借阅中'
  const pending = renewalRequests.some(
    (r) => String(r.loanId) === String(loan.id) && r.status === 'pending',
  )
  $('loanDetailTitle').textContent = book.title || '借阅明细'
  $('loanDetailSubtitle').textContent =
    `借阅编号 ${loan.id} · ${book.author || '未知作者'}`
  $('loanDetailBody').innerHTML =
    `<div class="loan-detail-grid"><div class="loan-detail-item"><small>图书编号</small><strong>${esc(loan.bookId)}</strong></div><div class="loan-detail-item"><small>当前状态</small><strong>${label}</strong></div><div class="loan-detail-item"><small>借阅日期</small><strong>${esc(loan.borrowDate)}</strong></div><div class="loan-detail-item"><small>应还日期</small><strong>${esc(loan.dueDate)}${status === 'active' ? '（' + (remaining === 0 ? '今天到期' : '剩余 ' + remaining + ' 天') + '）' : ''}${status === 'overdue' ? '（已逾期 ' + Math.abs(remaining || 0) + ' 天）' : ''}</strong></div><div class="loan-detail-item"><small>实际归还日期</small><strong>${esc(loan.returnDate || '尚未归还')}</strong></div><div class="loan-detail-item"><small>续借状态</small><strong>${Number(loan.renewalCount || 0) > 0 ? '已续借一次' : pending ? '申请待审批' : status === 'active' ? '可申请续借' : '不可续借'}</strong></div><div class="loan-detail-item"><small>图书分类</small><strong>${esc(book.category || '—')}</strong></div><div class="loan-detail-item"><small>ISBN</small><strong>${esc(book.isbn || '—')}</strong></div><div class="location-detail-card"><small>馆藏位置 · 按位置寻找图书</small><strong>📍 ${esc(bookLocation(book))}</strong><div style="font-size:11px;color:#6f85a1;margin-top:7px">${esc(book.locationFloor || '—')} 楼 · ${esc(book.locationZone || '—')} 区 · 书架第 ${esc(book.shelfLayer || '—')} 层 · 书本编码 ${esc(book.bookCode || '—')}</div></div></div><div style="font-size:12px;color:#718198;line-height:1.8">${status === 'returned' ? '该图书已归还，感谢你按时归还馆藏。' : status === 'overdue' ? '该图书已超过应还日期，请尽快联系管理员办理归还。' : pending ? '续借申请正在等待管理员审批，处理结果会通过系统通知。' : '在未逾期且未使用续借机会的情况下，可以选择续借 7、14、30 或 60 天。拥有其他未归还记录不影响继续借阅其他有库存的图书。'}</div>`
  const canRenew =
    status === 'active' && Number(loan.renewalCount || 0) < 1 && !pending
  $('detailRenewButton').style.display = canRenew ? 'inline-flex' : 'none'
  $('detailRenewButton').textContent = pending ? '等待审批' : '申请续借'
  $('loanDetailModal').classList.add('show')
}
function hideLoanDetail() {
  $('loanDetailModal').classList.remove('show')
  detailLoanId = null
}
function maybeShowDueReminder() {
  if (!me) return
  const key = 'zhiyue_due_reminder_shown'
  if (sessionStorage.getItem(key) === '1') return
  const soon = loans
    .filter((l) => l.status !== 'returned')
    .map((l) => ({ ...l, daysLeft: daysUntil(l.dueDate), book: loanBook(l) }))
    .filter((l) => l.daysLeft !== null && l.daysLeft >= 0 && l.daysLeft <= 7)
    .sort((a, b) => a.daysLeft - b.daysLeft)
  if (!soon.length) return
  sessionStorage.setItem(key, '1')
  $('dueReminderList').innerHTML = soon
    .map(
      (l) =>
        `<div class="due-soon-item"><div><strong>${esc(l.book?.title || l.bookId)}</strong><small>编号 ${esc(l.id)} · 应还日期 ${esc(l.dueDate)} · ${esc(l.book?.author || '未知作者')}</small></div><div style="display:flex;gap:10px;align-items:center"><span class="due-soon-badge">${l.daysLeft === 0 ? '今天到期' : '剩余 ' + l.daysLeft + ' 天'}</span><button type="button" class="loan-detail-btn" onclick="viewDueLoan('${esc(l.id)}')">查看借阅明细</button></div></div>`,
    )
    .join('')
  $('dueReminderModal').classList.add('show')
}
function viewDueLoan(id) {
  $('dueReminderModal').classList.remove('show')
  document
    .getElementById('myLoans')
    .scrollIntoView({ behavior: 'smooth', block: 'start' })
  setTimeout(() => showLoanDetail(id), 380)
}
function openRenewalModal(id) {
  const loan = loans.find((x) => String(x.id) === String(id))
  if (!loan) return toast('未找到借阅记录')
  const status = loanStatus(loan)
  if (status === 'returned') return toast('已归还的图书不能续借')
  if (status === 'overdue')
    return toast('图书已逾期，不能在线续借，请联系管理员')
  if (Number(loan.renewalCount || 0) >= 1)
    return toast('每笔借阅记录只允许续借一次')
  if (
    renewalRequests.some(
      (r) => String(r.loanId) === String(id) && r.status === 'pending',
    )
  )
    return toast('该借阅记录已有待审批的续借申请')
  renewingLoanId = String(id)
  const book = loanBook(loan)
  $('renewalSummary').textContent =
    `《${book?.title || loan.bookId}》当前应还日期：${loan.dueDate}。选择希望延长的天数，管理员审批通过后生效。`
  $('renewalDaysSelect').value = '30'
  previewRenewalDueDate()
  $('renewalModal').classList.add('show')
}
function previewRenewalDueDate() {
  const loan = loans.find((x) => String(x.id) === String(renewingLoanId))
  if (!loan) return
  const days = Number($('renewalDaysSelect').value || 30)
  const d = new Date(loan.dueDate + 'T12:00:00')
  d.setDate(d.getDate() + days)
  $('renewalDuePreview').textContent =
    `当前应还：${loan.dueDate} · 预计新应还：${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}（延长 ${days} 天）`
}
async function submitRenewalRequest() {
  const id = renewingLoanId
  if (!id) return
  const loan = loans.find((x) => String(x.id) === String(id))
  if (!loan) return toast('未找到借阅记录')
  const days = Number($('renewalDaysSelect').value)
  if (![7, 14, 30, 60].includes(days)) return toast('请选择有效的续借时长')
  const btn = $('submitRenewalRequest')
  btn.disabled = true
  btn.textContent = '正在提交…'
  try {
    await api(`/api/my/loans/${encodeURIComponent(id)}/renew`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ renewalDays: days }),
    })
    $('renewalModal').classList.remove('show')
    renewingLoanId = null
    await refreshLoans()
    toast(`已提交续借 ${days} 天申请，等待管理员审批`)
  } catch (e) {
    toast(e.message)
  } finally {
    btn.disabled = false
    btn.textContent = '提交申请'
  }
}
async function renewMyLoan(id) {
  openRenewalModal(id)
}
let renewalRequests = []
async function loadRenewalRequests() {
  renewalRequests = await api('/api/my/renewal-requests')
  renderLoans()
}
async function pollRenewalNotifications() {
  try {
    const notifications = await api('/api/my/renewal-notifications')
    if (!notifications.length) return
    await refreshLoans()
    for (let i = 0; i < notifications.length; i++) {
      const n = notifications[i]
      toast(
        n.status === 'approved'
          ? `续借申请已通过：《${n.bookTitle}》，已延长 ${n.requestedDays || 30} 天，新应还日期 ${n.dueDate}`
          : `续借申请未通过：《${n.bookTitle}》${n.adminReply ? '：' + n.adminReply : ''}`,
      )
      if (i < notifications.length - 1)
        await new Promise((resolve) => setTimeout(resolve, 2100))
    }
  } catch (e) {
    /* transient polling errors do not interrupt the reader page */
  }
}
function renderReservations() {
  const active = reservations.filter((r) => r.status === 'booked')
  $('activeReservationCount').textContent = active.length
  $('reservationList').innerHTML = reservations.length
    ? reservations
        .map(
          (r) =>
            `<div class="reservation-row"><div><strong>${esc(r.seatId)} · ${esc(r.date)}</strong><small>${r.slot === 'morning' ? '上午 08:00–12:00' : r.slot === 'afternoon' ? '下午 13:00–17:00' : '晚上 18:00–21:00'} · ${r.status === 'booked' ? '已预约' : '已取消'}</small></div>${r.status === 'booked' ? `<button class="danger" onclick="cancelReservation('${esc(r.id)}')">取消预约</button>` : `<span class="status cancelled">已取消</span>`}</div>`,
        )
        .join('')
    : '<div class="empty">暂时还没有座位预约</div>'
}
async function loadSeatStatus() {
  selectedSeat = null
  updateSelected()
  const date = $('seatDate').value,
    slot = $('seatSlot').value
  try {
    bookedSeats = await api(
      `/api/seats/availability?date=${encodeURIComponent(date)}&slot=${encodeURIComponent(slot)}`,
    )
    renderSeats()
  } catch (err) {
    toast(err.message)
  }
}
function renderSeats() {
  const busy = new Set(bookedSeats.map((x) => x.seatId))
  const grid = $('seatGrid')
  grid.innerHTML = ''
  for (let r = 0; r < 6; r++) {
    for (let c = 1; c <= 8; c++) {
      const seat = String.fromCharCode(65 + r) + String(c).padStart(2, '0')
      const button = document.createElement('button')
      button.type = 'button'
      button.className =
        'seat' +
        (busy.has(seat) ? ' busy' : '') +
        (selectedSeat === seat ? ' chosen' : '')
      button.textContent = seat
      button.disabled = busy.has(seat)
      button.title = busy.has(seat) ? '该座位已被预约' : `选择座位 ${seat}`
      button.addEventListener('click', () => {
        selectedSeat = seat
        renderSeats()
        updateSelected()
      })
      grid.appendChild(button)
    }
  }
}
function updateSelected() {
  $('selectedSeat').textContent = selectedSeat || '—'
  $('selectedSeatLabel').textContent = selectedSeat
    ? `${$('seatDate').value} · ${$('seatSlot').selectedOptions[0].text}`
    : '尚未选择座位'
  $('bookSeatButton').disabled = !selectedSeat
}
async function createReservation() {
  if (!selectedSeat) return
  const date = $('seatDate').value,
    slot = $('seatSlot').value
  if (!date) {
    toast('请先选择预约日期')
    return
  }
  if (!slot) {
    toast('该日期当前没有可预约时段，请更换日期')
    return
  }
  if (date < today()) {
    toast('不能预约过去的日期')
    return
  }
  const payload = { seatId: selectedSeat, date, slot }
  $('bookSeatButton').disabled = true
  try {
    await api('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    toast(`座位 ${selectedSeat} 预约成功`)
    selectedSeat = null
    await Promise.all([loadSeatStatus(), loadReservations()])
  } catch (err) {
    toast(err.message)
  } finally {
    $('bookSeatButton').disabled = !selectedSeat
  }
}
async function cancelReservation(id) {
  if (!confirm('确定取消这条座位预约吗？')) return
  try {
    await api(`/api/reservations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    toast('预约已取消')
    await Promise.all([loadReservations(), loadSeatStatus()])
  } catch (err) {
    toast(err.message)
  }
}
async function loadReservations() {
  reservations = await api('/api/my/reservations')
  renderReservations()
}
let refreshingLoans = false
async function refreshLoans(showNotice = false) {
  if (refreshingLoans) return
  refreshingLoans = true
  const btn = $('refreshLoans')
  const original = btn?.textContent
  if (btn) {
    btn.disabled = true
    btn.textContent = '正在刷新…'
  }
  try {
    const [freshLoans, freshBooks, freshRequests] = await Promise.all([
      api('/api/my/loans'),
      api('/api/books'),
      api('/api/my/renewal-requests'),
    ])
    loans = freshLoans
    books = freshBooks
    renewalRequests = freshRequests || []
    renderBooks()
    renderCommunityBookOptions()
    renderLoans()
    if (showNotice) toast(`借阅记录已刷新（${loans.length} 条）`)
  } catch (e) {
    if (showNotice) toast('刷新失败：' + e.message)
    throw e
  } finally {
    refreshingLoans = false
    if (btn) {
      btn.disabled = false
      btn.textContent = original || '刷新记录'
    }
  }
}

async function start() {
  $('seatDate').min = today()
  $('seatDate').value = futureDay()
  try {
    const auth = await api('/api/auth/me')
    if (!auth.authenticated) {
      location.replace('/login.html?role=USER')
      return
    }
    if (auth.role !== 'USER') {
      location.replace('/')
      return
    }
    if (!auth.readerId) {
      toast('当前账号未绑定读者档案，请联系管理员处理后重新登录')
    }
    setMe(auth)
    const result = await Promise.all([
      api('/api/books'),
      api('/api/my/loans'),
      api('/api/my/reservations'),
      api('/api/community/ratings'),
      api('/api/my/renewal-requests'),
    ])
    books = result[0]
    loans = result[1]
    reservations = result[2]
    renewalRequests = result[4] || []
    bookRatingMap = Object.fromEntries(
      (result[3] || []).map((x) => [
        x.bookId,
        {
          averageScore: Number(x.averageScore || 0),
          ratingCount: Number(x.ratingCount || 0),
        },
      ]),
    )
    renderBooks()
    renderCommunityBookOptions()
    renderLoans()
    renderReservations()
    await Promise.all([
      loadSeatStatus(),
      loadMyFeedback(),
      pollRenewalNotifications(),
    ])
    maybeShowDueReminder()
  } catch (err) {
    if (!String(err.message).includes('重新登录')) toast(err.message)
  }
}

export const actions = {
  borrowSearchBook,
  cancelReservation,
  deleteMyDiscussion,
  openCommunityBook,
  openRenewalModal,
  renderBooks,
  searchReaderBooks,
  showLoanDetail,
  viewDueLoan,
}

export function mountWorkflows() {
  $('popconfirmCancel').addEventListener('click', () => finishPopconfirm(false))
  $('popconfirmOkay').addEventListener('click', () => finishPopconfirm(true))
  $('popconfirmModal').addEventListener('click', (e) => {
    if (e.target === $('popconfirmModal')) finishPopconfirm(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('popconfirmModal').classList.contains('show'))
      finishPopconfirm(false)
  })
  $('borrowDaysSelect').addEventListener('change', previewBorrowDueDate)
  $('confirmBorrow').addEventListener('click', confirmBorrowSelection)
  $('cancelBorrow').addEventListener('click', () =>
    $('borrowModal').classList.remove('show'),
  )
  $('borrowModal').addEventListener('click', (e) => {
    if (e.target === $('borrowModal')) $('borrowModal').classList.remove('show')
  })
  $('communityBook').addEventListener('change', loadCommunity)
  document
    .querySelectorAll('.rating-star')
    .forEach((btn) =>
      btn.addEventListener('click', () => setRatingStars(btn.dataset.score)),
    )
  $('submitRating').addEventListener('click', submitBookRating)
  $('deleteMyRating').addEventListener('click', deleteMyRating)
  $('submitDiscussion').addEventListener('click', submitDiscussion)
  $('feedbackForm').addEventListener('submit', submitFeedback)
  $('renewalDaysSelect').addEventListener('change', previewRenewalDueDate)
  $('submitRenewalRequest').addEventListener('click', submitRenewalRequest)
  $('cancelRenewal').addEventListener('click', () => {
    $('renewalModal').classList.remove('show')
    renewingLoanId = null
  })
  $('closeLoanDetail').addEventListener('click', hideLoanDetail)
  $('loanDetailModal').addEventListener('click', (e) => {
    if (e.target === $('loanDetailModal')) hideLoanDetail()
  })
  $('detailRenewButton').addEventListener('click', () => {
    const id = detailLoanId
    hideLoanDetail()
    if (id) openRenewalModal(id)
  })
  $('dismissDueReminder').addEventListener('click', () =>
    $('dueReminderModal').classList.remove('show'),
  )
  $('dueReminderViewAll').addEventListener('click', () => {
    $('dueReminderModal').classList.remove('show')
    $('myLoans').scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
  $('dueReminderModal').addEventListener('click', (e) => {
    if (e.target === $('dueReminderModal'))
      $('dueReminderModal').classList.remove('show')
  })
  $('refreshLoans').addEventListener('click', () =>
    refreshLoans(true).catch(() => {}),
  )
  $('seatDate').addEventListener('change', loadSeatStatus)
  $('seatSlot').addEventListener('change', loadSeatStatus)
  $('bookSeatButton').addEventListener('click', createReservation)
  $('logoutButton').addEventListener('click', logout)
  $('changePasswordButton').addEventListener('click', () => {
    $('passwordForm').reset()
    $('passwordModal').classList.add('show')
  })
  $('closePassword').addEventListener('click', () =>
    $('passwordModal').classList.remove('show'),
  )
  $('passwordModal').addEventListener('click', (e) => {
    if (e.target === $('passwordModal'))
      $('passwordModal').classList.remove('show')
  })
  $('passwordForm').addEventListener('submit', async (e) => {
    e.preventDefault()
    const oldPassword = $('oldPassword').value,
      newPassword = $('newPassword').value
    if (newPassword !== $('confirmPassword').value) {
      toast('两次输入的新密码不一致')
      return
    }
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }),
      })
      $('passwordModal').classList.remove('show')
      toast('密码修改成功')
    } catch (err) {
      const n = $('passwordMessage')
      n.textContent = err.message
      n.classList.add('show')
    }
  })
  Object.assign(window, {
    cancelReservation,
    deleteMyDiscussion,
    openRenewalModal,
    showLoanDetail,
    viewDueLoan,
  })
  start()
  const timer = setInterval(() => {
    if (document.visibilityState === 'visible') pollRenewalNotifications()
  }, 3000)
  return () => clearInterval(timer)
}
