package com.zhiyue.library.api;

import com.zhiyue.library.auth.AuthSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api")
public class LibraryApiController {
    private final JdbcTemplate jdbc;

    public LibraryApiController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record Book(String id, String title, String author, String category, String isbn,
                       Integer total, Integer available, String emoji, String color, String coverImage,
                       Integer locationFloor, String locationZone, Integer shelfLayer, String bookCode) {}
    // The JSON property "join" is kept for compatibility with the existing front end.
    public record Reader(String id, String name, String type, String phone, String email, String qqNumber, String avatarImage, String join) {}
    public record Loan(String id, String bookId, String readerId, String borrowDate, String dueDate,
                       String returnDate, String status, Integer renewalCount, String createdAt) {}
    public record Reservation(String id, String seatId, String readerId, String date, String slot,
                              String status, String createdAt, String cancelledAt) {}
    public record MyBorrowRequest(String bookId, Integer borrowDays) {}
    public record LibraryState(List<Book> books, List<Reader> readers, List<Loan> loans,
                               List<Reservation> reservations) {}
    public record SeatAvailability(String seatId, String status) {}

    @GetMapping("/health")
    public Map<String, Object> health() {
        Integer one = jdbc.queryForObject("SELECT 1", Integer.class);
        return Map.of("status", Objects.equals(one, 1) ? "UP" : "DOWN", "database", "MySQL");
    }

    /** Initial data endpoint used by the existing UI. */
    @GetMapping("/state")
    public LibraryState state() {
        return new LibraryState(listBooks(), listReaders(), listLoans(), listReservations());
    }

    /**
     * Compatibility sync endpoint for this front-end prototype. The whole current state is replaced
     * in a single transaction. The individual REST endpoints below are available for normal clients.
     */
    @PutMapping("/state")
    @Transactional
    public Map<String, Object> replaceState(@RequestBody LibraryState state) {
        List<Book> books = state == null || state.books() == null ? List.of() : state.books();
        List<Reader> readers = state == null || state.readers() == null ? List.of() : state.readers();
        List<Loan> loans = state == null || state.loans() == null ? List.of() : state.loans();
        // Reservation writes use the dedicated REST endpoints; use the latest database rows here so
        // an administrator's stale browser snapshot cannot overwrite reader-side bookings/cancellations.
        List<Reservation> reservations = new java.util.ArrayList<>(listReservations());

        // A reader with a login account must remain present in the administrator's full-state payload.
        List<String> linkedReaderIds = jdbc.queryForList(
                "SELECT reader_id FROM auth_accounts WHERE reader_id IS NOT NULL", String.class);
        java.util.Set<String> incomingReaderIds = readers.stream().map(Reader::id).collect(java.util.stream.Collectors.toSet());
        if (linkedReaderIds.stream().anyMatch(id -> !incomingReaderIds.contains(id))) {
            throw conflict("该读者已绑定登录账号，不能删除；请先处理账号绑定");
        }

        // Preserve server-side renewals and approval requests when an older admin tab submits a stale full-state snapshot.
        Map<String, Loan> existingLoans = listLoans().stream()
                .collect(java.util.stream.Collectors.toMap(Loan::id, l -> l, (a, b) -> a));
        List<Map<String, Object>> renewalRequestSnapshots = jdbc.queryForList(
                "SELECT id,loan_id,reader_id,status,admin_reply,reader_notified,requested_days FROM loan_renewal_requests");
        List<Map<String, Object>> ratingSnapshots = jdbc.queryForList(
                "SELECT id,book_id,reader_id,score,created_at,updated_at FROM book_ratings");
        List<Map<String, Object>> discussionSnapshots = jdbc.queryForList(
                "SELECT id,book_id,reader_id,reader_name,content,status,created_at FROM book_discussions");

        // Delete child tables first so foreign-key constraints stay valid during replacement.
        jdbc.update("DELETE FROM seat_reservations");
        jdbc.update("DELETE FROM loans");
        jdbc.update("DELETE FROM readers");
        jdbc.update("DELETE FROM books");

        for (Book b : books) insertBook(b);
        for (Reader r : readers) insertReader(r);
        for (Loan incoming : loans) {
            Loan prior = existingLoans.get(incoming.id());
            Loan persisted = incoming;
            if (prior != null) {
                String saferDueDate = prior.dueDate() != null && incoming.dueDate() != null
                        && prior.dueDate().compareTo(incoming.dueDate()) > 0 ? prior.dueDate() : incoming.dueDate();
                int count = Math.max(prior.renewalCount() == null ? 0 : prior.renewalCount(),
                        incoming.renewalCount() == null ? 0 : incoming.renewalCount());
                String preservedCreatedAt = blank(incoming.createdAt()) ? prior.createdAt() : incoming.createdAt();
                persisted = new Loan(incoming.id(), incoming.bookId(), incoming.readerId(), incoming.borrowDate(),
                        saferDueDate, incoming.returnDate(), incoming.status(), count, preservedCreatedAt);
            }
            insertLoan(persisted);
        }
        // Preserve ratings and comments across compatibility full-state updates.
        for (Map<String, Object> rating : ratingSnapshots) {
            jdbc.update("INSERT INTO book_ratings(id,book_id,reader_id,score,created_at,updated_at) VALUES(?,?,?,?,?,?)",
                    rating.get("id"), rating.get("book_id"), rating.get("reader_id"), rating.get("score"), rating.get("created_at"), rating.get("updated_at"));
        }
        for (Map<String, Object> discussion : discussionSnapshots) {
            jdbc.update("INSERT INTO book_discussions(id,book_id,reader_id,reader_name,content,status,created_at) VALUES(?,?,?,?,?,?,?)",
                    discussion.get("id"), discussion.get("book_id"), discussion.get("reader_id"), discussion.get("reader_name"),
                    discussion.get("content"), discussion.get("status"), discussion.get("created_at"));
        }
        // loan renewal requests have ON DELETE CASCADE; restore them after recreating loans/readers.
        for (Map<String, Object> rr : renewalRequestSnapshots) {
            jdbc.update("INSERT INTO loan_renewal_requests(id,loan_id,reader_id,status,admin_reply,reader_notified,requested_days) VALUES(?,?,?,?,?,?,?)",
                    rr.get("id"), rr.get("loan_id"), rr.get("reader_id"), rr.get("status"), rr.get("admin_reply"), rr.get("reader_notified"), rr.get("requested_days"));
        }
        for (Reservation r : reservations) insertReservationSnapshot(r);
        return Map.of("saved", true, "books", books.size(), "readers", readers.size(),
                "loans", loans.size(), "reservations", reservations.size());
    }

