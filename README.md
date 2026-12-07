# 书屿图书馆管理系统

前端使用 Vue 3 和 Vite，后端使用 Spring Boot 4.1.2、Maven 和 MySQL。IDEA 开发配置使用名为 `openjdk-21` 的 JDK 21，Maven 保留普通 Java 17 编译目标。Vite 将 `/api` 请求转发给后端，浏览器通过 `JSESSIONID` Cookie 维持登录。

## 用 IntelliJ IDEA 2024.1.2 打开并运行

准备 IntelliJ IDEA 2024.1.2、可运行的 JDK 21、Node.js 22 LTS（22.12+）和 MySQL 8.0 或 8.4。

1. 将 ZIP 解压到新文件夹，用 IDEA 的 **File → Open** 打开含根 `pom.xml` 的 `Bookisle-IDEA` 文件夹，信任项目并等待 Maven 同步。工程默认使用 IDEA 中名为 `openjdk-21` 的 SDK。如果之前遇到 `Cannot run program …java.exe`，在 **File → Project Structure → SDKs** 通过 **Add JDK** 选择有效的 JDK 21 根目录，或通过 **Download JDK** 安装 JDK 21。回到 **Project** 选择这个 SDK。语言级别使用普通 **17**。
2. 新建本地数据库时，在 Navicat 或 MySQL 客户端执行 `database/setup.sql`。已有 `zhiyue_library` 数据库可继续使用。确认 MySQL 已启动，默认数据库端口为 `3306`。
3. 打开 **Run → Edit Configurations → Application → Bookisle Backend**，使用项目 SDK 和 `zhiyue-library` 模块。在 **Environment variables** 填入本机的 `SPRING_DATASOURCE_PASSWORD`。如果用户名不是 `root`，另填 `SPRING_DATASOURCE_USERNAME`。若连接其他实例，可设置 `SPRING_DATASOURCE_URL`。
4. 首次在 IDEA 的 Terminal 安装前端依赖。

   ```powershell
   cd frontend
   npm ci
   ```

5. 如果 IDEA 已启用 Node.js 支持且已选好 Node.js 解释器，在右上角选择 **Bookisle Full Stack** 并点运行。也可以单独运行 **Bookisle Backend**，再到 `frontend` 终端执行 `npm run dev`。
6. 打开 [登录页](http://localhost:5173/login.html)。后端监听 `8015`，可访问 [健康检查](http://localhost:8015/api/health) 验证 MySQL 连接。

如果 Maven 导入仍引用旧的 JDK，打开 **Settings → Build, Execution, Deployment → Build Tools → Maven → Importing**，将 **JDK for importer** 改为 Project JDK，再在 Maven 面板重新加载项目。如果从 Maven 面板运行目标，也将 **Maven → Runner → JRE** 设为 Project JDK。

新建演示数据库时，默认账号为管理员 `admin / Admin@123456` 和读者 `reader / Reader@123456`。已有账号使用数据库中保存的密码。新库首次启动前可用 `APP_ADMIN_PASSWORD` 和 `APP_USER_PASSWORD` 覆盖演示密码。

## 目录

| 路径 | 内容 |
| --- | --- |
| `pom.xml` | IDEA 导入入口及 Maven 聚合工程 |
| `backend/` | Spring Boot REST API、会话权限、业务逻辑及数据库配置 |
| `frontend/src/pages/` | 登录、读者、管理员及个人资料 Vue 页面 |
| `frontend/src/components/` | 深浅主题切换、读者 AI 图书助手 |
| `frontend/public/assets/` | 原有森林绿主题、插画和公共样式 |
| `database/` | MySQL 初始化脚本及原项目的版本迁移脚本 |
| `.run/` | IDEA 运行配置 |

馆藏搜索、列表、登录、个人资料和 AI 助手使用 Vue 响应式渲染。读者端与管理员端的一部分借还、预约和审批界面通过页面级工作流沿用原有行为。API 路径及数据库结构沿用 15.0 版本。

## 构建和部署

- 后端：根目录执行 `mvn clean package`，产物是 `backend/target/zhiyue-library.jar`。
- 前端：进入 `frontend/` 执行 `npm ci` 和 `npm run build`，静态产物在 `frontend/dist/`。本地可用 `npm run preview` 预览。
- 部署时由站点服务器提供 `frontend/dist/`，并把同一域名下的 `/api/` 请求转发给 Spring Boot，保留 Cookie 和路径。若修改了后端端口，可将 `frontend/.env.example` 复制为 `frontend/.env.local` 并更新开发代理目标。
- AI 密钥在后端运行配置中通过 `BOOK_AI_API_KEY` 设置。无密钥时，原有馆藏匹配仍可使用。详见 `AI_BOOK_ASSISTANT.md`。
