(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatVND(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + ' ₫';
  }

  function formatDate(str) {
    if (!str) return '—';
    var d = new Date(str);
    if (isNaN(d.getTime())) return escapeHtml(str);
    return d.toLocaleDateString('vi-VN');
  }

  function formatDateTime(str) {
    if (!str) return '—';
    var d = new Date(str);
    if (isNaN(d.getTime())) return escapeHtml(str);
    return d.toLocaleString('vi-VN');
  }

  function iconSvg(paths, size) {
    var s = size || 16;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  }

  var Icons = {
    search: iconSvg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    cart: iconSvg('<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'),
    user: iconSvg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    login: iconSvg('<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>'),
    logout: iconSvg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>'),
    dashboard: iconSvg('<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>'),
    box: iconSvg('<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'),
    tag: iconSvg('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'),
    percent: iconSvg('<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>'),
    users: iconSvg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    chart: iconSvg('<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>'),
    shield: iconSvg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'),
    print: iconSvg('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>'),
    download: iconSvg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'),
    trash: iconSvg('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'),
    edit: iconSvg('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>'),
    plus: iconSvg('<path d="M5 12h14"/><path d="M12 5v14"/>'),
    eye: iconSvg('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    lock: iconSvg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    unlock: iconSvg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>'),
    check: iconSvg('<polyline points="20 6 9 17 4 12"/>'),
    x: iconSvg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    truck: iconSvg('<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'),
    qr: iconSvg('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'),
    store: iconSvg('<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>'),
    receipt: iconSvg('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>'),
    refresh: iconSvg('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>')
  };

  function toast(message, type) {
    type = type || 'info';
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast toast-' + type;
    var icon = type === 'success' ? Icons.check : (type === 'error' ? Icons.x : Icons.tag);
    el.innerHTML =
      '<span class="toast-icon">' + icon + '</span>' +
      '<div class="toast-msg">' + escapeHtml(message) + '</div>' +
      '<button type="button" class="toast-close" aria-label="Đóng">&times;</button>';
    el.querySelector('.toast-close').addEventListener('click', function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3800);
  }

  function openModal(title, bodyHtml, options) {
    options = options || {};
    var root = document.getElementById('modal-root');
    if (!root) return null;
    var existing = root.querySelector('.modal-backdrop:not(.is-confirm)');
    if (existing && !options.stack) {
      root.removeChild(existing);
    }

    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop' + (options.isConfirm ? ' is-confirm' : '');
    var sizeClass = options.size ? ' modal-' + options.size : '';

    backdrop.innerHTML =
      '<div class="modal-dialog' + sizeClass + '" role="dialog" aria-modal="true">' +
        '<div class="modal-header">' +
          '<h3 class="modal-title">' + escapeHtml(title) + '</h3>' +
          '<button type="button" class="modal-close" aria-label="Đóng">' + Icons.x + '</button>' +
        '</div>' +
        '<div class="modal-body">' + bodyHtml + '</div>' +
        (options.footerHtml ? '<div class="modal-footer">' + options.footerHtml + '</div>' : '') +
      '</div>';

    function closeThis() {
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      if (typeof options.onClose === 'function') options.onClose();
    }

    backdrop.querySelector('.modal-close').addEventListener('click', closeThis);
    if (options.closeOnBackdrop !== false) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeThis();
      });
    }

    root.appendChild(backdrop);
    return {
      backdrop: backdrop,
      body: backdrop.querySelector('.modal-body'),
      footer: backdrop.querySelector('.modal-footer'),
      close: closeThis
    };
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (!root) return;
    var modals = root.querySelectorAll('.modal-backdrop');
    if (modals.length > 0) {
      root.removeChild(modals[modals.length - 1]);
    }
  }

  function confirm(title, message, onConfirm, confirmText, isDanger) {
    var footer =
      '<button type="button" class="btn btn-secondary" data-confirm-cancel>Hủy</button>' +
      '<button type="button" class="btn ' + (isDanger ? 'btn-danger' : 'btn-primary') + '" data-confirm-ok>' +
        escapeHtml(confirmText || 'Xác nhận') +
      '</button>';

    var m = openModal(title, '<p style="margin:0;line-height:1.6;">' + escapeHtml(message) + '</p>', {
      size: 'sm',
      isConfirm: true,
      stack: true,
      footerHtml: footer
    });
    if (!m) return;

    m.footer.querySelector('[data-confirm-cancel]').addEventListener('click', m.close);
    m.footer.querySelector('[data-confirm-ok]').addEventListener('click', function () {
      m.close();
      if (typeof onConfirm === 'function') onConfirm();
    });
  }

  function orderStatusBadge(status) {
    var map = {
      0: ['badge-info', 'Đã đặt'],
      1: ['badge-warning', 'Đang chuẩn bị'],
      2: ['badge-purple', 'Đang giao hàng'],
      3: ['badge-success', 'Giao hàng thành công'],
      4: ['badge-danger', 'Giao hàng thất bại']
    };
    var info = map[Number(status)] || ['badge-muted', 'Không xác định'];
    return '<span class="badge ' + info[0] + '">' + info[1] + '</span>';
  }

  function paymentStatusBadge(status) {
    if (Number(status) === 1) {
      return '<span class="badge badge-success">Đã thanh toán</span>';
    }
    return '<span class="badge badge-warning">Chưa thanh toán</span>';
  }

  function renderQrSvg(seedText) {
    var s = String(seedText || 'VNPAY-N11');
    var hash = 2166136261;
    for (var i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    var n = 21;
    var cells = '';
    function isFinder(r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    }
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (isFinder(r, c)) continue;
        var bit = ((hash >>> ((r * 7 + c * 13) % 31)) ^ (r * 3 + c * 5)) & 1;
        if (bit) {
          cells += '<rect x="' + (c * 8 + 12) + '" y="' + (r * 8 + 12) + '" width="7.2" height="7.2" rx="1" fill="#0F172A"/>';
        }
      }
    }
    function finder(x, y) {
      return (
        '<rect x="' + x + '" y="' + y + '" width="56" height="56" rx="6" fill="none" stroke="#0F172A" stroke-width="8"/>' +
        '<rect x="' + (x + 16) + '" y="' + (y + 16) + '" width="24" height="24" rx="3" fill="#C2410C"/>'
      );
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">' +
        '<rect width="192" height="192" fill="#FFFFFF"/>' +
        finder(12, 12) +
        finder(12 + (n - 7) * 8, 12) +
        finder(12, 12 + (n - 7) * 8) +
        cells +
      '</svg>'
    );
  }

  var Charts = {
    drawBarChart: function (canvas, labels, values, options) {
      if (!canvas || !canvas.getContext) return;
      options = options || {};
      var rect = canvas.parentNode.getBoundingClientRect();
      var width = Math.max(320, rect.width || 540);
      var height = Math.max(220, rect.height || 270);
      var dpr = global.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      var ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      var pad = { top: 24, right: 20, bottom: 44, left: 72 };
      var cw = width - pad.left - pad.right;
      var ch = height - pad.top - pad.bottom;

      if (!values || values.length === 0) {
        ctx.fillStyle = '#71717A';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Chưa có dữ liệu biểu đồ', width / 2, height / 2);
        return;
      }

      var maxVal = Math.max.apply(null, values.concat([1]));
      // Grid lines
      ctx.strokeStyle = '#E4E4E7';
      ctx.fillStyle = '#71717A';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      for (var i = 0; i <= 4; i++) {
        var y = pad.top + (ch * i) / 4;
        var val = Math.round(maxVal * (4 - i) / 4);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();
        var lbl = options.isCurrency ? (val >= 1000000 ? (val / 1000000).toFixed(1) + 'tr' : Math.round(val / 1000) + 'k') : String(val);
        ctx.fillText(lbl, pad.left - 8, y + 4);
      }

      var step = cw / values.length;
      var barW = Math.min(36, step * 0.58);
      for (var j = 0; j < values.length; j++) {
        var barH = (values[j] / maxVal) * ch;
        var bx = pad.left + j * step + (step - barW) / 2;
        var by = pad.top + ch - barH;
        ctx.fillStyle = options.color || '#C2410C';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx, by, barW, barH, [5, 5, 0, 0]) : ctx.rect(bx, by, barW, barH);
        ctx.fill();

        if (j % Math.ceil(values.length / 8) === 0 || values.length <= 8) {
          ctx.fillStyle = '#52525B';
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(labels[j]).slice(0, 10), bx + barW / 2, height - pad.bottom + 18);
        }
      }
    },

    drawDonutChart: function (canvas, items) {
      if (!canvas || !canvas.getContext) return;
      var rect = canvas.parentNode.getBoundingClientRect();
      var width = Math.max(260, rect.width || 340);
      var height = Math.max(220, rect.height || 270);
      var dpr = global.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      var ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      var total = items.reduce(function (s, it) { return s + Number(it.value || 0); }, 0);
      if (total <= 0) {
        ctx.fillStyle = '#71717A';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Chưa có dữ liệu', width / 2, height / 2);
        return;
      }

      var cx = Math.min(110, width * 0.32);
      var cy = height / 2;
      var radius = Math.min(82, cy - 16);
      var startAngle = -Math.PI / 2;

      items.forEach(function (it) {
        if (!it.value) return;
        var slice = (it.value / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
        ctx.closePath();
        ctx.fillStyle = it.color;
        ctx.fill();
        startAngle += slice;
      });

      // Inner cutout
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.fillStyle = '#18181B';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(total), cx, cy + 4);
      ctx.fillStyle = '#71717A';
      ctx.font = '11px sans-serif';
      ctx.fillText('Đơn hàng', cx, cy + 19);

      // Legend
      var lx = cx + radius + 24;
      var ly = Math.max(28, cy - (items.length * 26) / 2);
      ctx.textAlign = 'left';
      items.forEach(function (it, idx) {
        var y = ly + idx * 28;
        ctx.fillStyle = it.color;
        ctx.fillRect(lx, y, 12, 12);
        ctx.fillStyle = '#18181B';
        ctx.font = '12.5px sans-serif';
        ctx.fillText(it.label + ' (' + it.value + ')', lx + 18, y + 10);
      });
    }
  };

  App.UI = {
    escapeHtml: escapeHtml,
    formatVND: formatVND,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    Icons: Icons,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirm,
    orderStatusBadge: orderStatusBadge,
    paymentStatusBadge: paymentStatusBadge,
    renderQrSvg: renderQrSvg,
    Charts: Charts
  };
})(window);