    // ----------------------------- Books -----------------------------
    @GetMapping("/books")
    public List<Book> books() { return listBooks(); }

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    public Book createBook(@RequestBody Book request) {
        validateBook(request);
        String id = blank(request.id()) ? nextId("BK") : request.id();
        Book b = new Book(id, request.title().trim(), request.author().trim(), request.category().trim(),
                emptyToNull(request.isbn()), request.total(), request.total(),
                defaultValue(request.emoji(), "📚"), defaultValue(request.color(), "#dcebe8"), validateCoverImage(request.coverImage()),
                request.locationFloor(), request.locationZone(), request.shelfLayer(), request.bookCode());
        try { insertBook(b); } catch (DuplicateKeyException ex) { throw conflict("图书编号或书本编码已存在，请检查后重试"); }
        return getBook(id);
    }

    @PutMapping("/books/{id}")
    public Book updateBook(@PathVariable String id, @RequestBody Book request) {
        validateBook(request);
        Book old = getBook(id);
        int borrowed = old.total() - old.available();
        if (request.total() < borrowed) throw conflict("馆藏总数不能低于当前借出数量：" + borrowed);
        int available = request.total() - borrowed;
        Book locationRequest = new Book(id, request.title(), request.author(), request.category(), request.isbn(), request.total(), available,
                request.emoji(), request.color(), request.coverImage(),
                request.locationFloor() == null ? old.locationFloor() : request.locationFloor(),
                blank(request.locationZone()) ? old.locationZone() : request.locationZone(),
                request.shelfLayer() == null ? old.shelfLayer() : request.shelfLayer(),
                blank(request.bookCode()) ? old.bookCode() : request.bookCode());
        Book normalized = resolveBookLocation(locationRequest, id);
        int changed;
        try {
            changed = jdbc.update("UPDATE books SET title=?,author=?,category=?,isbn=?,total=?,available=?,emoji=?,color=?,cover_image=?,location_floor=?,location_zone=?,shelf_layer=?,book_code=? WHERE id=?",
                    request.title().trim(), request.author().trim(), request.category().trim(), emptyToNull(request.isbn()),
                    request.total(), available, defaultValue(request.emoji(), "📚"), defaultValue(request.color(), "#dcebe8"), validateCoverImage(request.coverImage()),
                    normalized.locationFloor(), normalized.locationZone(), normalized.shelfLayer(), normalized.bookCode(), id);
        } catch (DuplicateKeyException ex) { throw conflict("书本编码已被其他图书使用，请设置一个唯一的两位编码"); }
        if (changed == 0) throw notFound("图书不存在");
        return getBook(id);
    }

    @DeleteMapping("/books/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteBook(@PathVariable String id) {
        getBook(id);
        Integer refs = jdbc.queryForObject("SELECT COUNT(*) FROM loans WHERE book_id=?", Integer.class, id);
        if (refs != null && refs > 0) throw conflict("该图书存在借阅历史，不能删除");
        jdbc.update("DELETE FROM books WHERE id=?", id);
    }

    // ----------------------------- Readers -----------------------------
    @GetMapping("/readers")
    public List<Reader> readers() { return listReaders(); }

    @PostMapping("/readers")
    @ResponseStatus(HttpStatus.CREATED)
    public Reader createReader(@RequestBody Reader request) {
        validateReader(request);
        Reader r = new Reader(blank(request.id()) ? nextId("RD") : request.id(), request.name().trim(),
                defaultValue(request.type(), "学生"), emptyToNull(request.phone()), emptyToNull(request.email()), null, null,
                request.join() == null || request.join().isBlank() ? LocalDate.now().toString() : request.join());
        try { insertReader(r); } catch (DuplicateKeyException ex) { throw conflict("读者编号已存在"); }
        return r;
    }

    @PutMapping("/readers/{id}")
    public Reader updateReader(@PathVariable String id, @RequestBody Reader request) {
        validateReader(request);
        getReader(id);
        jdbc.update("UPDATE readers SET name=?,type=?,phone=?,email=?,join_date=? WHERE id=?", request.name().trim(),
                defaultValue(request.type(), "学生"), emptyToNull(request.phone()), emptyToNull(request.email()),
                request.join() == null || request.join().isBlank() ? LocalDate.now().toString() : request.join(), id);
        return getReader(id);
    }

