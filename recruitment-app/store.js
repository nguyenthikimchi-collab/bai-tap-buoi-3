/**
 * SEONGON – Quản lý ứng viên tuyển dụng
 * store.js — Lớp lưu trữ localStorage đóng gói như một "API" client-side.
 *
 * Mọi hàm public trả về khuôn nhất quán:
 *   { success: true,  data: <...> }
 *   { success: false, error: { code, message, fields? } }
 *
 * Mã lỗi (error.code) map sang HTTP status trong API-CONTRACT.md:
 *   VALIDATION  -> 400   (dữ liệu sai/thiếu)
 *   NOT_FOUND   -> 404   (không thấy ứng viên)
 *   CONFLICT    -> 409   (email đã ứng tuyển)
 *   RATE_LIMIT  -> 429   (gửi quá nhanh / nghi spam)
 *   STORAGE     -> 500   (lỗi đọc/ghi localStorage)
 *
 * Gia cố bảo mật (security-auditor):
 *   - Loại ký tự điều khiển & giới hạn độ dài mọi field khi tạo.
 *   - Validate email chặt hơn.
 *   - cvUrl chỉ chấp nhận http(s):// (chặn javascript:/data:), giới hạn độ dài.
 *   - Rate-limit create chống spam (RATE_LIMIT/429).
 *   - Không tin dữ liệu localStorage: đọc lên vẫn coi là "chưa tin", render bằng textContent.
 */
