(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  var AdminState = {
    attrTab: 'categories', // categories | colors | sizes
    custSearch: '',
    custStatusFilter: '',
    staffSearch: '',
    staffRoleFilter: '',
    reportTab: 'overview', // overview | revenue | products | customers
    reportFrom: new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10),
    reportTo: new Date().toISOString().slice(0, 10)
  };

  function renderCategories() {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var cats = App.Controllers.DanhMucThuocTinh.listDanhMuc();
    var colors = App.Controllers.DanhMucThuocTinh.listMauSac();
    var sizes = App.Controllers.DanhMucThuocTinh.listKichThuoc();

    var tabHtml =
      '<div class="dash-toolbar">' +
        '<div class="tab-bar" style="margin-bottom:0;">' +
          '<button type="button" class="tab-btn ' + (AdminState.attrTab === 'categories' ? 'active' : '') + '" data-attr-tab="categories">Danh mục sản phẩm (' + cats.length + ')</button>' +
          '<button type="button" class="tab-btn ' + (AdminState.attrTab === 'colors' ? 'active' : '') + '" data-attr-tab="colors">Màu sắc (' + colors.length + ')</button>' +
          '<button type="button" class="tab-btn ' + (AdminState.attrTab === 'sizes' ? 'active' : '') + '" data-attr-tab="sizes">Kích thước (' + sizes.length + ')</button>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="attr-btn-add">' + UI.Icons.plus + ' Thêm mới</button>' +
      '</div>';

    var bodyHtml = '';
    if (AdminState.attrTab === 'categories') {
      bodyHtml = '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Tên danh mục</th><th>Mô tả</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead><tbody>' +
        cats.map(function (c) {
          return '<tr><td>' + c.id + '</td><td><strong>' + esc(c.tenDanhMuc) + '</strong></td><td>' + esc(c.moTa) + '</td>' +
            '<td>' + (c.trangThai === 1 ? '<span class="badge badge-success">Hoạt động</span>' : '<span class="badge badge-muted">Ẩn</span>') + '</td>' +
            '<td class="text-right"><button type="button" class="btn btn-secondary btn-sm" data-cat-edit="' + c.id + '">' + UI.Icons.edit + '</button> ' +
            '<button type="button" class="btn btn-outline-danger btn-sm" data-cat-del="' + c.id + '">' + UI.Icons.trash + '</button></td></tr>';
        }).join('') +
      '</tbody></table></div></div>';
    } else if (AdminState.attrTab === 'colors') {
      bodyHtml = '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Màu hiển thị</th><th>Tên màu</th><th>Mã Hex</th><th class="text-right">Thao tác</th></tr></thead><tbody>' +
        colors.map(function (m) {
          return '<tr><td>' + m.id + '</td><td><span class="color-dot" style="width:22px;height:22px;background:' + esc(m.maMau) + ';"></span></td><td><strong>' + esc(m.tenMau) + '</strong></td><td class="font-mono">' + esc(m.maMau) + '</td>' +
            '<td class="text-right"><button type="button" class="btn btn-secondary btn-sm" data-col-edit="' + m.id + '">' + UI.Icons.edit + '</button> ' +
            '<button type="button" class="btn btn-outline-danger btn-sm" data-col-del="' + m.id + '">' + UI.Icons.trash + '</button></td></tr>';
        }).join('') +
      '</tbody></table></div></div>';
    } else {
      bodyHtml = '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Tên kích thước</th><th>Thứ tự hiển thị</th><th class="text-right">Thao tác</th></tr></thead><tbody>' +
        sizes.map(function (s) {
          return '<tr><td>' + s.id + '</td><td><strong>' + esc(s.tenKichThuoc) + '</strong></td><td>' + s.thuTuHienThi + '</td>' +
            '<td class="text-right"><button type="button" class="btn btn-secondary btn-sm" data-sz-edit="' + s.id + '">' + UI.Icons.edit + '</button> ' +
            '<button type="button" class="btn btn-outline-danger btn-sm" data-sz-del="' + s.id + '">' + UI.Icons.trash + '</button></td></tr>';
        }).join('') +
      '</tbody></table></div></div>';
    }

    return tabHtml + bodyHtml;
  }

  function renderCustomers(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var isAdmin = user.vaiTro === App.Enums.VAI_TRO.QUAN_LY;
    var list = App.Controllers.NguoiDung.listCustomers({
      keyword: AdminState.custSearch,
      trangThai: AdminState.custStatusFilter
    });

    return (
      '<div class="dash-toolbar">' +
        '<div class="dash-filters">' +
          '<input type="search" id="cust-search" class="form-control" style="width:250px;" placeholder="Tìm họ tên, SĐT, email..." value="' + esc(AdminState.custSearch) + '"/>' +
          '<select id="cust-filter-status" class="form-control" style="width:170px;">' +
            '<option value="">Tất cả trạng thái</option>' +
            '<option value="1" ' + (AdminState.custStatusFilter === '1' ? 'selected' : '') + '>Hoạt động</option>' +
            '<option value="0" ' + (AdminState.custStatusFilter === '0' ? 'selected' : '') + '>Bị khóa</option>' +
          '</select>' +
        '</div>' +
        (isAdmin ? '<button type="button" class="btn btn-primary" id="cust-btn-add">' + UI.Icons.plus + ' Thêm khách hàng</button>' : '') +
      '</div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Khách hàng</th><th>Liên hệ</th><th>Địa chỉ</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead>' +
        '<tbody>' +
          (list.length === 0
            ? '<tr><td colspan="5" class="empty-state">Không tìm thấy khách hàng phù hợp.</td></tr>'
            : list.map(function (c) {
                return '<tr>' +
                  '<td><strong>' + esc(c.hoTen) + '</strong><div class="text-muted font-mono" style="font-size:12px;">@' + esc(c.tenDangNhap) + '</div></td>' +
                  '<td><div>' + esc(c.soDienThoai) + '</div><small class="text-muted">' + esc(c.email) + '</small></td>' +
                  '<td>' + esc(c.diaChi || '—') + '</td>' +
                  '<td>' + (c.trangThai === 1 ? '<span class="badge badge-success">Hoạt động</span>' : '<span class="badge badge-danger">Đã khóa</span>') + '</td>' +
                  '<td class="text-right">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-user-detail="' + c.id + '">' + UI.Icons.eye + '</button> ' +
                    (isAdmin
                      ? '<button type="button" class="btn btn-secondary btn-sm" data-user-edit="' + c.id + '" data-user-kind="2">' + UI.Icons.edit + '</button> ' +
                        '<button type="button" class="btn btn-secondary btn-sm" data-user-lock="' + c.id + '">' + (c.trangThai === 1 ? UI.Icons.lock : UI.Icons.unlock) + '</button> ' +
                        '<button type="button" class="btn btn-outline-danger btn-sm" data-user-del="' + c.id + '">' + UI.Icons.trash + '</button>'
                      : '') +
                  '</td>' +
                '</tr>';
              }).join('')) +
        '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderStaff() {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var list = App.Controllers.NguoiDung.listStaff({
      keyword: AdminState.staffSearch,
      vaiTro: AdminState.staffRoleFilter
    });

    return (
      '<div class="dash-toolbar">' +
        '<div class="dash-filters">' +
          '<input type="search" id="stf-search" class="form-control" style="width:250px;" placeholder="Tìm mã NV, họ tên, email..." value="' + esc(AdminState.staffSearch) + '"/>' +
          '<select id="stf-filter-role" class="form-control" style="width:170px;">' +
            '<option value="">Tất cả vai trò</option>' +
            '<option value="0" ' + (AdminState.staffRoleFilter === '0' ? 'selected' : '') + '>Quản lý (Admin)</option>' +
            '<option value="1" ' + (AdminState.staffRoleFilter === '1' ? 'selected' : '') + '>Nhân viên</option>' +
          '</select>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="stf-btn-add">' + UI.Icons.plus + ' Thêm nhân viên mới</button>' +
      '</div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Mã NV / Họ tên</th><th>Email & SĐT</th><th>Bộ phận</th><th>Vai trò (Phân quyền)</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead>' +
        '<tbody>' +
          (list.length === 0
            ? '<tr><td colspan="6" class="empty-state">Không tìm thấy nhân viên phù hợp.</td></tr>'
            : list.map(function (s) {
                return '<tr>' +
                  '<td><strong>' + esc(s.hoTen) + '</strong><div class="text-muted font-mono" style="font-size:12px;">' + esc(s.maNhanVien || '') + ' • @' + esc(s.tenDangNhap) + '</div></td>' +
                  '<td><div>' + esc(s.email) + '</div><small class="text-muted">' + esc(s.soDienThoai) + '</small></td>' +
                  '<td>' + esc(s.boPhan || '—') + '</td>' +
                  '<td>' + (s.vaiTro === 0 ? '<span class="badge badge-accent">Quản lý (Admin)</span>' : '<span class="badge badge-info">Nhân viên</span>') + '</td>' +
                  '<td>' + (s.trangThai === 1 ? '<span class="badge badge-success">Hoạt động</span>' : '<span class="badge badge-danger">Đã khóa</span>') + '</td>' +
                  '<td class="text-right">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-user-edit="' + s.id + '" data-user-kind="1">' + UI.Icons.edit + ' Phân quyền</button> ' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-user-lock="' + s.id + '">' + (s.trangThai === 1 ? UI.Icons.lock : UI.Icons.unlock) + '</button> ' +
                    '<button type="button" class="btn btn-outline-danger btn-sm" data-user-del="' + s.id + '">' + UI.Icons.trash + '</button>' +
                  '</td>' +
                '</tr>';
              }).join('')) +
        '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderReports(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var res = App.Controllers.ThongKe.thongKe(user, AdminState.reportFrom, AdminState.reportTo);

    var toolbar =
      '<div class="dash-toolbar">' +
        '<div class="dash-filters">' +
          '<label class="fw-600">Từ:</label><input type="date" id="rep-from" class="form-control" style="width:155px;" value="' + esc(AdminState.reportFrom) + '"/>' +
          '<label class="fw-600">Đến:</label><input type="date" id="rep-to" class="form-control" style="width:155px;" value="' + esc(AdminState.reportTo) + '"/>' +
          '<button type="button" class="btn btn-primary btn-sm" id="rep-apply">Xem thống kê</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-rep-preset="7">7 ngày</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-rep-preset="30">30 ngày</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-rep-preset="90">90 ngày</button>' +
        '</div>' +
        '<div class="flex gap-2">' +
          '<button type="button" class="btn btn-success btn-sm" id="rep-export-excel">' + UI.Icons.download + ' Xuất Excel</button>' +
          '<button type="button" class="btn btn-dark btn-sm" id="rep-export-pdf">' + UI.Icons.print + ' Xuất PDF / In</button>' +
        '</div>' +
      '</div>';

    if (!res.ok) {
      return toolbar + '<div class="card empty-state"><p class="text-danger fw-600">' + esc(res.message) + '</p></div>';
    }
    if (res.empty) {
      return toolbar + '<div class="card empty-state"><p>' + esc(res.message) + '</p></div>';
    }

    var tq = res.tongQuan;
    var tabs =
      '<div class="tab-bar">' +
        '<button type="button" class="tab-btn ' + (AdminState.reportTab === 'overview' ? 'active' : '') + '" data-rep-tab="overview">Báo cáo tổng quan</button>' +
        '<button type="button" class="tab-btn ' + (AdminState.reportTab === 'revenue' ? 'active' : '') + '" data-rep-tab="revenue">Thống kê doanh thu</button>' +
        '<button type="button" class="tab-btn ' + (AdminState.reportTab === 'products' ? 'active' : '') + '" data-rep-tab="products">Thống kê sản phẩm</button>' +
        '<button type="button" class="tab-btn ' + (AdminState.reportTab === 'customers' ? 'active' : '') + '" data-rep-tab="customers">Thống kê khách hàng</button>' +
      '</div>';

    var body = '';
    if (AdminState.reportTab === 'overview') {
      body =
        '<div class="kpi-grid">' +
          '<div class="kpi-card"><div><div class="kpi-label">Doanh thu kỳ báo cáo</div><div class="kpi-value text-accent">' + UI.formatVND(tq.totalRevenue) + '</div><div class="kpi-sub">Chiết khấu KM: ' + UI.formatVND(tq.totalDiscount) + '</div></div></div>' +
          '<div class="kpi-card"><div><div class="kpi-label">Tổng số đơn hàng</div><div class="kpi-value">' + tq.totalOrders + '</div><div class="kpi-sub">Thành công: ' + tq.successfulOrders + ' • Thất bại: ' + tq.failedOrders + '</div></div></div>' +
          '<div class="kpi-card"><div><div class="kpi-label">Khách hàng hoạt động</div><div class="kpi-value">' + tq.activeCustomers + '</div><div class="kpi-sub">Tài khoản hợp lệ</div></div></div>' +
          '<div class="kpi-card"><div><div class="kpi-label">Tồn kho hiện tại</div><div class="kpi-value">' + tq.totalStock + '</div><div class="kpi-sub">Sắp hết: ' + tq.lowStockVariants.length + ' SKU</div></div></div>' +
        '</div>' +
        '<div class="chart-grid">' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Biểu đồ doanh thu theo ngày</h3></div><div class="card-body"><div class="chart-canvas-wrap"><canvas id="chart-revenue-bar"></canvas></div></div></div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Tỷ lệ trạng thái đơn hàng</h3></div><div class="card-body"><div class="chart-canvas-wrap"><canvas id="chart-status-donut"></canvas></div></div></div>' +
        '</div>';
    } else if (AdminState.reportTab === 'revenue') {
      var pm = res.doanhThu.paymentCounts;
      body =
        '<div class="form-row mb-4">' +
          '<div class="card card-body"><div class="kpi-label">Tiền mặt (COD / Tại quầy)</div><div class="kpi-value">' + UI.formatVND(pm[0].revenue) + '</div><div class="kpi-sub">' + pm[0].count + ' đơn hàng</div></div>' +
          '<div class="card card-body"><div class="kpi-label">QR Chuyển khoản (VNPay)</div><div class="kpi-value text-info">' + UI.formatVND(pm[1].revenue) + '</div><div class="kpi-sub">' + pm[1].count + ' đơn hàng</div></div>' +
        '</div>' +
        '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>Ngày</th><th>Số đơn hàng</th><th>Đơn thất bại/hủy</th><th class="text-right">Doanh thu</th></tr></thead><tbody>' +
          res.doanhThu.dailySeries.map(function (r) {
            return '<tr><td>' + UI.formatDate(r.date) + '</td><td>' + r.orders + '</td><td>' + r.failedOrders + '</td><td class="text-right fw-700 text-accent">' + UI.formatVND(r.revenue) + '</td></tr>';
          }).join('') +
        '</tbody></table></div></div>';
    } else if (AdminState.reportTab === 'products') {
      body =
        '<div class="card mb-4"><div class="card-header"><h3 class="card-title">Top sản phẩm bán chạy</h3></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Mã SP</th><th>Tên sản phẩm</th><th>Danh mục</th><th>SL đã bán</th><th class="text-right">Doanh thu ước tính</th></tr></thead><tbody>' +
          res.sanPham.topProducts.map(function (p) {
            return '<tr><td class="font-mono">' + esc(p.maSanPham) + '</td><td><strong>' + esc(p.tenSanPham) + '</strong></td><td>' + esc(p.danhMuc) + '</td><td>' + p.qtySold + '</td><td class="text-right fw-700">' + UI.formatVND(p.revenue) + '</td></tr>';
          }).join('') +
        '</tbody></table></div></div>' +
        '<div class="card"><div class="card-header"><h3 class="card-title">Thống kê theo danh mục</h3></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Danh mục</th><th>Số lượng bán</th><th class="text-right">Doanh thu</th></tr></thead><tbody>' +
          res.sanPham.categoryStats.map(function (c) {
            return '<tr><td><strong>' + esc(c.name) + '</strong></td><td>' + c.qty + '</td><td class="text-right fw-600">' + UI.formatVND(c.revenue) + '</td></tr>';
          }).join('') +
        '</tbody></table></div></div>';
    } else {
      body =
        '<div class="card"><div class="card-header"><h3 class="card-title">Khách hàng chi tiêu cao nhất</h3></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Họ tên</th><th>Số điện thoại</th><th>Số đơn hợp lệ</th><th class="text-right">Tổng chi tiêu</th></tr></thead><tbody>' +
          res.khachHang.topCustomers.map(function (c) {
            return '<tr><td><strong>' + esc(c.hoTen) + '</strong></td><td>' + esc(c.soDienThoai) + '</td><td>' + c.orders + '</td><td class="text-right fw-700 text-accent">' + UI.formatVND(c.totalSpend) + '</td></tr>';
          }).join('') +
        '</tbody></table></div></div>';
    }

    // Defer canvas chart draw after DOM mount
    if (AdminState.reportTab === 'overview') {
      setTimeout(function () {
        var c1 = document.getElementById('chart-revenue-bar');
        var c2 = document.getElementById('chart-status-donut');
        if (c1) {
          UI.Charts.drawBarChart(
            c1,
            res.doanhThu.dailySeries.map(function (d) { return d.date.slice(5); }),
            res.doanhThu.dailySeries.map(function (d) { return d.revenue; }),
            { isCurrency: true }
          );
        }
        if (c2) {
          UI.Charts.drawDonutChart(c2, [
            { label: 'Đã đặt', value: tq.statusCounts[0], color: '#1D4ED8' },
            { label: 'Đang chuẩn bị', value: tq.statusCounts[1], color: '#D97706' },
            { label: 'Đang giao', value: tq.statusCounts[2], color: '#7C3AED' },
            { label: 'Thành công', value: tq.statusCounts[3], color: '#15803D' },
            { label: 'Thất bại', value: tq.statusCounts[4], color: '#B91C1C' }
          ]);
        }
      }, 20);
    }

    return toolbar + tabs + body;
  }

  function openUserFormModal(admin, userId, defaultRole) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var existing = userId ? App.Store.findById('nguoiDungs', userId) : null;
    var u = existing || { tenDangNhap: '', hoTen: '', email: '', soDienThoai: '', diaChi: '', vaiTro: defaultRole, maNhanVien: '', boPhan: 'Bán hàng' };
    var isStaffForm = Number(u.vaiTro) !== App.Enums.VAI_TRO.KHACH_HANG;

    var body =
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Tên đăng nhập *</label><input id="uf-user" class="form-control" ' + (existing ? 'disabled' : '') + ' value="' + esc(u.tenDangNhap) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Họ và tên *</label><input id="uf-name" class="form-control" value="' + esc(u.hoTen) + '"/></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Email *</label><input id="uf-email" class="form-control" value="' + esc(u.email) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Số điện thoại *</label><input id="uf-phone" class="form-control" value="' + esc(u.soDienThoai) + '"/></div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">Địa chỉ</label><input id="uf-addr" class="form-control" value="' + esc(u.diaChi || '') + '"/></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Vai trò (Phân quyền)</label><select id="uf-role" class="form-control">' +
          '<option value="0" ' + (Number(u.vaiTro) === 0 ? 'selected' : '') + '>Quản lý (Admin)</option>' +
          '<option value="1" ' + (Number(u.vaiTro) === 1 ? 'selected' : '') + '>Nhân viên</option>' +
          '<option value="2" ' + (Number(u.vaiTro) === 2 ? 'selected' : '') + '>Khách hàng</option>' +
        '</select></div>' +
        '<div class="form-group"><label class="form-label">' + (existing ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu (mặc định: 123456)') + '</label><input type="password" id="uf-pass" class="form-control" placeholder="Tối thiểu 6 ký tự"/></div>' +
      '</div>' +
      (isStaffForm
        ? '<div class="form-row">' +
            '<div class="form-group"><label class="form-label">Mã nhân viên</label><input id="uf-manv" class="form-control" value="' + esc(u.maNhanVien || '') + '" placeholder="Tự sinh nếu để trống"/></div>' +
            '<div class="form-group"><label class="form-label">Bộ phận</label><input id="uf-bp" class="form-control" value="' + esc(u.boPhan || 'Bán hàng') + '"/></div>' +
          '</div>'
        : '');

    var footer = '<button type="button" class="btn btn-secondary" id="uf-cancel">Hủy</button><button type="button" class="btn btn-primary" id="uf-save">Lưu tài khoản</button>';
    var modal = UI.openModal(existing ? 'Cập nhật & Phân quyền tài khoản' : 'Tạo tài khoản mới', body, { footerHtml: footer });
    if (!modal) return;
    modal.footer.querySelector('#uf-cancel').addEventListener('click', modal.close);
    modal.footer.querySelector('#uf-save').addEventListener('click', function () {
      var data = {
        tenDangNhap: modal.body.querySelector('#uf-user').value,
        hoTen: modal.body.querySelector('#uf-name').value,
        email: modal.body.querySelector('#uf-email').value,
        soDienThoai: modal.body.querySelector('#uf-phone').value,
        diaChi: modal.body.querySelector('#uf-addr').value,
        vaiTro: Number(modal.body.querySelector('#uf-role').value),
        matKhau: modal.body.querySelector('#uf-pass').value,
        maNhanVien: modal.body.querySelector('#uf-manv') ? modal.body.querySelector('#uf-manv').value : undefined,
        boPhan: modal.body.querySelector('#uf-bp') ? modal.body.querySelector('#uf-bp').value : undefined
      };
      var res = existing
        ? App.Controllers.NguoiDung.capNhatNguoiDung(admin, existing.id, data)
        : App.Controllers.NguoiDung.themNguoiDung(admin, data);
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
      App.Router.render();
    });
  }

  function openUserDetailModal(userId) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var target = App.Store.findById('nguoiDungs', userId);
    if (!target) return;
    var orders = App.Controllers.DonHang.list(App.Models.createUserEntity(target), {});
    var totalSpend = orders.reduce(function (s, o) { return o.donHang.trangThaiMua !== 4 ? s + o.donHang.tongTien : s; }, 0);
    var body =
      '<div class="mb-3"><strong>' + esc(target.hoTen) + '</strong> (@' + esc(target.tenDangNhap) + ') • ' + esc(App.Enums.VAI_TRO_LABELS[target.vaiTro]) + '</div>' +
      '<div class="text-secondary mb-3">Email: ' + esc(target.email) + ' • SĐT: ' + esc(target.soDienThoai) + '<br/>Địa chỉ: ' + esc(target.diaChi || '—') + '</div>' +
      '<div class="mb-2 fw-700">Lịch sử đơn hàng (' + orders.length + ' đơn • Tổng chi tiêu: <span class="text-accent">' + UI.formatVND(totalSpend) + '</span>)</div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã ĐH</th><th>Ngày đặt</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>' +
        (orders.length === 0
          ? '<tr><td colspan="4" class="text-muted text-center">Chưa có đơn hàng nào.</td></tr>'
          : orders.map(function (o) {
              return '<tr><td class="font-mono">' + esc(o.donHang.maDonHang) + '</td><td>' + UI.formatDate(o.donHang.thoiGianDatHang) + '</td><td class="fw-600">' + UI.formatVND(o.donHang.tongTien) + '</td><td>' + UI.orderStatusBadge(o.donHang.trangThaiMua) + '</td></tr>';
            }).join('')) +
      '</tbody></table></div>';
    UI.openModal('Chi tiết tài khoản', body, { size: 'lg' });
  }

  function renderSection(section, user) {
    if (section === 'categories') return renderCategories();
    if (section === 'customers') return renderCustomers(user);
    if (section === 'staff') return renderStaff();
    if (section === 'reports') return renderReports(user);
    return '';
  }

  function bindEvents(rootEl, section, user) {
    var UI = App.UI;
    var q = function (sel) { return rootEl.querySelector(sel); };
    var qa = function (sel) { return rootEl.querySelectorAll(sel); };

    if (section === 'categories') {
      qa('[data-attr-tab]').forEach(function (b) {
        b.addEventListener('click', function () { AdminState.attrTab = b.getAttribute('data-attr-tab'); App.Router.render(); });
      });
      if (q('#attr-btn-add')) q('#attr-btn-add').addEventListener('click', function () { openAttrModal(user, AdminState.attrTab, 0); });
      qa('[data-cat-edit]').forEach(function (b) {
        b.addEventListener('click', function () { openAttrModal(user, 'categories', Number(b.getAttribute('data-cat-edit'))); });
      });
      qa('[data-col-edit]').forEach(function (b) {
        b.addEventListener('click', function () { openAttrModal(user, 'colors', Number(b.getAttribute('data-col-edit'))); });
      });
      qa('[data-sz-edit]').forEach(function (b) {
        b.addEventListener('click', function () { openAttrModal(user, 'sizes', Number(b.getAttribute('data-sz-edit'))); });
      });
      qa('[data-cat-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = Number(b.getAttribute('data-cat-del'));
          UI.confirm('Xóa danh mục', 'Bạn có chắc chắn muốn xóa danh mục này?', function () {
            var res = App.Controllers.DanhMucThuocTinh.xoaDanhMuc(user, id);
            UI.toast(res.message, res.ok ? 'success' : 'error');
            App.Router.render();
          }, 'Xóa', true);
        });
      });
      qa('[data-col-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = Number(b.getAttribute('data-col-del'));
          UI.confirm('Xóa màu sắc', 'Bạn có chắc chắn muốn xóa màu sắc này?', function () {
            var res = App.Controllers.DanhMucThuocTinh.xoaMauSac(user, id);
            UI.toast(res.message, res.ok ? 'success' : 'error');
            App.Router.render();
          }, 'Xóa', true);
        });
      });
      qa('[data-sz-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = Number(b.getAttribute('data-sz-del'));
          UI.confirm('Xóa kích thước', 'Bạn có chắc chắn muốn xóa kích thước này?', function () {
            var res = App.Controllers.DanhMucThuocTinh.xoaKichThuoc(user, id);
            UI.toast(res.message, res.ok ? 'success' : 'error');
            App.Router.render();
          }, 'Xóa', true);
        });
      });
    }

    if (section === 'customers' || section === 'staff') {
      if (q('#cust-search')) q('#cust-search').addEventListener('input', function (e) {
        AdminState.custSearch = e.target.value; App.Router.render();
        var i = document.getElementById('cust-search'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
      });
      if (q('#cust-filter-status')) q('#cust-filter-status').addEventListener('change', function (e) { AdminState.custStatusFilter = e.target.value; App.Router.render(); });
      if (q('#cust-btn-add')) q('#cust-btn-add').addEventListener('click', function () { openUserFormModal(user, 0, 2); });

      if (q('#stf-search')) q('#stf-search').addEventListener('input', function (e) {
        AdminState.staffSearch = e.target.value; App.Router.render();
        var i = document.getElementById('stf-search'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
      });
      if (q('#stf-filter-role')) q('#stf-filter-role').addEventListener('change', function (e) { AdminState.staffRoleFilter = e.target.value; App.Router.render(); });
      if (q('#stf-btn-add')) q('#stf-btn-add').addEventListener('click', function () { openUserFormModal(user, 0, 1); });

      qa('[data-user-detail]').forEach(function (b) {
        b.addEventListener('click', function () { openUserDetailModal(Number(b.getAttribute('data-user-detail'))); });
      });
      qa('[data-user-edit]').forEach(function (b) {
        b.addEventListener('click', function () { openUserFormModal(user, Number(b.getAttribute('data-user-edit')), Number(b.getAttribute('data-user-kind'))); });
      });
      qa('[data-user-lock]').forEach(function (b) {
        b.addEventListener('click', function () {
          var res = App.Controllers.NguoiDung.toggleKhoaTaiKhoan(user, Number(b.getAttribute('data-user-lock')));
          UI.toast(res.message, res.ok ? 'success' : 'error');
          App.Router.render();
        });
      });
      qa('[data-user-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = Number(b.getAttribute('data-user-del'));
          UI.confirm('Xóa tài khoản', 'Xác nhận xóa tài khoản này khỏi hệ thống?', function () {
            var res = App.Controllers.NguoiDung.xoaNguoiDung(user, uid);
            UI.toast(res.message, res.ok ? 'success' : 'error');
            App.Router.render();
          }, 'Xóa', true);
        });
      });
    }

    if (section === 'reports') {
      if (q('#rep-apply')) q('#rep-apply').addEventListener('click', function () {
        AdminState.reportFrom = q('#rep-from').value;
        AdminState.reportTo = q('#rep-to').value;
        App.Router.render();
      });
      qa('[data-rep-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          var days = Number(b.getAttribute('data-rep-preset'));
          AdminState.reportFrom = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
          AdminState.reportTo = new Date().toISOString().slice(0, 10);
          App.Router.render();
        });
      });
      qa('[data-rep-tab]').forEach(function (b) {
        b.addEventListener('click', function () { AdminState.reportTab = b.getAttribute('data-rep-tab'); App.Router.render(); });
      });

      function buildExportPayload() {
        var res = App.Controllers.ThongKe.thongKe(user, AdminState.reportFrom, AdminState.reportTo);
        if (!res.ok || res.empty) { UI.toast(res.message || 'Không có dữ liệu để xuất.', 'error'); return null; }
        var kpis = [
          { label: 'Tổng doanh thu', value: UI.formatVND(res.tongQuan.totalRevenue) },
          { label: 'Tổng đơn hàng', value: String(res.tongQuan.totalOrders) },
          { label: 'Đơn thành công', value: String(res.tongQuan.successfulOrders) },
          { label: 'Tổng tồn kho', value: String(res.tongQuan.totalStock) }
        ];
        if (AdminState.reportTab === 'products') {
          return {
            title: 'BÁO CÁO THỐNG KÊ SẢN PHẨM BÁN CHẠY',
            kpis: kpis,
            headers: ['Mã SP', 'Tên sản phẩm', 'Danh mục', 'SL đã bán', 'Doanh thu'],
            rows: res.sanPham.topProducts.map(function (p) { return [p.maSanPham, p.tenSanPham, p.danhMuc, p.qtySold, UI.formatVND(p.revenue)]; })
          };
        }
        if (AdminState.reportTab === 'customers') {
          return {
            title: 'BÁO CÁO THỐNG KÊ KHÁCH HÀNG',
            kpis: kpis,
            headers: ['Khách hàng', 'Số điện thoại', 'Số đơn hợp lệ', 'Tổng chi tiêu'],
            rows: res.khachHang.topCustomers.map(function (c) { return [c.hoTen, c.soDienThoai, c.orders, UI.formatVND(c.totalSpend)]; })
          };
        }
        return {
          title: 'BÁO CÁO DOANH THU BÁN HÀNG',
          kpis: kpis,
          headers: ['Ngày', 'Tổng đơn', 'Đơn thất bại', 'Doanh thu'],
          rows: res.doanhThu.dailySeries.map(function (d) { return [UI.formatDate(d.date), d.orders, d.failedOrders, UI.formatVND(d.revenue)]; })
        };
      }

      if (q('#rep-export-excel')) q('#rep-export-excel').addEventListener('click', function () {
        var p = buildExportPayload();
        if (!p) return;
        App.Exporter.exportExcel(p.title, p.headers, p.rows, 'bao-cao-n11-' + AdminState.reportTab);
        UI.toast('Đã xuất file Excel (.xls) thành công.', 'success');
      });
      if (q('#rep-export-pdf')) q('#rep-export-pdf').addEventListener('click', function () {
        var p = buildExportPayload();
        if (!p) return;
        App.Exporter.exportPDF(p.title, AdminState.reportFrom + ' → ' + AdminState.reportTo, p.kpis, p.headers, p.rows);
      });
    }
  }

  function openAttrModal(user, tab, id) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var body = '';
    var title = '';
    if (tab === 'categories') {
      var c = id ? App.Store.findById('danhMucs', id) : { tenDanhMuc: '', moTa: '' };
      title = id ? 'Cập nhật danh mục' : 'Thêm danh mục mới';
      body = '<div class="form-group"><label class="form-label">Tên danh mục *</label><input id="at-name" class="form-control" value="' + esc(c.tenDanhMuc) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Mô tả</label><textarea id="at-desc" class="form-control" rows="2">' + esc(c.moTa) + '</textarea></div>';
    } else if (tab === 'colors') {
      var m = id ? App.Store.findById('mauSacs', id) : { tenMau: '', maMau: '#1E3A5F' };
      title = id ? 'Cập nhật màu sắc' : 'Thêm màu sắc mới';
      body = '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Tên màu *</label><input id="at-name" class="form-control" value="' + esc(m.tenMau) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Chọn màu (Hex) *</label><input type="color" id="at-hex" class="form-control" style="height:40px;padding:4px;" value="' + esc(m.maMau) + '"/></div>' +
      '</div>';
    } else {
      var s = id ? App.Store.findById('kichThuocs', id) : { tenKichThuoc: '', thuTuHienThi: 7 };
      title = id ? 'Cập nhật kích thước' : 'Thêm kích thước mới';
      body = '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Tên kích thước *</label><input id="at-name" class="form-control" value="' + esc(s.tenKichThuoc) + '" placeholder="VD: 3XL"/></div>' +
        '<div class="form-group"><label class="form-label">Thứ tự hiển thị</label><input type="number" id="at-order" class="form-control" value="' + esc(s.thuTuHienThi) + '"/></div>' +
      '</div>';
    }

    var footer = '<button type="button" class="btn btn-secondary" id="at-cancel">Hủy</button><button type="button" class="btn btn-primary" id="at-save">Lưu</button>';
    var modal = UI.openModal(title, body, { size: 'sm', footerHtml: footer });
    if (!modal) return;
    modal.footer.querySelector('#at-cancel').addEventListener('click', modal.close);
    modal.footer.querySelector('#at-save').addEventListener('click', function () {
      var res;
      if (tab === 'categories') {
        var d1 = { tenDanhMuc: modal.body.querySelector('#at-name').value, moTa: modal.body.querySelector('#at-desc').value };
        res = id ? App.Controllers.DanhMucThuocTinh.capNhatDanhMuc(user, id, d1) : App.Controllers.DanhMucThuocTinh.themDanhMuc(user, d1);
      } else if (tab === 'colors') {
        var d2 = { tenMau: modal.body.querySelector('#at-name').value, maMau: modal.body.querySelector('#at-hex').value };
        res = id ? App.Controllers.DanhMucThuocTinh.capNhatMauSac(user, id, d2) : App.Controllers.DanhMucThuocTinh.themMauSac(user, d2);
      } else {
        var d3 = { tenKichThuoc: modal.body.querySelector('#at-name').value, thuTuHienThi: modal.body.querySelector('#at-order').value };
        res = id ? App.Controllers.DanhMucThuocTinh.capNhatKichThuoc(user, id, d3) : App.Controllers.DanhMucThuocTinh.themKichThuoc(user, d3);
      }
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
      App.Router.render();
    });
  }

  App.AdminViews = {
    renderSection: renderSection,
    bindEvents: bindEvents,
    state: AdminState
  };
})(window);