    @DeleteMapping("/readers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteReader(@PathVariable String id) {
        getReader(id);
        Integer loans = jdbc.queryForObject("SELECT COUNT(*) FROM loans WHERE reader_id=?", Integer.class, id);
        Integer reservations = jdbc.queryForObject("SELECT COUNT(*) FROM seat_reservations WHERE reader_id=?", Integer.class, id);
        Integer accounts = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE reader_id=?", Integer.class, id);
        if ((accounts != null && accounts > 0)) throw conflict("该读者已绑定登录账号，不能删除");
        if ((loans != null && loans > 0) || (reservations != null && reservations > 0))
            throw conflict("该读者存在借阅或座位预约历史，不能删除");
        jdbc.update("DELETE FROM readers WHERE id=?", id);
    }

    // ----------------------------- Loans -----------------------------
    @GetMapping("/loans")
    public List<Loan> loans() { return listLoans(); }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Loan borrow(@RequestBody Loan request) {
        if (blank(request.bookId()) || blank(request.readerId())) throw badRequest("必须提供 bookId 和 readerId");
        Book b = getBook(request.bookId());
        getReader(request.readerId());
        if (b.available() < 1) throw conflict("图书库存不足");
        LocalDate borrowDate = parseDate(request.borrowDate(), LocalDate.now());
        LocalDate dueDate = parseDate(request.dueDate(), borrowDate.plusDays(30));
        if (dueDate.isBefore(borrowDate)) throw badRequest("应还日期不能早于借阅日期");
        String id = blank(request.id()) ? nextId("LN") : request.id();
        int stockUpdated = jdbc.update("UPDATE books SET available=available-1 WHERE id=? AND available>0", b.id());
        if (stockUpdated == 0) throw conflict("图书库存已被其他操作占用，请刷新后重试");
        jdbc.update("INSERT INTO loans(id,book_id,reader_id,borrow_date,due_date,return_date,status,renewal_count) VALUES(?,?,?,?,?,NULL,'active',0)",
                id, b.id(), request.readerId(), borrowDate, dueDate);
        return getLoan(id);
    }

    @PostMapping("/loans/{id}/renew")
    @Transactional
    public Loan renewLoanAsAdmin(@PathVariable String id) {
        return renewLoanRecord(id);
    }

    @PostMapping("/my/loans/{id}/renew")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> requestLoanRenewal(@PathVariable String id, @RequestBody(required = false) Map<String, Object> body, HttpServletRequest request) {
        String readerId = currentReaderId(request);
        Loan loan = getLoan(id);
        if (!Objects.equals(readerId, loan.readerId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "只能申请续借自己的图书");
        }
        validateRenewalEligible(loan);
        int renewalDays = 30;
        if (body != null && body.get("renewalDays") != null) {
            try { renewalDays = Integer.parseInt(String.valueOf(body.get("renewalDays"))); }
            catch (NumberFormatException ex) { throw badRequest("续借时长无效"); }
        }
        if (!List.of(7, 14, 30, 60).contains(renewalDays)) throw badRequest("续借时长只能选择 7、14、30 或 60 天");
        Integer pending = jdbc.queryForObject("SELECT COUNT(*) FROM loan_renewal_requests WHERE loan_id=? AND status='pending'", Integer.class, id);
        if (pending != null && pending > 0) throw conflict("该借阅记录已有待审批的续借申请，请等待管理员处理");
        jdbc.update("INSERT INTO loan_renewal_requests(loan_id,reader_id,status,reader_notified,requested_days) VALUES(?,?,'pending',0,?)", id, readerId, renewalDays);
        return Map.of("loanId", id, "status", "pending", "renewalDays", renewalDays, "message", "续借申请已提交，请等待管理员审批");
    }

    @GetMapping("/my/renewal-requests")
    public List<Map<String, Object>> myRenewalRequests(HttpServletRequest request) {
        String readerId = currentReaderId(request);
        return jdbc.queryForList("SELECT rr.id,rr.loan_id loanId,rr.status,rr.requested_days requestedDays,rr.admin_reply adminReply,rr.created_at createdAt,rr.updated_at updatedAt, " +
                "DATE_FORMAT(l.due_date,'%Y-%m-%d') dueDate,b.title bookTitle FROM loan_renewal_requests rr JOIN loans l ON l.id=rr.loan_id JOIN books b ON b.id=l.book_id " +
                "WHERE rr.reader_id=? ORDER BY rr.created_at DESC LIMIT 100", readerId);
    }

    /** Polling endpoint: deliver each approval/rejection toast once to the relevant reader session. */
    @GetMapping("/my/renewal-notifications")
    @Transactional
    public List<Map<String, Object>> myRenewalNotifications(HttpServletRequest request) {
        String readerId = currentReaderId(request);
        List<Map<String, Object>> notifications = jdbc.queryForList(
                "SELECT rr.id,rr.loan_id loanId,rr.status,rr.requested_days requestedDays,COALESCE(rr.admin_reply,'') adminReply,b.title bookTitle,DATE_FORMAT(l.due_date,'%Y-%m-%d') dueDate " +
                "FROM loan_renewal_requests rr JOIN loans l ON l.id=rr.loan_id JOIN books b ON b.id=l.book_id " +
                "WHERE rr.reader_id=? AND rr.reader_notified=0 AND rr.status IN ('approved','rejected') ORDER BY rr.updated_at ASC", readerId);
        jdbc.update("UPDATE loan_renewal_requests SET reader_notified=1 WHERE reader_id=? AND reader_notified=0 AND status IN ('approved','rejected')", readerId);
        return notifications;
    }

