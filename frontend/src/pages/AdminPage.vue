<script setup>
import ThemeToggle from '../components/ThemeToggle.vue'
import { onMounted, watch } from 'vue'
import { actions, catalogue, mountWorkflows } from './index-workflows.js'

function openLoanReminder() {
  actions.navigate('loans')
  actions.showToast('可在借阅记录中查看续借次数并办理续借')
}

function scrollToPopularBooks() {
  document
    .getElementById('homePopularBooks')
    .scrollIntoView({ behavior: 'smooth', block: 'center' })
}

onMounted(mountWorkflows)
watch(
  () => [catalogue.query, catalogue.category, catalogue.availability],
  actions.renderBooks,
)
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 5.5C7.1 4.1 9.8 4.5 12 6v14c-2.2-1.5-4.9-1.9-8-0.5z" />
            <path
              d="M20 5.5C16.9 4.1 14.2 4.5 12 6v14c2.2-1.5 4.9-1.9 8-0.5z"
            />
            <path d="M7 9h2.5M7 12h2.5M14.5 9H17M14.5 12H17" />
          </svg>
        </div>
        <div class="brand-name-wrap">
          <div class="brand-name">书屿</div>
          <div class="brand-sub">LIBRARY SYSTEM</div>
        </div>
      </div>
      <div class="nav-caption">工作台 WORKSPACE</div>
      <nav class="nav" aria-label="主导航">
        <button class="nav-btn active" data-page="dashboard">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <rect x="3" y="3" width="7" height="8" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="11" width="7" height="10" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" /></svg
          ><span>首页</span>
        </button>
        <button class="nav-btn" data-page="books">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <path
              d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"
            />
            <path d="M4 4.5v17M8 6h7M8 9h7" /></svg
          ><span>图书管理</span
          ><span class="nav-count" id="bookNavCount">0</span>
        </button>
        <button class="nav-btn" data-page="readers">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <circle cx="9" cy="8" r="3.5" />
            <path
              d="M2.5 20v-1.5A5.5 5.5 0 0 1 8 13h2a5.5 5.5 0 0 1 5.5 5.5V20z"
            />
            <path
              d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14a4 4 0 0 1 3.5 4v2"
            /></svg
          ><span>读者管理</span>
        </button>
        <button class="nav-btn" data-page="loans">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <path d="M4 5h16v16H4z" />
            <path d="M8 3v4M16 3v4M4 10h16" />
            <path d="m8 15 2.2 2.2L16 12" /></svg
          ><span>借阅管理</span
          ><span class="nav-count" id="loanNavCount">0</span>
        </button>
        <button class="nav-btn" data-page="seats">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <rect x="5" y="3" width="14" height="7" rx="2" />
            <path d="M7 10v3a5 5 0 0 0 10 0v-3M9 21v-3M15 21v-3M4 21h16" /></svg
          ><span>座位预约</span
          ><span class="nav-count" id="seatNavCount">0</span>
        </button>
        <button class="nav-btn" data-page="feedback">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <path d="M4 5h16v12H9l-5 4z" />
            <path d="M8 9h8M8 13h5" /></svg
          ><span>用户反馈</span
          ><span class="nav-count" id="feedbackNavCount">0</span>
        </button>
        <button class="nav-btn" data-page="community">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <path
              d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v14h-8l-5 5v-5.5A3 3 0 0 1 4 12.5z"
            />
            <path d="M8 7h8M8 10.5h5" /></svg
          ><span>书籍讨论与评分</span>
        </button>
        <button class="nav-btn" data-page="settings">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <circle cx="12" cy="12" r="3" />
            <path
              d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a7.7 7.7 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a7.7 7.7 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7.8 7.8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a7.7 7.7 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a7.7 7.7 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7.8 7.8 0 0 1 0 2z"
            /></svg
          ><span>系统设置</span>
        </button>
      </nav>
      <div class="sidebar-bottom">
        <div class="help-card">
          <div class="help-icon">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                d="M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-1 1-2.1 1.2-2.1 3M12 17.5h.01"
              />
            </svg>
          </div>
          <strong>需要帮助？</strong>
          <p>查看操作指南，快速了解系统功能。</p>
          <button
            @click="
              actions.showToast(
                '操作指南：使用左侧菜单切换模块，右上角可进行全局检索。',
              )
            "
          >
            查看使用指南 ↗
          </button>
        </div>
        <div class="profile">
          <div class="avatar">管</div>
          <div class="profile-detail">
            <div class="profile-name" id="adminProfileName">系统管理员</div>
            <div class="profile-role">管理员账号</div>
          </div>
          <button
            class="profile-more"
            @click="actions.logout()"
            title="退出登录"
            aria-label="退出登录"
          >
            ⇥
          </button>
        </div>
      </div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div>
          <div class="crumb">
            工作台　/　<span id="breadcrumb">数据概览</span>
          </div>
          <div class="page-heading" id="headerTitle">数据概览</div>
        </div>
        <div class="top-right">
          <div class="search-global">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" /></svg
            ><input
              id="globalSearch"
              placeholder="搜索书名、作者、读者…"
              aria-label="全局搜索"
            />
          </div>
          <button
            class="icon-btn"
            @click="actions.showToast('当前没有新的系统通知')"
            aria-label="通知"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
            >
              <path
                d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"
              /></svg
            ><i class="notification-dot"></i></button
          ><button
            class="secondary-btn"
            @click="actions.changePassword()"
            type="button"
          >
            修改密码</button
          ><button
            class="secondary-btn"
            @click="actions.logout()"
            type="button"
          >
            退出登录
          </button>
          <div class="top-avatar" id="adminTopAvatar">管</div>
          <ThemeToggle />
        </div>
      </header>
      <div class="content">
        <section id="dashboardPage" class="dashboard-page">
          <section class="catalogue-spotlight" aria-label="馆藏检索">
            <div class="catalogue-art">
              <img src="/assets/catalogue-art.png" alt="书籍与放大镜插画" />
            </div>
            <div class="catalogue-copy">
              <div class="catalogue-eyebrow">管理员工作台</div>
              <h2>馆藏检索</h2>
              <p>按书名、作者或 ISBN 查找馆藏</p>
              <div class="home-search">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" /></svg
                ><input
                  id="homeSearchInput"
                  placeholder="请输入书名、作者、ISBN、出版社等关键词…"
                  aria-label="馆藏检索关键词"
                  @keydown.enter="actions.searchHomeCatalog()"
                /><button @click="actions.searchHomeCatalog()">搜索</button>
              </div>
              <div class="hot-searches">
                <strong>热门搜索</strong
                ><button @click="actions.searchHomeCatalog('Java')">Java</button
                ><button @click="actions.searchHomeCatalog('Python')">
                  Python</button
                ><button @click="actions.searchHomeCatalog('三体')">三体</button
                ><button @click="actions.searchHomeCatalog('活着')">活着</button
                ><button @click="actions.searchHomeCatalog('人类简史')">
                  人类简史</button
                ><button @click="actions.searchHomeCatalog('算法导论')">
                  算法导论
                </button>
              </div>
            </div>
          </section>
          <div class="feature-grid">
            <button
              class="feature-tile feature-blue"
              @click="actions.navigate('books')"
            >
              <span class="feature-orb">▤</span
              ><span class="feature-text"
                ><strong>图书管理</strong
                ><small>新增 / 修改 / 删除图书</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-mint"
              @click="actions.navigate('readers')"
            >
              <span class="feature-orb">♙</span
              ><span class="feature-text"
                ><strong>读者管理</strong><small>读者信息维护</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-amber"
              @click="actions.navigate('loans')"
            >
              <span class="feature-orb">▤</span
              ><span class="feature-text"
                ><strong>借阅管理</strong><small>办理借阅 / 归还</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-violet"
              @click="actions.navigate('seats')"
            >
              <span class="feature-orb">▣</span
              ><span class="feature-text"
                ><strong>座位预约</strong><small>预约 / 取消座位</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-rose"
              @click="openLoanReminder"
            >
              <span class="feature-orb">⟳</span
              ><span class="feature-text"
                ><strong>书籍续借</strong
                ><small>在线续借 / 查看借期</small></span
              ><b class="new-tag">NEW</b><i>›</i>
            </button>
            <button
              class="feature-tile feature-sky"
              @click="actions.navigate('feedback')"
            >
              <span class="feature-orb">•••</span
              ><span class="feature-text"
                ><strong>用户反馈</strong
                ><small>提交反馈 / 查看回复</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-purple"
              @click="actions.navigate('community')"
            >
              <span class="feature-orb">✧</span
              ><span class="feature-text"
                ><strong>书籍讨论与评分</strong
                ><small>观点交流 / 评分统计</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-cyan"
              @click="actions.navigate('settings')"
            >
              <span class="feature-orb">⚙</span
              ><span class="feature-text"
                ><strong>系统设置</strong
                ><small>账号安全 / 系统状态</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-blue"
              @click="actions.navigate('loans')"
            >
              <span class="feature-orb">▥</span
              ><span class="feature-text"
                ><strong>借阅动态</strong><small>查看最近借阅记录</small></span
              ><i>›</i>
            </button>
            <button
              class="feature-tile feature-gold"
              @click="scrollToPopularBooks"
            >
              <span class="feature-orb">★</span
              ><span class="feature-text"
                ><strong>热门图书</strong
                ><small>高分书籍与馆藏推荐</small></span
              ><i>›</i>
            </button>
          </div>
          <div class="home-lower-grid">
            <section class="home-card home-popular">
              <div class="home-card-head">
                <div>
                  <h3>🔥 热门图书推荐</h3>
                  <p>从馆藏中发现下一本好书</p>
                </div>
                <button @click="actions.navigate('books')">
                  查看更多 <span>›</span>
                </button>
              </div>
              <div id="homePopularBooks" class="home-popular-books">
                <div class="home-empty">正在整理馆藏推荐…</div>
              </div>
            </section>
            <section class="home-card home-categories">
              <div class="home-card-head">
                <div>
                  <h3>图书分类</h3>
                  <p>按兴趣快速浏览馆藏</p>
                </div>
                <button @click="actions.navigate('books')">
                  查看更多 <span>›</span>
                </button>
              </div>
              <div id="homeCategories" class="home-category-grid"></div>
            </section>
            <section class="home-card home-notices">
              <div class="home-card-head">
                <div>
                  <h3>最新公告</h3>
                  <p>图书馆服务与活动动态</p>
                </div>
                <span class="home-card-more">INFO</span>
              </div>
              <div class="notice-list">
                <div>
                  <i class="notice-dot red"></i
                  ><span>图书馆开放时间与借阅规则提醒</span
                  ><time>服务公告</time>
                </div>
                <div>
                  <i class="notice-dot blue"></i
                  ><span>新书上架：本月精选图书推荐</span><time>馆藏更新</time>
                </div>
                <div>
                  <i class="notice-dot teal"></i
                  ><span>座位预约规则与取消说明</span><time>使用指南</time>
                </div>
                <div>
                  <i class="notice-dot violet"></i
                  ><span>读书分享会：让阅读连接彼此</span><time>读者活动</time>
                </div>
              </div>
              <div class="home-notice-foot">
                让阅读成为一种生活方式 · 书屿图书馆
              </div>
            </section>
          </div>
          <section class="home-card home-recent">
            <div class="home-card-head">
              <div>
                <h3>最近借阅</h3>
                <p>实时查看馆内借阅动态</p>
              </div>
              <button @click="actions.navigate('loans')">
                查看全部 <span>›</span>
              </button>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>图书信息</th>
                    <th>借阅读者</th>
                    <th>借阅日期</th>
                    <th>应还日期</th>
                    <th>借阅状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="recentLoansBody"></tbody>
              </table>
            </div>
            <div class="home-recent-foot" id="recentFooter">
              显示最近借阅记录
            </div>
          </section>
          <div class="dashboard-contract-stats" aria-hidden="true">
            <span id="totalBooks">0</span><span id="availableBooks">0</span
            ><span id="borrowedBooks">0</span><span id="totalReaders">0</span
            ><span id="availablePercent">0%</span><span id="availableBar"></span
            ><span id="borrowedBar"></span><span id="overdueInline"></span>
          </div>
        </section>
        <section id="booksPage" class="section-page">
          <div class="view-intro">
            <div>
              <div class="view-title">图书管理</div>
              <div class="view-description">
                管理馆藏资源，维护图书信息与借阅状态。
              </div>
            </div>
            <button class="primary-btn" @click="actions.openModal('book')">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M12 5v14M5 12h14" /></svg
              >新增图书
            </button>
          </div>
          <div class="panel table-panel">
            <div class="section-toolbar">
              <div class="panel-title">
                馆藏列表
                <span id="bookCountTag" style="color: #9ba8b7; font-weight: 500"
                  >({{ catalogue.books.length }})</span
                >
              </div>
              <div class="filter-input">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" /></svg
                ><input
                  id="bookSearch"
                  v-model="catalogue.query"
                  placeholder="搜索书名、作者、ISBN…"
                />
              </div>
              <select
                class="filter-select"
                id="bookCategory"
                v-model="catalogue.category"
              >
                <option value="">全部分类</option>
                <option>文学小说</option>
                <option>计算机</option>
                <option>经济管理</option>
                <option>历史文化</option>
                <option>科学技术</option>
                <option>艺术设计</option></select
              ><select
                class="filter-select"
                id="bookStatus"
                v-model="catalogue.availability"
              >
                <option value="">全部状态</option>
                <option value="available">可借阅</option>
                <option value="borrowed">借阅中</option>
              </select>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>图书信息</th>
                    <th>ISBN</th>
                    <th>分类</th>
                    <th>馆藏位置</th>
                    <th>可借 / 馆藏</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="booksBody">
                  <tr v-for="book in catalogue.books" :key="book.id">
                    <td>
                      <div class="book-cell">
                        <span
                          class="book-thumb"
                          :style="{
                            background: book.coverImage
                              ? '#f3f6f9'
                              : book.color,
                          }"
                        >
                          <img
                            v-if="book.coverImage"
                            :src="book.coverImage"
                            :alt="book.title + '封面'"
                            style="
                              width: 100%;
                              height: 100%;
                              object-fit: cover;
                              border-radius: inherit;
                            "
                          />
                          <template v-else>{{ book.emoji || '📚' }}</template>
                        </span>
                        <div>
                          <div class="book-title">{{ book.title }}</div>
                          <div class="book-author">{{ book.author }}</div>
                        </div>
                      </div>
                    </td>
                    <td>{{ book.isbn || '—' }}</td>
                    <td>
                      <span class="category-pill">{{ book.category }}</span>
                    </td>
                    <td>
                      <span class="location-pill">{{ book.location }}</span>
                    </td>
                    <td>
                      <strong style="color: #44546a">{{
                        book.available
                      }}</strong
                      ><span style="color: #a0acba"> / {{ book.total }}</span>
                    </td>
                    <td>
                      <span
                        class="status"
                        :class="book.available > 0 ? 'available' : 'borrowed'"
                        >{{ book.available > 0 ? '可借阅' : '借阅中' }}</span
                      >
                    </td>
                    <td>
                      <button
                        class="table-action"
                        @click="actions.openModal('book', book.id)"
                      >
                        编辑
                      </button>
                      <button
                        class="table-action danger"
                        @click="actions.deleteBook(book.id)"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                  <tr v-if="!catalogue.books.length">
                    <td colspan="7">
                      <div class="empty-state">
                        <div class="empty-icon">📚</div>
                        没有找到匹配的图书
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="table-footer">
              <span id="booksFooter"
                >显示 {{ catalogue.books.length }} 本图书，共
                {{ catalogue.total }} 种馆藏</span
              ><span>管理员登录后操作 · 数据同步至 MySQL</span>
            </div>
          </div>
        </section>

        <section id="feedbackPage" class="section-page">
          <div class="view-intro">
            <div>
              <div class="view-title">用户反馈</div>
              <div class="view-description">
                读者提交的问题和建议会直接显示在这里，可更新处理状态并回复。
              </div>
            </div>
            <button class="primary-btn" @click="actions.loadAdminFeedback()">
              刷新反馈
            </button>
          </div>
          <div class="panel table-panel">
            <div class="section-toolbar">
              <div class="panel-title">
                反馈收件箱
                <span
                  id="feedbackCountTag"
                  style="color: #9ba8b7; font-weight: 500"
                ></span>
              </div>
              <select class="filter-select" id="feedbackStatusFilter">
                <option value="all">全部状态</option>
                <option value="new">待处理</option>
                <option value="processing">处理中</option>
                <option value="resolved">已解决</option>
              </select>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>提交时间</th>
                    <th>用户</th>
                    <th>主题与内容</th>
                    <th>状态</th>
                    <th>管理员回复</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="feedbackBody">
                  <tr>
                    <td colspan="6" class="empty-state">
                      点击刷新反馈查看用户消息
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="readersPage" class="section-page">
          <div class="view-intro">
            <div>
              <div class="view-title">读者管理</div>
              <div class="view-description">
                维护读者档案，查看读者借阅情况。
              </div>
            </div>
            <button class="primary-btn" @click="actions.openModal('reader')">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M12 5v14M5 12h14" /></svg
              >新增读者
            </button>
          </div>
          <div
            class="stats"
            style="grid-template-columns: repeat(3, minmax(0, 1fr))"
          >
            <div class="stat-card">
              <div class="stat-top">
                <div class="stat-label">读者总数</div>
                <div class="stat-icon teal">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <circle cx="9" cy="8" r="3.5" />
                    <path
                      d="M2.5 20v-1.5A5.5 5.5 0 0 1 8 13h2a5.5 5.5 0 0 1 5.5 5.5V20"
                    />
                  </svg>
                </div>
              </div>
              <div class="stat-value" id="readerTotalSmall">0</div>
              <div class="stat-foot">已登记读者档案</div>
            </div>
            <div class="stat-card">
              <div class="stat-top">
                <div class="stat-label">当前有借阅</div>
                <div class="stat-icon blue">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <path
                      d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"
                    />
                    <path d="M4 4.5v17" />
                  </svg>
                </div>
              </div>
              <div class="stat-value" id="readerActiveSmall">0</div>
              <div class="stat-foot">有未归还图书的读者</div>
            </div>
            <div class="stat-card">
              <div class="stat-top">
                <div class="stat-label">逾期读者</div>
                <div class="stat-icon red">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5M12 16h.01" />
                  </svg>
                </div>
              </div>
              <div class="stat-value" id="readerOverdueSmall">0</div>
              <div class="stat-foot">请提醒读者尽快归还</div>
            </div>
          </div>
          <div class="panel table-panel">
            <div class="section-toolbar">
              <div class="panel-title">
                读者档案
                <span
                  id="readerCountTag"
                  style="color: #9ba8b7; font-weight: 500"
                ></span>
              </div>
              <div class="filter-input">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" /></svg
                ><input
                  id="readerSearch"
                  placeholder="搜索姓名、读者编号、电话…"
                />
              </div>
              <select class="filter-select" id="readerType">
                <option value="">全部类型</option>
                <option>学生</option>
                <option>教师</option>
                <option>社会读者</option>
              </select>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>读者信息</th>
                    <th>读者编号</th>
                    <th>读者类型</th>
                    <th>手机号</th>
                    <th>QQ 号</th>
                    <th>在借数量</th>
                    <th>注册日期</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="readersBody"></tbody>
              </table>
            </div>
            <div class="table-footer">
              <span id="readersFooter">读者档案</span
              ><span>管理员登录后操作 · 数据同步至 MySQL</span>
            </div>
          </div>
        </section>
        <section id="loansPage" class="section-page">
          <div class="view-intro">
            <div>
              <div class="view-title">借阅管理</div>
              <div class="view-description">
                登记图书借出、归还，及时跟进逾期记录。
              </div>
            </div>
            <button class="primary-btn" @click="actions.openModal('loan')">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M12 5v14M5 12h14" /></svg
              >办理借阅
            </button>
          </div>
          <div class="loan-overview">
            <div class="panel loan-small">
              <div class="small-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <div>
                <div class="t">借阅中</div>
                <div class="n" id="activeLoansCount">0</div>
              </div>
            </div>
            <div class="panel loan-small">
              <div
                class="small-icon"
                style="background: #fff3e5; color: #da963d"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5M12 16h.01" />
                </svg>
              </div>
              <div>
                <div class="t">已逾期</div>
                <div class="n" id="overdueLoansCount">0</div>
              </div>
            </div>
            <div class="panel loan-small">
              <div
                class="small-icon"
                style="background: #edf2ff; color: #6a85dc"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </div>
              <div>
                <div class="t">累计归还</div>
                <div class="n" id="returnedLoansCount">0</div>
              </div>
            </div>
          </div>
          <div class="panel table-panel" style="margin-bottom: 18px">
            <div class="section-toolbar">
              <div class="panel-title">
                读者续借申请
                <span
                  id="renewalRequestCount"
                  style="color: #9ba8b7; font-weight: 500"
                ></span>
              </div>
              <button
                class="primary-btn"
                @click="actions.loadAdminRenewalRequests()"
              >
                刷新申请
              </button>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>提交时间</th>
                    <th>读者</th>
                    <th>图书</th>
                    <th>当前应还日期</th>
                    <th>申请续借时长</th>
                    <th>申请状态</th>
                    <th>管理员回复</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="renewalRequestsBody">
                  <tr>
                    <td colspan="8" class="empty-state">正在读取续借申请…</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="table-footer">
              <span
                >读者可选择续借 7、14、30 或 60
                天，审批通过后更新应还日期。</span
              ><span>审批结果会通知读者</span>
            </div>
          </div>
          <div class="panel table-panel">
            <div class="section-toolbar">
              <div class="panel-title">
                借阅记录
                <span
                  id="loanCountTag"
                  style="color: #9ba8b7; font-weight: 500"
                ></span>
              </div>
              <div class="filter-input">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" /></svg
                ><input id="loanSearch" placeholder="搜索书名、读者姓名…" />
              </div>
              <select class="filter-select" id="loanStatus">
                <option value="">全部状态</option>
                <option value="active">借阅中</option>
                <option value="overdue">已逾期</option>
                <option value="returned">已归还</option>
              </select>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>图书信息</th>
                    <th>借阅读者</th>
                    <th>借阅日期</th>
                    <th>应还日期</th>
                    <th>归还日期</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="loansBody"></tbody>
              </table>
            </div>
            <div class="table-footer">
              <span id="loansFooter">借阅记录</span><span>默认借期 30 天</span>
            </div>
          </div>
        </section>
        <section id="seatsPage" class="section-page">
          <div class="view-intro seat-intro">
            <div>
              <div class="view-title">座位预约</div>
              <div class="view-description">
                选择日期、时段和座位，为读者安排自习空间。
              </div>
            </div>
            <div class="seat-controls">
              <label class="seat-control"
                ><span>预约日期</span
                ><input
                  type="date"
                  id="seatDate"
                  aria-label="预约日期" /></label
              ><label class="seat-control"
                ><span>预约时段</span
                ><select id="seatSlot" aria-label="预约时段">
                  <option value="morning">上午 · 08:00–12:00</option>
                  <option value="afternoon">下午 · 13:00–17:00</option>
                  <option value="evening">晚上 · 18:00–21:00</option>
                </select></label
              >
            </div>
          </div>
          <div class="seat-stats">
            <div class="stat-card">
              <div class="stat-top">
                <div class="stat-label">当前可预约</div>
                <div class="stat-icon teal">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <path d="m5 12 4 4L19 6" />
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                </div>
              </div>
              <div class="stat-value" id="seatAvailableCount">48</div>
              <div class="stat-foot">所选日期与时段剩余座位</div>
            </div>
            <div class="stat-card">
              <div class="stat-top">
                <div class="stat-label">已被预约</div>
                <div class="stat-icon orange">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="3" />
                    <path d="M8 2v4M16 2v4M4 9h16" />
                  </svg>
                </div>
              </div>
              <div class="stat-value" id="seatBookedCount">0</div>
              <div class="stat-foot">该时段已确认的预约</div>
            </div>
            <div class="stat-card">
              <div class="stat-top">
                <div class="stat-label">座位总量</div>
                <div class="stat-icon blue">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <rect x="3" y="3" width="8" height="8" rx="1.5" />
                    <rect x="13" y="3" width="8" height="8" rx="1.5" />
                    <rect x="3" y="13" width="8" height="8" rx="1.5" />
                    <rect x="13" y="13" width="8" height="8" rx="1.5" />
                  </svg>
                </div>
              </div>
              <div class="stat-value">48</div>
              <div class="stat-foot">6 排座位 · 每排 8 个</div>
            </div>
          </div>
          <div class="seat-workspace">
            <div class="panel seat-map-panel">
              <div class="panel-head seat-map-heading">
                <div>
                  <div class="panel-title">阅览室座位图</div>
                  <div class="panel-sub" id="seatMapSubtitle">
                    请选择可用座位进行预约
                  </div>
                </div>
                <div class="seat-legend">
                  <span><i class="seat-legend-dot free"></i>可预约</span
                  ><span><i class="seat-legend-dot busy"></i>已预约</span
                  ><span><i class="seat-legend-dot chosen"></i>已选择</span>
                </div>
              </div>
              <div class="room-banner">
                <span>☀️ 靠窗阅览区</span><span>保持安静 · 文明自习</span>
              </div>
              <div class="seat-map-scroll">
                <div
                  class="seat-map"
                  id="seatMap"
                  aria-label="阅览室座位图"
                ></div>
              </div>
              <div class="seat-map-foot">
                <span>入口</span>
                <div class="entry-line"></div>
                <span>请按座位编号入座</span>
              </div>
            </div>
            <div class="seat-side-stack">
              <div class="panel seat-detail-panel">
                <div class="panel-head">
                  <div>
                    <div class="panel-title">确认预约</div>
                    <div class="panel-sub">选择座位后填写预约读者</div>
                  </div>
                  <span class="detail-spark">✳</span>
                </div>
                <div class="seat-detail-body">
                  <div class="selected-seat-card" id="selectedSeatCard">
                    <div class="selected-seat-icon">▦</div>
                    <div>
                      <div class="selected-seat-label">当前选择</div>
                      <div class="selected-seat-name" id="selectedSeatName">
                        尚未选择座位
                      </div>
                    </div>
                  </div>
                  <label class="seat-reader-label" for="seatReader"
                    >预约读者</label
                  ><select id="seatReader" class="seat-reader-select"></select
                  ><button
                    class="primary-btn seat-book-btn"
                    id="seatBookButton"
                    @click="actions.createSeatReservation()"
                    disabled
                  >
                    确认预约座位 <span>→</span>
                  </button>
                  <div class="seat-policy">
                    <strong>预约须知</strong>
                    <p>
                      每位读者在同一日期、同一时段只能预约一个座位。预约成功后可在当前时段预约列表中取消。
                    </p>
                  </div>
                </div>
              </div>
              <div class="panel seat-list-panel">
                <div class="panel-head">
                  <div>
                    <div class="panel-title">当前时段预约</div>
                    <div class="panel-sub" id="seatListSubtitle">
                      已确认的座位安排
                    </div>
                  </div>
                  <span class="seat-list-count" id="seatListCount">0</span>
                </div>
                <div
                  id="seatReservationList"
                  class="seat-reservation-list"
                ></div>
              </div>
            </div>
          </div>
        </section>
        <section id="communityPage" class="section-page">
          <div class="view-intro">
            <div>
              <div class="view-title">书籍讨论与评分</div>
              <div class="view-description">
                查看读者口碑、图书平均分与阅读观点，并管理不合适的讨论内容。
              </div>
            </div>
            <button class="primary-btn" @click="actions.loadAdminCommunity()">
              刷新社区数据 ↻
            </button>
          </div>
          <div class="community-admin-summary" id="adminCommunityRatings">
            <div class="home-empty">正在读取书籍评分…</div>
          </div>
          <div class="panel table-panel community-admin-table">
            <div class="section-toolbar">
              <div class="panel-title">
                读者观点
                <span id="adminDiscussionCount" class="subtle-count"></span>
              </div>
              <span class="toolbar-note">仅删除违反交流规范的内容</span>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>图书</th>
                    <th>读者</th>
                    <th>阅读观点</th>
                    <th>发表时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody id="adminDiscussionsBody">
                  <tr>
                    <td colspan="5" class="empty-state">正在读取讨论…</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <section id="settingsPage" class="section-page">
          <div class="view-intro">
            <div>
              <div class="view-title">系统设置</div>
              <div class="view-description">
                管理当前管理员账号安全，并查看应用与数据库连接状态。
              </div>
            </div>
          </div>
          <div class="settings-grid">
            <article class="settings-card">
              <div class="settings-symbol blue">♙</div>
              <h3>账号安全</h3>
              <p>定期修改管理员密码，避免使用默认密码。</p>
              <button class="primary-btn" @click="actions.changePassword()">
                修改登录密码
              </button>
            </article>
            <article class="settings-card">
              <div class="settings-symbol mint">▣</div>
              <h3>数据库状态</h3>
              <p id="databaseHealthText">
                检查 Spring Boot 与 MySQL 的连接是否正常。
              </p>
              <button
                class="secondary-btn"
                @click="actions.checkDatabaseHealth()"
              >
                检测连接
              </button>
            </article>
            <article class="settings-card">
              <div class="settings-symbol violet">✧</div>
              <h3>系统信息</h3>
              <p>书屿 BOOKISLE 图书馆管理系统 · Spring Boot + MySQL</p>
              <small>数据通过本机数据库持久化保存。</small>
            </article>
          </div>
        </section>
      </div>
    </main>
  </div>
  <div
    class="modal-backdrop"
    id="modalBackdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modalTitle"
  >
    <div class="modal">
      <div class="modal-head">
        <div>
          <div class="modal-title" id="modalTitle">新增信息</div>
          <div class="modal-sub" id="modalSub">请填写以下信息</div>
        </div>
        <button
          class="close-btn"
          @click="actions.closeModal()"
          aria-label="关闭"
        >
          ×
        </button>
      </div>
      <form class="modal-form" id="modalForm">
        <div id="modalFields" class="form-grid"></div>
        <div
          id="modalError"
          style="
            display: none;
            color: #d96770;
            font-size: 11px;
            margin-top: 13px;
          "
        ></div>
        <div class="modal-actions">
          <button
            class="secondary-btn"
            type="button"
            @click="actions.closeModal()"
          >
            取消</button
          ><button class="primary-btn" type="submit" id="modalSubmit">
            保存信息
          </button>
        </div>
      </form>
    </div>
  </div>
  <div class="toast" id="toast">
    <span class="toast-mark">✓</span><span id="toastMessage">操作成功</span>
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
        <button type="button" class="secondary-btn" id="popconfirmCancel">
          取消</button
        ><button type="button" class="danger-confirm" id="popconfirmOkay">
          确认删除
        </button>
      </div>
    </div>
  </div>
</template>
