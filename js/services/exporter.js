(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  function esc(str) {
    if (App.UI && App.UI.escapeHtml) return App.UI.escapeHtml(str);
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtMoney(n) {
    return Number(n || 0).toLocaleString('vi-VN') + ' đ';
  }

  /**
   * Xuất báo cáo Excel (.xls HTML Spreadsheet có UTF-8 BOM)
   */
  function exportExcel(reportTitle, headers, rows, filename) {
    var html =
      '\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="UTF-8"><style>' +
      'table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 13px; }' +
      'th { background-color: #18181B; color: #FFFFFF; font-weight: bold; padding: 8px 12px; border: 1px solid #3F3F46; }' +
      'td { padding: 6px 12px; border: 1px solid #D4D4D8; }' +
      '.title { font-size: 16px; font-weight: bold; margin-bottom: 10px; }' +
      '</style></head><body>' +
      '<div class="title">' + esc(reportTitle) + '</div>' +
      '<div>Ngày xuất: ' + esc(new Date().toLocaleString('vi-VN')) + '</div><br/>' +
      '<table><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (cell) { return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></body></html>';

    var blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = (filename || 'bao-cao-n11') + '.xls';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /**
   * Xuất báo cáo PDF thông qua vùng #print-area & window.print()
   */
  function exportPDF(reportTitle, dateRangeText, kpis, headers, rows) {
    var area = document.getElementById('print-area');
    if (!area) return;

    var kpiHtml = (kpis || []).map(function (k) {
      return '<div class="print-kpi"><div style="font-size:11px;color:#52525B;">' + esc(k.label) + '</div><div style="font-size:16px;font-weight:700;margin-top:4px;">' + esc(k.value) + '</div></div>';
    }).join('');

    area.innerHTML =
      '<div class="print-header">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;">CỬA HÀNG THỜI TRANG N11 STUDIO</div>' +
          '<div style="font-size:20px;font-weight:800;margin-top:4px;">' + esc(reportTitle) + '</div>' +
          '<div style="font-size:12px;color:#52525B;margin-top:2px;">Kỳ báo cáo: ' + esc(dateRangeText) + '</div>' +
        '</div>' +
        '<div style="text-align:right;font-size:12px;">' +
          '<div>ĐH Giao Thông Vận Tải - Nhóm 11</div>' +
          '<div>Ngày in: ' + esc(new Date().toLocaleString('vi-VN')) + '</div>' +
        '</div>' +
      '</div>' +
      (kpiHtml ? '<div class="print-kpis">' + kpiHtml + '</div>' : '') +
      '<table class="print-table"><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('') +
      '</tbody></table>' +
      '<div class="print-sign">' +
        '<div><strong>Người lập báo cáo</strong><div style="margin-top:46px;font-size:12px;">(Ký, ghi rõ họ tên)</div></div>' +
        '<div><strong>Quản lý cửa hàng</strong><div style="margin-top:46px;font-size:12px;">(Ký, đóng dấu)</div></div>' +
      '</div>';

    global.print();
  }

  /**
   * In Hóa đơn bán hàng cho đơn hàng
   */
  function printInvoice(orderDetail) {
    var area = document.getElementById('print-area');
    if (!area || !orderDetail) return;
    var d = orderDetail.donHang;
    var E = App.Enums;

    var rowsHtml = orderDetail.items.map(function (it, idx) {
      var v = it.variantInfo;
      var name = v && v.sanPham ? v.sanPham.tenSanPham : 'Sản phẩm';
      var attr = v ? ((v.mauSac ? v.mauSac.tenMau : '') + ' / ' + (v.kichThuoc ? v.kichThuoc.tenKichThuoc : '')) : '';
      return '<tr>' +
        '<td>' + (idx + 1) + '</td>' +
        '<td><strong>' + esc(name) + '</strong><br/><small>' + esc(attr) + ' • SKU: ' + esc(v ? v.variant.maSku : '') + '</small></td>' +
        '<td style="text-align:center;">' + it.chiTiet.soLuong + '</td>' +
        '<td style="text-align:right;">' + fmtMoney(it.chiTiet.donGia) + '</td>' +
        '<td style="text-align:right;"><strong>' + fmtMoney(it.chiTiet.thanhTien) + '</strong></td>' +
      '</tr>';
    }).join('');

    area.innerHTML =
      '<div class="print-header">' +
        '<div>' +
          '<div style="font-size:18px;font-weight:800;">N11 FASHION STUDIO</div>' +
          '<div style="font-size:12px;">Số 3 Cầu Giấy, Đống Đa, Hà Nội • Hotline: 0912 345 601</div>' +
        '</div>' +
        '<div style="text-align:right;">' +
          '<div style="font-size:17px;font-weight:800;">HÓA ĐƠN BÁN HÀNG</div>' +
          '<div style="font-size:13px;">Mã ĐH: <strong>' + esc(d.maDonHang) + '</strong></div>' +
          '<div style="font-size:12px;">Ngày đặt: ' + esc(new Date(d.thoiGianDatHang).toLocaleString('vi-VN')) + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="margin-bottom:14px;line-height:1.6;">' +
        '<div><strong>Khách hàng / Người nhận:</strong> ' + esc(d.tenNguoiNhan) + ' — SĐT: ' + esc(d.soDienThoaiNguoiNhan) + '</div>' +
        '<div><strong>Địa chỉ giao hàng:</strong> ' + esc(d.diaChiGiaoHang) + '</div>' +
        '<div><strong>Thanh toán:</strong> ' + esc(E.PHUONG_THUC_THANH_TOAN_LABELS[d.phuongThucThanhToan]) + ' (' + esc(E.TRANG_THAI_THANH_TOAN_LABELS[d.trangThaiThanhToan]) + ')</div>' +
        '<div><strong>Trạng thái đơn:</strong> ' + esc(E.TRANG_THAI_MUA_LABELS[d.trangThaiMua]) + '</div>' +
      '</div>' +
      '<table class="print-table">' +
        '<thead><tr><th>STT</th><th>Sản phẩm</th><th style="text-align:center;">SL</th><th style="text-align:right;">Đơn giá</th><th style="text-align:right;">Thành tiền</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table>' +
      '<div style="margin-top:14px;text-align:right;line-height:1.8;">' +
        '<div>Tạm tính: <strong>' + fmtMoney(d.tamTinh) + '</strong></div>' +
        '<div>Giảm giá khuyến mãi: <strong>-' + fmtMoney(d.tienGiam) + '</strong></div>' +
        '<div style="font-size:17px;">Tổng thanh toán: <strong style="color:#C2410C;">' + fmtMoney(d.tongTien) + '</strong></div>' +
      '</div>' +
      '<div class="print-sign">' +
        '<div><strong>Người mua hàng</strong><div style="margin-top:42px;font-size:12px;">(Ký, ghi rõ họ tên)</div></div>' +
        '<div><strong>Nhân viên bán hàng</strong><div style="margin-top:42px;font-size:12px;">' + esc(orderDetail.nhanVien ? orderDetail.nhanVien.hoTen : 'Hệ thống') + '</div></div>' +
      '</div>';

    global.print();
  }

  App.Exporter = {
    exportExcel: exportExcel,
    exportPDF: exportPDF,
    printInvoice: printInvoice
  };
})(window);