    @GetMapping("/admin/renewal-requests")
    public List<Map<String, Object>> adminRenewalRequests(@RequestParam(required = false) String status) {
        String sql = "SELECT rr.id,rr.loan_id loanId,rr.reader_id readerId,rr.status,rr.requested_days requestedDays,rr.admin_reply adminReply,rr.created_at createdAt,rr.updated_at updatedAt, " +
                "DATE_FORMAT(l.borrow_date,'%Y-%m-%d') borrowDate,DATE_FORMAT(l.due_date,'%Y-%m-%d') dueDate,b.title bookTitle,r.name readerName " +
                "FROM loan_renewal_requests rr JOIN loans l ON l.id=rr.loan_id JOIN books b ON b.id=l.book_id JOIN readers r ON r.id=rr.reader_id ";
        if (status != null && !status.isBlank() && !"all".equals(status))
            return jdbc.queryForList(sql + "WHERE rr.status=? ORDER BY rr.created_at DESC LIMIT 300", status);
        return jdbc.queryForList(sql + "ORDER BY rr.created_at DESC LIMIT 300");
    }

    @PostMapping("/admin/renewal-requests/{requestId}/approve")
    @Transactional
    public Map<String, Object> approveRenewalRequest(@PathVariable long requestId) {
        Map<String,Object> renewal = renewalRequest(requestId);
        if (!"pending".equals(String.valueOf(renewal.get("status")))) throw conflict("该申请已经处理，请刷新列表");
        String loanId = String.valueOf(renewal.get("loanId"));
        Loan loan = getLoan(loanId);
        validateRenewalEligible(loan);
        int renewalDays = ((Number) renewal.getOrDefault("requestedDays", 30)).intValue();
        if (!List.of(7, 14, 30, 60).contains(renewalDays)) renewalDays = 30;
        LocalDate newDueDate = LocalDate.parse(loan.dueDate()).plusDays(renewalDays);
        int changed = jdbc.update("UPDATE loans SET due_date=?,renewal_count=renewal_count+1 WHERE id=? AND status<>'returned' AND renewal_count<1 AND due_date>=?", newDueDate, loanId, LocalDate.now());
        if (changed == 0) throw conflict("审批失败：借阅记录已变化，请刷新后重试");
        String reply = "管理员已同意续借 " + renewalDays + " 天，新应还日期为 " + newDueDate;
        jdbc.update("UPDATE loan_renewal_requests SET status='approved',admin_reply=?,reader_notified=0 WHERE id=? AND status='pending'", reply, requestId);
        return Map.of("approved", true, "loanId", loanId, "dueDate", newDueDate.toString(), "renewalDays", renewalDays, "message", reply);
    }

    @PostMapping("/admin/renewal-requests/{requestId}/reject")
    @Transactional
    public Map<String, Object> rejectRenewalRequest(@PathVariable long requestId, @RequestBody(required = false) Map<String, Object> body) {
        Map<String,Object> renewal = renewalRequest(requestId);
        if (!"pending".equals(String.valueOf(renewal.get("status")))) throw conflict("该申请已经处理，请刷新列表");
        String reply = body == null ? "管理员暂未批准本次续借申请" : defaultValue(body.get("adminReply") == null ? null : String.valueOf(body.get("adminReply")).trim(), "管理员暂未批准本次续借申请");
        if (reply.length() > 500) throw badRequest("回复不能超过 500 字");
        jdbc.update("UPDATE loan_renewal_requests SET status='rejected',admin_reply=?,reader_notified=0 WHERE id=? AND status='pending'", reply, requestId);
        return Map.of("rejected", true, "message", "已拒绝续借申请，读者将收到通知");
    }

    private Map<String,Object> renewalRequest(long requestId) {
        List<Map<String,Object>> rows = jdbc.queryForList("SELECT id,loan_id loanId,reader_id readerId,status,requested_days requestedDays FROM loan_renewal_requests WHERE id=?", requestId);
        if (rows.isEmpty()) throw notFound("续借申请不存在");
        return rows.get(0);
    }

    private void validateRenewalEligible(Loan loan) {
        if ("returned".equals(loan.status())) throw conflict("已归还的图书不能续借");
        if (loan.dueDate().compareTo(LocalDate.now().toString()) < 0) throw conflict("已逾期的图书不能在线续借，请联系管理员");
        if (loan.renewalCount() != null && loan.renewalCount() >= 1) throw conflict("每笔借阅记录只允许续借一次");
    }

    private Loan renewLoanRecord(String id) {
        Loan loan = getLoan(id);
        if ("returned".equals(loan.status())) throw conflict("已归还的图书不能续借");
        if (loan.dueDate().compareTo(LocalDate.now().toString()) < 0) throw conflict("已逾期的图书不能在线续借，请联系管理员");
        if (loan.renewalCount() != null && loan.renewalCount() >= 1) throw conflict("每笔借阅记录只允许续借一次");
        LocalDate newDueDate = LocalDate.parse(loan.dueDate()).plusDays(30);
        int changed = jdbc.update("UPDATE loans SET due_date=?, renewal_count=renewal_count+1 WHERE id=? AND status<>'returned' AND renewal_count<1 AND due_date>=?",
                newDueDate, id, LocalDate.now());
        if (changed == 0) throw conflict("续借未成功，记录可能已被其他操作修改，请刷新后重试");
        jdbc.update("UPDATE loan_renewal_requests SET status='approved',admin_reply=?,reader_notified=0 WHERE loan_id=? AND status='pending'",
                "管理员已办理续借 30 天，新应还日期为 " + newDueDate, id);
        return getLoan(id);
    }

