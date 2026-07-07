/**
 * SEONGON – Quản lý ứng viên tuyển dụng
 * app.js — wiring giao diện với window.CandidateStore (store.js).
 *
 * Nguyên tắc an toàn (phối hợp bước security):
 *  - MỌI dữ liệu người dùng render ra DOM đều dùng textContent, KHÔNG innerHTML.
 *  - cvUrl chỉ tạo link khi bắt đầu bằng http:// hoặc https:// (chặn javascript:/data:).
 */
(function () {
  'use strict';

  var Store = window.CandidateStore;

  // Nhãn tiếng Việt cho trạng thái
  var STATUS_LABEL = {
    'new': 'Mới',
    'reviewing': 'Đang xem xét',
    'accepted': 'Đã nhận',
    'rejected': 'Từ chối'
  };

  // ---- Tham chiếu DOM -----------------------------------------------------
  var form = document.getElementById('candidate-form');
  var submitBtn = document.getElementById('submit-btn');
  var searchInput = document.getElementById('search');
  var filterSelect = document.getElementById('filter-status');
  var listEl = document.getElementById('candidate-list');
  var emptyEl = document.getElementById('empty-state');
  var statsEl = document.getElementById('stats');
  var toastContainer = document.getElementById('toast-container');

  var FIELDS = ['fullName', 'position', 'email', 'cvUrl', 'note'];

  // ---- Tiện ích -----------------------------------------------------------

  // Chỉ trả về URL an toàn (http/https). Ngược lại trả null.
  // Loại ký tự điều khiển/khoảng trắng (trình duyệt bỏ qua chúng khi phân giải
  // scheme, dễ bị lợi dụng để lách "javascript:") rồi chặn scheme nguy hiểm.
  function safeUrl(url) {
    var s = String(url == null ? '' : url)
      .replace(/[\x00-\x20 ﻿]/g, '') // bỏ mọi khoảng trắng & ký tự điều khiển
      .trim();
    if (!s) return null;
    if (/^(javascript|data|vbscript|file|blob):/i.test(s)) return null;
    return /^https?:\/\/[^\s]+$/i.test(s) ? s : null;
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      return d.toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return d.toISOString();
    }
  }

  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text; // an toàn XSS
    return n;
  }

  // ---- Toast --------------------------------------------------------------
  function showToast(message, type) {
    var t = el('div', 'toast toast--' + (type === 'error' ? 'error' : 'success'), message);
    t.setAttribute('role', 'alert');
    toastContainer.appendChild(t);
    setTimeout(function () {
      t.style.transition = 'opacity .3s';
      t.style.opacity = '0';
      setTimeout(function () {
        if (t.parentNode) t.parentNode.removeChild(t);
      }, 300);
    }, 3000);
  }

  // ---- Lỗi từng field -----------------------------------------------------
  function clearErrors() {
    FIELDS.forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      var wrapper = input.closest('.field');
      if (wrapper) wrapper.classList.remove('field--invalid');
      var errEl = form.querySelector('[data-error-for="' + name + '"]');
      if (errEl) errEl.textContent = '';
    });
  }

  function setFieldError(name, message) {
    var input = form.elements[name];
    var errEl = form.querySelector('[data-error-for="' + name + '"]');
    if (input) {
      var wrapper = input.closest('.field');
      if (wrapper) wrapper.classList.add('field--invalid');
    }
    if (errEl) errEl.textContent = message; // textContent an toàn
  }

  // Validate cơ bản phía client (song song với store)
  function validateClient(data) {
    var fields = {};
    if (!data.fullName) fields.fullName = 'Bắt buộc nhập họ tên';
    else if (data.fullName.length < 2) fields.fullName = 'Họ tên quá ngắn';
    else if (data.fullName.length > 120) fields.fullName = 'Tối đa 120 ký tự';

    if (!data.position) fields.position = 'Bắt buộc nhập vị trí ứng tuyển';
    else if (data.position.length < 2) fields.position = 'Vị trí quá ngắn';
    else if (data.position.length > 120) fields.position = 'Tối đa 120 ký tự';

    if (!data.email) fields.email = 'Bắt buộc nhập email';
    else if (data.email.length > 160) fields.email = 'Email tối đa 160 ký tự';
    else if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i.test(data.email) || /\.\./.test(data.email)) {
      fields.email = 'Email không hợp lệ';
    }

    if (data.cvUrl) {
      if (data.cvUrl.length > 500) fields.cvUrl = 'Link CV tối đa 500 ký tự';
      else if (/^(javascript|data|vbscript|file|blob):/i.test(data.cvUrl) ||
               !/^https?:\/\//i.test(data.cvUrl)) {
        fields.cvUrl = 'Link CV phải bắt đầu bằng http:// hoặc https://';
      }
    }
    if (data.note.length > 1000) fields.note = 'Ghi chú tối đa 1000 ký tự';

    return Object.keys(fields).length ? fields : null;
  }

  // ---- Render 1 card ------------------------------------------------------
  function renderCard(c) {
    var card = el('article', 'card');
    card.setAttribute('data-id', c.id);

    // Head: tên + vị trí + badge
    var head = el('div', 'card__head');
    var info = el('div');
    info.appendChild(el('h3', 'card__name', c.fullName));
    info.appendChild(el('div', 'card__position', c.position));
    head.appendChild(info);

    var badge = el('span', 'badge', STATUS_LABEL[c.status] || c.status);
    badge.setAttribute('data-status', c.status);
    head.appendChild(badge);
    card.appendChild(head);

    // Meta: email + cvUrl
    var meta = el('div', 'card__meta');
    var emailRow = el('div');
    emailRow.appendChild(el('span', 'muted', 'Email: '));
    emailRow.appendChild(el('span', null, c.email));
    meta.appendChild(emailRow);

    var url = safeUrl(c.cvUrl);
    if (url) {
      var cvRow = el('div');
      cvRow.appendChild(el('span', 'muted', 'CV: '));
      var a = el('a', null, 'Xem CV');
      a.href = url;               // đã lọc chỉ http/https
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      cvRow.appendChild(a);
      meta.appendChild(cvRow);
    } else if (c.cvUrl) {
      // Có cvUrl nhưng không an toàn → hiện dạng text, không tạo link
      var cvText = el('div');
      cvText.appendChild(el('span', 'muted', 'CV: '));
      cvText.appendChild(el('span', null, c.cvUrl));
      meta.appendChild(cvText);
    }
    card.appendChild(meta);

    // Ghi chú
    if (c.note) {
      card.appendChild(el('div', 'card__note', c.note));
    }

    // Ngày tạo
    card.appendChild(el('div', 'card__date', 'Nộp: ' + formatDate(c.createdAt)));

    // Actions: dropdown đổi trạng thái + nút xoá
    var actions = el('div', 'card__actions');

    var select = el('select');
    select.setAttribute('aria-label', 'Đổi trạng thái ứng viên');
    Store.STATUSES.forEach(function (st) {
      var opt = el('option', null, STATUS_LABEL[st] || st);
      opt.value = st;
      if (st === c.status) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      handleStatusChange(c.id, select.value, select);
    });
    actions.appendChild(select);

    var delBtn = el('button', 'btn btn--ghost', 'Xoá');
    delBtn.type = 'button';
    delBtn.addEventListener('click', function () {
      handleRemove(c.id, c.fullName);
    });
    actions.appendChild(delBtn);

    card.appendChild(actions);
    return card;
  }

  // ---- Render danh sách ---------------------------------------------------
  function renderList() {
    var res = Store.list({
      status: filterSelect.value,
      q: searchInput.value
    });
    var items = (res && res.data) || [];

    listEl.textContent = ''; // xoá sạch an toàn

    if (!items.length) {
      emptyEl.hidden = false;
      // Phân biệt: hoàn toàn trống vs không có kết quả lọc
      var total = Store.stats().data.total;
      var titleEl = emptyEl.querySelector('.empty-state__title');
      var textEl = emptyEl.querySelector('.empty-state__text');
      if (total > 0) {
        titleEl.textContent = 'Không có kết quả';
        textEl.textContent = 'Không tìm thấy ứng viên khớp bộ lọc / từ khoá hiện tại.';
      } else {
        titleEl.textContent = 'Chưa có ứng viên';
        textEl.textContent = 'Hồ sơ nộp qua form bên trái sẽ hiển thị tại đây.';
      }
    } else {
      emptyEl.hidden = true;
      var frag = document.createDocumentFragment();
      items.forEach(function (c) { frag.appendChild(renderCard(c)); });
      listEl.appendChild(frag);
    }
  }

  // ---- Cập nhật badge thống kê --------------------------------------------
  function renderStats() {
    var s = Store.stats().data;
    ['total', 'new', 'reviewing', 'accepted', 'rejected'].forEach(function (k) {
      var node = statsEl.querySelector('[data-stat="' + k + '"]');
      if (node) node.textContent = s[k];
    });
  }

  function syncStatPressed() {
    var current = filterSelect.value;
    var buttons = statsEl.querySelectorAll('.stat');
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === current ? 'true' : 'false');
    });
  }

  function refresh() {
    renderStats();
    renderList();
    syncStatPressed();
  }

  // ---- Handlers -----------------------------------------------------------
  function handleSubmit(e) {
    e.preventDefault();
    clearErrors();

    // Honeypot: ô ẩn "company_website". Người thật để trống; bot thường điền.
    // Nếu có giá trị -> âm thầm loại (giả vờ thành công, KHÔNG lưu, không báo lỗi).
    var hp = form.elements.company_website;
    if (hp && hp.value.trim() !== '') {
      form.reset();
      clearErrors();
      showToast('Đã lưu hồ sơ ứng viên.', 'success');
      return;
    }

    var data = {
      fullName: form.elements.fullName.value.trim(),
      position: form.elements.position.value.trim(),
      email: form.elements.email.value.trim(),
      cvUrl: form.elements.cvUrl.value.trim(),
      note: form.elements.note.value.trim()
    };

    // Validate client trước
    var clientErrors = validateClient(data);
    if (clientErrors) {
      Object.keys(clientErrors).forEach(function (f) { setFieldError(f, clientErrors[f]); });
      showToast('Vui lòng kiểm tra lại thông tin.', 'error');
      return;
    }

    submitBtn.disabled = true;
    var res = Store.create(data);
    submitBtn.disabled = false;

    if (!res.success) {
      var code = res.error.code;
      if (code === 'VALIDATION' && res.error.fields) {
        Object.keys(res.error.fields).forEach(function (f) {
          setFieldError(f, res.error.fields[f]);
        });
        showToast('Dữ liệu chưa hợp lệ.', 'error');
      } else if (code === 'CONFLICT') {
        setFieldError('email', (res.error.fields && res.error.fields.email) || 'Đã tồn tại');
        showToast('Email này đã ứng tuyển trước đó.', 'error');
      } else if (code === 'RATE_LIMIT') {
        showToast(res.error.message || 'Bạn thao tác quá nhanh, vui lòng thử lại sau.', 'error');
      } else {
        showToast(res.error.message || 'Có lỗi xảy ra, thử lại sau.', 'error');
      }
      return;
    }

    form.reset();
    clearErrors();
    refresh();
    showToast('Đã lưu hồ sơ ứng viên.', 'success');
  }

  function handleStatusChange(id, status, selectEl) {
    var res = Store.updateStatus(id, status);
    if (!res.success) {
      showToast(res.error.message || 'Không đổi được trạng thái.', 'error');
      // rollback dropdown về giá trị cũ
      var cur = Store.get(id);
      if (cur.success && selectEl) selectEl.value = cur.data.status;
      return;
    }
    refresh();
    showToast('Đã cập nhật trạng thái: ' + (STATUS_LABEL[status] || status) + '.', 'success');
  }

  function handleRemove(id, name) {
    var ok = window.confirm('Xoá ứng viên "' + name + '"? Hành động này không thể hoàn tác.');
    if (!ok) return;
    var res = Store.remove(id);
    if (!res.success) {
      showToast(res.error.message || 'Không xoá được ứng viên.', 'error');
      return;
    }
    refresh();
    showToast('Đã xoá ứng viên.', 'success');
  }

  // ---- Sự kiện toolbar ----------------------------------------------------
  function bindEvents() {
    form.addEventListener('submit', handleSubmit);
    searchInput.addEventListener('input', renderList);
    filterSelect.addEventListener('change', function () {
      renderList();
      syncStatPressed();
    });

    // Click badge thống kê -> đặt bộ lọc
    statsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.stat');
      if (!btn) return;
      filterSelect.value = btn.getAttribute('data-filter');
      renderList();
      syncStatPressed();
    });
  }

  // ---- Khởi động ----------------------------------------------------------
  if (!Store) {
    console.error('CandidateStore chưa được nạp. Kiểm tra store.js được nhúng trước app.js.');
    return;
  }
  bindEvents();
  refresh();
})();
