# REST API 示例

以下示例假设应用运行在 `http://localhost:8015`。登录成功后保存的 `JSESSIONID` Cookie 用于后续带身份的请求。

## 管理员登录并读取系统状态

```bash
curl -i -c cookies.txt -X POST http://localhost:8015/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"Admin@123456","role":"ADMIN"}'

curl -b cookies.txt http://localhost:8015/api/state
```

## 读者登录并查看自己的借阅记录

```bash
curl -i -c reader-cookies.txt -X POST http://localhost:8015/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"reader","password":"Reader@123456","role":"USER"}'

curl -b reader-cookies.txt http://localhost:8015/api/my/loans
curl -b reader-cookies.txt http://localhost:8015/api/my/reservations
```

## 注册另一个读者账号

`readerId` 必须是管理员已登记、且尚未绑定其他登录账号的读者编号。

```bash
curl -i -c new-reader-cookies.txt -X POST http://localhost:8015/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"readerId":"RD2024002","contact":"chenym@example.com","username":"reader2","password":"MyNewPass123"}'
```

注册请求需匹配读者档案中的手机号或邮箱，注册成功会自动建立读者 Session。

## 查询当前会话、修改密码和退出登录

```bash
curl -b cookies.txt http://localhost:8015/api/auth/me
curl -b cookies.txt -X POST http://localhost:8015/api/auth/change-password \
  -H 'Content-Type: application/json' \
  -d '{"oldPassword":"Admin@123456","newPassword":"MyNewAdminPass123"}'
curl -b cookies.txt -X POST http://localhost:8015/api/auth/logout
```

## 新增图书（管理员 Session）

```bash
curl -b cookies.txt -X POST http://localhost:8015/api/books \
  -H 'Content-Type: application/json' \
  -d '{"title":"Java核心技术","author":"Cay S. Horstmann","category":"计算机","isbn":"978711XXXXX","total":5,"emoji":"💻","color":"#dce5f8"}'
```

## 创建读者座位预约（读者 Session）

读者端不需要提交 `readerId`；后端从当前登录 Session 中获取绑定的读者编号。

```bash
curl -b reader-cookies.txt -X POST http://localhost:8015/api/reservations \
  -H 'Content-Type: application/json' \
  -d '{"seatId":"A03","date":"2026-11-13","slot":"morning"}'
```

## 查询座位占用情况

```bash
curl -b reader-cookies.txt 'http://localhost:8015/api/seats/availability?date=2026-11-13&slot=morning'
```

`slot` 支持 `morning`（08:00–12:00）、`afternoon`（13:00–17:00）和 `evening`（18:00–21:00）。


## 读者选择借期并借阅图书

`borrowDays` 可选 `7`、`14`、`30` 或 `60`；省略时默认 30 天。成功会返回借阅记录，其中包含 `dueDate`。

```bash
curl -b reader-cookies.txt -X POST http://localhost:8015/api/my/loans \
  -H 'Content-Type: application/json' \
  -d '{"bookId":"BK1001","borrowDays":14}'
```

## 读者申请续借、管理员审批

读者提交续借申请后，申请状态为 `pending`，需管理员审批。已逾期、已归还或已续借过的借阅记录不能再次申请。

```bash
curl -b reader-cookies.txt -X POST http://localhost:8015/api/my/loans/LN1001/renew
curl -b cookies.txt 'http://localhost:8015/api/admin/renewal-requests?status=all'
```

管理员同意续借 30 天：

```bash
curl -b cookies.txt -X POST http://localhost:8015/api/admin/renewal-requests/1/approve
```

管理员拒绝并回复读者：

```bash
curl -b cookies.txt -X POST http://localhost:8015/api/admin/renewal-requests/1/reject \
  -H 'Content-Type: application/json' \
  -d '{"adminReply":"请先归还其他逾期图书后再申请。"}'
```

读者端可查询申请和待显示的审批结果通知：

```bash
curl -b reader-cookies.txt http://localhost:8015/api/my/renewal-requests
curl -b reader-cookies.txt http://localhost:8015/api/my/renewal-notifications
```

前端 Toast 在操作反馈后约 2 秒自动消失。读者端会轮询续借审批结果并显示通过/拒绝通知。

## 删除自己的评分或讨论

```bash
curl -b reader-cookies.txt -X DELETE http://localhost:8015/api/community/books/BK1001/rating
curl -b reader-cookies.txt -X DELETE http://localhost:8015/api/community/discussions/12
```

管理员删除任意书友观点：

```bash
curl -b cookies.txt -X DELETE http://localhost:8015/api/admin/community/discussions/12
```

## 查询图书平均评分

```bash
curl -b reader-cookies.txt http://localhost:8015/api/community/ratings
curl -b reader-cookies.txt http://localhost:8015/api/community/books/BK1001
```

## 读者提交反馈

```bash
curl -b reader-cookies.txt -X POST http://localhost:8015/api/feedback \
  -H 'Content-Type: application/json' \
  -d '{"subject":"座位预约建议","content":"希望增加更多靠窗座位。"}'
```

## 管理员查看反馈并回复

```bash
curl -b cookies.txt http://localhost:8015/api/admin/feedback
curl -b cookies.txt -X PUT http://localhost:8015/api/admin/feedback/1 \
  -H 'Content-Type: application/json' \
  -d '{"status":"resolved","adminReply":"感谢建议，我们会评估增加座位。"}'
```

## 读者发表书籍观点

```bash
curl -b reader-cookies.txt -X POST http://localhost:8015/api/community/books/BK1001/discussions \
  -H 'Content-Type: application/json' \
  -d '{"content":"叙述清晰，适合作为历史入门读物。"}'
```

## 读者评分（1–5 星）

同一读者对同一本书再次评分时，会更新自己的评分，不重复计入平均分。

```bash
curl -b reader-cookies.txt -X POST http://localhost:8015/api/community/books/BK1001/rating \
  -H 'Content-Type: application/json' \
  -d '{"score":5}'
```

## 管理员社区管理

```bash
curl -b cookies.txt http://localhost:8015/api/admin/community
curl -b cookies.txt -X DELETE http://localhost:8015/api/admin/community/discussions/1
```