    // ----------------------------- Reader self-service APIs -----------------------------
    @GetMapping("/my/loans")
    public List<Loan> myLoans(HttpServletRequest request) {
        String readerId = currentReaderId(request);
        return jdbc.query("SELECT id,book_id,reader_id,DATE_FORMAT(borrow_date,'%Y-%m-%d') AS borrow_date,DATE_FORMAT(due_date,'%Y-%m-%d') AS due_date,COALESCE(DATE_FORMAT(return_date,'%Y-%m-%d'),'') AS return_date,status,renewal_count,DATE_FORMAT(created_at,'%Y-%m-%d %H:%i:%s') AS created_at FROM loans WHERE reader_id=? ORDER BY created_at DESC,borrow_date DESC,id DESC",
                (rs, i) -> loanFrom(rs.getString("id"), rs.getString("book_id"), rs.getString("reader_id"),
                        rs.getString("borrow_date"), rs.getString("due_date"), rs.getString("return_date"), rs.getString("status"), rs.getInt("renewal_count"), rs.getString("created_at")), readerId);
    }

    /** Borrow a catalogue book for the authenticated reader without trusting a client-supplied readerId. */
    @PostMapping("/my/loans")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Loan borrowMyBook(@RequestBody MyBorrowRequest request, HttpServletRequest servletRequest) {
        if (request == null || blank(request.bookId())) throw badRequest("请先选择要借阅的图书");
        String readerId = currentReaderId(servletRequest);
        getReader(readerId);
        Book book = getBook(request.bookId().trim());
        if (book.available() == null || book.available() < 1) throw conflict("这本书当前没有可借库存，请稍后再试");
        Integer existing = jdbc.queryForObject(
                "SELECT COUNT(*) FROM loans WHERE reader_id=? AND book_id=? AND status<>'returned'",
                Integer.class, readerId, book.id());
        if (existing != null && existing > 0) throw conflict("你已经借阅这本书且尚未归还，请先归还后再借");

        LocalDate borrowDate = LocalDate.now();
        int borrowDays = request.borrowDays() == null ? 30 : request.borrowDays();
        if (!List.of(7, 14, 30, 60).contains(borrowDays)) throw badRequest("借阅期限只能选择 7、14、30 或 60 天");
        LocalDate dueDate = borrowDate.plusDays(borrowDays);
        String loanId = nextId("LN");
        int stockUpdated = jdbc.update("UPDATE books SET available=available-1 WHERE id=? AND available>0", book.id());
        if (stockUpdated == 0) throw conflict("图书库存刚刚被其他读者借走，请刷新馆藏后重试");
        jdbc.update("INSERT INTO loans(id,book_id,reader_id,borrow_date,due_date,return_date,status,renewal_count) VALUES(?,?,?,?,?,NULL,'active',0)",
                loanId, book.id(), readerId, borrowDate, dueDate);
        return getLoan(loanId);
    }

    @GetMapping("/my/reservations")
    public List<Reservation> myReservations(@RequestParam(required = false) String date,
                                            @RequestParam(required = false) String slot,
                                            HttpServletRequest request) {
        List<Reservation> items = jdbc.query("SELECT id,seat_id,reader_id,DATE_FORMAT(reservation_date,'%Y-%m-%d') AS reservation_date,slot_name,status,created_at,cancelled_at FROM seat_reservations WHERE reader_id=? ORDER BY reservation_date DESC,slot_name,seat_id",
                (rs, i) -> reservationFrom(rs.getString("id"), rs.getString("seat_id"), rs.getString("reader_id"),
                        rs.getString("reservation_date"), rs.getString("slot_name"), rs.getString("status"),
                        rs.getString("created_at"), rs.getString("cancelled_at")), currentReaderId(request));
        return items.stream()
                .filter(r -> blank(date) || date.equals(r.date()))
                .filter(r -> blank(slot) || slot.equals(r.slot()))
                .toList();
    }

    @GetMapping("/seats/availability")
    public List<SeatAvailability> seatAvailability(@RequestParam String date, @RequestParam String slot) {
        LocalDate parsedDate = parseDate(date, null);
        if (!List.of("morning", "afternoon", "evening").contains(slot)) throw badRequest("不支持的预约时段");
        return jdbc.query("SELECT seat_id FROM seat_reservations WHERE reservation_date=? AND slot_name=? AND status='booked' ORDER BY seat_id",
                (rs, i) -> new SeatAvailability(rs.getString("seat_id"), "booked"), parsedDate, slot);
    }

    // ----------------------------- Seat reservations -----------------------------
    @GetMapping("/reservations")
    public List<Reservation> reservations(@RequestParam(required = false) String date,
                                          @RequestParam(required = false) String slot) {
        if (!blank(date) && !blank(slot)) {
            return jdbc.query("SELECT id,seat_id,reader_id,DATE_FORMAT(reservation_date,'%Y-%m-%d') AS reservation_date,slot_name,status,created_at,cancelled_at FROM seat_reservations WHERE reservation_date=? AND slot_name=? ORDER BY seat_id",
                    (rs, i) -> reservationFrom(rs.getString("id"), rs.getString("seat_id"), rs.getString("reader_id"),
                            rs.getString("reservation_date"), rs.getString("slot_name"), rs.getString("status"),
                            rs.getString("created_at"), rs.getString("cancelled_at")), date, slot);
        }
        return listReservations();
    }

