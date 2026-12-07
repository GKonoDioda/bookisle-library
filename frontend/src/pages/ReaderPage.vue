<script setup>
import ThemeToggle from '../components/ThemeToggle.vue'
import { onMounted, onUnmounted, watch } from 'vue'
import { actions, catalogue, mountWorkflows } from './user-workflows.js'
import BookAssistant from '../components/BookAssistant.vue'

const coverClasses = [
  'cover-blue',
  'cover-mint',
  'cover-amber',
  'cover-violet',
  'cover-rose',
]
let stopPolling
onMounted(() => {
  stopPolling = mountWorkflows()
})
onUnmounted(() => stopPolling?.())
watch(() => catalogue.query, actions.renderBooks)
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <div class="mark">书</div>
        <div><strong>书屿</strong><small>BOOKISLE · 读者中心</small></div>
      </div>
      <div class="account">
        <a
          class="avatar-link"
          href="/profile.html"
          title="进入个人资料"
          aria-label="进入个人资料"
          ><div class="avatar" id="avatar">读</div></a
        >
        <div class="account-text">
          <strong id="readerName">正在加载</strong
          ><small id="readerCode">读者账号</small>
        </div>
        <button class="btn" id="changePasswordButton">修改密码</button
        ><button class="btn" id="logoutButton">退出登录</button><ThemeToggle />
      </div>
    </header>
    <section class="hero isle-hero">
      <div>
        
        <h1 id="welcome">欢迎来到书屿读者中心</h1>
        <p>
          查找馆藏、查看应还日期、预约阅览室座位。
        </p>
      </div>
      
    </section>
    <nav class="isle-jump" aria-label="读者中心快捷导航">
      <a href="#catalogue">馆藏检索</a>
      <a href="#myLoans">我的借阅</a>
      <a href="#seatBooking">座位预约</a>
      <a href="#bookCommunity">图书交流</a>
      <a href="#readerFeedback">读者反馈</a>
    </nav>
    <div class="stats">
      <div class="stat">
        <div class="stat-icon">▤</div>
        <div>
          <small>当前可借馆藏</small
          ><strong id="availableCount">{{
            catalogue.available?.toLocaleString('zh-CN') ?? '—'
          }}</strong>
        </div>
      </div>
      <div class="stat">
        <div class="stat-icon">↗</div>
        <div>
          <small>我的在借图书</small><strong id="activeLoanCount">—</strong>
        </div>
      </div>
      <div class="stat">
        <div class="stat-icon">▦</div>
        <div>
          <small>有效座位预约</small
          ><strong id="activeReservationCount">—</strong>
        </div>
      </div>
    </div>
    <section class="section catalogue-section" id="catalogue">
      <div class="catalogue-search-hero">
        <div class="catalogue-search-art">
          <img src="/assets/catalogue-art.png" alt="书籍与放大镜插画" />
        </div>
        <div class="catalogue-search-copy">
          
          <h2>馆藏检索</h2>
          <p>可查看馆藏位置与可借数量</p>
          <div class="reader-searchbar">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" /></svg
            ><input
              aria-label="搜索图书"
              id="bookSearch"
              v-model="catalogue.query"
              placeholder="请输入书名、作者、ISBN、出版社等关键词…"
            /><button type="button" @click="actions.renderBooks()">搜索</button>
          </div>
          <div class="reader-hot-tags">
            <strong>热门搜索</strong
            ><button type="button" @click="actions.searchReaderBooks('Java')">
              Java</button
            ><button type="button" @click="actions.searchReaderBooks('Python')">
              Python</button
            ><button type="button" @click="actions.searchReaderBooks('三体')">
              三体</button
            ><button type="button" @click="actions.searchReaderBooks('活着')">
              活着</button
            ><button
              type="button"
              @click="actions.searchReaderBooks('人类简史')"
            >
              人类简史
            </button>
          </div>
        </div>
        
      </div>
      <div class="catalogue-results-head">
        <div>
          <strong>发现好书</strong
          ><small>按书名、作者或分类搜索，点击评分可进入书友交流</small>
        </div>
        <span id="catalogueResultCount">{{
          catalogue.books
            ? `显示 ${catalogue.books.length} 种图书 · ${catalogue.available.toLocaleString('zh-CN')} 册可借`
            : '正在读取馆藏'
        }}</span>
      </div>
      <div class="book-grid" id="bookGrid">
        <div v-if="catalogue.books === null" class="empty">正在加载馆藏…</div>
        <div
          v-else-if="!catalogue.books.length"
          class="empty"
          style="grid-column: 1/-1"
        >
          没有找到匹配的馆藏图书
        </div>
        <article
          v-for="(book, index) in catalogue.books"
          :key="book.id"
          class="book book-card"
        >
          <div
            class="book-cover"
            :class="coverClasses[index % coverClasses.length]"
          >
            <img
              v-if="book.coverImage"
              :src="book.coverImage"
              :alt="book.title + '封面'"
              loading="lazy"
            />
            <span v-else :style="{ background: book.color || '#e5eeee' }">{{
              book.emoji || '📚'
            }}</span>
            <span class="cover-ribbon">{{ book.category || '馆藏' }}</span>
          </div>
          <div class="book-card-body">
            <span class="book-category">{{ book.category || '其他' }}</span>
            <h3>{{ book.title }}</h3>
            <p class="book-author">{{ book.author }}</p>
            <p class="book-code">馆藏编号 {{ book.id }}</p>
            <p class="book-location">📍 {{ book.location }}</p>
            <div class="book-rating-row">
              <span>★ {{ book.rating }}</span
              ><small>{{ book.ratingCount }} 人评分</small>
            </div>
            <div class="book-card-footer">
              <span class="pill" :class="{ out: !book.available }">{{
                book.available
                  ? `可借 ${book.available} / ${book.total}`
                  : '暂不可借'
              }}</span>
              <span v-if="book.borrowed" class="muted" style="font-size: 9px"
                >你已有未归还记录</span
              >
            </div>
            <div class="book-card-actions">
              <button
                type="button"
                class="borrow-book-btn"
                :disabled="!book.available || book.borrowed || book.pending"
                @click="actions.borrowSearchBook(book.id)"
              >
                {{
                  book.pending
                    ? '正在提交…'
                    : book.borrowed
                      ? '已在借阅'
                      : book.available
                        ? '立即借阅'
                        : '暂无库存'
                }}
              </button>
              <button
                type="button"
                class="book-community-link"
                @click="actions.openCommunityBook(book.id)"
              >
                查看评论与评分 ↗
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="section" id="bookCommunity">
      <div class="section-head">
        <div>
          <h2>书友讨论与评分</h2>
          <p>
            从馆藏卡片可直接跳转到对应图书的评论区；每位读者对每本书保留一份评分。
          </p>
          <div class="community-current-book">
            正在讨论：<strong id="communityCurrentBook">请选择一本图书</strong>
          </div>
        </div>
        <select
          id="communityBook"
          class="search"
          aria-label="选择图书"
        ></select>
      </div>
      <div
        style="
          padding: 22px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(260px, 0.8fr);
          gap: 22px;
        "
      >
        <div>
          <div
            style="
              display: flex;
              align-items: center;
              gap: 12px;
              flex-wrap: wrap;
              margin-bottom: 16px;
            "
          >
            <strong style="font-size: 15px">读者评分</strong
            ><span
              id="communityAverage"
              style="font-size: 25px; font-weight: 800; color: #d49a2f"
              >—</span
            ><span id="communityCount" class="muted">暂无评分</span>
          </div>
          <div
            id="ratingStars"
            style="display: flex; gap: 8px; margin-bottom: 18px"
            aria-label="选择 1 到 5 星评分"
          >
            <button
              type="button"
              class="btn rating-star"
              data-score="1"
              style="font-size: 20px; padding: 6px 12px; color: #c8ced8"
            >
              ☆</button
            ><button
              type="button"
              class="btn rating-star"
              data-score="2"
              style="font-size: 20px; padding: 6px 12px; color: #c8ced8"
            >
              ☆</button
            ><button
              type="button"
              class="btn rating-star"
              data-score="3"
              style="font-size: 20px; padding: 6px 12px; color: #c8ced8"
            >
              ☆</button
            ><button
              type="button"
              class="btn rating-star"
              data-score="4"
              style="font-size: 20px; padding: 6px 12px; color: #c8ced8"
            >
              ☆</button
            ><button
              type="button"
              class="btn rating-star"
              data-score="5"
              style="font-size: 20px; padding: 6px 12px; color: #c8ced8"
            >
              ☆
            </button>
          </div>
          <div
            style="
              display: flex;
              gap: 9px;
              flex-wrap: wrap;
              align-items: center;
            "
          >
            <button id="submitRating" class="primary" type="button">
              提交评分</button
            ><button
              id="deleteMyRating"
              class="danger"
              type="button"
              style="display: none"
            >
              删除我的评分
            </button>
          </div>
          <div class="muted" style="font-size: 11px; margin-top: 8px">
            仅借阅过这本书的读者可以评分。可以再次评分；也可以删除自己的评分，平均分将自动重新计算。
          </div>
          <hr
            style="border: 0; border-top: 1px solid #edf1f6; margin: 22px 0"
          />
          <h3 style="margin: 0 0 12px">发表阅读观点</h3>
          <textarea
            id="discussionContent"
            maxlength="1000"
            rows="4"
            placeholder="这本书带给你什么启发？请友善交流（最多 1000 字）"
            style="
              width: 100%;
              resize: vertical;
              border: 1px solid #e3eaf1;
              border-radius: 10px;
              padding: 12px;
              font: inherit;
            "
          ></textarea>
          <div
            style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-top: 10px;
            "
          >
            <span
              id="discussionMessage"
              class="muted"
              style="font-size: 11px"
            ></span
            ><button id="submitDiscussion" class="primary" type="button">
              发表观点
            </button>
          </div>
        </div>
        <div>
          <h3 style="margin: 0 0 12px">书友观点</h3>
          <div id="discussionList" style="display: grid; gap: 10px">
            <div class="empty">请选择图书查看讨论</div>
          </div>
        </div>
      </div>
    </section>
    <section class="section" id="readerFeedback">
      <div class="section-head">
        <div>
          <h2>联系管理员 · 用户反馈</h2>
          <p>提交问题、功能建议或使用体验，信息会直接发送给系统管理员。</p>
        </div>
      </div>
      <form id="feedbackForm" style="padding: 22px; display: grid; gap: 12px">
        <label class="control"
          >反馈主题<input
            id="feedbackSubject"
            maxlength="120"
            required
            placeholder="例如：希望增加图书续借功能"
            style="
              height: 40px;
              border: 1px solid #e3eaf1;
              border-radius: 8px;
              padding: 0 12px;
            " /></label
        ><label class="control"
          >反馈内容<textarea
            id="feedbackContent"
            maxlength="3000"
            rows="4"
            required
            placeholder="请详细描述你的问题或建议（最多 3000 字）"
            style="
              width: 100%;
              resize: vertical;
              border: 1px solid #e3eaf1;
              border-radius: 8px;
              padding: 12px;
              font: inherit;
            "
          ></textarea>
        </label>
        <div
          style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
          "
        >
          <span
            id="feedbackMessage"
            class="muted"
            style="font-size: 12px"
          ></span
          ><button class="primary" type="submit">发送给管理员 ↗</button>
        </div>
        <hr style="border: 0; border-top: 1px solid #edf1f6; margin: 8px 0" />
        <h3 style="margin: 0">我的反馈记录</h3>
        <div id="myFeedbackList" style="display: grid; gap: 10px">
          <div class="empty">正在加载反馈记录…</div>
        </div>
      </form>
    </section>

    <section class="section" id="myLoans">
      <div class="section-head">
        <div>
          <h2>我的借阅</h2>
          <p>
            仅显示当前登录读者自己的借阅记录；点击图书名称或“查看明细”可查看借阅详情，有未归还图书也可以继续借阅其他有库存的书。
          </p>
        </div>
        <button class="btn" id="refreshLoans">刷新记录</button>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>图书信息</th>
              <th>借阅日期</th>
              <th>应还日期</th>
              <th>归还日期</th>
              <th>状态 / 续借次数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody id="loansBody">
            <tr>
              <td colspan="6" class="empty">正在加载…</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <section class="section" id="seatBooking">
      <div class="section-head">
        <div>
          <h2>座位预约</h2>
          <p>从 48 个座位中选择空闲座位，同一读者同一时段只能预约一个座位。</p>
        </div>
        <div class="seat-controls">
          <label class="control"
            >预约日期<input type="date" id="seatDate" /></label
          ><label class="control"
            >预约时段<select id="seatSlot">
              <option value="morning">上午 · 08:00–12:00</option>
              <option value="afternoon">下午 · 13:00–17:00</option>
              <option value="evening">晚上 · 18:00–21:00</option>
            </select></label
          >
        </div>
      </div>
      <div class="message" id="seatMessage"></div>
      <div class="seat-layout">
        <div class="room">
          <div class="room-label">☀️ 阅览室 · 靠窗自习区</div>
          <div class="seat-grid" id="seatGrid"></div>
          <div class="legend">
            <span><i></i>可预约</span><span><i class="busy-dot"></i>已预约</span
            ><span><i class="chosen-dot"></i>已选择</span>
          </div>
        </div>
        <div class="booking-card">
          <h3>确认预约</h3>
          <p class="muted" style="font-size: 11px; line-height: 1.7">
            选中一个绿色座位后即可提交。预约和取消操作会写入 MySQL。
          </p>
          <div class="selected">
            <div>
              <small class="muted">已选择座位</small>
              <div
                id="selectedSeatLabel"
                style="font-size: 11px; color: #6b7d90; margin-top: 5px"
              >
                尚未选择
              </div>
            </div>
            <strong id="selectedSeat">—</strong>
          </div>
          <button class="primary full" id="bookSeatButton" disabled>
            确认预约
          </button>
          <div
            style="
              border-top: 1px solid #edf1f6;
              margin-top: 19px;
              padding-top: 17px;
            "
          >
            <h3 style="margin-bottom: 13px">我的预约记录</h3>
            <div id="reservationList">
              <div class="empty">正在加载预约记录…</div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <div class="footer">
      书屿 BOOKISLE 图书馆管理系统 · 账号数据由 Spring Boot 与 MySQL 管理
    </div>
  </div>
  <div
    id="globalToast"
    class="global-toast"
    role="status"
    aria-live="polite"
  ></div>
  <div
    class="modal"
    id="borrowModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="borrowTitle"
  >
    <div class="modal-card">
      <h3 id="borrowTitle">确认借阅</h3>
      <p id="borrowBookSummary">请确认图书信息与借阅期限。</p>
      <label for="borrowDaysSelect">借阅期限</label
      ><select
        id="borrowDaysSelect"
        style="
          width: 100%;
          height: 42px;
          border: 1px solid var(--line);
          border-radius: 9px;
          padding: 0 12px;
          background: #fff;
          color: var(--ink);
        "
      >
        <option value="7">7 天 · 短期阅读</option>
        <option value="14">14 天 · 两周</option>
        <option value="30" selected>30 天 · 标准借期</option>
        <option value="60">60 天 · 长期阅读</option>
      </select>
      <div
        id="borrowDuePreview"
        style="
          margin-top: 12px;
          padding: 11px 12px;
          background: #f0faf7;
          border: 1px solid #dcefe9;
          border-radius: 9px;
          font-size: 12px;
          color: #16877f;
        "
      >
        预计应还日期：—
      </div>
      <div class="modal-actions">
        <button type="button" class="btn" id="cancelBorrow">取消</button
        ><button type="button" class="primary" id="confirmBorrow">
          确认借阅
        </button>
      </div>
    </div>
  </div>
  <div
    class="modal wide loan-detail-modal"
    id="loanDetailModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="loanDetailTitle"
  >
    <div class="modal-card">
      <h3 id="loanDetailTitle">借阅明细</h3>
      <p id="loanDetailSubtitle">查看借阅状态、应还日期和续借机会。</p>
      <div id="loanDetailBody"></div>
      <div class="modal-actions">
        <button type="button" class="btn" id="closeLoanDetail">关闭</button
        ><button
          type="button"
          class="primary"
          id="detailRenewButton"
          style="display: none"
        >
          申请续借
        </button>
      </div>
    </div>
  </div>
  <div
    class="modal wide due-reminder-modal"
    id="dueReminderModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="dueReminderTitle"
    style="z-index: 1200"
  >
    <div class="modal-card">
      <h3 id="dueReminderTitle">📅 借阅到期提醒</h3>
      <p>你的账户中有图书将在 7 天内到期，请及时归还或在未逾期时申请续借。</p>
      <div id="dueReminderList"></div>
      <div class="modal-actions">
        <button type="button" class="btn" id="dismissDueReminder">
          稍后查看</button
        ><button type="button" class="primary" id="dueReminderViewAll">
          查看全部借阅
        </button>
      </div>
    </div>
  </div>
  <div
    class="modal renewal-modal"
    id="renewalModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="renewalTitle"
    style="z-index: 1200"
  >
    <div class="modal-card">
      <h3 id="renewalTitle">申请续借</h3>
      <p id="renewalSummary">选择你希望延长的借阅时长，提交后由管理员审批。</p>
      <label for="renewalDaysSelect">续借时长</label
      ><select
        id="renewalDaysSelect"
        style="
          width: 100%;
          height: 42px;
          border: 1px solid var(--line);
          border-radius: 9px;
          padding: 0 12px;
          background: #fff;
          color: var(--ink);
        "
      >
        <option value="7">延长 7 天</option>
        <option value="14">延长 14 天</option>
        <option value="30" selected>延长 30 天</option>
        <option value="60">延长 60 天</option>
      </select>
      <div
        id="renewalDuePreview"
        style="
          margin-top: 12px;
          padding: 11px 12px;
          background: #f0faf7;
          border: 1px solid #dcefe9;
          border-radius: 9px;
          font-size: 12px;
          color: #16877f;
        "
      >
        预计新应还日期：—
      </div>
      <div class="modal-actions">
        <button type="button" class="btn" id="cancelRenewal">取消</button
        ><button type="button" class="primary" id="submitRenewalRequest">
          提交申请
        </button>
      </div>
    </div>
  </div>

  <div
    class="popconfirm-backdrop"
    id="popconfirmModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="popconfirmTitle"
  >
    <div class="popconfirm-card">
      <h3 id="popconfirmTitle">请确认操作</h3>
      <p id="popconfirmMessage">确定继续吗？</p>
      <div class="popconfirm-actions">
        <button type="button" class="btn" id="popconfirmCancel">取消</button
        ><button type="button" class="danger-fill" id="popconfirmOkay">
          确认删除
        </button>
      </div>
    </div>
  </div>
  <div
    class="modal"
    id="passwordModal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="passwordTitle"
  >
    <form class="modal-card" id="passwordForm">
      <h3 id="passwordTitle">修改登录密码</h3>
      <p>新密码至少 8 个字符。修改成功后当前登录状态保持不变。</p>
      <div class="message" id="passwordMessage"></div>
      <label for="oldPassword">旧密码</label
      ><input
        type="password"
        id="oldPassword"
        required
        autocomplete="current-password"
      /><label for="newPassword">新密码</label
      ><input
        type="password"
        id="newPassword"
        required
        minlength="8"
        maxlength="64"
        autocomplete="new-password"
      /><label for="confirmPassword">确认新密码</label
      ><input
        type="password"
        id="confirmPassword"
        required
        minlength="8"
        maxlength="64"
        autocomplete="new-password"
      />
      <div class="modal-actions">
        <button type="button" class="btn" id="closePassword">取消</button
        ><button type="submit" class="primary">保存新密码</button>
      </div>
    </form>
  </div>

  <BookAssistant />
</template>
