(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  var StorefrontState = {
    page: 'catalog', // catalog | checkout | orders
    filters: {
      keyword: '',
      danhMucId: 0,
      mauSacId: 0,
      kichThuocId: 0,
      priceRange: '',
      sort: 'newest'
    },
    cartDrawerOpen: false,
    checkoutPromoCode: '',
    checkoutPromoResult: null,
    orderFilterStatus: ''
  };

  function getPriceBounds(rangeStr) {
    if (rangeStr === 'under_400') return { minPrice: 0, maxPrice: 400000 };
    if (rangeStr === '400_700') return { minPrice: 400000, maxPrice: 700000 };
    if (rangeStr === 'over_700') return { minPrice: 700000, maxPrice: 0 };
    return { minPrice: 0, maxPrice: 0 };
  }

  function renderHeader(user, cart) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var cats = App.Controllers.DanhMucThuocTinh.listDanhMuc().filter(function (c) { return c.trangThai === 1; });

    var authHtml = '';
    if (!user) {
      authHtml =
        '<button type="button" class="btn btn-secondary btn-sm" id="sf-btn-register">Đăng ký</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="sf-btn-login">' + UI.Icons.login + ' Đăng nhập</button>';
    } else {
      authHtml =
        (user.vaiTro !== App.Enums.VAI_TRO.KHACH_HANG
          ? '<button type="button" class="btn btn-dark btn-sm" id="sf-btn-dashboard">' + UI.Icons.dashboard + ' Quản trị</button>'
          : '') +
        '<button type="button" class="btn btn-secondary btn-sm" id="sf-btn-orders">' + UI.Icons.truck + ' Đơn hàng</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="sf-btn-profile">' + UI.Icons.user + ' ' + esc(user.hoTen) + '</button>' +
        '<button type="button" class="btn btn-outline-danger btn-sm" id="sf-btn-logout" title="Đăng xuất">' + UI.Icons.logout + '</button>';
    }

    return (
      '<header class="sf-header">' +
        '<div class="sf-header-inner">' +
          '<div class="sf-brand" id="sf-logo-home">' +
            '<div class="sf-brand-mark">N11</div>' +
            '<div>N11 FASHION<span class="sf-brand-sub">Hệ thống Quản lý & Bán hàng • ĐH GTVT</span></div>' +
          '</div>' +
          '<div class="sf-search-box">' +
            '<span class="sf-search-icon">' + UI.Icons.search + '</span>' +
            '<input type="search" id="sf-search-input" placeholder="Tìm sản phẩm theo tên, mã SP, SKU..." value="' + esc(StorefrontState.filters.keyword) + '"/>' +
          '</div>' +
          '<div class="sf-header-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm sf-cart-btn" id="sf-btn-cart">' +
              UI.Icons.cart + ' Giỏ hàng' +
              '<span class="sf-cart-badge">' + (cart ? cart.totalQuantity : 0) + '</span>' +
            '</button>' +
            authHtml +
          '</div>' +
        '</div>' +
        '<div class="sf-nav-strip">' +
          '<div class="sf-nav-strip-inner">' +
            '<button type="button" class="sf-cat-pill ' + (StorefrontState.filters.danhMucId === 0 && StorefrontState.page === 'catalog' ? 'active' : '') + '" data-cat-id="0">Tất cả sản phẩm</button>' +
            cats.map(function (c) {
              var active = StorefrontState.filters.danhMucId === c.id && StorefrontState.page === 'catalog';
              return '<button type="button" class="sf-cat-pill ' + (active ? 'active' : '') + '" data-cat-id="' + c.id + '">' + esc(c.tenDanhMuc) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function renderCatalogPage() {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var colors = App.Controllers.DanhMucThuocTinh.listMauSac().filter(function (m) { return m.trangThai === 1; });
    var sizes = App.Controllers.DanhMucThuocTinh.listKichThuoc().filter(function (k) { return k.trangThai === 1; });
    var activePromos = App.Controllers.KhuyenMai.list({ onlyActive: true });

    var bounds = getPriceBounds(StorefrontState.filters.priceRange);
    var products = App.Controllers.SanPham.searchAndFilter({
      keyword: StorefrontState.filters.keyword,
      danhMucId: StorefrontState.filters.danhMucId,
      mauSacId: StorefrontState.filters.mauSacId,
      kichThuocId: StorefrontState.filters.kichThuocId,
      minPrice: bounds.minPrice,
      maxPrice: bounds.maxPrice,
      sort: StorefrontState.filters.sort
    });

    var heroHtml =
      '<section class="sf-hero">' +
        '<div>' +
          '<span class="sf-hero-tag">Bộ sưu tập Thu Đông 2026</span>' +
          '<h1>Thời trang tối giản, chuẩn form từng đường nét</h1>' +
          '<p>Đặt hàng nhanh chóng, chọn đúng màu sắc & kích thước, thanh toán linh hoạt COD hoặc QR VNPay, theo dõi đơn hàng theo thời gian thực.</p>' +
          '<div class="flex gap-2">' +
            '<a href="#catalog-grid" class="btn btn-primary">Khám phá ngay (' + products.length + ' sản phẩm)</a>' +
          '</div>' +
        '</div>' +
        '<div class="sf-hero-vouchers">' +
          '<div class="sf-hero-vouchers-title">Mã khuyến mãi đang áp dụng (Nhấn để sao chép)</div>' +
          '<div class="sf-voucher-list">' +
            (activePromos.length
              ? activePromos.slice(0, 3).map(function (km) {
                  return (
                    '<div class="sf-voucher-item" data-copy-promo="' + esc(km.maKhuyenMai) + '">' +
                      '<div><strong style="color:#FDBA74;">' + esc(km.maKhuyenMai) + '</strong> • Giảm ' + km.phanTramKhuyenMai + '%<div style="font-size:11.5px;color:#E4E4E7;">' + esc(km.tenKhuyenMai) + '</div></div>' +
                      '<span class="badge badge-accent">Sao chép</span>' +
                    '</div>'
                  );
                }).join('')
              : '<div style="font-size:13px;color:#E4E4E7;">Hiện chưa có mã khuyến mãi nào.</div>') +
          '</div>' +
        '</div>' +
      '</section>';

    var filterBar =
      '<div class="sf-filter-bar">' +
        '<div class="sf-filter-group">' +
          '<label>Khoảng giá</label>' +
          '<select id="sf-filter-price" class="form-control">' +
            '<option value="">Tất cả mức giá</option>' +
            '<option value="under_400" ' + (StorefrontState.filters.priceRange === 'under_400' ? 'selected' : '') + '>Dưới 400.000 ₫</option>' +
            '<option value="400_700" ' + (StorefrontState.filters.priceRange === '400_700' ? 'selected' : '') + '>400.000 ₫ – 700.000 ₫</option>' +
            '<option value="over_700" ' + (StorefrontState.filters.priceRange === 'over_700' ? 'selected' : '') + '>Trên 700.000 ₫</option>' +
          '</select>' +
        '</div>' +
        '<div class="sf-filter-group">' +
          '<label>Sắp xếp</label>' +
          '<select id="sf-filter-sort" class="form-control">' +
            '<option value="newest" ' + (StorefrontState.filters.sort === 'newest' ? 'selected' : '') + '>Mới nhất</option>' +
            '<option value="popular" ' + (StorefrontState.filters.sort === 'popular' ? 'selected' : '') + '>Xem nhiều nhất</option>' +
            '<option value="price_asc" ' + (StorefrontState.filters.sort === 'price_asc' ? 'selected' : '') + '>Giá thấp đến cao</option>' +
            '<option value="price_desc" ' + (StorefrontState.filters.sort === 'price_desc' ? 'selected' : '') + '>Giá cao đến thấp</option>' +
          '</select>' +
        '</div>' +
        '<div class="sf-filter-group" style="flex:1;min-width:210px;">' +
          '<label>Màu sắc</label>' +
          '<div class="sf-swatch-row">' +
            '<button type="button" class="sf-size-btn ' + (StorefrontState.filters.mauSacId === 0 ? 'active' : '') + '" data-filter-color="0">Tất cả</button>' +
            colors.map(function (m) {
              var act = StorefrontState.filters.mauSacId === m.id;
              return '<button type="button" class="sf-swatch-btn ' + (act ? 'active' : '') + '" style="background:' + esc(m.maMau) + ';" title="' + esc(m.tenMau) + '" data-filter-color="' + m.id + '"></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="sf-filter-group" style="flex:1;min-width:210px;">' +
          '<label>Kích thước</label>' +
          '<div class="sf-size-row">' +
            '<button type="button" class="sf-size-btn ' + (StorefrontState.filters.kichThuocId === 0 ? 'active' : '') + '" data-filter-size="0">Tất cả</button>' +
            sizes.map(function (s) {
              var act = StorefrontState.filters.kichThuocId === s.id;
              return '<button type="button" class="sf-size-btn ' + (act ? 'active' : '') + '" data-filter-size="' + s.id + '">' + esc(s.tenKichThuoc) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="sf-filter-reset">' + UI.Icons.refresh + ' Đặt lại</button>' +
      '</div>';

    var gridHtml = '';
    if (products.length === 0) {
      gridHtml =
        '<div class="card empty-state">' +
          '<div class="empty-state-icon">' + UI.Icons.search + '</div>' +
          '<h3 style="margin:0 0 6px;">Không tìm thấy sản phẩm phù hợp.</h3>' +
          '<p style="margin:0 0 14px;">Vui lòng thử từ khóa hoặc điều chỉnh lại bộ lọc danh mục, màu sắc, kích thước.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="sf-empty-reset">Xem tất cả sản phẩm</button>' +
        '</div>';
    } else {
      gridHtml = '<div id="catalog-grid" class="sf-product-grid">' +
        products.map(function (p) {
          var sp = p.sanPham;
          var hasSale = p.minPrice > 0 && p.minPrice < p.minBasePrice;
          var uniqueColors = [];
          var seenColor = {};
          p.variants.forEach(function (v) {
            if (v.trangThai === 1 && v.mauSac && !seenColor[v.mauSac.id]) {
              seenColor[v.mauSac.id] = true;
              uniqueColors.push(v.mauSac);
            }
          });
          return (
            '<article class="sf-product-card">' +
              '<div class="sf-product-thumb" data-open-product="' + sp.id + '">' +
                '<img src="' + esc(p.mainImage) + '" alt="' + esc(sp.tenSanPham) + '"/>' +
                '<div class="sf-product-badges">' +
                  (hasSale ? '<span class="badge badge-danger">Giảm giá</span>' : '') +
                  (p.totalStock === 0 ? '<span class="badge badge-muted">Hết hàng</span>' : (p.totalStock <= 5 ? '<span class="badge badge-warning">Sắp hết</span>' : '')) +
                '</div>' +
              '</div>' +
              '<div class="sf-product-body">' +
                '<div class="sf-product-cat">' + esc(p.danhMuc ? p.danhMuc.tenDanhMuc : '') + ' • ' + esc(sp.maSanPham) + '</div>' +
                '<h3 class="sf-product-name" data-open-product="' + sp.id + '">' + esc(sp.tenSanPham) + '</h3>' +
                '<div class="sf-product-colors">' +
                  uniqueColors.map(function (c) {
                    return '<span class="color-dot" style="background:' + esc(c.maMau) + ';" title="' + esc(c.tenMau) + '"></span>';
                  }).join('') +
                  '<span class="text-muted" style="font-size:11.5px;margin-left:4px;">' + p.variants.length + ' phiên bản</span>' +
                '</div>' +
                '<div class="sf-product-price-row">' +
                  '<span class="sf-price-current">' + UI.formatVND(p.minPrice) + '</span>' +
                  (hasSale ? '<span class="sf-price-old">' + UI.formatVND(p.minBasePrice) + '</span>' : '') +
                '</div>' +
                '<div class="sf-product-meta">' +
                  '<span>' + UI.Icons.eye + ' ' + sp.luotXem + ' lượt xem</span>' +
                  '<button type="button" class="btn btn-primary btn-sm" data-open-product="' + sp.id + '">Chọn mua</button>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
      '</div>';
    }

    return heroHtml + filterBar + gridHtml;
  }

  function openProductDetailModal(sanPhamId) {
    var detail = App.Controllers.SanPham.xemChiTiet(sanPhamId);
    if (!detail) return;
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var sp = detail.sanPham;
    var activeVariants = detail.variants.filter(function (v) { return v.trangThai === 1; });

    var colors = [];
    var seenC = {};
    var sizes = [];
    var seenS = {};
    activeVariants.forEach(function (v) {
      if (v.mauSac && !seenC[v.mauSac.id]) { seenC[v.mauSac.id] = true; colors.push(v.mauSac); }
      if (v.kichThuoc && !seenS[v.kichThuoc.id]) { seenS[v.kichThuoc.id] = true; sizes.push(v.kichThuoc); }
    });
    sizes.sort(function (a, b) { return a.thuTuHienThi - b.thuTuHienThi; });

    var selectedColorId = activeVariants[0] ? activeVariants[0].mauSacId : 0;
    var selectedSizeId = activeVariants[0] ? activeVariants[0].kichThuocId : 0;
    var selectedImgIdx = 0;

    var body =
      '<div class="pd-grid">' +
        '<div>' +
          '<div class="pd-main-img"><img id="pd-hero-img" src="' + esc(detail.mainImage) + '" alt="' + esc(sp.tenSanPham) + '"/></div>' +
          '<div class="pd-thumbs" id="pd-thumbs-list">' +
            detail.images.map(function (img, idx) {
              return '<button type="button" class="pd-thumb-btn ' + (idx === 0 ? 'active' : '') + '" data-img-idx="' + idx + '"><img src="' + esc(img.duongDanHinhAnh) + '" alt="thumb"/></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="text-muted mb-2" style="font-size:12.5px;font-weight:600;">' +
            esc(detail.danhMuc ? detail.danhMuc.tenDanhMuc : '') + ' • Mã SP: ' + esc(sp.maSanPham) + ' • Thương hiệu: ' + esc(sp.thuongHieu) +
          '</div>' +
          '<h2 style="margin:0 0 10px;font-size:21px;">' + esc(sp.tenSanPham) + '</h2>' +
          '<div id="pd-price-box" class="flex items-center gap-3 mb-3"></div>' +
          '<p style="color:var(--text-secondary);font-size:13.5px;margin:0 0 16px;">' + esc(sp.moTa) + '</p>' +
          '<div class="pd-option-group">' +
            '<span class="pd-option-label">Màu sắc: <span id="pd-color-name" class="text-accent"></span></span>' +
            '<div class="pd-option-list" id="pd-color-list"></div>' +
          '</div>' +
          '<div class="pd-option-group">' +
            '<span class="pd-option-label">Kích thước: <span id="pd-size-name" class="text-accent"></span></span>' +
            '<div class="pd-option-list" id="pd-size-list"></div>' +
          '</div>' +
          '<div id="pd-sku-stock" class="mb-3" style="font-size:13px;"></div>' +
          '<div class="flex items-center gap-3 mb-4">' +
            '<div class="qty-stepper">' +
              '<button type="button" id="pd-qty-dec">−</button>' +
              '<input type="number" id="pd-qty-input" value="1" min="1"/>' +
              '<button type="button" id="pd-qty-inc">+</button>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" id="pd-add-cart" style="flex:1;">' + UI.Icons.cart + ' Thêm vào giỏ hàng</button>' +
            '<button type="button" class="btn btn-dark" id="pd-buy-now">Mua ngay</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var modal = UI.openModal('Chi tiết sản phẩm', body, { size: 'lg' });
    if (!modal) return;

    function getCurrentVariant() {
      for (var i = 0; i < activeVariants.length; i++) {
        if (activeVariants[i].mauSacId === selectedColorId && activeVariants[i].kichThuocId === selectedSizeId) {
          return activeVariants[i];
        }
      }
      return null;
    }

    function syncUI() {
      var colorObj = colors.find(function (c) { return c.id === selectedColorId; });
      var sizeObj = sizes.find(function (s) { return s.id === selectedSizeId; });
      modal.body.querySelector('#pd-color-name').textContent = colorObj ? colorObj.tenMau : '';
      modal.body.querySelector('#pd-size-name').textContent = sizeObj ? sizeObj.tenKichThuoc : '';

      modal.body.querySelector('#pd-color-list').innerHTML = colors.map(function (c) {
        return '<button type="button" class="pd-chip ' + (c.id === selectedColorId ? 'active' : '') + '" data-sel-color="' + c.id + '">' +
          '<span class="color-dot" style="background:' + esc(c.maMau) + ';"></span>' + esc(c.tenMau) + '</button>';
      }).join('');

      modal.body.querySelector('#pd-size-list').innerHTML = sizes.map(function (s) {
        var exists = activeVariants.some(function (v) { return v.mauSacId === selectedColorId && v.kichThuocId === s.id; });
        return '<button type="button" class="pd-chip ' + (s.id === selectedSizeId ? 'active' : '') + '" ' + (!exists ? 'disabled' : '') + ' data-sel-size="' + s.id + '">' + esc(s.tenKichThuoc) + '</button>';
      }).join('');

      var v = getCurrentVariant();
      var priceBox = modal.body.querySelector('#pd-price-box');
      var skuBox = modal.body.querySelector('#pd-sku-stock');
      var addBtn = modal.body.querySelector('#pd-add-cart');
      var buyBtn = modal.body.querySelector('#pd-buy-now');

      if (!v) {
        priceBox.innerHTML = '<span class="badge badge-muted">Phiên bản này hiện chưa có</span>';
        skuBox.innerHTML = '';
        addBtn.disabled = true;
        buyBtn.disabled = true;
      } else {
        var curPrice = v.layGiaHienTai();
        var hasSale = v.giaKhuyenMai > 0 && v.giaKhuyenMai < v.giaBan;
        priceBox.innerHTML =
          '<span class="sf-price-current" style="font-size:22px;">' + UI.formatVND(curPrice) + '</span>' +
          (hasSale ? '<span class="sf-price-old" style="font-size:15px;">' + UI.formatVND(v.giaBan) + '</span>' : '') +
          (hasSale ? '<span class="badge badge-danger">-' + Math.round((1 - curPrice / v.giaBan) * 100) + '%</span>' : '');
        skuBox.innerHTML =
          '<span>SKU: <strong class="font-mono">' + esc(v.maSku) + '</strong></span> • ' +
          (v.soLuongTon > 0
            ? '<span class="text-success fw-600">Còn ' + v.soLuongTon + ' sản phẩm trong kho</span>'
            : '<span class="text-danger fw-600">Hết hàng</span>');
        addBtn.disabled = v.soLuongTon <= 0;
        buyBtn.disabled = v.soLuongTon <= 0;
      }

      modal.body.querySelectorAll('[data-sel-color]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedColorId = Number(btn.getAttribute('data-sel-color'));
          // If current size unavailable for this color, pick first available
          var hasCombo = activeVariants.some(function (av) { return av.mauSacId === selectedColorId && av.kichThuocId === selectedSizeId; });
          if (!hasCombo) {
            var firstMatch = activeVariants.find(function (av) { return av.mauSacId === selectedColorId; });
            if (firstMatch) selectedSizeId = firstMatch.kichThuocId;
          }
          var col = colors.find(function (c) { return c.id === selectedColorId; });
          if (col && selectedImgIdx === 0) {
            modal.body.querySelector('#pd-hero-img').src = App.Art.renderGarmentDataUri(sp.garmentType, col.maMau, sp.maSanPham + ' • ' + col.tenMau, 'front');
          }
          syncUI();
        });
      });

      modal.body.querySelectorAll('[data-sel-size]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedSizeId = Number(btn.getAttribute('data-sel-size'));
          syncUI();
        });
      });
    }

    modal.body.querySelectorAll('[data-img-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedImgIdx = Number(btn.getAttribute('data-img-idx'));
        modal.body.querySelectorAll('.pd-thumb-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var imgObj = detail.images[selectedImgIdx];
        if (imgObj) modal.body.querySelector('#pd-hero-img').src = imgObj.duongDanHinhAnh;
      });
    });

    var qtyInput = modal.body.querySelector('#pd-qty-input');
    modal.body.querySelector('#pd-qty-dec').addEventListener('click', function () {
      qtyInput.value = Math.max(1, Number(qtyInput.value || 1) - 1);
    });
    modal.body.querySelector('#pd-qty-inc').addEventListener('click', function () {
      qtyInput.value = Number(qtyInput.value || 1) + 1;
    });

    function handleAdd(goToCheckout) {
      var user = App.Store.getCurrentUser();
      if (!user) {
        UI.toast('Vui lòng đăng nhập để mua hàng.', 'warning');
        modal.close();
        App.AuthViews.openLoginModal(function () {
          App.Router.render();
          openProductDetailModal(sanPhamId);
        });
        return;
      }
      var v = getCurrentVariant();
      if (!v) return;
      var qty = Number(qtyInput.value || 1);
      var res = App.Controllers.GioHang.themVaoGio(user.id, v.id, qty);
      if (!res.ok) {
        UI.toast(res.message, 'error');
        return;
      }
      UI.toast(res.message, 'success');
      modal.close();
      if (goToCheckout) {
        StorefrontState.page = 'checkout';
        StorefrontState.cartDrawerOpen = false;
      } else {
        StorefrontState.cartDrawerOpen = true;
      }
      App.Router.render();
    }

    modal.body.querySelector('#pd-add-cart').addEventListener('click', function () { handleAdd(false); });
    modal.body.querySelector('#pd-buy-now').addEventListener('click', function () { handleAdd(true); });

    syncUI();
  }

  function renderCartDrawer(user, cart) {
    if (!StorefrontState.cartDrawerOpen) return '';
    var UI = App.UI;
    var esc = UI.escapeHtml;

    var itemsHtml = '';
    if (!user) {
      itemsHtml = '<div class="empty-state"><p>Vui lòng đăng nhập để xem giỏ hàng của bạn.</p><button type="button" class="btn btn-primary btn-sm" id="drawer-login-btn">Đăng nhập ngay</button></div>';
    } else if (!cart || cart.items.length === 0) {
      itemsHtml = '<div class="empty-state"><div class="empty-state-icon">' + UI.Icons.cart + '</div><p>Giỏ hàng của bạn đang trống.</p></div>';
    } else {
      itemsHtml = cart.items.map(function (it) {
        var v = it.variantInfo;
        return (
          '<div class="cart-item-row">' +
            '<img class="cart-item-img" src="' + esc(v.image) + '" alt=""/>' +
            '<div style="flex:1;min-width:0;">' +
              '<div class="fw-600" style="font-size:13.5px;">' + esc(v.sanPham.tenSanPham) + '</div>' +
              '<div class="text-muted" style="font-size:12px;">' + esc(v.mauSac ? v.mauSac.tenMau : '') + ' / ' + esc(v.kichThuoc ? v.kichThuoc.tenKichThuoc : '') + ' • Tồn: ' + v.variant.soLuongTon + '</div>' +
              '<div class="text-accent fw-700 mt-2">' + UI.formatVND(it.donGia) + '</div>' +
              '<div class="flex items-center justify-between mt-2">' +
                '<div class="qty-stepper">' +
                  '<button type="button" data-cart-dec="' + it.chiTiet.id + '" data-cur-qty="' + it.chiTiet.soLuong + '">−</button>' +
                  '<input type="number" value="' + it.chiTiet.soLuong + '" min="1" data-cart-qty="' + it.chiTiet.id + '"/>' +
                  '<button type="button" data-cart-inc="' + it.chiTiet.id + '" data-cur-qty="' + it.chiTiet.soLuong + '">+</button>' +
                '</div>' +
                '<button type="button" class="btn btn-ghost btn-sm text-danger" data-cart-del="' + it.chiTiet.id + '">' + UI.Icons.trash + '</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    return (
      '<div class="drawer-backdrop" id="cart-drawer-backdrop">' +
        '<div class="drawer-panel">' +
          '<div class="modal-header">' +
            '<h3 class="modal-title">Giỏ hàng (' + (cart ? cart.totalQuantity : 0) + ')</h3>' +
            '<button type="button" class="modal-close" id="cart-drawer-close">' + UI.Icons.x + '</button>' +
          '</div>' +
          '<div class="drawer-body">' + itemsHtml + '</div>' +
          (user && cart && cart.items.length > 0
            ? '<div class="drawer-footer">' +
                '<div class="flex justify-between items-center mb-3">' +
                  '<span class="text-secondary fw-600">Tạm tính:</span>' +
                  '<span class="sf-price-current" style="font-size:19px;">' + UI.formatVND(cart.subtotal) + '</span>' +
                '</div>' +
                '<button type="button" class="btn btn-primary btn-lg" style="width:100%;" id="drawer-checkout-btn">Tiến hành Đặt hàng</button>' +
              '</div>'
            : '') +
        '</div>' +
      '</div>'
    );
  }

  function renderCheckoutPage(user, cart) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    if (!user) {
      return '<div class="card empty-state"><p>Vui lòng đăng nhập để tiến hành đặt hàng.</p><button type="button" class="btn btn-primary" id="co-login-btn">Đăng nhập</button></div>';
    }
    if (!cart || cart.items.length === 0) {
      return '<div class="card empty-state"><h3>Giỏ hàng đang trống</h3><p>Hãy chọn thêm sản phẩm vào giỏ hàng trước khi đặt hàng.</p><button type="button" class="btn btn-primary" id="co-back-shop">Quay lại mua sắm</button></div>';
    }

    var activePromos = App.Controllers.KhuyenMai.list({ onlyActive: true });
    var discount = 0;
    if (StorefrontState.checkoutPromoCode) {
      var checkKm = App.Controllers.KhuyenMai.kiemTraVaApDung(StorefrontState.checkoutPromoCode, cart.subtotal);
      if (checkKm.ok) {
        StorefrontState.checkoutPromoResult = checkKm;
        discount = checkKm.giamGia;
      } else {
        StorefrontState.checkoutPromoResult = null;
      }
    }
    var finalTotal = Math.max(0, cart.subtotal - discount);

    return (
      '<div class="mb-3 flex items-center justify-between">' +
        '<h2 style="margin:0;">Đặt hàng & Thanh toán</h2>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="co-back-shop">← Tiếp tục mua sắm</button>' +
      '</div>' +
      '<div class="checkout-grid">' +
        '<div>' +
          '<div class="card mb-4">' +
            '<div class="card-header"><h3 class="card-title">1. Thông tin giao hàng</h3>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="co-fill-default">Dùng địa chỉ tài khoản</button>' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="form-row">' +
                '<div class="form-group"><label class="form-label">Tên người nhận <span class="req">*</span></label><input id="co-name" class="form-control" value="' + esc(user.hoTen) + '"/></div>' +
                '<div class="form-group"><label class="form-label">Số điện thoại <span class="req">*</span></label><input id="co-phone" class="form-control" value="' + esc(user.soDienThoai) + '"/></div>' +
              '</div>' +
              '<div class="form-group"><label class="form-label">Địa chỉ giao hàng <span class="req">*</span></label><input id="co-address" class="form-control" value="' + esc(user.diaChi) + '" placeholder="Nhập địa chỉ nhận hàng chi tiết"/></div>' +
              '<div class="form-group" style="margin-bottom:0;"><label class="form-label">Ghi chú đơn hàng</label><textarea id="co-note" class="form-control" rows="2" placeholder="VD: Giao giờ hành chính, gọi trước khi giao..."></textarea></div>' +
            '</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-header"><h3 class="card-title">2. Phương thức thanh toán</h3></div>' +
            '<div class="card-body">' +
              '<label class="payment-option-card active" data-pm-card="0">' +
                '<input type="radio" name="co-payment" value="0" checked style="margin-top:3px;"/>' +
                '<div><strong>Thanh toán tiền mặt khi nhận hàng (COD)</strong><div class="text-muted" style="font-size:12.5px;">Kiểm tra hàng trước khi thanh toán cho đơn vị vận chuyển.</div></div>' +
              '</label>' +
              '<label class="payment-option-card" data-pm-card="1">' +
                '<input type="radio" name="co-payment" value="1" style="margin-top:3px;"/>' +
                '<div><strong>Thanh toán QR Chuyển khoản (Cổng VNPay)</strong><div class="text-muted" style="font-size:12.5px;">Quét mã QR xác nhận thanh toán trực tuyến tức thì.</div></div>' +
              '</label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-header"><h3 class="card-title">3. Tổng hợp đơn hàng (' + cart.totalQuantity + ' SP)</h3></div>' +
          '<div class="card-body">' +
            cart.items.map(function (it) {
              var v = it.variantInfo;
              return (
                '<div class="flex justify-between items-center mb-3" style="gap:10px;">' +
                  '<div class="flex items-center gap-2" style="min-width:0;">' +
                    '<img src="' + esc(v.image) + '" style="width:48px;height:48px;border-radius:8px;border:1px solid var(--border);object-fit:cover;"/>' +
                    '<div><div class="fw-600" style="font-size:13px;">' + esc(v.sanPham.tenSanPham) + '</div>' +
                    '<div class="text-muted" style="font-size:12px;">' + esc(v.mauSac ? v.mauSac.tenMau : '') + ' / ' + esc(v.kichThuoc ? v.kichThuoc.tenKichThuoc : '') + ' × ' + it.chiTiet.soLuong + '</div></div>' +
                  '</div>' +
                  '<div class="fw-600">' + UI.formatVND(it.thanhTien) + '</div>' +
                '</div>'
              );
            }).join('') +
            '<div style="border-top:1px solid var(--border);padding-top:14px;margin-top:10px;">' +
              '<label class="form-label">Mã khuyến mãi</label>' +
              '<div class="flex gap-2 mb-2">' +
                '<input id="co-promo-input" class="form-control" placeholder="Nhập mã (VD: SALE10)" value="' + esc(StorefrontState.checkoutPromoCode) + '"/>' +
                '<button type="button" class="btn btn-secondary" id="co-apply-promo">Áp dụng</button>' +
              '</div>' +
              '<div class="flex gap-2 mb-3" style="flex-wrap:wrap;">' +
                activePromos.map(function (km) {
                  return '<button type="button" class="badge badge-accent" style="cursor:pointer;" data-pick-promo="' + esc(km.maKhuyenMai) + '">' + esc(km.maKhuyenMai) + ' (-' + km.phanTramKhuyenMai + '%)</button>';
                }).join('') +
              '</div>' +
              '<div class="flex justify-between mb-2"><span>Tạm tính:</span><span>' + UI.formatVND(cart.subtotal) + '</span></div>' +
              '<div class="flex justify-between mb-2"><span>Giảm giá:</span><span class="text-success fw-600">-' + UI.formatVND(discount) + '</span></div>' +
              '<div class="flex justify-between mb-4" style="font-size:18px;font-weight:800;border-top:1px solid var(--border);padding-top:10px;">' +
                '<span>Tổng thanh toán:</span><span class="text-accent">' + UI.formatVND(finalTotal) + '</span>' +
              '</div>' +
              '<button type="button" class="btn btn-primary btn-lg" style="width:100%;" id="co-submit-order">Xác nhận đặt hàng</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function openVNPayModal(vnpaySession) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var body =
      '<div class="vnpay-box">' +
        '<div style="font-weight:800;font-size:17px;color:#1D4ED8;">CỔNG THANH TOÁN QR VNPAY</div>' +
        '<div class="text-muted" style="font-size:12.5px;">Mã giao dịch: <strong class="font-mono">' + esc(vnpaySession.maGiaoDich) + '</strong> • Mã ĐH: <strong>' + esc(vnpaySession.maDonHang) + '</strong></div>' +
        '<div class="vnpay-qr-wrap">' + UI.renderQrSvg(vnpaySession.maDonHang + '-' + vnpaySession.maGiaoDich) + '</div>' +
        '<div style="font-size:22px;font-weight:800;color:var(--accent);margin-bottom:4px;">' + UI.formatVND(vnpaySession.soTien) + '</div>' +
        '<div class="text-secondary" style="font-size:12.5px;margin-bottom:16px;">Nội dung CK: <strong>THANHTOAN ' + esc(vnpaySession.maDonHang) + '</strong></div>' +
        '<div class="flex gap-2" style="justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-success" id="vnpay-ok">' + UI.Icons.check + ' Xác nhận thanh toán thành công</button>' +
          '<button type="button" class="btn btn-outline-danger" id="vnpay-fail">' + UI.Icons.x + ' Mô phỏng thanh toán thất bại</button>' +
        '</div>' +
      '</div>';

    var modal = UI.openModal('Thanh toán trực tuyến VNPay', body, { size: 'sm', closeOnBackdrop: false });
    if (!modal) return;

    modal.body.querySelector('#vnpay-ok').addEventListener('click', function () {
      var res = App.Controllers.DatHang.hoanTatThanhToanVNPay(vnpaySession, true);
      if (!res.ok) { UI.toast(res.message, 'error'); return; }
      modal.close();
      StorefrontState.checkoutPromoCode = '';
      StorefrontState.checkoutPromoResult = null;
      StorefrontState.page = 'orders';
      UI.toast('Thanh toán VNPay & Đặt hàng thành công!', 'success');
      App.Router.render();
    });

    modal.body.querySelector('#vnpay-fail').addEventListener('click', function () {
      var res = App.Controllers.DatHang.hoanTatThanhToanVNPay(vnpaySession, false);
      modal.close();
      UI.toast(res.message, 'error');
    });
  }

  function renderOrderStepper(status) {
    var s = Number(status);
    if (s === 4) {
      return '<div class="order-stepper"><div class="order-step failed"><div class="order-step-dot">✕</div><span>Giao hàng thất bại / Đã hủy</span></div></div>';
    }
    var steps = ['Đã đặt', 'Đang chuẩn bị', 'Đang giao hàng', 'Giao thành công'];
    return '<div class="order-stepper">' +
      steps.map(function (lbl, idx) {
        var cls = idx < s ? 'done' : (idx === s ? 'active' : '');
        return '<div class="order-step ' + cls + '"><div class="order-step-dot">' + (idx < s ? '✓' : (idx + 1)) + '</div><span>' + lbl + '</span></div>';
      }).join('') +
    '</div>';
  }

  function renderCustomerOrdersPage(user) {
    var UI = App.UI;
    var esc = UI.escapeHtml;
    var orders = App.Controllers.DonHang.list(user, { trangThaiMua: StorefrontState.orderFilterStatus });

    return (
      '<div class="mb-4 flex items-center justify-between flex-wrap gap-2">' +
        '<div><h2 style="margin:0;">Đơn hàng của tôi</h2><div class="text-muted">Theo dõi trạng thái xử lý và lịch sử mua hàng</div></div>' +
        '<div class="flex gap-2">' +
          '<select id="cust-order-filter" class="form-control" style="width:200px;">' +
            '<option value="">Tất cả trạng thái</option>' +
            '<option value="0" ' + (StorefrontState.orderFilterStatus === '0' ? 'selected' : '') + '>Đã đặt</option>' +
            '<option value="1" ' + (StorefrontState.orderFilterStatus === '1' ? 'selected' : '') + '>Đang chuẩn bị</option>' +
            '<option value="2" ' + (StorefrontState.orderFilterStatus === '2' ? 'selected' : '') + '>Đang giao hàng</option>' +
            '<option value="3" ' + (StorefrontState.orderFilterStatus === '3' ? 'selected' : '') + '>Giao thành công</option>' +
            '<option value="4" ' + (StorefrontState.orderFilterStatus === '4' ? 'selected' : '') + '>Giao thất bại / Hủy</option>' +
          '</select>' +
          '<button type="button" class="btn btn-primary btn-sm" id="cust-back-shop">Tiếp tục mua hàng</button>' +
        '</div>' +
      '</div>' +
      (orders.length === 0
        ? '<div class="card empty-state"><p>Không tìm thấy đơn hàng nào.</p></div>'
        : orders.map(function (od) {
            var d = od.donHang;
            return (
              '<div class="card mb-4">' +
                '<div class="card-header">' +
                  '<div class="flex items-center gap-3 flex-wrap">' +
                    '<strong class="font-mono" style="font-size:15px;">' + esc(d.maDonHang) + '</strong>' +
                    UI.orderStatusBadge(d.trangThaiMua) +
                    UI.paymentStatusBadge(d.trangThaiThanhToan) +
                    '<span class="text-muted" style="font-size:12.5px;">' + UI.formatDateTime(d.thoiGianDatHang) + '</span>' +
                  '</div>' +
                  '<div class="flex gap-2">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-cust-print="' + d.id + '">' + UI.Icons.print + ' In hóa đơn</button>' +
                    (d.trangThaiMua === 0
                      ? '<button type="button" class="btn btn-outline-danger btn-sm" data-cust-cancel="' + d.id + '">Hủy đơn hàng</button>'
                      : '') +
                  '</div>' +
                '</div>' +
                '<div class="card-body">' +
                  renderOrderStepper(d.trangThaiMua) +
                  '<div class="text-secondary mb-3" style="font-size:13px;">' +
                    '<strong>Người nhận:</strong> ' + esc(d.tenNguoiNhan) + ' (' + esc(d.soDienThoaiNguoiNhan) + ') • ' +
                    '<strong>Địa chỉ:</strong> ' + esc(d.diaChiGiaoHang) + ' • ' +
                    '<strong>Hình thức:</strong> ' + esc(App.Enums.PHUONG_THUC_THANH_TOAN_LABELS[d.phuongThucThanhToan]) +
                  '</div>' +
                  '<div class="table-wrap"><table class="data-table"><thead><tr><th>Sản phẩm</th><th>Phân loại</th><th>SL</th><th class="text-right">Đơn giá</th><th class="text-right">Thành tiền</th></tr></thead><tbody>' +
                    od.items.map(function (it) {
                      var v = it.variantInfo;
                      return '<tr><td><strong>' + esc(v && v.sanPham ? v.sanPham.tenSanPham : '') + '</strong></td>' +
                        '<td>' + esc(v ? ((v.mauSac ? v.mauSac.tenMau : '') + ' / ' + (v.kichThuoc ? v.kichThuoc.tenKichThuoc : '')) : '') + '</td>' +
                        '<td>' + it.chiTiet.soLuong + '</td>' +
                        '<td class="text-right">' + UI.formatVND(it.chiTiet.donGia) + '</td>' +
                        '<td class="text-right fw-600">' + UI.formatVND(it.chiTiet.thanhTien) + '</td></tr>';
                    }).join('') +
                  '</tbody></table></div>' +
                  '<div class="text-right mt-3">' +
                    (d.tienGiam > 0 ? '<span class="text-muted" style="margin-right:16px;">Giảm giá: -' + UI.formatVND(d.tienGiam) + '</span>' : '') +
                    'Tổng cộng: <strong class="text-accent" style="font-size:17px;">' + UI.formatVND(d.tongTien) + '</strong>' +
                  '</div>' +
                '</div>' +
              '</div>'
            );
          }).join(''))
    );
  }

  function render(rootEl) {
    var user = App.Store.getCurrentUser();
    var cart = user ? App.Controllers.GioHang.getCart(user.id) : { items: [], totalQuantity: 0, subtotal: 0 };

    var mainHtml = '';
    if (StorefrontState.page === 'checkout') {
      mainHtml = renderCheckoutPage(user, cart);
    } else if (StorefrontState.page === 'orders' && user) {
      mainHtml = renderCustomerOrdersPage(user);
    } else {
      StorefrontState.page = 'catalog';
      mainHtml = renderCatalogPage();
    }

    rootEl.innerHTML =
      '<div class="sf-shell">' +
        renderHeader(user, cart) +
        '<main class="sf-main">' + mainHtml + '</main>' +
        '<footer class="sf-footer"><div class="sf-footer-inner">' +
          '<div><strong>N11 FASHION STUDIO</strong> — Website Quản lý Cửa hàng Quần áo (Bài tập lớn PTTK Hướng Đối Tượng - Nhóm 11 - ĐH GTVT)</div>' +
          '<div>Hỗ trợ 3 vai trò: Khách hàng • Nhân viên • Quản lý (Admin)</div>' +
        '</div></footer>' +
        renderCartDrawer(user, cart) +
      '</div>';

    bindEvents(rootEl, user, cart);
  }

  function bindEvents(rootEl, user, cart) {
    var UI = App.UI;
    var q = function (sel) { return rootEl.querySelector(sel); };
    var qa = function (sel) { return rootEl.querySelectorAll(sel); };

    if (q('#sf-logo-home')) q('#sf-logo-home').addEventListener('click', function () {
      StorefrontState.page = 'catalog';
      App.Router.render();
    });
    if (q('#sf-btn-login')) q('#sf-btn-login').addEventListener('click', function () { App.AuthViews.openLoginModal(); });
    if (q('#sf-btn-register')) q('#sf-btn-register').addEventListener('click', function () { App.AuthViews.openRegisterModal(); });
    if (q('#sf-btn-profile')) q('#sf-btn-profile').addEventListener('click', function () { App.AuthViews.openProfileModal(user); });
    if (q('#sf-btn-dashboard')) q('#sf-btn-dashboard').addEventListener('click', function () { App.Router.go('dashboard'); });
    if (q('#sf-btn-orders')) q('#sf-btn-orders').addEventListener('click', function () {
      StorefrontState.page = 'orders';
      App.Router.render();
    });
    if (q('#sf-btn-logout')) q('#sf-btn-logout').addEventListener('click', function () {
      var res = App.Controllers.Auth.dangXuat();
      UI.toast(res.message, 'info');
      StorefrontState.page = 'catalog';
      StorefrontState.cartDrawerOpen = false;
      App.Router.render();
    });

    if (q('#sf-btn-cart')) q('#sf-btn-cart').addEventListener('click', function () {
      StorefrontState.cartDrawerOpen = true;
      App.Router.render();
    });

    var searchInput = q('#sf-search-input');
    if (searchInput) {
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          StorefrontState.filters.keyword = searchInput.value;
          StorefrontState.page = 'catalog';
          App.Router.render();
        }
      });
      searchInput.addEventListener('input', function () {
        StorefrontState.filters.keyword = searchInput.value;
        if (StorefrontState.page === 'catalog') {
          clearTimeout(StorefrontState._searchTimer);
          StorefrontState._searchTimer = setTimeout(function () {
            App.Router.render();
            var inp = document.getElementById('sf-search-input');
            if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
          }, 220);
        }
      });
    }

    qa('[data-cat-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        StorefrontState.filters.danhMucId = Number(btn.getAttribute('data-cat-id'));
        StorefrontState.page = 'catalog';
        App.Router.render();
      });
    });

    if (q('#sf-filter-price')) q('#sf-filter-price').addEventListener('change', function (e) {
      StorefrontState.filters.priceRange = e.target.value;
      App.Router.render();
    });
    if (q('#sf-filter-sort')) q('#sf-filter-sort').addEventListener('change', function (e) {
      StorefrontState.filters.sort = e.target.value;
      App.Router.render();
    });
    qa('[data-filter-color]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        StorefrontState.filters.mauSacId = Number(btn.getAttribute('data-filter-color'));
        App.Router.render();
      });
    });
    qa('[data-filter-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        StorefrontState.filters.kichThuocId = Number(btn.getAttribute('data-filter-size'));
        App.Router.render();
      });
    });

    function resetFilters() {
      StorefrontState.filters = { keyword: '', danhMucId: 0, mauSacId: 0, kichThuocId: 0, priceRange: '', sort: 'newest' };
      App.Router.render();
    }
    if (q('#sf-filter-reset')) q('#sf-filter-reset').addEventListener('click', resetFilters);
    if (q('#sf-empty-reset')) q('#sf-empty-reset').addEventListener('click', resetFilters);

    qa('[data-copy-promo]').forEach(function (el) {
      el.addEventListener('click', function () {
        var code = el.getAttribute('data-copy-promo');
        StorefrontState.checkoutPromoCode = code;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(function () {});
        }
        UI.toast('Đã sao chép mã khuyến mãi: ' + code, 'success');
      });
    });

    qa('[data-open-product]').forEach(function (el) {
      el.addEventListener('click', function () {
        openProductDetailModal(Number(el.getAttribute('data-open-product')));
      });
    });

    // Cart Drawer Events
    if (q('#cart-drawer-close')) q('#cart-drawer-close').addEventListener('click', function () {
      StorefrontState.cartDrawerOpen = false;
      App.Router.render();
    });
    if (q('#cart-drawer-backdrop')) q('#cart-drawer-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'cart-drawer-backdrop') {
        StorefrontState.cartDrawerOpen = false;
        App.Router.render();
      }
    });
    if (q('#drawer-login-btn')) q('#drawer-login-btn').addEventListener('click', function () {
      StorefrontState.cartDrawerOpen = false;
      App.AuthViews.openLoginModal();
    });
    if (q('#drawer-checkout-btn')) q('#drawer-checkout-btn').addEventListener('click', function () {
      StorefrontState.cartDrawerOpen = false;
      StorefrontState.page = 'checkout';
      App.Router.render();
    });

    qa('[data-cart-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-cart-dec'));
        var cur = Number(btn.getAttribute('data-cur-qty'));
        if (cur <= 1) return;
        var res = App.Controllers.GioHang.capNhatSoLuong(user.id, id, cur - 1);
        if (!res.ok) UI.toast(res.message, 'error');
        App.Router.render();
      });
    });
    qa('[data-cart-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-cart-inc'));
        var cur = Number(btn.getAttribute('data-cur-qty'));
        var res = App.Controllers.GioHang.capNhatSoLuong(user.id, id, cur + 1);
        if (!res.ok) UI.toast(res.message, 'error');
        App.Router.render();
      });
    });
    qa('[data-cart-qty]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var id = Number(inp.getAttribute('data-cart-qty'));
        var res = App.Controllers.GioHang.capNhatSoLuong(user.id, id, inp.value);
        if (!res.ok) UI.toast(res.message, 'error');
        App.Router.render();
      });
    });
    qa('[data-cart-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-cart-del'));
        UI.confirm('Xóa sản phẩm', 'Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?', function () {
          var res = App.Controllers.GioHang.xoaKhoiGio(user.id, id);
          UI.toast(res.message, 'info');
          App.Router.render();
        }, 'Xóa', true);
      });
    });

    // Checkout Events
    if (q('#co-login-btn')) q('#co-login-btn').addEventListener('click', function () { App.AuthViews.openLoginModal(); });
    if (q('#co-back-shop')) q('#co-back-shop').addEventListener('click', function () {
      StorefrontState.page = 'catalog';
      App.Router.render();
    });
    if (q('#co-fill-default')) q('#co-fill-default').addEventListener('click', function () {
      q('#co-name').value = user.hoTen || '';
      q('#co-phone').value = user.soDienThoai || '';
      q('#co-address').value = user.diaChi || '';
    });
    qa('[data-pm-card]').forEach(function (lbl) {
      lbl.addEventListener('click', function () {
        qa('[data-pm-card]').forEach(function (x) { x.classList.remove('active'); });
        lbl.classList.add('active');
      });
    });
    if (q('#co-apply-promo')) q('#co-apply-promo').addEventListener('click', function () {
      var code = q('#co-promo-input').value;
      var res = App.Controllers.KhuyenMai.kiemTraVaApDung(code, cart.subtotal);
      if (!res.ok) {
        StorefrontState.checkoutPromoCode = '';
        StorefrontState.checkoutPromoResult = null;
        UI.toast(res.message, 'error');
      } else {
        StorefrontState.checkoutPromoCode = res.khuyenMai.maKhuyenMai;
        StorefrontState.checkoutPromoResult = res;
        UI.toast(res.message, 'success');
      }
      App.Router.render();
    });
    qa('[data-pick-promo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        StorefrontState.checkoutPromoCode = btn.getAttribute('data-pick-promo');
        UI.toast('Đã áp dụng mã ' + StorefrontState.checkoutPromoCode, 'success');
        App.Router.render();
      });
    });
    if (q('#co-submit-order')) q('#co-submit-order').addEventListener('click', function () {
      var pmRadio = rootEl.querySelector('input[name="co-payment"]:checked');
      var payload = {
        shippingInfo: {
          tenNguoiNhan: q('#co-name').value,
          soDienThoaiNguoiNhan: q('#co-phone').value,
          diaChiGiaoHang: q('#co-address').value,
          ghiChu: q('#co-note').value
        },
        phuongThucThanhToan: pmRadio ? Number(pmRadio.value) : 0,
        maKhuyenMai: StorefrontState.checkoutPromoCode
      };
      var res = App.Controllers.DatHang.datHang(user.id, payload);
      if (!res.ok) {
        UI.toast(res.message, 'error');
        return;
      }
      if (res.requireVNPay) {
        openVNPayModal(res.vnpaySession);
        return;
      }
      StorefrontState.checkoutPromoCode = '';
      StorefrontState.checkoutPromoResult = null;
      StorefrontState.page = 'orders';
      UI.toast(res.message, 'success');
      App.Router.render();
    });

    // Customer Order Events
    if (q('#cust-order-filter')) q('#cust-order-filter').addEventListener('change', function (e) {
      StorefrontState.orderFilterStatus = e.target.value;
      App.Router.render();
    });
    if (q('#cust-back-shop')) q('#cust-back-shop').addEventListener('click', function () {
      StorefrontState.page = 'catalog';
      App.Router.render();
    });
    qa('[data-cust-print]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var od = App.Controllers.DonHang.getDetail(user, Number(btn.getAttribute('data-cust-print')));
        if (od) App.Exporter.printInvoice(od);
      });
    });
    qa('[data-cust-cancel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var orderId = Number(btn.getAttribute('data-cust-cancel'));
        UI.confirm('Hủy đơn hàng', 'Bạn có chắc chắn muốn hủy đơn hàng này? Tồn kho sản phẩm sẽ được hoàn lại.', function () {
          var res = App.Controllers.DonHang.huyDonHangKhachHang(user, orderId);
          UI.toast(res.message, res.ok ? 'success' : 'error');
          App.Router.render();
        }, 'Xác nhận hủy', true);
      });
    });
  }

  App.StorefrontViews = {
    render: render,
    state: StorefrontState,
    openProductDetailModal: openProductDetailModal
  };
})(window);