    @PostMapping("/reservations")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Reservation createReservation(@RequestBody Reservation request, HttpServletRequest servletRequest) {
        HttpSession session = servletRequest.getSession(false);
        String role = AuthSession.role(session);
        String readerId;
        if ("USER".equals(role)) {
            readerId = AuthSession.readerId(session);
            // Read the binding from the database as a compatibility fallback for sessions created before the fix.
            if (blank(readerId) && session != null && session.getAttribute(AuthSession.ACCOUNT_ID) != null) {
                readerId = jdbc.query("SELECT reader_id FROM auth_accounts WHERE id=? AND `role`='USER'",
                        rs -> rs.next() ? rs.getString(1) : null, session.getAttribute(AuthSession.ACCOUNT_ID));
                if (!blank(readerId)) session.setAttribute(AuthSession.READER_ID, readerId);
            }
            if (blank(readerId)) throw badRequest("当前读者账号尚未绑定读者档案。请退出后重新登录；若仍提示此信息，请让管理员在数据库 auth_accounts 表中为该账号设置正确的 reader_id。");
        } else {
            readerId = request.readerId();
        }
        if (blank(request.seatId()) || blank(request.date()) || blank(request.slot()))
            throw badRequest("预约信息不完整，请选择座位、日期和时段后重试");
        if (blank(readerId)) throw badRequest("请先选择有效读者后再预约座位");
        if (!List.of("morning", "afternoon", "evening").contains(request.slot())) throw badRequest("不支持的预约时段");
        String normalizedSeat = request.seatId().trim().toUpperCase();
        if (!normalizedSeat.matches("[A-F]0[1-8]")) throw badRequest("座位编号应为 A01 至 F08");
        LocalDate date = parseDate(request.date(), null);
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) throw badRequest("不能预约过去的日期");
        if (date.equals(today)) {
            String start = switch (request.slot()) { case "morning" -> "08:00"; case "afternoon" -> "13:00"; default -> "18:00"; };
            if (!LocalTime.now().isBefore(LocalTime.parse(start))) throw conflict("该时段已经开始，不能再预约");
        }
        getReader(readerId);
        String id = blank(request.id()) ? nextId("RSV") : request.id();
        String now = OffsetDateTime.now().toString();
        try {
            jdbc.update("INSERT INTO seat_reservations(id,seat_id,reader_id,reservation_date,slot_name,status,created_at) VALUES(?,?,?,?,?,'booked',?)",
                    id, normalizedSeat, readerId, date, request.slot(), now);
        } catch (DuplicateKeyException ex) {
            throw conflict("该座位或该读者在此日期和时段已有预约");
        }
        return getReservation(id);
    }

    @DeleteMapping("/reservations/{id}")
    @Transactional
    public Reservation cancelReservation(@PathVariable String id, HttpServletRequest servletRequest) {
        Reservation existing = getReservation(id);
        HttpSession session = servletRequest.getSession(false);
        if ("USER".equals(AuthSession.role(session)) && !existing.readerId().equals(AuthSession.readerId(session))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "只能取消自己的座位预约");
        }
        if (!"booked".equals(existing.status())) throw conflict("该预约已经取消");
        jdbc.update("UPDATE seat_reservations SET status='cancelled',cancelled_at=? WHERE id=?", OffsetDateTime.now().toString(), id);
        return getReservation(id);
    }

    private String currentReaderId(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        String readerId = AuthSession.readerId(session);
        if (blank(readerId)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "当前账号未绑定读者档案，请联系管理员");
        return readerId;
    }

    // ----------------------------- JDBC mappers -----------------------------
    private List<Book> listBooks() {
        return jdbc.query("SELECT id,title,author,category,isbn,total,available,emoji,color,cover_image,location_floor,location_zone,shelf_layer,book_code FROM books ORDER BY id",
                (rs, i) -> new Book(rs.getString("id"), rs.getString("title"), rs.getString("author"),
                        rs.getString("category"), rs.getString("isbn"), rs.getInt("total"), rs.getInt("available"),
                        rs.getString("emoji"), rs.getString("color"), rs.getString("cover_image"),
                        (Integer) rs.getObject("location_floor"), rs.getString("location_zone"), (Integer) rs.getObject("shelf_layer"), rs.getString("book_code")));
    }
    private List<Reader> listReaders() {
        return jdbc.query("SELECT id,name,type,phone,email,qq_number,avatar_image,DATE_FORMAT(join_date,'%Y-%m-%d') AS join_date FROM readers ORDER BY id",
                (rs, i) -> new Reader(rs.getString("id"), rs.getString("name"), rs.getString("type"),
                        rs.getString("phone"), rs.getString("email"), rs.getString("qq_number"), rs.getString("avatar_image"), rs.getString("join_date")));
    }
    private List<Loan> listLoans() {
        return jdbc.query("SELECT id,book_id,reader_id,DATE_FORMAT(borrow_date,'%Y-%m-%d') AS borrow_date,DATE_FORMAT(due_date,'%Y-%m-%d') AS due_date,COALESCE(DATE_FORMAT(return_date,'%Y-%m-%d'),'') AS return_date,status,renewal_count,DATE_FORMAT(created_at,'%Y-%m-%d %H:%i:%s') AS created_at FROM loans ORDER BY created_at DESC,borrow_date DESC,id DESC",
                (rs, i) -> loanFrom(rs.getString("id"), rs.getString("book_id"), rs.getString("reader_id"),
                        rs.getString("borrow_date"), rs.getString("due_date"), rs.getString("return_date"), rs.getString("status"), rs.getInt("renewal_count"), rs.getString("created_at")));
    }
    private List<Reservation> listReservations() {
        return jdbc.query("SELECT id,seat_id,reader_id,DATE_FORMAT(reservation_date,'%Y-%m-%d') AS reservation_date,slot_name,status,created_at,cancelled_at FROM seat_reservations ORDER BY reservation_date DESC,slot_name,seat_id",
                (rs, i) -> reservationFrom(rs.getString("id"), rs.getString("seat_id"), rs.getString("reader_id"),
                        rs.getString("reservation_date"), rs.getString("slot_name"), rs.getString("status"),
                        rs.getString("created_at"), rs.getString("cancelled_at")));
    }

    private Book getBook(String id) {
        return jdbc.query("SELECT id,title,author,category,isbn,total,available,emoji,color,cover_image,location_floor,location_zone,shelf_layer,book_code FROM books WHERE id=?",
                (rs, i) -> new Book(rs.getString("id"), rs.getString("title"), rs.getString("author"), rs.getString("category"),
                        rs.getString("isbn"), rs.getInt("total"), rs.getInt("available"), rs.getString("emoji"), rs.getString("color"), rs.getString("cover_image"),
                        (Integer) rs.getObject("location_floor"), rs.getString("location_zone"), (Integer) rs.getObject("shelf_layer"), rs.getString("book_code")), id)
                .stream().findFirst().orElseThrow(() -> notFound("图书不存在：" + id));
    }
    private Reader getReader(String id) {
        return jdbc.query("SELECT id,name,type,phone,email,qq_number,avatar_image,DATE_FORMAT(join_date,'%Y-%m-%d') AS join_date FROM readers WHERE id=?",
                (rs, i) -> new Reader(rs.getString("id"), rs.getString("name"), rs.getString("type"), rs.getString("phone"), rs.getString("email"), rs.getString("qq_number"), rs.getString("avatar_image"), rs.getString("join_date")), id)
                .stream().findFirst().orElseThrow(() -> notFound("读者不存在：" + id));
    }
    private Loan getLoan(String id) {
        return jdbc.query("SELECT id,book_id,reader_id,DATE_FORMAT(borrow_date,'%Y-%m-%d') AS borrow_date,DATE_FORMAT(due_date,'%Y-%m-%d') AS due_date,COALESCE(DATE_FORMAT(return_date,'%Y-%m-%d'),'') AS return_date,status,renewal_count,DATE_FORMAT(created_at,'%Y-%m-%d %H:%i:%s') AS created_at FROM loans WHERE id=?",
                (rs, i) -> loanFrom(rs.getString("id"), rs.getString("book_id"), rs.getString("reader_id"), rs.getString("borrow_date"), rs.getString("due_date"), rs.getString("return_date"), rs.getString("status"), rs.getInt("renewal_count"), rs.getString("created_at")), id)
                .stream().findFirst().orElseThrow(() -> notFound("借阅记录不存在：" + id));
    }
    private Reservation getReservation(String id) {
        return jdbc.query("SELECT id,seat_id,reader_id,DATE_FORMAT(reservation_date,'%Y-%m-%d') AS reservation_date,slot_name,status,created_at,cancelled_at FROM seat_reservations WHERE id=?",
                (rs, i) -> reservationFrom(rs.getString("id"), rs.getString("seat_id"), rs.getString("reader_id"), rs.getString("reservation_date"), rs.getString("slot_name"), rs.getString("status"), rs.getString("created_at"), rs.getString("cancelled_at")), id)
                .stream().findFirst().orElseThrow(() -> notFound("预约记录不存在：" + id));
    }
    private Loan loanFrom(String id, String bookId, String readerId, String borrowDate, String dueDate,
                          String returnDate, String status, int renewalCount, String createdAt) {
        String actualStatus = "returned".equals(status) ? "returned" : (dueDate.compareTo(LocalDate.now().toString()) < 0 ? "overdue" : "active");
        return new Loan(id, bookId, readerId, borrowDate, dueDate, returnDate, actualStatus, renewalCount, createdAt);
    }
    private Reservation reservationFrom(String id, String seatId, String readerId, String date, String slot,
                                        String status, String createdAt, String cancelledAt) {
        return new Reservation(id, seatId, readerId, date, slot, status, createdAt, cancelledAt);
    }

    private void insertBook(Book b) {
        if (blank(b.id()) || blank(b.title()) || blank(b.author()) || b.total() == null || b.total() < 1)
            throw badRequest("图书编号、名称、作者和合法馆藏数量不能为空");
        int available = b.available() == null ? b.total() : b.available();
        if (available < 0 || available > b.total()) throw badRequest("可借数量不合法：" + b.id());
        Book located = resolveBookLocation(b, null);
        jdbc.update("INSERT INTO books(id,title,author,category,isbn,total,available,emoji,color,cover_image,location_floor,location_zone,shelf_layer,book_code) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                b.id(), b.title(), b.author(), defaultValue(b.category(), "其他"), emptyToNull(b.isbn()), b.total(), available,
                defaultValue(b.emoji(), "📚"), defaultValue(b.color(), "#dcebe8"), validateCoverImage(b.coverImage()),
                located.locationFloor(), located.locationZone(), located.shelfLayer(), located.bookCode());
    }

    /** Location format: floor (1-3), zone (A-D), shelf layer (1-5), and a unique 2-digit book code (00-99). */
    private Book resolveBookLocation(Book b, String ignoreBookId) {
        int floor = b.locationFloor() == null ? 1 : b.locationFloor();
        String zone = blank(b.locationZone()) ? "A" : b.locationZone().trim().toUpperCase();
        int shelfLayer = b.shelfLayer() == null ? 1 : b.shelfLayer();
        String code = blank(b.bookCode()) ? nextBookCode(ignoreBookId) : b.bookCode().trim();
        if (floor < 1 || floor > 3) throw badRequest("图书位置楼层只能是 1、2 或 3 楼");
        if (!List.of("A", "B", "C", "D").contains(zone)) throw badRequest("图书位置分区只能是 A、B、C、D 区");
        if (shelfLayer < 1 || shelfLayer > 5) throw badRequest("书架层只能选择第 1 至第 5 层");
        if (!code.matches("\\d{2}")) throw badRequest("书本编码必须是两位数字（00-99），且每本书唯一");
        Integer duplicate = ignoreBookId == null
                ? jdbc.queryForObject("SELECT COUNT(*) FROM books WHERE book_code=?", Integer.class, code)
                : jdbc.queryForObject("SELECT COUNT(*) FROM books WHERE book_code=? AND id<>?", Integer.class, code, ignoreBookId);
        if (duplicate != null && duplicate > 0) throw conflict("书本编码 " + code + " 已被其他图书使用，请选择未使用的两位编码");
        return new Book(b.id(), b.title(), b.author(), b.category(), b.isbn(), b.total(), b.available(), b.emoji(), b.color(), b.coverImage(), floor, zone, shelfLayer, code);
    }

    private String nextBookCode(String ignoreBookId) {
        List<String> rows = ignoreBookId == null
                ? jdbc.queryForList("SELECT book_code FROM books WHERE book_code IS NOT NULL", String.class)
                : jdbc.queryForList("SELECT book_code FROM books WHERE book_code IS NOT NULL AND id<>?", String.class, ignoreBookId);
        java.util.Set<String> used = new java.util.HashSet<>(rows);
        for (int i = 0; i < 100; i++) {
            String candidate = String.format("%02d", i);
            if (!used.contains(candidate)) return candidate;
        }
        throw conflict("两位书本编码（00-99）已经用完，请先整理馆藏编码规则");
    }
    private void insertReader(Reader r) {
        if (blank(r.id()) || blank(r.name())) throw badRequest("读者编号和姓名不能为空");
        jdbc.update("INSERT INTO readers(id,name,type,phone,email,join_date) VALUES(?,?,?,?,?,?)", r.id(), r.name(),
                defaultValue(r.type(), "学生"), emptyToNull(r.phone()), emptyToNull(r.email()), parseDate(r.join(), LocalDate.now()));
    }
    private void insertLoan(Loan l) {
        if (blank(l.id()) || blank(l.bookId()) || blank(l.readerId())) throw badRequest("借阅记录缺少必要编号");
        String createdAt = blank(l.createdAt()) ? null : l.createdAt().replace('T', ' ');
        if (createdAt != null && createdAt.length() > 19) createdAt = createdAt.substring(0, 19);
        jdbc.update("INSERT INTO loans(id,book_id,reader_id,borrow_date,due_date,return_date,status,renewal_count,created_at) " +
                        "VALUES(?,?,?,?,?,NULLIF(?,''),?,?,COALESCE(STR_TO_DATE(?, '%Y-%m-%d %H:%i:%s'),CURRENT_TIMESTAMP))",
                l.id(), l.bookId(), l.readerId(), parseDate(l.borrowDate(), LocalDate.now()), parseDate(l.dueDate(), LocalDate.now().plusDays(30)),
                l.returnDate() == null ? "" : l.returnDate(), defaultValue(l.status(), "active"),
                l.renewalCount() == null ? 0 : Math.max(0, l.renewalCount()), createdAt);
    }
    private void insertReservationSnapshot(Reservation r) {
        if (blank(r.id()) || blank(r.seatId()) || blank(r.readerId()) || blank(r.date()) || blank(r.slot()))
            throw badRequest("座位预约记录缺少必要信息");
        jdbc.update("INSERT INTO seat_reservations(id,seat_id,reader_id,reservation_date,slot_name,status,created_at,cancelled_at) VALUES(?,?,?,?,?,?,?,?)",
                r.id(), r.seatId(), r.readerId(), parseDate(r.date(), LocalDate.now()), r.slot(), defaultValue(r.status(), "booked"),
                defaultValue(r.createdAt(), OffsetDateTime.now().toString()), emptyToNull(r.cancelledAt()));
    }

    private String validateCoverImage(String cover) {
        if (blank(cover)) return null;
        if (!cover.matches("^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\\r\\n]+$")) throw badRequest("封面仅支持 PNG、JPG、WEBP 或 GIF 图片");
        if (cover.length() > 2800000) throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "封面图片不能超过 2 MB，请压缩后重试");
        return cover;
    }

    private void validateBook(Book b) {
        if (b == null || blank(b.title()) || blank(b.author())) throw badRequest("图书名称和作者为必填项");
        if (b.total() == null || b.total() < 1) throw badRequest("馆藏总数必须大于 0");
    }
    private void validateReader(Reader r) {
        if (r == null || blank(r.name())) throw badRequest("读者姓名为必填项");
    }
    private static String nextId(String prefix) { return prefix + Long.toString(System.currentTimeMillis(), 36).toUpperCase(); }
    private static boolean blank(String s) { return s == null || s.isBlank(); }
    private static String emptyToNull(String s) { return blank(s) ? null : s.trim(); }
    private static String defaultValue(String s, String d) { return blank(s) ? d : s; }
    private static LocalDate parseDate(String s, LocalDate fallback) {
        if (blank(s)) {
            if (fallback == null) throw badRequest("日期格式不能为空");
            return fallback;
        }
        try { return LocalDate.parse(s); }
        catch (Exception ex) { throw badRequest("日期格式应为 YYYY-MM-DD"); }
    }
    private static ResponseStatusException badRequest(String msg) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg); }
    private static ResponseStatusException notFound(String msg) { return new ResponseStatusException(HttpStatus.NOT_FOUND, msg); }
    private static ResponseStatusException conflict(String msg) { return new ResponseStatusException(HttpStatus.CONFLICT, msg); }
}
