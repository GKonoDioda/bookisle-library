package com.zhiyue.library.api;

import com.zhiyue.library.auth.AuthSession;
import jakarta.servlet.http.HttpSession;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CommunityController {
    private final JdbcTemplate jdbc;
    public CommunityController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Public-to-reader catalogue score summary used on book cards. */
    @GetMapping("/community/ratings")
    public List<Map<String,Object>> publicRatingSummary() {
        return jdbc.queryForList("SELECT b.id bookId, COALESCE(ROUND((SELECT AVG(r.score) FROM book_ratings r WHERE r.book_id=b.id),2),0) averageScore, " +
                "(SELECT COUNT(*) FROM book_ratings r WHERE r.book_id=b.id) ratingCount FROM books b ORDER BY b.title");
    }

    /** Administrator dashboard: rating aggregates and visible discussion posts. */
    @GetMapping("/admin/community")
    public Map<String,Object> adminCommunitySummary() {
        List<Map<String,Object>> bookScores = jdbc.queryForList("SELECT b.id bookId,b.title,b.author,b.category,b.cover_image coverImage, " +
                "COALESCE(ROUND((SELECT AVG(r.score) FROM book_ratings r WHERE r.book_id=b.id),2),0) averageScore, " +
                "(SELECT COUNT(*) FROM book_ratings r WHERE r.book_id=b.id) ratingCount, " +
                "(SELECT COUNT(*) FROM book_discussions d WHERE d.book_id=b.id AND d.status='visible') discussionCount " +
                "FROM books b ORDER BY averageScore DESC,ratingCount DESC,b.title LIMIT 100");
        List<Map<String,Object>> discussions = jdbc.queryForList("SELECT d.id,d.book_id bookId,b.title bookTitle,d.reader_id readerId,d.reader_name readerName, " +
                "d.content,d.status,d.created_at createdAt FROM book_discussions d LEFT JOIN books b ON b.id=d.book_id " +
                "ORDER BY d.created_at DESC LIMIT 200");
        return Map.of("books", bookScores, "discussions", discussions);
    }

    @DeleteMapping("/admin/community/discussions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeDiscussion(@PathVariable long id) {
        int changed = jdbc.update("DELETE FROM book_discussions WHERE id=?", id);
        if (changed == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "讨论记录不存在");
    }

    @GetMapping("/community/books/{bookId}")
    public Map<String,Object> bookCommunity(@PathVariable String bookId, HttpSession session) {
        ensureBook(bookId);
        Map<String,Object> summary = jdbc.queryForMap("SELECT COALESCE(ROUND(AVG(score),2),0) averageScore, COUNT(*) ratingCount FROM book_ratings WHERE book_id=?", bookId);
        Integer mine = null;
        if (AuthSession.readerId(session) != null) {
            List<Integer> found = jdbc.query("SELECT score FROM book_ratings WHERE book_id=? AND reader_id=?", (rs,n)->rs.getInt(1), bookId, AuthSession.readerId(session));
            if (!found.isEmpty()) mine = found.get(0);
        }
        List<Map<String,Object>> comments = jdbc.queryForList("SELECT id, reader_id readerId, reader_name readerName, content, created_at createdAt FROM book_discussions WHERE book_id=? AND status='visible' ORDER BY created_at DESC LIMIT 100", bookId);
        return Map.of("averageScore", summary.get("averageScore"), "ratingCount", summary.get("ratingCount"), "myRating", mine == null ? 0 : mine, "discussions", comments);
    }

    @DeleteMapping("/community/books/{bookId}/rating")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMyRating(@PathVariable String bookId, HttpSession session) {
        ensureReader(session); ensureBook(bookId);
        String readerId = AuthSession.readerId(session);
        if (readerId == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前账号未绑定读者档案，暂时不能删除评分");
        int changed = jdbc.update("DELETE FROM book_ratings WHERE book_id=? AND reader_id=?", bookId, readerId);
        if (changed == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "没有找到你对这本书的评分");
    }

    @DeleteMapping("/community/discussions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMyDiscussion(@PathVariable long id, HttpSession session) {
        ensureReader(session);
        String readerId = AuthSession.readerId(session);
        if (readerId == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前账号未绑定读者档案");
        int changed = jdbc.update("DELETE FROM book_discussions WHERE id=? AND reader_id=?", id, readerId);
        if (changed == 0) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "只能删除自己发表的观点，或该观点已不存在");
    }

    @PostMapping("/community/books/{bookId}/rating")
    public Map<String,Object> rateBook(@PathVariable String bookId, @RequestBody Map<String,Object> body, HttpSession session) {
        ensureReader(session); ensureBook(bookId);
        int score;
        try { score = Integer.parseInt(String.valueOf(body.get("score"))); } catch (Exception ex) { throw bad("请选择 1 到 5 星评分"); }
        if (score < 1 || score > 5) throw bad("评分必须是 1 到 5 的整数");
        String readerId = AuthSession.readerId(session);
        if (readerId == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前账号未绑定读者档案，暂时不能评分");
        Integer borrowedBefore = jdbc.queryForObject("SELECT COUNT(*) FROM loans WHERE reader_id=? AND book_id=?", Integer.class, readerId, bookId);
        if (borrowedBefore == null || borrowedBefore < 1) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "请先借阅过这本书，再提交评分");
        }
        jdbc.update("INSERT INTO book_ratings(book_id,reader_id,score) VALUES(?,?,?) ON DUPLICATE KEY UPDATE score=VALUES(score), updated_at=CURRENT_TIMESTAMP", bookId, readerId, score);
        Map<String,Object> avg = jdbc.queryForMap("SELECT ROUND(AVG(score),2) averageScore, COUNT(*) ratingCount FROM book_ratings WHERE book_id=?", bookId);
        return Map.of("saved",true,"averageScore",avg.get("averageScore"),"ratingCount",avg.get("ratingCount"));
    }

    @PostMapping("/community/books/{bookId}/discussions")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> discuss(@PathVariable String bookId, @RequestBody Map<String,Object> body, HttpSession session) {
        ensureReader(session); ensureBook(bookId);
        String content = String.valueOf(body.getOrDefault("content", "")).trim();
        if (content.isBlank() || content.length() > 1000) throw bad("观点内容不能为空，且不能超过 1000 字");
        String readerId = AuthSession.readerId(session);
        if (readerId == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前账号未绑定读者档案，暂时不能发表评论");
        ensureBorrowedBeforeReview(readerId, bookId);
        String name = jdbc.query("SELECT name FROM readers WHERE id=?", rs -> rs.next()?rs.getString(1):null, readerId);
        if (name == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "未找到对应读者档案，请联系管理员");
        jdbc.update("INSERT INTO book_discussions(book_id,reader_id,reader_name,content) VALUES(?,?,?,?)",bookId,readerId,name,content);
        return Map.of("saved",true);
    }

    @PostMapping("/feedback")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> submitFeedback(@RequestBody Map<String,Object> body, HttpSession session) {
        String subject = String.valueOf(body.getOrDefault("subject", "")).trim();
        String content = String.valueOf(body.getOrDefault("content", "")).trim();
        if(subject.isBlank() || subject.length()>120) throw bad("反馈主题不能为空，且不能超过 120 字");
        if(content.isBlank() || content.length()>3000) throw bad("反馈内容不能为空，且不能超过 3000 字");
        String role = AuthSession.role(session), username = (String)session.getAttribute(AuthSession.USERNAME);
        String readerId = AuthSession.readerId(session);
        jdbc.update("INSERT INTO user_feedback(username,reader_id,role,subject,content) VALUES(?,?,?,?,?)", username, readerId, role, subject, content);
        return Map.of("sent",true,"message","反馈已发送给管理员，感谢你的建议");
    }

    @GetMapping("/my/feedback")
    public List<Map<String,Object>> myFeedback(HttpSession session) {
        if (!"USER".equals(AuthSession.role(session))) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "仅读者可以查看自己的反馈");
        String username = (String) session.getAttribute(AuthSession.USERNAME);
        return jdbc.queryForList("SELECT id,subject,content,status,admin_reply adminReply,created_at createdAt,updated_at updatedAt FROM user_feedback WHERE username=? ORDER BY created_at DESC LIMIT 100", username);
    }

    @GetMapping("/admin/feedback")
    public List<Map<String,Object>> listFeedback(@RequestParam(required=false) String status) {
        if(status==null || status.isBlank() || "all".equals(status)) return jdbc.queryForList("SELECT id,username,reader_id readerId,role,subject,content,status,admin_reply adminReply,created_at createdAt,updated_at updatedAt FROM user_feedback ORDER BY created_at DESC LIMIT 500");
        return jdbc.queryForList("SELECT id,username,reader_id readerId,role,subject,content,status,admin_reply adminReply,created_at createdAt,updated_at updatedAt FROM user_feedback WHERE status=? ORDER BY created_at DESC LIMIT 500", status);
    }

    @PutMapping("/admin/feedback/{id}")
    public Map<String,Object> updateFeedback(@PathVariable long id, @RequestBody Map<String,Object> body) {
        String status=String.valueOf(body.getOrDefault("status","processing"));
        String reply=String.valueOf(body.getOrDefault("adminReply","" )).trim();
        if(!List.of("new","processing","resolved").contains(status)) throw bad("反馈状态无效");
        int n=jdbc.update("UPDATE user_feedback SET status=?,admin_reply=? WHERE id=?",status,reply.isBlank()?null:reply,id);
        if(n==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"反馈记录不存在");
        return Map.of("saved",true);
    }

    private void ensureBorrowedBeforeReview(String readerId, String bookId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM loans WHERE reader_id=? AND book_id=?",
                Integer.class, readerId, bookId);
        if (count == null || count < 1) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "请先借阅过这本书，再发表评论或评分");
        }
    }

    private void ensureBook(String id) { Integer n=jdbc.queryForObject("SELECT COUNT(*) FROM books WHERE id=?",Integer.class,id); if(n==null||n==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"图书不存在"); }
    private void ensureReader(HttpSession session) { if(!"USER".equals(AuthSession.role(session))) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"请使用读者账号登录后操作"); }
    private ResponseStatusException bad(String m) { return new ResponseStatusException(HttpStatus.BAD_REQUEST,m); }
}
