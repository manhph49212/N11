(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  var DashState = {
    section: 'overview', // overview | pos | orders | products | promotions | categories | customers | staff | reports
    posSearch: '',
    posCart: [], // [{ bienTheSanPhamId, soLuong }]
    posCustomerId: '',
    posPromoCode: '',
    posPaymentMethod: 0,
    orderSearch: '',
    orderStatusFilter: '',
    orderPayFilter: '',
    productSearch: '',
    productCatFilter: '',
    promoSearch: ''
  };

  function getMenuItems(user) {
    var UI = App.UI;
    var isAdmin = user.vaiTro === App.Enums.VAI_TRO.QUAN_LY;
    var items = [
      { id: 'overview', label: 'Tổng quan', icon: UI.Icons.dashboard, section: 'NGHIỆP VỤ BÁN HÀNG' },
      { id: 'pos', label: 'Lập đơn tại quầy (POS)', icon: UI.Icons.receipt },
      { id: 'orders', label: 'Quản lý đơn hàng', icon: UI.Icons.truck },
      { id: 'products', label: 'Sản phẩm & Tồn kho', icon: UI.Icons.box },
      { id: 'promotions', label: 'Quản lý khuyến mãi', icon: UI.Icons.percent },
      { id: 'customers', label: isAdmin ? 'Quản lý khách hàng' : 'Tra cứu khách hàng', icon: UI.Icons.users, section: isAdmin ? 'QUẢN TRỊ HỆ THỐNG' : 'TRA CỨU' }
    ];
    if (isAdmin) {
      items.push({ id: 'categories', label: 'Danh mục & Thuộc tính', icon: UI.Icons.tag });
      items.push({ id: 'staff', label: 'Nhân viên & Phân quyền', icon: UI.Icons.shield });
      items.push({ id: 'reports', label: 'Thống kê & Báo cáo', icon: UI.Icons.chart });
    }
    return items;
  }

  function renderOverview(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var db = App.Store.getState();
    var allOrders = App.Controllers.DonHang.list(user, {});
    var totalRev = 0;
    var pendingCount = 0;
    allOrders.forEach(function (od) {
      if (od.donHang.trangThaiMua !== 4) totalRev += od.donHang.tongTien;
      if (od.donHang.trangThaiMua <= 2) pendingCount++;
    });

    var lowStock = [];
    var totalStock = 0;
    db.bienTheSanPhams.forEach(function (v) {
      if (v.trangThai === 1) {
        totalStock += Number(v.soLuongTon);
        if (Number(v.soLuongTon) <= 5) {
          var info = App.Store.getVariantFullInfo(v.id);
          if (info) lowStock.push(info);
        }
      }
    });

    var activeProducts = db.sanPhams.filter(function (s) { return s.trangThai === 1; }).length;

    return (
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div><div class="kpi-label">Tổng doanh thu (hợp lệ)</div><div class="kpi-value text-accent">' + UI.formatVND(totalRev) + '</div><div class="kpi-sub">' + allOrders.length + ' đơn hàng trong hệ thống</div></div><div class="kpi-icon" style="background:var(--accent-soft);color:var(--accent);">' + UI.Icons.chart + '</div></div>' +
        '<div class="kpi-card"><div><div class="kpi-label">Đơn hàng cần xử lý</div><div class="kpi-value">' + pendingCount + '</div><div class="kpi-sub">Đã đặt / Chuẩn bị / Đang giao</div></div><div class="kpi-icon" style="background:var(--info-bg);color:var(--info);">' + UI.Icons.truck + '</div></div>' +
        '<div class="kpi-card"><div><div class="kpi-label">Sản phẩm đang bán</div><div class="kpi-value">' + activeProducts + '</div><div class="kpi-sub">Tổng tồn kho: ' + totalStock + ' SP</div></div><div class="kpi-icon" style="background:var(--success-bg);color:var(--success);">' + UI.Icons.box + '</div></div>' +
        '<div class="kpi-card"><div><div class="kpi-label">Cảnh báo sắp hết hàng</div><div class="kpi-value text-danger">' + lowStock.length + '</div><div class="kpi-sub">Biến thể có tồn kho ≤ 5</div></div><div class="kpi-icon" style="background:var(--danger-bg);color:var(--danger);">' + UI.Icons.tag + '</div></div>' +
      '</div>' +
      '<div class="chart-grid">' +
        '<div class="card">' +
          '<div class="card-header"><h3 class="card-title">Đơn hàng gần đây</h3><button type="button" class="btn btn-ghost btn-sm" data-nav-go="orders">Xem tất cả →</button></div>' +
          '<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã ĐH</th><th>Khách hàng</th><th>Tổng tiền</th><th>Thanh toán</th><th>Trạng thái</th></tr></thead><tbody>' +
            allOrders.slice(0, 6).map(function (od) {
              var d = od.donHang;
              return '<tr><td><strong class="font-mono">' + esc(d.maDonHang) + '</strong></td>' +
                '<td>' + esc(d.tenNguoiNhan) + '</td>' +
                '<td class="fw-600">' + UI.formatVND(d.tongTien) + '</td>' +
                '<td>' + UI.paymentStatusBadge(d.trangThaiThanhToan) + '</td>' +
                '<td>' + UI.orderStatusBadge(d.trangThaiMua) + '</td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-header"><h3 class="card-title">Cảnh báo tồn kho thấp (≤ 5)</h3><button type="button" class="btn btn-ghost btn-sm" data-nav-go="products">Nhập kho →</button></div>' +
          '<div class="card-body">' +
            (lowStock.length === 0
              ? '<div class="text-muted">Tất cả biến thể đều đủ tồn kho.</div>'
              : lowStock.map(function (v) {
                  return '<div class="flex justify-between items-center mb-3" style="padding-bottom:10px;border-bottom:1px solid var(--border);">' +
                    '<div><div class="fw-600" style="font-size:13px;">' + esc(v.sanPham.tenSanPham) + '</div>' +
                    '<div class="text-muted" style="font-size:12px;">' + esc(v.variant.maSku) + ' • ' + esc(v.mauSac.tenMau) + ' / ' + esc(v.kichThuoc.tenKichThuoc) + '</div></div>' +
                    '<span class="badge badge-danger">Còn ' + v.variant.soLuongTon + '</span>' +
                  '</div>';
                }).join('')) +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPOS(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var db = App.Store.getState();
    var kw = DashState.posSearch.trim().toLowerCase();

    var variantList = [];
    db.bienTheSanPhams.forEach(function (v) {
      if (v.trangThai !== 1) return;
      var info = App.Store.getVariantFullInfo(v.id);
      if (!info || !info.sanPham || info.sanPham.trangThai !== 1) return;
      if (kw) {
        var m = info.sanPham.tenSanPham.toLowerCase().indexOf(kw) !== -1 ||
          info.sanPham.maSanPham.toLowerCase().indexOf(kw) !== -1 ||
          info.variant.maSku.toLowerCase().indexOf(kw) !== -1;
        if (!m) return;
      }
      variantList.push(info);
    });

    var customers = App.Controllers.NguoiDung.listCustomers({});
    var tamTinh = 0;
    var cartRows = DashState.posCart.map(function (item) {
      var info = App.Store.getVariantFullInfo(item.bienTheSanPhamId);
      if (!info) return '';
      var tt = info.giaHienTai * item.soLuong;
      tamTinh += tt;
      return (
        '<div class="flex justify-between items-center mb-2" style="padding-bottom:8px;border-bottom:1px solid var(--border);gap:8px;">' +
          '<div style="flex:1;min-width:0;">' +
            '<div class="fw-600" style="font-size:13px;">' + esc(info.sanPham.tenSanPham) + '</div>' +
            '<div class="text-muted" style="font-size:11.5px;">' + esc(info.variant.maSku) + ' • ' + esc(info.mauSac.tenMau) + '/' + esc(info.kichThuoc.tenKichThuoc) + ' • ' + UI.formatVND(info.giaHienTai) + '</div>' +
          '</div>' +
          '<div class="qty-stepper">' +
            '<button type="button" data-pos-dec="' + item.bienTheSanPhamId + '">−</button>' +
            '<input type="number" readonly value="' + item.soLuong + '" style="width:38px;"/>' +
            '<button type="button" data-pos-inc="' + item.bienTheSanPhamId + '">+</button>' +
          '</div>' +
          '<div class="fw-600" style="min-width:85px;text-align:right;">' + UI.formatVND(tt) + '</div>' +
          '<button type="button" class="btn btn-ghost btn-sm text-danger" data-pos-del="' + item.bienTheSanPhamId + '">' + UI.Icons.x + '</button>' +
        '</div>'
      );
    }).join('');

    var discount = 0;
    if (DashState.posPromoCode) {
      var kmRes = App.Controllers.KhuyenMai.kiemTraVaApDung(DashState.posPromoCode, tamTinh);
      if (kmRes.ok) discount = kmRes.giamGia;
    }
    var tong = Math.max(0, tamTinh - discount);

    return (
      '<div class="pos-layout">' +
        '<div class="card">' +
          '<div class="card-header">' +
            '<h3 class="card-title">Tra cứu sản phẩm / Biến thể</h3>' +
            '<input type="search" id="pos-search" class="form-control" style="max-width:280px;" placeholder="Tìm tên SP, mã SP, SKU..." value="' + esc(DashState.posSearch) + '"/>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="pos-product-grid">' +
              variantList.slice(0, 30).map(function (info) {
                return (
                  '<div class="pos-variant-card">' +
                    '<div class="flex gap-2 items-center">' +
                      '<img src="' + esc(info.image) + '" style="width:46px;height:46px;border-radius:6px;object-fit:cover;border:1px solid var(--border);"/>' +
                      '<div style="min-width:0;flex:1;">' +
                        '<div class="fw-600" style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(info.sanPham.tenSanPham) + '</div>' +
                        '<div class="text-muted" style="font-size:11.5px;">' + esc(info.variant.maSku) + ' • ' + esc(info.mauSac.tenMau) + ' / ' + esc(info.kichThuoc.tenKichThuoc) + '</div>' +
                      '</div>' +
                    '</div>' +
                    '<div class="flex justify-between items-center">' +
                      '<div><strong class="text-accent">' + UI.formatVND(info.giaHienTai) + '</strong> <span class="text-muted" style="font-size:11.5px;">(Tồn: ' + info.variant.soLuongTon + ')</span></div>' +
                      '<button type="button" class="btn btn-primary btn-sm" ' + (info.variant.soLuongTon <= 0 ? 'disabled' : '') + ' data-pos-add="' + info.variant.id + '">+ Thêm</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-header"><h3 class="card-title">Hóa đơn bán hàng tại quầy</h3>' +
            (DashState.posCart.length ? '<button type="button" class="btn btn-ghost btn-sm text-danger" id="pos-clear">Làm mới</button>' : '') +
          '</div>' +
          '<div class="card-body">' +
            '<div class="form-group">' +
              '<label class="form-label">Chọn khách hàng</label>' +
              '<select id="pos-customer" class="form-control">' +
                '<option value="">-- Khách lẻ mua tại quầy --</option>' +
                customers.map(function (c) {
                  return '<option value="' + c.id + '" ' + (String(DashState.posCustomerId) === String(c.id) ? 'selected' : '') + '>' + esc(c.hoTen) + ' (' + esc(c.soDienThoai) + ')</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Tên khách hàng *</label><input id="pos-name" class="form-control" placeholder="Khách lẻ" value="Khách mua tại quầy"/></div>' +
              '<div class="form-group"><label class="form-label">Số điện thoại *</label><input id="pos-phone" class="form-control" value="0900000000"/></div>' +
            '</div>' +
            '<div style="max-height:230px;overflow-y:auto;margin-bottom:12px;">' +
              (cartRows || '<div class="empty-state" style="padding:24px;">Chưa có sản phẩm nào trong phiếu bán hàng.</div>') +
            '</div>' +
            '<div class="flex gap-2 mb-3">' +
              '<input id="pos-promo" class="form-control" placeholder="Mã khuyến mãi (VD: SALE10)" value="' + esc(DashState.posPromoCode) + '"/>' +
              '<button type="button" class="btn btn-secondary" id="pos-apply-promo">Áp dụng</button>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label">Phương thức thanh toán</label>' +
              '<select id="pos-payment" class="form-control">' +
                '<option value="0" ' + (DashState.posPaymentMethod === 0 ? 'selected' : '') + '>Tiền mặt tại quầy</option>' +
                '<option value="1" ' + (DashState.posPaymentMethod === 1 ? 'selected' : '') + '>QR chuyển khoản</option>' +
              '</select>' +
            '</div>' +
            '<div style="border-top:1px solid var(--border);padding-top:10px;">' +
              '<div class="flex justify-between mb-2"><span>Tạm tính:</span><span>' + UI.formatVND(tamTinh) + '</span></div>' +
              '<div class="flex justify-between mb-2"><span>Giảm giá:</span><span class="text-success">-' + UI.formatVND(discount) + '</span></div>' +
              '<div class="flex justify-between mb-3" style="font-size:18px;font-weight:800;"><span>Tổng thu:</span><span class="text-accent">' + UI.formatVND(tong) + '</span></div>' +
              '<button type="button" class="btn btn-primary btn-lg" style="width:100%;" id="pos-submit">' + UI.Icons.check + ' Hoàn tất lập đơn & In hóa đơn</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderOrders(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var orders = App.Controllers.DonHang.list(user, {
      keyword: DashState.orderSearch,
      trangThaiMua: DashState.orderStatusFilter,
      trangThaiThanhToan: DashState.orderPayFilter
    });

    return (
      '<div class="dash-toolbar">' +
        '<div class="dash-filters">' +
          '<input type="search" id="ord-search" class="form-control" style="width:240px;" placeholder="Tìm mã ĐH, tên, SĐT..." value="' + esc(DashState.orderSearch) + '"/>' +
          '<select id="ord-filter-status" class="form-control" style="width:185px;">' +
            '<option value="">Tất cả trạng thái đơn</option>' +
            '<option value="0" ' + (DashState.orderStatusFilter === '0' ? 'selected' : '') + '>Đã đặt</option>' +
            '<option value="1" ' + (DashState.orderStatusFilter === '1' ? 'selected' : '') + '>Đang chuẩn bị</option>' +
            '<option value="2" ' + (DashState.orderStatusFilter === '2' ? 'selected' : '') + '>Đang giao hàng</option>' +
            '<option value="3" ' + (DashState.orderStatusFilter === '3' ? 'selected' : '') + '>Giao thành công</option>' +
            '<option value="4" ' + (DashState.orderStatusFilter === '4' ? 'selected' : '') + '>Giao thất bại</option>' +
          '</select>' +
          '<select id="ord-filter-pay" class="form-control" style="width:175px;">' +
            '<option value="">Tất cả thanh toán</option>' +
            '<option value="0" ' + (DashState.orderPayFilter === '0' ? 'selected' : '') + '>Chưa thanh toán</option>' +
            '<option value="1" ' + (DashState.orderPayFilter === '1' ? 'selected' : '') + '>Đã thanh toán</option>' +
          '</select>' +
        '</div>' +
        '<span class="text-muted fw-600">Tìm thấy ' + orders.length + ' đơn hàng</span>' +
      '</div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Mã ĐH</th><th>Người nhận</th><th>Thời gian đặt</th><th>Kênh</th><th>Thanh toán</th><th>Tổng tiền</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead>' +
        '<tbody>' +
          (orders.length === 0
            ? '<tr><td colspan="8" class="empty-state">Không tìm thấy đơn hàng.</td></tr>'
            : orders.map(function (od) {
                var d = od.donHang;
                return '<tr>' +
                  '<td><strong class="font-mono">' + esc(d.maDonHang) + '</strong></td>' +
                  '<td><div>' + esc(d.tenNguoiNhan) + '</div><small class="text-muted">' + esc(d.soDienThoaiNguoiNhan) + '</small></td>' +
                  '<td>' + UI.formatDateTime(d.thoiGianDatHang) + '</td>' +
                  '<td><span class="badge badge-muted">' + esc(d.loaiDon) + '</span></td>' +
                  '<td><div>' + UI.paymentStatusBadge(d.trangThaiThanhToan) + '</div><small class="text-muted">' + esc(App.Enums.PHUONG_THUC_THANH_TOAN_LABELS[d.phuongThucThanhToan]) + '</small></td>' +
                  '<td class="fw-700 text-accent">' + UI.formatVND(d.tongTien) + '</td>' +
                  '<td>' + UI.orderStatusBadge(d.trangThaiMua) + '</td>' +
                  '<td class="text-right">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-ord-detail="' + d.id + '">' + UI.Icons.eye + ' Xử lý</button> ' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-ord-print="' + d.id + '" title="In hóa đơn">' + UI.Icons.print + '</button>' +
                  '</td>' +
                '</tr>';
              }).join('')) +
        '</tbody>' +
      '</table></div></div>'
    );
  }

  function openOrderDetailModal(user, orderId) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var E = App.Enums;
    var od = App.Controllers.DonHang.getDetail(user, orderId);
    if (!od) return;
    var d = od.donHang;
    var validNext = App.Controllers.DonHang.getValidNextStatuses(d.trangThaiMua);

    var quickBtns = validNext.map(function (st) {
      var cls = st === 4 ? 'btn-outline-danger' : 'btn-primary';
      var label = st === 1 ? 'Tiếp nhận & Chuẩn bị hàng' : (st === 2 ? (d.trangThaiMua === 4 ? 'Giao lại đơn hàng' : 'Chuyển Đang giao hàng') : (st === 3 ? 'Xác nhận Giao thành công' : 'Đánh dấu Thất bại / Hủy đơn'));
      return '<button type="button" class="btn ' + cls + ' btn-sm" data-ord-next="' + st + '">' + label + '</button>';
    }).join('');

    var body =
      '<div class="flex justify-between items-center flex-wrap gap-2 mb-3">' +
        '<div class="flex items-center gap-2">' + UI.orderStatusBadge(d.trangThaiMua) + UI.paymentStatusBadge(d.trangThaiThanhToan) + '<span class="badge badge-muted">' + esc(d.loaiDon) + '</span></div>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="ord-modal-print">' + UI.Icons.print + ' In hóa đơn</button>' +
      '</div>' +
      '<div class="form-row mb-3" style="background:var(--bg-page);padding:12px;border-radius:var(--radius-md);border:1px solid var(--border);">' +
        '<div><div><strong>Người nhận:</strong> ' + esc(d.tenNguoiNhan) + '</div><div><strong>SĐT:</strong> ' + esc(d.soDienThoaiNguoiNhan) + '</div><div><strong>Địa chỉ:</strong> ' + esc(d.diaChiGiaoHang) + '</div></div>' +
        '<div><div><strong>Thời gian đặt:</strong> ' + UI.formatDateTime(d.thoiGianDatHang) + '</div><div><strong>Thanh toán:</strong> ' + esc(E.PHUONG_THUC_THANH_TOAN_LABELS[d.phuongThucThanhToan]) + '</div><div><strong>Ghi chú:</strong> ' + esc(d.ghiChu || '—') + '</div></div>' +
      '</div>' +
      '<div class="table-wrap mb-3"><table class="data-table"><thead><tr><th>Sản phẩm</th><th>SKU / Phân loại</th><th>SL</th><th class="text-right">Đơn giá</th><th class="text-right">Thành tiền</th></tr></thead><tbody>' +
        od.items.map(function (it) {
          var v = it.variantInfo;
          return '<tr><td><strong>' + esc(v && v.sanPham ? v.sanPham.tenSanPham : '') + '</strong></td>' +
            '<td><span class="font-mono">' + esc(v ? v.variant.maSku : '') + '</span> • ' + esc(v ? ((v.mauSac ? v.mauSac.tenMau : '') + '/' + (v.kichThuoc ? v.kichThuoc.tenKichThuoc : '')) : '') + '</td>' +
            '<td>' + it.chiTiet.soLuong + '</td>' +
            '<td class="text-right">' + UI.formatVND(it.chiTiet.donGia) + '</td>' +
            '<td class="text-right fw-600">' + UI.formatVND(it.chiTiet.thanhTien) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<div class="text-right mb-4">Tạm tính: ' + UI.formatVND(d.tamTinh) + ' • Giảm giá: -' + UI.formatVND(d.tienGiam) + ' • <strong class="text-accent" style="font-size:16px;">Tổng: ' + UI.formatVND(d.tongTien) + '</strong></div>' +
      '<div style="border-top:1px solid var(--border);padding-top:14px;">' +
        '<div class="fw-700 mb-2">Cập nhật trạng thái xử lý (Theo Biểu đồ trạng thái 2.3.1)</div>' +
        '<div class="flex gap-2 flex-wrap mb-3">' + (quickBtns || '<span class="text-muted">Đơn hàng đã hoàn tất quy trình.</span>') + '</div>' +
        '<div class="flex items-center gap-2">' +
          '<select id="ord-manual-status" class="form-control" style="max-width:240px;">' +
            Object.keys(E.TRANG_THAI_MUA_LABELS).map(function (k) {
              return '<option value="' + k + '" ' + (Number(k) === d.trangThaiMua ? 'selected' : '') + '>' + esc(E.TRANG_THAI_MUA_LABELS[k]) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="btn btn-dark btn-sm" id="ord-manual-save">Cập nhật trạng thái</button>' +
        '</div>' +
      '</div>' +
      '<div style="border-top:1px solid var(--border);padding-top:14px;margin-top:14px;">' +
        '<div class="fw-700 mb-2">Lịch sử xử lý</div>' +
        (d.statusHistory || []).map(function (h) {
          return '<div style="font-size:12.5px;margin-bottom:4px;">• <span class="text-muted">' + UI.formatDateTime(h.time) + '</span> — <strong>' + esc(h.byUserName) + '</strong>: ' + esc(h.note) + '</div>';
        }).join('') +
      '</div>';

    var modal = UI.openModal('Chi tiết đơn hàng ' + d.maDonHang, body, { size: 'lg' });
    if (!modal) return;

    function updateStatus(nextSt) {
      var res = App.Controllers.DonHang.capNhatTrangThai(user, d.id, nextSt);
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
      App.Router.render();
      openOrderDetailModal(user, d.id);
    }

    modal.body.querySelector('#ord-modal-print').addEventListener('click', function () { App.Exporter.printInvoice(od); });
    modal.body.querySelectorAll('[data-ord-next]').forEach(function (btn) {
      btn.addEventListener('click', function () { updateStatus(Number(btn.getAttribute('data-ord-next'))); });
    });
    modal.body.querySelector('#ord-manual-save').addEventListener('click', function () {
      updateStatus(Number(modal.body.querySelector('#ord-manual-status').value));
    });
  }

  function renderProducts(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var isAdmin = user.vaiTro === App.Enums.VAI_TRO.QUAN_LY;
    var cats = App.Controllers.DanhMucThuocTinh.listDanhMuc();
    var products = App.Controllers.SanPham.searchAndFilter({
      keyword: DashState.productSearch,
      danhMucId: DashState.productCatFilter,
      includeInactive: true
    });

    return (
      '<div class="dash-toolbar">' +
        '<div class="dash-filters">' +
          '<input type="search" id="prod-search" class="form-control" style="width:240px;" placeholder="Tìm tên SP, mã SP, SKU..." value="' + esc(DashState.productSearch) + '"/>' +
          '<select id="prod-filter-cat" class="form-control" style="width:200px;">' +
            '<option value="">Tất cả danh mục</option>' +
            cats.map(function (c) {
              return '<option value="' + c.id + '" ' + (String(DashState.productCatFilter) === String(c.id) ? 'selected' : '') + '>' + esc(c.tenDanhMuc) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="prod-btn-add">' + UI.Icons.plus + ' Thêm sản phẩm mới</button>' +
      '</div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Biến thể</th><th>Giá bán</th><th>Tổng tồn kho</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead>' +
        '<tbody>' +
          (products.length === 0
            ? '<tr><td colspan="7" class="empty-state">Không tìm thấy sản phẩm phù hợp.</td></tr>'
            : products.map(function (p) {
                var sp = p.sanPham;
                return '<tr>' +
                  '<td><div class="flex items-center gap-2">' +
                    '<img src="' + esc(p.mainImage) + '" style="width:44px;height:44px;border-radius:8px;border:1px solid var(--border);object-fit:cover;"/>' +
                    '<div><strong>' + esc(sp.tenSanPham) + '</strong><div class="text-muted font-mono" style="font-size:12px;">' + esc(sp.maSanPham) + ' • ' + esc(sp.thuongHieu) + '</div></div>' +
                  '</div></td>' +
                  '<td>' + esc(p.danhMuc ? p.danhMuc.tenDanhMuc : '') + '</td>' +
                  '<td>' + p.variants.length + ' biến thể</td>' +
                  '<td class="fw-600 text-accent">' + UI.formatVND(p.minPrice) + '</td>' +
                  '<td>' + (p.totalStock <= 5 ? '<span class="badge badge-danger">' + p.totalStock + ' (Thấp)</span>' : '<span class="fw-600">' + p.totalStock + '</span>') + '</td>' +
                  '<td>' + (sp.trangThai === 1 ? '<span class="badge badge-success">Đang bán</span>' : '<span class="badge badge-muted">Ngừng KD</span>') + '</td>' +
                  '<td class="text-right">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-prod-stock="' + sp.id + '">Tồn kho</button> ' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-prod-edit="' + sp.id + '">' + UI.Icons.edit + '</button> ' +
                    (isAdmin
                      ? (sp.trangThai === 1
                          ? '<button type="button" class="btn btn-outline-danger btn-sm" data-prod-del="' + sp.id + '" title="Ngừng kinh doanh">' + UI.Icons.trash + '</button>'
                          : '<button type="button" class="btn btn-success btn-sm" data-prod-restore="' + sp.id + '">Mở bán</button>')
                      : '') +
                  '</td>' +
                '</tr>';
              }).join('')) +
        '</tbody>' +
      '</table></div></div>'
    );
  }

  function openStockModal(user, sanPhamId) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var detail = App.Store.getProductWithDetails(sanPhamId);
    if (!detail) return;
    var body =
      '<div class="mb-3 fw-600">' + esc(detail.sanPham.tenSanPham) + ' (' + esc(detail.sanPham.maSanPham) + ')</div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>SKU</th><th>Màu / Size</th><th>Giá hiện tại</th><th>Tồn kho mới</th><th></th></tr></thead><tbody>' +
        detail.variants.map(function (v) {
          return '<tr>' +
            '<td class="font-mono">' + esc(v.maSku) + '</td>' +
            '<td>' + esc(v.mauSac ? v.mauSac.tenMau : '') + ' / ' + esc(v.kichThuoc ? v.kichThuoc.tenKichThuoc : '') + '</td>' +
            '<td>' + UI.formatVND(v.layGiaHienTai()) + '</td>' +
            '<td><input type="number" min="0" class="form-control" style="width:90px;" id="stk-inp-' + v.id + '" value="' + v.soLuongTon + '"/></td>' +
            '<td><button type="button" class="btn btn-primary btn-sm" data-stk-save="' + v.id + '">Lưu</button></td>' +
          '</tr>';
        }).join('') +
      '</tbody></table></div>';

    var modal = UI.openModal('Cập nhật tồn kho biến thể', body, { size: 'lg' });
    if (!modal) return;
    modal.body.querySelectorAll('[data-stk-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vid = Number(btn.getAttribute('data-stk-save'));
        var val = modal.body.querySelector('#stk-inp-' + vid).value;
        var res = App.Controllers.SanPham.capNhatTonKho(user, vid, val);
        UI.toast(res.message, res.ok ? 'success' : 'error');
        App.Router.render();
      });
    });
  }

  function openProductFormModal(user, sanPhamId) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var cats = App.Controllers.DanhMucThuocTinh.listDanhMuc().filter(function (c) { return c.trangThai === 1; });
    var colors = App.Controllers.DanhMucThuocTinh.listMauSac().filter(function (m) { return m.trangThai === 1; });
    var sizes = App.Controllers.DanhMucThuocTinh.listKichThuoc().filter(function (k) { return k.trangThai === 1; });

    var existing = sanPhamId ? App.Store.getProductWithDetails(sanPhamId) : null;
    var sp = existing ? existing.sanPham : { maSanPham: '', tenSanPham: '', danhMucId: cats[0] ? cats[0].id : 1, thuongHieu: 'N11 Studio', garmentType: 'tshirt', moTa: '' };
    var variantsState = existing && existing.variants.length
      ? existing.variants.map(function (v) {
          return { id: v.id, mauSacId: v.mauSacId, kichThuocId: v.kichThuocId, maSku: v.maSku, giaBan: v.giaBan, giaKhuyenMai: v.giaKhuyenMai || '', soLuongTon: v.soLuongTon };
        })
      : [{ id: 0, mauSacId: colors[0] ? colors[0].id : 1, kichThuocId: sizes[2] ? sizes[2].id : 1, maSku: '', giaBan: 350000, giaKhuyenMai: '', soLuongTon: 20 }];
    var imagesState = existing && existing.images.length
      ? existing.images.map(function (i) { return { duongDanHinhAnh: i.duongDanHinhAnh, moTaAnh: i.moTaAnh }; })
      : [];

    var garmentTypes = [
      ['tshirt', 'Áo thun'], ['polo', 'Áo Polo'], ['shirt', 'Áo sơ mi'], ['blazer', 'Blazer'],
      ['jacket', 'Áo khoác'], ['trousers', 'Quần tây'], ['jeans', 'Quần Jeans'],
      ['dress', 'Đầm'], ['skirt', 'Chân váy'], ['hoodie', 'Hoodie'], ['sweater', 'Áo len']
    ];

    var body =
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Mã sản phẩm *</label><input id="pf-masp" class="form-control" value="' + esc(sp.maSanPham) + '" placeholder="VD: SP013"/></div>' +
        '<div class="form-group"><label class="form-label">Tên sản phẩm *</label><input id="pf-tensp" class="form-control" value="' + esc(sp.tenSanPham) + '"/></div>' +
      '</div>' +
      '<div class="form-row-3">' +
        '<div class="form-group"><label class="form-label">Danh mục *</label><select id="pf-dm" class="form-control">' +
          cats.map(function (c) { return '<option value="' + c.id + '" ' + (Number(sp.danhMucId) === c.id ? 'selected' : '') + '>' + esc(c.tenDanhMuc) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label">Thương hiệu</label><input id="pf-th" class="form-control" value="' + esc(sp.thuongHieu) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Kiểu minh họa SVG</label><select id="pf-gtype" class="form-control">' +
          garmentTypes.map(function (g) { return '<option value="' + g[0] + '" ' + (sp.garmentType === g[0] ? 'selected' : '') + '>' + g[1] + '</option>'; }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">Mô tả sản phẩm</label><textarea id="pf-mota" class="form-control" rows="2">' + esc(sp.moTa) + '</textarea></div>' +
      '<div class="flex justify-between items-center mb-2">' +
        '<strong style="font-size:14px;">Danh sách biến thể (Màu, Size, SKU, Giá, Tồn kho) *</strong>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="pf-add-var">' + UI.Icons.plus + ' Thêm biến thể</button>' +
      '</div>' +
      '<div id="pf-variants-wrap"></div>' +
      '<div class="flex justify-between items-center mt-4 mb-2">' +
        '<strong style="font-size:14px;">Hình ảnh sản phẩm</strong>' +
        '<div class="flex gap-2">' +
          '<input type="file" id="pf-img-file" accept="image/*" style="display:none;"/>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="pf-btn-upload">Tải ảnh từ máy</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="pf-btn-gen-svg">Tạo ảnh SVG mẫu</button>' +
        '</div>' +
      '</div>' +
      '<div id="pf-images-wrap" class="flex gap-2 flex-wrap"></div>';

    var footer = '<button type="button" class="btn btn-secondary" id="pf-cancel">Hủy</button><button type="button" class="btn btn-primary" id="pf-save">Lưu sản phẩm</button>';
    var modal = UI.openModal(existing ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới', body, { size: 'xl', footerHtml: footer });
    if (!modal) return;

    function renderVariantRows() {
      var wrap = modal.body.querySelector('#pf-variants-wrap');
      wrap.innerHTML = variantsState.map(function (v, idx) {
        return (
          '<div class="variant-editor-row" data-var-idx="' + idx + '">' +
            '<input class="form-control" placeholder="Mã SKU *" data-vf="maSku" value="' + esc(v.maSku) + '"/>' +
            '<select class="form-control" data-vf="mauSacId">' +
              colors.map(function (c) { return '<option value="' + c.id + '" ' + (Number(v.mauSacId) === c.id ? 'selected' : '') + '>' + esc(c.tenMau) + '</option>'; }).join('') +
            '</select>' +
            '<select class="form-control" data-vf="kichThuocId">' +
              sizes.map(function (s) { return '<option value="' + s.id + '" ' + (Number(v.kichThuocId) === s.id ? 'selected' : '') + '>' + esc(s.tenKichThuoc) + '</option>'; }).join('') +
            '</select>' +
            '<input type="number" class="form-control" placeholder="Giá bán *" data-vf="giaBan" value="' + esc(v.giaBan) + '"/>' +
            '<input type="number" class="form-control" placeholder="Giá KM" data-vf="giaKhuyenMai" value="' + esc(v.giaKhuyenMai) + '"/>' +
            '<input type="number" class="form-control" placeholder="Tồn *" data-vf="soLuongTon" value="' + esc(v.soLuongTon) + '"/>' +
            '<button type="button" class="btn btn-outline-danger btn-icon" data-var-del="' + idx + '">' + UI.Icons.trash + '</button>' +
          '</div>'
        );
      }).join('');

      wrap.querySelectorAll('.variant-editor-row').forEach(function (row) {
        var idx = Number(row.getAttribute('data-var-idx'));
        row.querySelectorAll('[data-vf]').forEach(function (inp) {
          inp.addEventListener('input', function () {
            variantsState[idx][inp.getAttribute('data-vf')] = inp.value;
          });
          inp.addEventListener('change', function () {
            variantsState[idx][inp.getAttribute('data-vf')] = inp.value;
          });
        });
        row.querySelector('[data-var-del]').addEventListener('click', function () {
          if (variantsState.length <= 1) { UI.toast('Phải giữ ít nhất 1 biến thể.', 'warning'); return; }
          variantsState.splice(idx, 1);
          renderVariantRows();
        });
      });
    }

    function renderImages() {
      var wrap = modal.body.querySelector('#pf-images-wrap');
      if (imagesState.length === 0) {
        wrap.innerHTML = '<span class="text-muted" style="font-size:12.5px;">Chưa có ảnh — hệ thống sẽ tự tạo ảnh SVG theo màu biến thể đầu tiên nếu để trống.</span>';
        return;
      }
      wrap.innerHTML = imagesState.map(function (img, idx) {
        return '<div style="position:relative;width:82px;height:82px;border:1px solid var(--border);border-radius:8px;overflow:hidden;">' +
          '<img src="' + esc(img.duongDanHinhAnh) + '" style="width:100%;height:100%;object-fit:cover;"/>' +
          '<button type="button" data-img-del="' + idx + '" style="position:absolute;top:2px;right:2px;width:20px;height:20px;border-radius:50%;border:none;background:rgba(0,0,0,0.65);color:#fff;font-size:12px;">×</button>' +
        '</div>';
      }).join('');
      wrap.querySelectorAll('[data-img-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          imagesState.splice(Number(b.getAttribute('data-img-del')), 1);
          renderImages();
        });
      });
    }

    modal.body.querySelector('#pf-add-var').addEventListener('click', function () {
      variantsState.push({ id: 0, mauSacId: colors[0].id, kichThuocId: sizes[0].id, maSku: '', giaBan: 350000, giaKhuyenMai: '', soLuongTon: 10 });
      renderVariantRows();
    });
    modal.body.querySelector('#pf-btn-upload').addEventListener('click', function () {
      modal.body.querySelector('#pf-img-file').click();
    });
    modal.body.querySelector('#pf-img-file').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        imagesState.push({ duongDanHinhAnh: ev.target.result, moTaAnh: file.name });
        renderImages();
      };
      reader.readAsDataURL(file);
    });
    modal.body.querySelector('#pf-btn-gen-svg').addEventListener('click', function () {
      var gType = modal.body.querySelector('#pf-gtype').value;
      var col = colors.find(function (c) { return c.id === Number(variantsState[0].mauSacId); }) || colors[0];
      imagesState.push({
        duongDanHinhAnh: App.Art.renderGarmentDataUri(gType, col.maMau, modal.body.querySelector('#pf-masp').value || 'N11', imagesState.length === 0 ? 'front' : 'detail'),
        moTaAnh: 'Ảnh minh họa'
      });
      renderImages();
    });

    modal.footer.querySelector('#pf-cancel').addEventListener('click', modal.close);
    modal.footer.querySelector('#pf-save').addEventListener('click', function () {
      var payload = {
        maSanPham: modal.body.querySelector('#pf-masp').value,
        tenSanPham: modal.body.querySelector('#pf-tensp').value,
        danhMucId: modal.body.querySelector('#pf-dm').value,
        thuongHieu: modal.body.querySelector('#pf-th').value,
        garmentType: modal.body.querySelector('#pf-gtype').value,
        moTa: modal.body.querySelector('#pf-mota').value,
        variants: variantsState,
        images: imagesState
      };
      var res = existing
        ? App.Controllers.SanPham.capNhatSanPham(user, existing.sanPham.id, payload)
        : App.Controllers.SanPham.themSanPham(user, payload);
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
      App.Router.render();
    });

    renderVariantRows();
    renderImages();
  }

  function renderPromotions(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var isAdmin = user.vaiTro === App.Enums.VAI_TRO.QUAN_LY;
    var list = App.Controllers.KhuyenMai.list({ keyword: DashState.promoSearch });

    return (
      '<div class="dash-toolbar">' +
        '<input type="search" id="km-search" class="form-control" style="width:260px;" placeholder="Tìm tên hoặc mã khuyến mãi..." value="' + esc(DashState.promoSearch) + '"/>' +
        '<button type="button" class="btn btn-primary" id="km-btn-add">' + UI.Icons.plus + ' Thêm khuyến mãi</button>' +
      '</div>' +
      '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Mã KM</th><th>Tên chương trình</th><th>Giảm (%)</th><th>Thời gian áp dụng</th><th>Hiệu lực</th><th class="text-right">Thao tác</th></tr></thead>' +
        '<tbody>' +
          (list.length === 0
            ? '<tr><td colspan="6" class="empty-state">Không tìm thấy khuyến mãi phù hợp.</td></tr>'
            : list.map(function (km) {
                var check = km.kiemTraHieuLuc();
                return '<tr>' +
                  '<td><span class="badge badge-accent font-mono">' + esc(km.maKhuyenMai) + '</span></td>' +
                  '<td><strong>' + esc(km.tenKhuyenMai) + '</strong><div class="text-muted" style="font-size:12px;">' + esc(km.moTa) + '</div></td>' +
                  '<td class="fw-700 text-accent">-' + km.phanTramKhuyenMai + '%</td>' +
                  '<td>' + UI.formatDate(km.ngayBatDau) + ' → ' + UI.formatDate(km.ngayKetThuc) + '</td>' +
                  '<td>' + (check.valid ? '<span class="badge badge-success">Đang áp dụng</span>' : '<span class="badge badge-muted">' + esc(check.reason) + '</span>') + '</td>' +
                  '<td class="text-right">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-km-edit="' + km.id + '">' + UI.Icons.edit + '</button> ' +
                    (isAdmin
                      ? '<button type="button" class="btn btn-secondary btn-sm" data-km-toggle="' + km.id + '">' + (km.trangThai === 1 ? 'Ngừng' : 'Kích hoạt') + '</button> ' +
                        '<button type="button" class="btn btn-outline-danger btn-sm" data-km-del="' + km.id + '">' + UI.Icons.trash + '</button>'
                      : '') +
                  '</td>' +
                '</tr>';
              }).join('')) +
        '</tbody>' +
      '</table></div></div>'
    );
  }

  function openPromoFormModal(user, id) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var km = id ? App.Store.findById('khuyenMais', id) : { tenKhuyenMai: '', maKhuyenMai: '', phanTramKhuyenMai: 10, ngayBatDau: new Date().toISOString().slice(0, 10), ngayKetThuc: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), moTa: '' };
    var body =
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Mã khuyến mãi *</label><input id="kmf-ma" class="form-control" value="' + esc(km.maKhuyenMai) + '" placeholder="VD: SUMMER20"/></div>' +
        '<div class="form-group"><label class="form-label">Phần trăm giảm (%) *</label><input type="number" min="1" max="90" id="kmf-pct" class="form-control" value="' + esc(km.phanTramKhuyenMai) + '"/></div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">Tên chương trình *</label><input id="kmf-ten" class="form-control" value="' + esc(km.tenKhuyenMai) + '"/></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Ngày bắt đầu *</label><input type="date" id="kmf-bd" class="form-control" value="' + esc(km.ngayBatDau) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Ngày kết thúc *</label><input type="date" id="kmf-kt" class="form-control" value="' + esc(km.ngayKetThuc) + '"/></div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">Mô tả</label><textarea id="kmf-mota" class="form-control" rows="2">' + esc(km.moTa) + '</textarea></div>';

    var footer = '<button type="button" class="btn btn-secondary" id="kmf-cancel">Hủy</button><button type="button" class="btn btn-primary" id="kmf-save">Lưu khuyến mãi</button>';
    var modal = UI.openModal(id ? 'Cập nhật khuyến mãi' : 'Thêm khuyến mãi mới', body, { footerHtml: footer });
    if (!modal) return;
    modal.footer.querySelector('#kmf-cancel').addEventListener('click', modal.close);
    modal.footer.querySelector('#kmf-save').addEventListener('click', function () {
      var data = {
        maKhuyenMai: modal.body.querySelector('#kmf-ma').value,
        phanTramKhuyenMai: modal.body.querySelector('#kmf-pct').value,
        tenKhuyenMai: modal.body.querySelector('#kmf-ten').value,
        ngayBatDau: modal.body.querySelector('#kmf-bd').value,
        ngayKetThuc: modal.body.querySelector('#kmf-kt').value,
        moTa: modal.body.querySelector('#kmf-mota').value
      };
      var res = id ? App.Controllers.KhuyenMai.capNhat(user, id, data) : App.Controllers.KhuyenMai.them(user, data);
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      UI.toast(res.message, 'success');
      modal.close();
      App.Router.render();
    });
  }

  function render(rootEl, user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var menu = getMenuItems(user);
    var isAdmin = user.vaiTro === App.Enums.VAI_TRO.QUAN_LY;
    if (!isAdmin && ['categories', 'staff', 'reports'].indexOf(DashState.section) !== -1) {
      DashState.section = 'overview';
    }

    var currentItem = menu.find(function (m) { return m.id === DashState.section; }) || menu[0];
    var navHtml = menu.map(function (m) {
      var sec = m.section ? '<div class="dash-nav-section">' + esc(m.section) + '</div>' : '';
      return sec + '<button type="button" class="dash-nav-btn ' + (DashState.section === m.id ? 'active' : '') + '" data-dash-nav="' + m.id + '">' + m.icon + ' ' + esc(m.label) + '</button>';
    }).join('');

    var contentHtml = '';
    if (DashState.section === 'overview') contentHtml = renderOverview(user);
    else if (DashState.section === 'pos') contentHtml = renderPOS(user);
    else if (DashState.section === 'orders') contentHtml = renderOrders(user);
    else if (DashState.section === 'products') contentHtml = renderProducts(user);
    else if (DashState.section === 'promotions') contentHtml = renderPromotions(user);
    else if (App.AdminViews) contentHtml = App.AdminViews.renderSection(DashState.section, user);

    rootEl.innerHTML =
      '<div class="dash-shell">' +
        '<aside class="dash-sidebar">' +
          '<div class="dash-brand">' +
            '<div class="dash-brand-icon">N11</div>' +
            '<div><div class="dash-brand-title">N11 FASHION</div><div class="dash-brand-role">' + esc(App.Enums.VAI_TRO_LABELS[user.vaiTro]) + '</div></div>' +
          '</div>' +
          '<nav class="dash-nav">' + navHtml + '</nav>' +
          '<div class="dash-sidebar-footer">' +
            '<button type="button" class="dash-nav-btn" id="dash-go-store">' + UI.Icons.store + ' Xem cửa hàng</button>' +
            '<button type="button" class="dash-nav-btn" id="dash-reset-db">' + UI.Icons.refresh + ' Khôi phục dữ liệu mẫu</button>' +
            '<button type="button" class="dash-nav-btn" id="dash-logout" style="color:#FCA5A5;">' + UI.Icons.logout + ' Đăng xuất</button>' +
          '</div>' +
        '</aside>' +
        '<div class="dash-main">' +
          '<header class="dash-topbar">' +
            '<h1 class="dash-page-title">' + esc(currentItem.label) + '</h1>' +
            '<div class="flex items-center gap-3">' +
              '<button type="button" class="btn btn-ghost btn-sm" id="dash-profile">' + UI.Icons.user + ' ' + esc(user.hoTen) + '</button>' +
            '</div>' +
          '</header>' +
          '<main class="dash-content">' + contentHtml + '</main>' +
        '</div>' +
      '</div>';

    bindEvents(rootEl, user);
  }

  function bindEvents(rootEl, user) {
    var UI = App.UI;
    var q = function (sel) { return rootEl.querySelector(sel); };
    var qa = function (sel) { return rootEl.querySelectorAll(sel); };

    qa('[data-dash-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        DashState.section = btn.getAttribute('data-dash-nav');
        App.Router.render();
      });
    });
    qa('[data-nav-go]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        DashState.section = btn.getAttribute('data-nav-go');
        App.Router.render();
      });
    });

    if (q('#dash-go-store')) q('#dash-go-store').addEventListener('click', function () { App.Router.go('storefront'); });
    if (q('#dash-profile')) q('#dash-profile').addEventListener('click', function () { App.AuthViews.openProfileModal(user); });
    if (q('#dash-logout')) q('#dash-logout').addEventListener('click', function () {
      var res = App.Controllers.Auth.dangXuat();
      UI.toast(res.message, 'info');
      App.Router.go('storefront');
    });
    if (q('#dash-reset-db')) q('#dash-reset-db').addEventListener('click', function () {
      UI.confirm('Khôi phục dữ liệu mẫu', 'Toàn bộ dữ liệu thay đổi sẽ được đặt lại về trạng thái mặc định ban đầu. Tiếp tục?', function () {
        App.Store.reset();
        UI.toast('Đã khôi phục dữ liệu mẫu. Vui lòng đăng nhập lại.', 'success');
        App.Router.go('storefront');
      }, 'Khôi phục', true);
    });

    // POS events
    if (q('#pos-search')) q('#pos-search').addEventListener('input', function (e) {
      DashState.posSearch = e.target.value;
      App.Router.render();
      var inp = document.getElementById('pos-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    qa('[data-pos-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vid = Number(btn.getAttribute('data-pos-add'));
        var vInfo = App.Store.getVariantFullInfo(vid);
        var ex = DashState.posCart.find(function (x) { return x.bienTheSanPhamId === vid; });
        var nextQty = (ex ? ex.soLuong : 0) + 1;
        if (nextQty > vInfo.variant.soLuongTon) { UI.toast('Số lượng sản phẩm trong kho không đủ.', 'error'); return; }
        if (ex) ex.soLuong = nextQty;
        else DashState.posCart.push({ bienTheSanPhamId: vid, soLuong: 1 });
        App.Router.render();
      });
    });
    qa('[data-pos-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vid = Number(btn.getAttribute('data-pos-dec'));
        var ex = DashState.posCart.find(function (x) { return x.bienTheSanPhamId === vid; });
        if (ex && ex.soLuong > 1) ex.soLuong--;
        App.Router.render();
      });
    });
    qa('[data-pos-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vid = Number(btn.getAttribute('data-pos-inc'));
        var ex = DashState.posCart.find(function (x) { return x.bienTheSanPhamId === vid; });
        var vInfo = App.Store.getVariantFullInfo(vid);
        if (ex && ex.soLuong + 1 <= vInfo.variant.soLuongTon) ex.soLuong++;
        else UI.toast('Vượt quá tồn kho.', 'error');
        App.Router.render();
      });
    });
    qa('[data-pos-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var vid = Number(btn.getAttribute('data-pos-del'));
        DashState.posCart = DashState.posCart.filter(function (x) { return x.bienTheSanPhamId !== vid; });
        App.Router.render();
      });
    });
    if (q('#pos-clear')) q('#pos-clear').addEventListener('click', function () {
      DashState.posCart = [];
      DashState.posPromoCode = '';
      App.Router.render();
    });
    if (q('#pos-customer')) q('#pos-customer').addEventListener('change', function (e) {
      DashState.posCustomerId = e.target.value;
      var cu = e.target.value ? App.Store.findById('nguoiDungs', e.target.value) : null;
      if (cu) {
        q('#pos-name').value = cu.hoTen;
        q('#pos-phone').value = cu.soDienThoai;
      }
    });
    if (q('#pos-apply-promo')) q('#pos-apply-promo').addEventListener('click', function () {
      var code = q('#pos-promo').value;
      var tamTinh = DashState.posCart.reduce(function (s, it) {
        var info = App.Store.getVariantFullInfo(it.bienTheSanPhamId);
        return s + (info ? info.giaHienTai * it.soLuong : 0);
      }, 0);
      var res = App.Controllers.KhuyenMai.kiemTraVaApDung(code, tamTinh);
      if (!res.ok) { DashState.posPromoCode = ''; UI.toast(res.message, 'error'); }
      else { DashState.posPromoCode = res.khuyenMai.maKhuyenMai; UI.toast(res.message, 'success'); }
      App.Router.render();
    });
    if (q('#pos-payment')) q('#pos-payment').addEventListener('change', function (e) {
      DashState.posPaymentMethod = Number(e.target.value);
    });
    if (q('#pos-submit')) q('#pos-submit').addEventListener('click', function () {
      if (DashState.posCart.length === 0) { UI.toast('Vui lòng chọn ít nhất 1 sản phẩm.', 'error'); return; }
      var targetUid = DashState.posCustomerId ? Number(DashState.posCustomerId) : user.id;
      var res = App.Controllers.DatHang.datHang(targetUid, {
        isPOS: true,
        nhanVienId: user.id,
        items: DashState.posCart,
        phuongThucThanhToan: DashState.posPaymentMethod,
        maKhuyenMai: DashState.posPromoCode,
        shippingInfo: {
          tenNguoiNhan: q('#pos-name').value,
          soDienThoaiNguoiNhan: q('#pos-phone').value,
          diaChiGiaoHang: 'Mua trực tiếp tại quầy N11 Studio',
          ghiChu: 'Đơn hàng POS'
        }
      });
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      DashState.posCart = [];
      DashState.posPromoCode = '';
      DashState.posCustomerId = '';
      UI.toast('Lập đơn hàng tại quầy thành công!', 'success');
      App.Router.render();
      App.Exporter.printInvoice(res.donHang);
    });

    // Order events
    if (q('#ord-search')) q('#ord-search').addEventListener('input', function (e) {
      DashState.orderSearch = e.target.value;
      App.Router.render();
      var inp = document.getElementById('ord-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    if (q('#ord-filter-status')) q('#ord-filter-status').addEventListener('change', function (e) {
      DashState.orderStatusFilter = e.target.value;
      App.Router.render();
    });
    if (q('#ord-filter-pay')) q('#ord-filter-pay').addEventListener('change', function (e) {
      DashState.orderPayFilter = e.target.value;
      App.Router.render();
    });
    qa('[data-ord-detail]').forEach(function (btn) {
      btn.addEventListener('click', function () { openOrderDetailModal(user, Number(btn.getAttribute('data-ord-detail'))); });
    });
    qa('[data-ord-print]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var od = App.Controllers.DonHang.getDetail(user, Number(btn.getAttribute('data-ord-print')));
        if (od) App.Exporter.printInvoice(od);
      });
    });

    // Product events
    if (q('#prod-search')) q('#prod-search').addEventListener('input', function (e) {
      DashState.productSearch = e.target.value;
      App.Router.render();
      var inp = document.getElementById('prod-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    if (q('#prod-filter-cat')) q('#prod-filter-cat').addEventListener('change', function (e) {
      DashState.productCatFilter = e.target.value;
      App.Router.render();
    });
    if (q('#prod-btn-add')) q('#prod-btn-add').addEventListener('click', function () { openProductFormModal(user, 0); });
    qa('[data-prod-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () { openProductFormModal(user, Number(btn.getAttribute('data-prod-edit'))); });
    });
    qa('[data-prod-stock]').forEach(function (btn) {
      btn.addEventListener('click', function () { openStockModal(user, Number(btn.getAttribute('data-prod-stock'))); });
    });
    qa('[data-prod-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-prod-del'));
        UI.confirm('Ngừng kinh doanh sản phẩm', 'Sản phẩm sẽ chuyển sang trạng thái Không hoạt động theo quy trình nghiệp vụ. Xác nhận?', function () {
          var res = App.Controllers.SanPham.xoaSanPham(user, id);
          UI.toast(res.message, res.ok ? 'success' : 'error');
          App.Router.render();
        }, 'Xác nhận', true);
      });
    });
    qa('[data-prod-restore]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = App.Controllers.SanPham.khoiPhucSanPham(user, Number(btn.getAttribute('data-prod-restore')));
        UI.toast(res.message, res.ok ? 'success' : 'error');
        App.Router.render();
      });
    });

    // Promo events
    if (q('#km-search')) q('#km-search').addEventListener('input', function (e) {
      DashState.promoSearch = e.target.value;
      App.Router.render();
      var inp = document.getElementById('km-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    if (q('#km-btn-add')) q('#km-btn-add').addEventListener('click', function () { openPromoFormModal(user, 0); });
    qa('[data-km-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () { openPromoFormModal(user, Number(btn.getAttribute('data-km-edit'))); });
    });
    qa('[data-km-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = App.Controllers.KhuyenMai.toggleTrangThai(user, Number(btn.getAttribute('data-km-toggle')));
        UI.toast(res.message, res.ok ? 'success' : 'error');
        App.Router.render();
      });
    });
    qa('[data-km-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-km-del'));
        UI.confirm('Xóa khuyến mãi', 'Bạn có chắc chắn muốn xóa chương trình khuyến mãi này?', function () {
          var res = App.Controllers.KhuyenMai.xoa(user, id);
          UI.toast(res.message, res.ok ? 'success' : 'error');
          App.Router.render();
        }, 'Xóa', true);
      });
    });

    if (App.AdminViews) App.AdminViews.bindEvents(rootEl, DashState.section, user);
  }

  App.StaffViews = {
    render: render,
    state: DashState
  };
})(window);