(function (global) {
  'use strict';

  // Key có hậu tố phiên bản để migrate an toàn về sau
  var KEY = 'seongon_candidates_v1';

  // Các trạng thái hợp lệ của ứng viên
  var STATUSES = ['new', 'reviewing', 'accepted', 'rejected'];

  // Giới hạn độ dài (đồng bộ với maxlength trong index.html)
  var LIMITS = { fullName: 120, position: 120, email: 160, cvUrl: 500, note: 1000 };

  // ---- Cấu hình chống spam (rate-limit) ----------------------------------
  var RL_KEY = 'seongon_ratelimit_v1';
  var RL_MAX = 5;         // tối đa 5 lần tạo
  var RL_WINDOW = 60000;  // trong 60 giây

  // ---- Tiện ích nội bộ ----------------------------------------------------

  // Sinh ID ổn định, không đổi sau khi tạo
  function genId() {
    var rnd = (global.crypto && global.crypto.randomUUID)
      ? global.crypto.randomUUID().replace(/-/g, '').slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
    return 'c_' + rnd;
  }

  function nowISO() {
    return new Date().toISOString();
  }

  // Loại bỏ ký tự điều khiển (C0/C1 + DEL) để chống chèn payload/định dạng lạ.
  // Giữ lại \n \r \t để note nhiều dòng vẫn hoạt động.
  function stripControl(s) {
    return String(s == null ? '' : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '');
  }

  // Chuẩn hoá chuỗi để so sánh/tìm kiếm (bỏ ký tự điều khiển, gộp khoảng trắng, trim)
  function norm(s) {
    return stripControl(s).replace(/[ \t]+/g, ' ').trim();
  }
  function lower(s) {
    return norm(s).toLowerCase();
  }

  // Kiểm tra định dạng email chặt hơn:
  //  - đúng khuôn local@domain.tld, tld ≥ 2 ký tự chữ
  //  - không có khoảng trắng, không dấu chấm liền/đầu/cuối phần local & domain
  //  - giới hạn độ dài tổng thể
  function isEmail(s) {
    var v = norm(s);
    if (v.length < 6 || v.length > LIMITS.email) return false;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i.test(v)) return false;
    if (/\.\./.test(v)) return false;                 // không có ".." liên tiếp
    if (/^[.@]|[.@]$/.test(v)) return false;          // không bắt đầu/kết thúc bằng . hoặc @
    if (v.split('@').length !== 2) return false;      // đúng 1 dấu @
    var parts = v.split('@');
    if (/^\.|\.$/.test(parts[0]) || /^\.|\.$/.test(parts[1])) return false;
    return true;
  }

  // URL an toàn phía store: chỉ http(s)://, chặn javascript:/data:/vbscript:/file:...
  function isSafeUrl(s) {
    var v = norm(s).replace(/^\s+/, '');
    if (!v) return true; // rỗng = hợp lệ (không bắt buộc)
    if (v.length > LIMITS.cvUrl) return false;
    // Chặn tường minh các scheme nguy hiểm (kể cả khi có khoảng trắng/điều khiển đã bị loại)
    if (/^(javascript|data|vbscript|file|blob):/i.test(v)) return false;
    return /^https?:\/\/[^\s]+$/i.test(v);
  }

  // Chuẩn hoá khuôn trả về
  function ok(data) {
    return { success: true, data: data };
  }
  function err(code, message, fields) {
    var e = { code: code, message: message };
    if (fields) e.fields = fields;
    return { success: false, error: e };
  }

  // ---- Tầng đọc/ghi localStorage (luôn try/catch) -------------------------

  // Đọc toàn bộ danh sách. Nếu dữ liệu hỏng -> trả mảng rỗng (không crash).
  function readAll() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      // Dữ liệu hỏng hoặc localStorage không truy cập được
      return [];
    }
  }

  // Ghi danh sách. Trả về true/false để hàm gọi biết có lỗi STORAGE không.
  function writeAll(list) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---- Validation phía store (cơ bản) -------------------------------------

  // Validate dữ liệu tạo mới. Trả về { fields } nếu có lỗi, hoặc null nếu OK.
  function validateCreate(rec) {
    var fields = {};
    rec = rec || {};

    var fullName = norm(rec.fullName);
    if (!fullName) fields.fullName = 'Bắt buộc nhập họ tên';
    else if (fullName.length < 2) fields.fullName = 'Họ tên quá ngắn';
    else if (fullName.length > LIMITS.fullName) fields.fullName = 'Tối đa ' + LIMITS.fullName + ' ký tự';

    var position = norm(rec.position);
    if (!position) fields.position = 'Bắt buộc chọn/nhập vị trí';
    else if (position.length < 2) fields.position = 'Vị trí quá ngắn';
    else if (position.length > LIMITS.position) fields.position = 'Tối đa ' + LIMITS.position + ' ký tự';

    if (!norm(rec.email)) fields.email = 'Bắt buộc nhập email';
    else if (!isEmail(rec.email)) fields.email = 'Email không hợp lệ';

    // cvUrl không bắt buộc; nếu có phải là http(s):// và không chứa scheme nguy hiểm
    if (norm(rec.cvUrl) && !isSafeUrl(rec.cvUrl)) {
      fields.cvUrl = 'Link CV phải bắt đầu bằng http:// hoặc https:// (tối đa ' + LIMITS.cvUrl + ' ký tự)';
    }

    if (norm(rec.note).length > LIMITS.note) fields.note = 'Ghi chú tối đa ' + LIMITS.note + ' ký tự';

    return Object.keys(fields).length ? fields : null;
  }

  // ---- Chống spam: rate-limit create --------------------------------------
  // Ghi lại mốc thời gian các lần tạo gần đây; nếu vượt ngưỡng trong cửa sổ
  // thời gian -> chặn. Best-effort phía client (localStorage có thể bị xoá tay),
  // nhưng đủ để cản bot gửi form hàng loạt.
  function rateLimitHit() {
    var now = Date.now();
    var arr;
    try {
      arr = JSON.parse(global.localStorage.getItem(RL_KEY));
    } catch (e) {
      arr = null;
    }
    if (!Array.isArray(arr)) arr = [];
    // Chỉ giữ các mốc còn trong cửa sổ
    arr = arr.filter(function (t) {
      return typeof t === 'number' && (now - t) < RL_WINDOW;
    });
    if (arr.length >= RL_MAX) {
      var retryAfter = Math.max(1, Math.ceil((RL_WINDOW - (now - arr[0])) / 1000));
      return { limited: true, retryAfter: retryAfter };
    }
    arr.push(now);
    try {
      global.localStorage.setItem(RL_KEY, JSON.stringify(arr));
    } catch (e) { /* nếu không ghi được vẫn cho qua, không chặn oan */ }
    return { limited: false };
  }

  // ---- API công khai ------------------------------------------------------

  var store = {
    /** Danh sách các trạng thái hợp lệ (cho frontend render dropdown). */
    STATUSES: STATUSES.slice(),

    /**
     * Liệt kê ứng viên, có lọc theo trạng thái và tìm theo từ khoá.
     * @param {{status?:string, q?:string}} [opts]
     * @returns {{success:true, data:Array}}
     *   Mảng đã sắp xếp mới nhất trước (theo createdAt giảm dần).
     */
    list: function (opts) {
      opts = opts || {};
      var status = norm(opts.status);
      var q = lower(opts.q);

      var list = readAll();

      // Lọc theo trạng thái (nếu truyền và hợp lệ)
      if (status && STATUSES.indexOf(status) !== -1) {
        list = list.filter(function (r) { return r.status === status; });
      }

      // Tìm theo từ khoá: khớp trong fullName / position / email / note
      if (q) {
        list = list.filter(function (r) {
          return lower(r.fullName).indexOf(q) !== -1 ||
                 lower(r.position).indexOf(q) !== -1 ||
                 lower(r.email).indexOf(q) !== -1 ||
                 lower(r.note).indexOf(q) !== -1;
        });
      }

      // Mới nhất trước
      list.sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });

      return ok(list);
    },

    /**
     * Lấy chi tiết 1 ứng viên theo id.
     * @param {string} id
     * @returns {{success:true, data:Object} | {success:false, error}}
     */
    get: function (id) {
      var rec = readAll().filter(function (r) { return r.id === id; })[0];
      if (!rec) return err('NOT_FOUND', 'Không tìm thấy ứng viên');
      return ok(rec);
    },

    /**
     * Tạo ứng viên mới.
     * @param {{fullName,position,email,cvUrl?,note?}} rec
     * @returns {{success:true, data:Object} | {success:false, error}}
     *   Lỗi: VALIDATION (thiếu/sai field), CONFLICT (email trùng), STORAGE.
     */
    create: function (rec) {
      var fields = validateCreate(rec);
      if (fields) {
        return err('VALIDATION', 'Dữ liệu chưa hợp lệ', fields);
      }

      // Chống spam: chỉ tính các lần đã qua validate (bot thường gửi dữ liệu hợp lệ)
      var rl = rateLimitHit();
      if (rl.limited) {
        return err(
          'RATE_LIMIT',
          'Bạn gửi hồ sơ quá nhanh. Vui lòng thử lại sau ' + rl.retryAfter + ' giây.',
          { retryAfter: rl.retryAfter }
        );
      }

      var list = readAll();

      // Chống trùng email (không phân biệt hoa/thường)
      var email = lower(rec.email);
      var dup = list.some(function (r) { return lower(r.email) === email; });
      if (dup) {
        return err('CONFLICT', 'Email này đã ứng tuyển trước đó', { email: 'Đã tồn tại' });
      }

      var ts = nowISO();
      var newRec = {
        id: genId(),
        fullName: norm(rec.fullName),
        position: norm(rec.position),
        email: norm(rec.email),
        cvUrl: norm(rec.cvUrl),
        note: norm(rec.note),
        status: 'new',
        createdAt: ts,
        updatedAt: ts
      };

      list.push(newRec);
      if (!writeAll(list)) {
        return err('STORAGE', 'Không lưu được dữ liệu (localStorage lỗi/đầy)');
      }
      return ok(newRec);
    },

    /**
     * Đổi trạng thái ứng viên.
     * @param {string} id
     * @param {string} status  new | reviewing | accepted | rejected
     * @returns {{success:true, data:Object} | {success:false, error}}
     *   Lỗi: VALIDATION (status sai), NOT_FOUND, STORAGE.
     */
    updateStatus: function (id, status) {
      status = norm(status);
      if (STATUSES.indexOf(status) === -1) {
        return err('VALIDATION', 'Trạng thái không hợp lệ', {
          status: 'Chỉ nhận: ' + STATUSES.join(', ')
        });
      }

      var list = readAll();
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) { idx = i; break; }
      }
      if (idx === -1) return err('NOT_FOUND', 'Không tìm thấy ứng viên');

      list[idx].status = status;
      list[idx].updatedAt = nowISO();

      if (!writeAll(list)) {
        return err('STORAGE', 'Không lưu được dữ liệu (localStorage lỗi/đầy)');
      }
      return ok(list[idx]);
    },

    /**
     * Xoá ứng viên theo id.
     * @param {string} id
     * @returns {{success:true, data:{id}} | {success:false, error}}
     *   Lỗi: NOT_FOUND, STORAGE.
     */
    remove: function (id) {
      var list = readAll();
      var next = list.filter(function (r) { return r.id !== id; });
      if (next.length === list.length) {
        return err('NOT_FOUND', 'Không tìm thấy ứng viên');
      }
      if (!writeAll(next)) {
        return err('STORAGE', 'Không lưu được dữ liệu (localStorage lỗi/đầy)');
      }
      return ok({ id: id });
    },

    /**
     * Thống kê số lượng theo trạng thái.
     * @returns {{success:true, data:{total, new, reviewing, accepted, rejected}}}
     */
    stats: function () {
      var list = readAll();
      var out = { total: list.length, new: 0, reviewing: 0, accepted: 0, rejected: 0 };
      list.forEach(function (r) {
        if (out.hasOwnProperty(r.status)) out[r.status]++;
      });
      return ok(out);
    }
  };

  // Xuất ra global (dùng cho <script> thuần) và CommonJS (dùng cho test).
  global.CandidateStore = store;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = store;
  }

})(typeof window !== 'undefined' ? window : globalThis);
