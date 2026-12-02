(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  function openLoginModal(onSuccess) {
    var UI = App.UI;
    var body =
      '<form id="login-form" novalidate>' +
        '<div class="form-group">' +
          '<label class="form-label">Email hoặc Tên đăng nhập <span class="req">*</span></label>' +
          '<input type="text" id="login-identifier" class="form-control" placeholder="VD: admin, nhanvien1, khachhang1"/>' +
          '<div class="field-error" id="err-identifier"></div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label">Mật khẩu <span class="req">*</span></label>' +
          '<input type="password" id="login-password" class="form-control" placeholder="Nhập mật khẩu (mặc định: 123456)"/>' +
          '<div class="field-error" id="err-matKhau"></div>' +
        '</div>' +
        '<div id="login-banner-error" class="field-error mb-3" style="display:none;padding:10px 12px;background:var(--danger-bg);border-radius:var(--radius-md);"></div>' +
        '<button type="submit" class="btn btn-primary" style="width:100%;">Đăng nhập</button>' +
      '</form>' +
      '<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">' +
        '<div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:8px;">TÀI KHOẢN DÙNG THỬ NHANH (Mật khẩu: 123456):</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-demo-acc="admin">Quản lý (Admin)</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-demo-acc="nhanvien1">Nhân viên</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-demo-acc="khachhang1">Khách hàng</button>' +
          '<button type="button" class="btn btn-outline-danger btn-sm" data-demo-acc="locked_user">TK Bị khóa</button>' +
        '</div>' +
      '</div>' +
      '<div class="text-center mt-3" style="font-size:13px;">Chưa có tài khoản? <a href="#" id="switch-to-register" class="text-accent fw-600">Đăng ký ngay</a></div>';

    var modal = UI.openModal('Đăng nhập hệ thống', body, { size: 'sm' });
    if (!modal) return;

    var form = modal.body.querySelector('#login-form');
    var idInput = modal.body.querySelector('#login-identifier');
    var passInput = modal.body.querySelector('#login-password');
    var errId = modal.body.querySelector('#err-identifier');
    var errPass = modal.body.querySelector('#err-matKhau');
    var banner = modal.body.querySelector('#login-banner-error');

    modal.body.querySelectorAll('[data-demo-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        idInput.value = btn.getAttribute('data-demo-acc');
        passInput.value = '123456';
        idInput.classList.remove('is-invalid');
        passInput.classList.remove('is-invalid');
        errId.textContent = '';
        errPass.textContent = '';
        banner.style.display = 'none';
      });
    });

    modal.body.querySelector('#switch-to-register').addEventListener('click', function (e) {
      e.preventDefault();
      modal.close();
      openRegisterModal();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      idInput.classList.remove('is-invalid');
      passInput.classList.remove('is-invalid');
      errId.textContent = '';
      errPass.textContent = '';
      banner.style.display = 'none';

      var res = App.Controllers.Auth.dangNhap(idInput.value, passInput.value);
      if (!res.ok) {
        if (res.missingFields) {
          if (res.missingFields.indexOf('identifier') !== -1) {
            idInput.classList.add('is-invalid');
            errId.textContent = 'Không được để trống trường này';
          }
          if (res.missingFields.indexOf('matKhau') !== -1) {
            passInput.classList.add('is-invalid');
            errPass.textContent = 'Không được để trống trường này';
          }
        }
        banner.textContent = res.message;
        banner.style.display = 'block';
        UI.toast(res.message, 'error');
        return;
      }

      modal.close();
      UI.toast(res.message, 'success');
      if (typeof onSuccess === 'function') {
        onSuccess(res);
      } else {
        App.Router.onAuthSuccess(res);
      }
    });
  }

  function openRegisterModal() {
    var UI = App.UI;
    var body =
      '<form id="register-form" novalidate>' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">Tên đăng nhập <span class="req">*</span></label>' +
            '<input type="text" id="reg-username" class="form-control" placeholder="VD: nguyenvana"/>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Họ và tên <span class="req">*</span></label>' +
            '<input type="text" id="reg-fullname" class="form-control" placeholder="Nguyễn Văn A"/>' +
          '</div>' +
        '</div>' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">Email <span class="req">*</span></label>' +
            '<input type="email" id="reg-email" class="form-control" placeholder="email@example.com"/>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Số điện thoại <span class="req">*</span></label>' +
            '<input type="text" id="reg-phone" class="form-control" placeholder="09xxxxxxxx"/>' +
          '</div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label">Địa chỉ</label>' +
          '<input type="text" id="reg-address" class="form-control" placeholder="Số nhà, đường, quận/huyện, thành phố"/>' +
        '</div>' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">Mật khẩu <span class="req">*</span></label>' +
            '<input type="password" id="reg-pass" class="form-control" placeholder="Tối thiểu 6 ký tự"/>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Xác nhận mật khẩu <span class="req">*</span></label>' +
            '<input type="password" id="reg-pass2" class="form-control" placeholder="Nhập lại mật khẩu"/>' +
          '</div>' +
        '</div>' +
        '<div id="reg-banner-error" class="field-error mb-3" style="display:none;padding:10px 12px;background:var(--danger-bg);border-radius:var(--radius-md);"></div>' +
        '<button type="submit" class="btn btn-primary" style="width:100%;">Đăng ký tài khoản</button>' +
      '</form>' +
      '<div class="text-center mt-3" style="font-size:13px;">Đã có tài khoản? <a href="#" id="switch-to-login" class="text-accent fw-600">Đăng nhập</a></div>';

    var modal = UI.openModal('Đăng ký tài khoản khách hàng', body);
    if (!modal) return;

    modal.body.querySelector('#switch-to-login').addEventListener('click', function (e) {
      e.preventDefault();
      modal.close();
      openLoginModal();
    });

    var form = modal.body.querySelector('#register-form');
    var banner = modal.body.querySelector('#reg-banner-error');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      banner.style.display = 'none';
      modal.body.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });

      var res = App.Controllers.Auth.dangKy({
        tenDangNhap: modal.body.querySelector('#reg-username').value,
        hoTen: modal.body.querySelector('#reg-fullname').value,
        email: modal.body.querySelector('#reg-email').value,
        soDienThoai: modal.body.querySelector('#reg-phone').value,
        diaChi: modal.body.querySelector('#reg-address').value,
        matKhau: modal.body.querySelector('#reg-pass').value,
        xacNhanMatKhau: modal.body.querySelector('#reg-pass2').value
      });

      if (!res.ok) {
        banner.textContent = res.message;
        banner.style.display = 'block';
        var map = {
          tenDangNhap: '#reg-username', hoTen: '#reg-fullname', email: '#reg-email',
          soDienThoai: '#reg-phone', matKhau: '#reg-pass', xacNhanMatKhau: '#reg-pass2'
        };
        (res.missingFields || []).forEach(function (f) {
          if (map[f]) modal.body.querySelector(map[f]).classList.add('is-invalid');
        });
        UI.toast(res.message, 'error');
        return;
      }

      modal.close();
      UI.toast(res.message, 'success');
      openLoginModal();
    });
  }

  function openProfileModal(user) {
    var UI = App.UI;
    var E = App.Enums;
    var body =
      '<div class="tab-bar">' +
        '<button type="button" class="tab-btn active" data-prof-tab="info">Thông tin cá nhân</button>' +
        '<button type="button" class="tab-btn" data-prof-tab="password">Đổi mật khẩu</button>' +
      '</div>' +
      '<div id="prof-tab-info">' +
        '<div class="mb-3"><span class="badge badge-accent">' + UI.escapeHtml(E.VAI_TRO_LABELS[user.vaiTro]) + '</span> <span class="text-muted">• Tên ĐN: <strong>' + UI.escapeHtml(user.tenDangNhap) + '</strong></span></div>' +
        '<form id="profile-info-form">' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label">Họ và tên *</label><input id="pf-hoten" class="form-control" value="' + UI.escapeHtml(user.hoTen) + '"/></div>' +
            '<div class="form-group"><label class="form-label">Số điện thoại *</label><input id="pf-sdt" class="form-control" value="' + UI.escapeHtml(user.soDienThoai) + '"/></div>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label">Email *</label><input id="pf-email" class="form-control" value="' + UI.escapeHtml(user.email) + '"/></div>' +
            '<div class="form-group"><label class="form-label">Ngày sinh</label><input type="date" id="pf-dob" class="form-control" value="' + UI.escapeHtml(user.ngaySinh || '') + '"/></div>' +
          '</div>' +
          '<div class="form-group"><label class="form-label">Địa chỉ giao hàng mặc định</label><input id="pf-diachi" class="form-control" value="' + UI.escapeHtml(user.diaChi || '') + '"/></div>' +
          '<button type="submit" class="btn btn-primary">Lưu thông tin</button>' +
        '</form>' +
      '</div>' +
      '<div id="prof-tab-password" style="display:none;">' +
        '<form id="profile-pass-form">' +
          '<div class="form-group"><label class="form-label">Mật khẩu hiện tại *</label><input type="password" id="pf-oldpass" class="form-control"/></div>' +
          '<div class="form-group"><label class="form-label">Mật khẩu mới *</label><input type="password" id="pf-newpass" class="form-control" placeholder="Tối thiểu 6 ký tự"/></div>' +
          '<div class="form-group"><label class="form-label">Nhập lại mật khẩu mới *</label><input type="password" id="pf-newpass2" class="form-control"/></div>' +
          '<button type="submit" class="btn btn-primary">Đổi mật khẩu</button>' +
        '</form>' +
      '</div>';

    var modal = UI.openModal('Quản lý thông tin cá nhân', body);
    if (!modal) return;

    modal.body.querySelectorAll('[data-prof-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        modal.body.querySelectorAll('[data-prof-tab]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var tab = btn.getAttribute('data-prof-tab');
        modal.body.querySelector('#prof-tab-info').style.display = tab === 'info' ? 'block' : 'none';
        modal.body.querySelector('#prof-tab-password').style.display = tab === 'password' ? 'block' : 'none';
      });
    });

    modal.body.querySelector('#profile-info-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var res = App.Controllers.Auth.capNhatThongTinCaNhan(user.id, {
        hoTen: modal.body.querySelector('#pf-hoten').value,
        soDienThoai: modal.body.querySelector('#pf-sdt').value,
        email: modal.body.querySelector('#pf-email').value,
        ngaySinh: modal.body.querySelector('#pf-dob').value,
        diaChi: modal.body.querySelector('#pf-diachi').value
      });
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
      App.Router.render();
    });

    modal.body.querySelector('#profile-pass-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var p1 = modal.body.querySelector('#pf-newpass').value;
      var p2 = modal.body.querySelector('#pf-newpass2').value;
      if (p1 !== p2) { UI.toast('Mật khẩu mới nhập lại không khớp.', 'error'); return; }
      var res = App.Controllers.Auth.doiMatKhau(user.id, modal.body.querySelector('#pf-oldpass').value, p1);
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
    });
  }

  App.AuthViews = {
    openLoginModal: openLoginModal,
    openRegisterModal: openRegisterModal,
    openProfileModal: openProfileModal
  };
})(window);
