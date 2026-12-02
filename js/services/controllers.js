(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  function getStore() { return App.Store; }
  function E() { return App.Enums; }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    return /^0\d{9,10}$/.test(String(phone || '').trim());
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  /* ========================================================================
     1. AuthController (UC 2.1.4 Đăng nhập, 2.1.5 Đăng ký, 2.1.6 Đăng xuất, 1.4 Thông tin cá nhân)
     ======================================================================== */
  var AuthController = {
    dangNhap: function (identifier, matKhau) {
      var idStr = String(identifier || '').trim();
      var passStr = String(matKhau || '');
      var missingFields = [];
      if (!idStr) missingFields.push('identifier');
      if (!passStr) missingFields.push('matKhau');
      if (missingFields.length > 0) {
        return {
          ok: false,
          message: 'Vui lòng nhập đầy đủ thông tin',
          missingFields: missingFields
        };
      }

      var db = getStore().getState();
      var hashed = App.Seed.hashPassword(passStr);
      var found = null;
      for (var i = 0; i < db.nguoiDungs.length; i++) {
        var u = db.nguoiDungs[i];
        if (u.tenDangNhap.toLowerCase() === idStr.toLowerCase() || u.email.toLowerCase() === idStr.toLowerCase()) {
          found = u;
          break;
        }
      }

      if (!found || found.matKhau !== hashed) {
        return { ok: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác.' };
      }

      if (Number(found.trangThai) !== E().TRANG_THAI.HOAT_DONG) {
        return {
          ok: false,
          locked: true,
          message: 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ quản trị viên.'
        };
      }

      getStore().setSessionUserId(found.id);
      getStore().getOrCreateCartForUser(found.id);
      var entity = App.Models.createUserEntity(found);
      var redirectView = entity.isCustomer() ? 'storefront' : 'dashboard';
      return {
        ok: true,
        user: entity,
        redirectView: redirectView,
        message: 'Đăng nhập thành công! Chào mừng ' + entity.hoTen
      };
    },

    dangKy: function (data) {
      data = data || {};
      var tenDangNhap = String(data.tenDangNhap || '').trim();
      var hoTen = String(data.hoTen || '').trim();
      var email = String(data.email || '').trim();
      var soDienThoai = String(data.soDienThoai || '').trim();
      var diaChi = String(data.diaChi || '').trim();
      var matKhau = String(data.matKhau || '');
      var xacNhanMatKhau = String(data.xacNhanMatKhau || '');

      var missing = [];
      if (!tenDangNhap) missing.push('tenDangNhap');
      if (!hoTen) missing.push('hoTen');
      if (!email) missing.push('email');
      if (!soDienThoai) missing.push('soDienThoai');
      if (!matKhau) missing.push('matKhau');
      if (missing.length > 0) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ thông tin', missingFields: missing };
      }

      if (!/^[a-zA-Z0-9_]{4,30}$/.test(tenDangNhap)) {
        return { ok: false, message: 'Tên đăng nhập phải từ 4-30 ký tự (chữ, số, dấu _).', missingFields: ['tenDangNhap'] };
      }
      if (!isValidEmail(email)) {
        return { ok: false, message: 'Email không đúng định dạng.', missingFields: ['email'] };
      }
      if (!isValidPhone(soDienThoai)) {
        return { ok: false, message: 'Số điện thoại phải bắt đầu bằng 0 và gồm 10-11 chữ số.', missingFields: ['soDienThoai'] };
      }
      if (matKhau.length < 6) {
        return { ok: false, message: 'Mật khẩu phải có ít nhất 6 ký tự.', missingFields: ['matKhau'] };
      }
      if (xacNhanMatKhau && matKhau !== xacNhanMatKhau) {
        return { ok: false, message: 'Mật khẩu xác nhận không khớp.', missingFields: ['xacNhanMatKhau'] };
      }

      var db = getStore().getState();
      for (var i = 0; i < db.nguoiDungs.length; i++) {
        var u = db.nguoiDungs[i];
        if (u.tenDangNhap.toLowerCase() === tenDangNhap.toLowerCase()) {
          return { ok: false, message: 'Tên đăng nhập đã tồn tại trong hệ thống.', missingFields: ['tenDangNhap'] };
        }
        if (u.email.toLowerCase() === email.toLowerCase()) {
          return { ok: false, message: 'Email này đã được đăng ký tài khoản.', missingFields: ['email'] };
        }
      }

      var newId = getStore().nextId('nguoiDungs');
      var now = new Date().toISOString();
      var newUser = {
        id: newId,
        tenDangNhap: tenDangNhap,
        matKhau: App.Seed.hashPassword(matKhau),
        hoTen: hoTen,
        email: email,
        soDienThoai: soDienThoai,
        diaChi: diaChi,
        ngaySinh: data.ngaySinh || '',
        anhDaiDien: '',
        vaiTro: E().VAI_TRO.KHACH_HANG,
        trangThai: E().TRANG_THAI.HOAT_DONG,
        createdAt: now,
        updatedAt: now
      };
      db.nguoiDungs.push(newUser);
      // Theo Biểu đồ tuần tự 3.1.1: taoGioHang(maNguoiDung)
      db.gioHangs.push({
        id: getStore().nextId('gioHangs'),
        nguoiDungId: newId,
        createdAt: now,
        updatedAt: now
      });
      getStore().commit();

      return {
        ok: true,
        user: App.Models.createUserEntity(newUser),
        message: 'Đăng ký tài khoản thành công! Vui lòng đăng nhập.'
      };
    },

    dangXuat: function () {
      getStore().clearSession();
      return { ok: true, message: 'Đăng xuất thành công' };
    },

    capNhatThongTinCaNhan: function (userId, data) {
      var u = getStore().findById('nguoiDungs', userId);
      if (!u) return { ok: false, message: 'Không tìm thấy tài khoản.' };

      var hoTen = String(data.hoTen || '').trim();
      var email = String(data.email || '').trim();
      var soDienThoai = String(data.soDienThoai || '').trim();

      if (!hoTen || !email || !soDienThoai) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ họ tên, email và số điện thoại.' };
      }
      if (!isValidEmail(email)) return { ok: false, message: 'Email không hợp lệ.' };
      if (!isValidPhone(soDienThoai)) return { ok: false, message: 'Số điện thoại không hợp lệ.' };

      var db = getStore().getState();
      for (var i = 0; i < db.nguoiDungs.length; i++) {
        var other = db.nguoiDungs[i];
        if (Number(other.id) !== Number(userId) && other.email.toLowerCase() === email.toLowerCase()) {
          return { ok: false, message: 'Email đã được sử dụng bởi tài khoản khác.' };
        }
      }

      u.hoTen = hoTen;
      u.email = email;
      u.soDienThoai = soDienThoai;
      u.diaChi = String(data.diaChi || '').trim();
      u.ngaySinh = data.ngaySinh || '';
      u.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, user: App.Models.createUserEntity(u), message: 'Cập nhật thông tin cá nhân thành công.' };
    },

    doiMatKhau: function (userId, oldPass, newPass) {
      var u = getStore().findById('nguoiDungs', userId);
      if (!u) return { ok: false, message: 'Không tìm thấy tài khoản.' };
      if (!oldPass || !newPass) return { ok: false, message: 'Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới.' };
      if (u.matKhau !== App.Seed.hashPassword(oldPass)) {
        return { ok: false, message: 'Mật khẩu hiện tại không chính xác.' };
      }
      if (String(newPass).length < 6) {
        return { ok: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
      }
      u.matKhau = App.Seed.hashPassword(newPass);
      u.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, message: 'Đổi mật khẩu thành công.' };
    }
  };

  /* ========================================================================
     2. SanPhamController (UC 2.1.8 & Sequence 3.1.8)
     ======================================================================== */
  var SanPhamController = {
    searchAndFilter: function (filters) {
      filters = filters || {};
      var db = getStore().getState();
      var keyword = String(filters.keyword || '').trim().toLowerCase();
      var danhMucId = filters.danhMucId ? Number(filters.danhMucId) : 0;
      var mauSacId = filters.mauSacId ? Number(filters.mauSacId) : 0;
      var kichThuocId = filters.kichThuocId ? Number(filters.kichThuocId) : 0;
      var minPrice = filters.minPrice !== undefined && filters.minPrice !== '' ? Number(filters.minPrice) : 0;
      var maxPrice = filters.maxPrice !== undefined && filters.maxPrice !== '' ? Number(filters.maxPrice) : 0;
      var includeInactive = Boolean(filters.includeInactive);
      var sort = filters.sort || 'newest';

      var results = [];
      for (var i = 0; i < db.sanPhams.length; i++) {
        var sp = db.sanPhams[i];
        if (!includeInactive && Number(sp.trangThai) !== 1) continue;
        if (danhMucId && Number(sp.danhMucId) !== danhMucId) continue;

        var detail = getStore().getProductWithDetails(sp.id);
        if (!detail) continue;

        if (keyword) {
          var skuMatch = detail.variants.some(function (v) {
            return v.maSku.toLowerCase().indexOf(keyword) !== -1;
          });
          var textMatch =
            sp.tenSanPham.toLowerCase().indexOf(keyword) !== -1 ||
            sp.maSanPham.toLowerCase().indexOf(keyword) !== -1 ||
            (sp.thuongHieu && sp.thuongHieu.toLowerCase().indexOf(keyword) !== -1) ||
            (detail.danhMuc && detail.danhMuc.tenDanhMuc.toLowerCase().indexOf(keyword) !== -1);
          if (!textMatch && !skuMatch) continue;
        }

        if (mauSacId) {
          var hasColor = detail.variants.some(function (v) {
            return v.trangThai === 1 && Number(v.mauSacId) === mauSacId;
          });
          if (!hasColor) continue;
        }

        if (kichThuocId) {
          var hasSize = detail.variants.some(function (v) {
            return v.trangThai === 1 && Number(v.kichThuocId) === kichThuocId;
          });
          if (!hasSize) continue;
        }

        if (minPrice && detail.maxPrice < minPrice) continue;
        if (maxPrice && detail.minPrice > maxPrice) continue;

        results.push(detail);
      }

      results.sort(function (a, b) {
        if (sort === 'price_asc') return a.minPrice - b.minPrice;
        if (sort === 'price_desc') return b.minPrice - a.minPrice;
        if (sort === 'popular') return b.sanPham.luotXem - a.sanPham.luotXem;
        return Number(b.sanPham.id) - Number(a.sanPham.id);
      });

      return results;
    },

    xemChiTiet: function (sanPhamId) {
      var sp = getStore().findById('sanPhams', sanPhamId);
      if (!sp) return null;
      sp.luotXem = Number(sp.luotXem || 0) + 1;
      getStore().commit();
      return getStore().getProductWithDetails(sanPhamId);
    },

    _validateProductPayload: function (payload, excludeProductId) {
      var maSanPham = String(payload.maSanPham || '').trim().toUpperCase();
      var tenSanPham = String(payload.tenSanPham || '').trim();
      var danhMucId = Number(payload.danhMucId || 0);
      var variants = Array.isArray(payload.variants) ? payload.variants : [];

      if (!maSanPham || !tenSanPham || !danhMucId) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ và đúng thông tin.' };
      }

      var db = getStore().getState();
      for (var i = 0; i < db.sanPhams.length; i++) {
        var existing = db.sanPhams[i];
        if (Number(existing.id) !== Number(excludeProductId || 0) && existing.maSanPham.toUpperCase() === maSanPham) {
          return { ok: false, message: 'Mã sản phẩm "' + maSanPham + '" đã tồn tại.' };
        }
      }

      if (variants.length === 0) {
        return { ok: false, message: 'Sản phẩm phải có ít nhất 1 biến thể (Màu sắc / Kích thước).' };
      }

      var payloadSkus = {};
      for (var j = 0; j < variants.length; j++) {
        var v = variants[j];
        var sku = String(v.maSku || '').trim().toUpperCase();
        var giaBan = Number(v.giaBan);
        var giaKhuyenMai = v.giaKhuyenMai ? Number(v.giaKhuyenMai) : 0;
        var soLuongTon = Number(v.soLuongTon);
        if (!sku || !v.mauSacId || !v.kichThuocId || isNaN(giaBan) || giaBan <= 0 || isNaN(soLuongTon) || soLuongTon < 0) {
          return { ok: false, message: 'Vui lòng nhập đầy đủ và đúng thông tin biến thể (SKU, giá > 0, tồn kho >= 0).' };
        }
        if (giaKhuyenMai < 0 || (giaKhuyenMai > 0 && giaKhuyenMai >= giaBan)) {
          return { ok: false, message: 'Giá khuyến mãi của SKU ' + sku + ' phải nhỏ hơn giá bán.' };
        }
        if (payloadSkus[sku]) {
          return { ok: false, message: 'Mã SKU "' + sku + '" bị trùng lặp trong danh sách biến thể.' };
        }
        payloadSkus[sku] = true;

        for (var k = 0; k < db.bienTheSanPhams.length; k++) {
          var dbVar = db.bienTheSanPhams[k];
          if (dbVar.maSku.toUpperCase() === sku && Number(dbVar.id) !== Number(v.id || 0)) {
            return { ok: false, message: 'Mã SKU "' + sku + '" đã tồn tại trong hệ thống.' };
          }
        }
      }

      return { ok: true };
    },

    themSanPham: function (actor, payload) {
      if (!actor || (actor.vaiTro !== E().VAI_TRO.QUAN_LY && actor.vaiTro !== E().VAI_TRO.NHAN_VIEN)) {
        return { ok: false, message: 'Bạn không có quyền thêm sản phẩm.' };
      }
      var check = this._validateProductPayload(payload, 0);
      if (!check.ok) return check;

      var db = getStore().getState();
      var now = new Date().toISOString();
      var newSpId = getStore().nextId('sanPhams');
      var maSP = String(payload.maSanPham).trim().toUpperCase();
      var garmentType = payload.garmentType || 'tshirt';

      var sp = {
        id: newSpId,
        maSanPham: maSP,
        tenSanPham: String(payload.tenSanPham).trim(),
        danhMucId: Number(payload.danhMucId),
        thuongHieu: String(payload.thuongHieu || 'N11 Studio').trim(),
        moTa: String(payload.moTa || '').trim(),
        luotXem: 0,
        trangThai: payload.trangThai !== undefined ? Number(payload.trangThai) : 1,
        ngayNhap: payload.ngayNhap || todayStr(),
        garmentType: garmentType,
        createdAt: now,
        updatedAt: now
      };
      db.sanPhams.push(sp);

      // Sequence 3.1.8: loop themBienThe(maSanPham)
      var nextVarId = getStore().nextId('bienTheSanPhams');
      payload.variants.forEach(function (v) {
        db.bienTheSanPhams.push({
          id: nextVarId++,
          sanPhamId: newSpId,
          mauSacId: Number(v.mauSacId),
          kichThuocId: Number(v.kichThuocId),
          maSku: String(v.maSku).trim().toUpperCase(),
          giaBan: Number(v.giaBan),
          giaKhuyenMai: v.giaKhuyenMai ? Number(v.giaKhuyenMai) : 0,
          soLuongTon: Number(v.soLuongTon),
          trangThai: v.trangThai !== undefined ? Number(v.trangThai) : 1,
          createdAt: now,
          updatedAt: now
        });
      });

      // Sequence 3.1.8: loop themHinhAnh(maSanPham)
      var images = Array.isArray(payload.images) && payload.images.length
        ? payload.images
        : [{
            duongDanHinhAnh: App.Art.renderGarmentDataUri(
              garmentType,
              (getStore().findById('mauSacs', payload.variants[0].mauSacId) || {}).maMau || '#1E3A5F',
              maSP,
              'front'
            ),
            moTaAnh: sp.tenSanPham,
            laAnhChinh: true
          }];
      var nextImgId = getStore().nextId('hinhAnhSanPhams');
      images.forEach(function (img, idx) {
        db.hinhAnhSanPhams.push({
          id: nextImgId++,
          sanPhamId: newSpId,
          duongDanHinhAnh: img.duongDanHinhAnh,
          moTaAnh: img.moTaAnh || sp.tenSanPham,
          laAnhChinh: idx === 0 ? true : Boolean(img.laAnhChinh),
          createdAt: now
        });
      });

      getStore().commit();
      return { ok: true, sanPham: sp, message: 'Thêm sản phẩm thành công.' };
    },

    capNhatSanPham: function (actor, sanPhamId, payload) {
      if (!actor || (actor.vaiTro !== E().VAI_TRO.QUAN_LY && actor.vaiTro !== E().VAI_TRO.NHAN_VIEN)) {
        return { ok: false, message: 'Bạn không có quyền cập nhật sản phẩm.' };
      }
      var sp = getStore().findById('sanPhams', sanPhamId);
      if (!sp) return { ok: false, message: 'Không tìm thấy sản phẩm.' };

      var check = this._validateProductPayload(payload, sanPhamId);
      if (!check.ok) return check;

      var db = getStore().getState();
      var now = new Date().toISOString();
      sp.maSanPham = String(payload.maSanPham).trim().toUpperCase();
      sp.tenSanPham = String(payload.tenSanPham).trim();
      sp.danhMucId = Number(payload.danhMucId);
      sp.thuongHieu = String(payload.thuongHieu || 'N11 Studio').trim();
      sp.moTa = String(payload.moTa || '').trim();
      if (payload.garmentType) sp.garmentType = payload.garmentType;
      if (payload.trangThai !== undefined) sp.trangThai = Number(payload.trangThai);
      sp.updatedAt = now;

      // Upsert variants
      var keepVariantIds = [];
      var nextVarId = getStore().nextId('bienTheSanPhams');
      payload.variants.forEach(function (v) {
        if (v.id) {
          var existing = getStore().findById('bienTheSanPhams', v.id);
          if (existing && Number(existing.sanPhamId) === Number(sp.id)) {
            existing.mauSacId = Number(v.mauSacId);
            existing.kichThuocId = Number(v.kichThuocId);
            existing.maSku = String(v.maSku).trim().toUpperCase();
            existing.giaBan = Number(v.giaBan);
            existing.giaKhuyenMai = v.giaKhuyenMai ? Number(v.giaKhuyenMai) : 0;
            existing.soLuongTon = Number(v.soLuongTon);
            existing.trangThai = v.trangThai !== undefined ? Number(v.trangThai) : 1;
            existing.updatedAt = now;
            keepVariantIds.push(Number(existing.id));
            return;
          }
        }
        var newId = nextVarId++;
        db.bienTheSanPhams.push({
          id: newId,
          sanPhamId: sp.id,
          mauSacId: Number(v.mauSacId),
          kichThuocId: Number(v.kichThuocId),
          maSku: String(v.maSku).trim().toUpperCase(),
          giaBan: Number(v.giaBan),
          giaKhuyenMai: v.giaKhuyenMai ? Number(v.giaKhuyenMai) : 0,
          soLuongTon: Number(v.soLuongTon),
          trangThai: 1,
          createdAt: now,
          updatedAt: now
        });
        keepVariantIds.push(newId);
      });

      // Remove or deactivate variants removed in form
      db.bienTheSanPhams = db.bienTheSanPhams.filter(function (v) {
        if (Number(v.sanPhamId) !== Number(sp.id)) return true;
        if (keepVariantIds.indexOf(Number(v.id)) !== -1) return true;
        var usedInOrders = db.chiTietDonHangs.some(function (ct) { return Number(ct.bienTheSanPhamId) === Number(v.id); });
        if (usedInOrders) {
          v.trangThai = 0;
          return true;
        }
        return false;
      });

      if (Array.isArray(payload.images) && payload.images.length > 0) {
        db.hinhAnhSanPhams = db.hinhAnhSanPhams.filter(function (img) {
          return Number(img.sanPhamId) !== Number(sp.id);
        });
        var nextImgId = getStore().nextId('hinhAnhSanPhams');
        payload.images.forEach(function (img, idx) {
          db.hinhAnhSanPhams.push({
            id: nextImgId++,
            sanPhamId: sp.id,
            duongDanHinhAnh: img.duongDanHinhAnh,
            moTaAnh: img.moTaAnh || sp.tenSanPham,
            laAnhChinh: idx === 0,
            createdAt: now
          });
        });
      }

      getStore().commit();
      return { ok: true, sanPham: sp, message: 'Cập nhật sản phẩm thành công.' };
    },

    capNhatTonKho: function (actor, variantId, newQty) {
      if (!actor || (actor.vaiTro !== E().VAI_TRO.QUAN_LY && actor.vaiTro !== E().VAI_TRO.NHAN_VIEN)) {
        return { ok: false, message: 'Bạn không có quyền cập nhật tồn kho.' };
      }
      var qty = Number(newQty);
      if (isNaN(qty) || qty < 0) {
        return { ok: false, message: 'Số lượng tồn kho phải là số >= 0.' };
      }
      var variant = getStore().findById('bienTheSanPhams', variantId);
      if (!variant) return { ok: false, message: 'Không tìm thấy biến thể sản phẩm.' };
      variant.soLuongTon = qty;
      variant.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, variant: variant, message: 'Cập nhật tồn kho SKU ' + variant.maSku + ' thành công.' };
    },

    xoaSanPham: function (actor, sanPhamId) {
      if (!actor || actor.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền xóa sản phẩm.' };
      }
      var sp = getStore().findById('sanPhams', sanPhamId);
      if (!sp) return { ok: false, message: 'Không tìm thấy sản phẩm.' };
      // Theo Biểu đồ hoạt động 2.4.7 (image24.png): chuyển trạng thái sang Không hoạt động
      sp.trangThai = E().TRANG_THAI.KHONG_HOAT_DONG;
      sp.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, message: 'Đã ngừng kinh doanh sản phẩm "' + sp.tenSanPham + '".' };
    },

    khoiPhucSanPham: function (actor, sanPhamId) {
      if (!actor || actor.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền khôi phục sản phẩm.' };
      }
      var sp = getStore().findById('sanPhams', sanPhamId);
      if (!sp) return { ok: false, message: 'Không tìm thấy sản phẩm.' };
      sp.trangThai = E().TRANG_THAI.HOAT_DONG;
      sp.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, message: 'Đã kích hoạt kinh doanh lại sản phẩm "' + sp.tenSanPham + '".' };
    }
  };

  /* ========================================================================
     3. GioHangController (UC 2.1.9 & Sequence 3.1.3)
     ======================================================================== */
  var GioHangController = {
    getCart: function (userId) {
      if (!userId) return { items: [], totalQuantity: 0, subtotal: 0 };
      var cart = getStore().getOrCreateCartForUser(userId);
      var db = getStore().getState();
      var rawItems = db.chiTietGioHangs.filter(function (c) {
        return Number(c.gioHangId) === Number(cart.id);
      });

      var items = [];
      var totalQuantity = 0;
      var subtotal = 0;

      rawItems.forEach(function (c) {
        var vInfo = getStore().getVariantFullInfo(c.bienTheSanPhamId);
        if (!vInfo || !vInfo.sanPham) return;
        var thanhTien = vInfo.giaHienTai * Number(c.soLuong);
        totalQuantity += Number(c.soLuong);
        subtotal += thanhTien;
        items.push({
          chiTiet: new App.Models.ChiTietGioHang(c),
          variantInfo: vInfo,
          donGia: vInfo.giaHienTai,
          thanhTien: thanhTien
        });
      });

      return {
        gioHang: new App.Models.GioHang(cart),
        items: items,
        totalQuantity: totalQuantity,
        subtotal: subtotal
      };
    },

    themVaoGio: function (userId, bienTheId, soLuong) {
      if (!userId) {
        return { ok: false, requireLogin: true, message: 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.' };
      }
      var qty = Number(soLuong || 1);
      if (isNaN(qty) || qty < 1) {
        return { ok: false, message: 'Số lượng phải lớn hơn 0.' };
      }
      var variantRaw = getStore().findById('bienTheSanPhams', bienTheId);
      if (!variantRaw) return { ok: false, message: 'Không tìm thấy phiên bản sản phẩm.' };
      var spRaw = getStore().findById('sanPhams', variantRaw.sanPhamId);
      if (!spRaw || Number(spRaw.trangThai) !== 1 || Number(variantRaw.trangThai) !== 1) {
        return { ok: false, message: 'Sản phẩm này hiện ngừng kinh doanh.' };
      }

      var cart = getStore().getOrCreateCartForUser(userId);
      var db = getStore().getState();
      var existing = null;
      for (var i = 0; i < db.chiTietGioHangs.length; i++) {
        var c = db.chiTietGioHangs[i];
        if (Number(c.gioHangId) === Number(cart.id) && Number(c.bienTheSanPhamId) === Number(bienTheId)) {
          existing = c;
          break;
        }
      }

      var targetQty = qty + (existing ? Number(existing.soLuong) : 0);
      if (targetQty > Number(variantRaw.soLuongTon)) {
        return { ok: false, message: 'Số lượng sản phẩm trong kho không đủ.' };
      }

      var now = new Date().toISOString();
      if (existing) {
        existing.soLuong = targetQty;
        existing.updatedAt = now;
      } else {
        db.chiTietGioHangs.push({
          id: getStore().nextId('chiTietGioHangs'),
          gioHangId: cart.id,
          bienTheSanPhamId: Number(bienTheId),
          soLuong: qty,
          createdAt: now,
          updatedAt: now
        });
      }
      cart.updatedAt = now;
      getStore().commit();

      return {
        ok: true,
        cart: this.getCart(userId),
        message: 'Thêm sản phẩm vào giỏ hàng thành công.'
      };
    },

    capNhatSoLuong: function (userId, chiTietId, soLuong) {
      var qty = Number(soLuong);
      if (isNaN(qty) || qty < 1) {
        return { ok: false, message: 'Số lượng tối thiểu là 1.' };
      }
      var cart = getStore().getOrCreateCartForUser(userId);
      var db = getStore().getState();
      var item = null;
      for (var i = 0; i < db.chiTietGioHangs.length; i++) {
        var c = db.chiTietGioHangs[i];
        if (Number(c.id) === Number(chiTietId) && Number(c.gioHangId) === Number(cart.id)) {
          item = c;
          break;
        }
      }
      if (!item) return { ok: false, message: 'Không tìm thấy sản phẩm trong giỏ hàng.' };

      var variantRaw = getStore().findById('bienTheSanPhams', item.bienTheSanPhamId);
      if (!variantRaw || qty > Number(variantRaw.soLuongTon)) {
        return { ok: false, message: 'Số lượng sản phẩm trong kho không đủ.' };
      }

      item.soLuong = qty;
      item.updatedAt = new Date().toISOString();
      cart.updatedAt = item.updatedAt;
      getStore().commit();
      return { ok: true, cart: this.getCart(userId), message: 'Đã cập nhật số lượng.' };
    },

    xoaKhoiGio: function (userId, chiTietId) {
      var cart = getStore().getOrCreateCartForUser(userId);
      var db = getStore().getState();
      db.chiTietGioHangs = db.chiTietGioHangs.filter(function (c) {
        return !(Number(c.id) === Number(chiTietId) && Number(c.gioHangId) === Number(cart.id));
      });
      cart.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, cart: this.getCart(userId), message: 'Đã xóa sản phẩm khỏi giỏ hàng.' };
    },

    lamRongGioHang: function (userId) {
      var cart = getStore().getOrCreateCartForUser(userId);
      var db = getStore().getState();
      db.chiTietGioHangs = db.chiTietGioHangs.filter(function (c) {
        return Number(c.gioHangId) !== Number(cart.id);
      });
      cart.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true };
    }
  };

  /* ========================================================================
     4. KhuyenMaiController (UC 2.1.13 & Sequence 3.1.4)
     ======================================================================== */
  var KhuyenMaiController = {
    list: function (filters) {
      filters = filters || {};
      var db = getStore().getState();
      var keyword = String(filters.keyword || '').trim().toLowerCase();
      var onlyActive = Boolean(filters.onlyActive);
      var today = todayStr();

      return db.khuyenMais
        .map(function (k) { return new App.Models.KhuyenMai(k); })
        .filter(function (k) {
          if (onlyActive && !k.kiemTraHieuLuc(today).valid) return false;
          if (keyword) {
            return k.tenKhuyenMai.toLowerCase().indexOf(keyword) !== -1 ||
              k.maKhuyenMai.toLowerCase().indexOf(keyword) !== -1;
          }
          return true;
        })
        .sort(function (a, b) { return b.id - a.id; });
    },

    kiemTraVaApDung: function (maKhuyenMai, tamTinh) {
      var code = String(maKhuyenMai || '').trim().toUpperCase();
      if (!code) {
        return { ok: false, message: 'Vui lòng nhập mã khuyến mãi.' };
      }
      var db = getStore().getState();
      var found = null;
      for (var i = 0; i < db.khuyenMais.length; i++) {
        if (db.khuyenMais[i].maKhuyenMai.toUpperCase() === code) {
          found = new App.Models.KhuyenMai(db.khuyenMais[i]);
          break;
        }
      }
      if (!found) {
        return { ok: false, message: 'Mã khuyến mãi không tồn tại.' };
      }
      var check = found.kiemTraHieuLuc(todayStr());
      if (!check.valid) {
        return { ok: false, message: check.reason };
      }
      var subtotal = Number(tamTinh || 0);
      var giamGia = Math.round(subtotal * found.phanTramKhuyenMai / 100);
      var tongSauGiam = Math.max(0, subtotal - giamGia);
      return {
        ok: true,
        khuyenMai: found,
        giamGia: giamGia,
        tongSauGiam: tongSauGiam,
        message: 'Áp dụng mã ' + found.maKhuyenMai + ' (-' + found.phanTramKhuyenMai + '%) thành công.'
      };
    },

    them: function (actor, data) {
      if (!actor || (actor.vaiTro !== E().VAI_TRO.QUAN_LY && actor.vaiTro !== E().VAI_TRO.NHAN_VIEN)) {
        return { ok: false, message: 'Bạn không có quyền thêm khuyến mãi.' };
      }
      var ten = String(data.tenKhuyenMai || '').trim();
      var ma = String(data.maKhuyenMai || '').trim().toUpperCase();
      var pct = Number(data.phanTramKhuyenMai);
      var batDau = data.ngayBatDau;
      var ketThuc = data.ngayKetThuc;
      if (!ten || !ma || isNaN(pct) || pct <= 0 || pct > 90 || !batDau || !ketThuc) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ thông tin (phần trăm giảm 1-90%).' };
      }
      if (batDau > ketThuc) {
        return { ok: false, message: 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.' };
      }
      var db = getStore().getState();
      var dup = db.khuyenMais.some(function (k) { return k.maKhuyenMai.toUpperCase() === ma; });
      if (dup) {
        return { ok: false, message: 'Mã khuyến mãi "' + ma + '" đã tồn tại.' };
      }
      var now = new Date().toISOString();
      var newKM = {
        id: getStore().nextId('khuyenMais'),
        tenKhuyenMai: ten,
        maKhuyenMai: ma,
        phanTramKhuyenMai: pct,
        ngayBatDau: batDau,
        ngayKetThuc: ketThuc,
        moTa: String(data.moTa || '').trim(),
        trangThai: data.trangThai !== undefined ? Number(data.trangThai) : 1,
        createdAt: now,
        updatedAt: now
      };
      db.khuyenMais.push(newKM);
      getStore().commit();
      return { ok: true, khuyenMai: newKM, message: 'Thêm chương trình khuyến mãi thành công.' };
    },

    capNhat: function (actor, id, data) {
      if (!actor || (actor.vaiTro !== E().VAI_TRO.QUAN_LY && actor.vaiTro !== E().VAI_TRO.NHAN_VIEN)) {
        return { ok: false, message: 'Bạn không có quyền cập nhật khuyến mãi.' };
      }
      var km = getStore().findById('khuyenMais', id);
      if (!km) return { ok: false, message: 'Không tìm thấy khuyến mãi.' };

      var ten = String(data.tenKhuyenMai || '').trim();
      var ma = String(data.maKhuyenMai || '').trim().toUpperCase();
      var pct = Number(data.phanTramKhuyenMai);
      var batDau = data.ngayBatDau;
      var ketThuc = data.ngayKetThuc;
      if (!ten || !ma || isNaN(pct) || pct <= 0 || pct > 90 || !batDau || !ketThuc) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ thông tin hợp lệ.' };
      }
      if (batDau > ketThuc) {
        return { ok: false, message: 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.' };
      }
      var db = getStore().getState();
      var dup = db.khuyenMais.some(function (k) {
        return Number(k.id) !== Number(id) && k.maKhuyenMai.toUpperCase() === ma;
      });
      if (dup) return { ok: false, message: 'Mã khuyến mãi "' + ma + '" đã tồn tại.' };

      km.tenKhuyenMai = ten;
      km.maKhuyenMai = ma;
      km.phanTramKhuyenMai = pct;
      km.ngayBatDau = batDau;
      km.ngayKetThuc = ketThuc;
      km.moTa = String(data.moTa || '').trim();
      km.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, khuyenMai: km, message: 'Cập nhật khuyến mãi thành công.' };
    },

    toggleTrangThai: function (actor, id) {
      if (!actor || actor.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền kích hoạt / ngừng khuyến mãi.' };
      }
      var km = getStore().findById('khuyenMais', id);
      if (!km) return { ok: false, message: 'Không tìm thấy khuyến mãi.' };
      km.trangThai = Number(km.trangThai) === 1 ? 0 : 1;
      km.updatedAt = new Date().toISOString();
      getStore().commit();
      return {
        ok: true,
        khuyenMai: km,
        message: km.trangThai === 1 ? 'Đã kích hoạt khuyến mãi.' : 'Đã ngừng áp dụng khuyến mãi.'
      };
    },

    xoa: function (actor, id) {
      if (!actor || actor.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền xóa khuyến mãi.' };
      }
      var db = getStore().getState();
      var used = db.donHangs.some(function (d) { return Number(d.khuyenMaiId) === Number(id); });
      if (used) {
        return { ok: false, message: 'Khuyến mãi đã được sử dụng trong đơn hàng. Hãy ngừng kích hoạt thay vì xóa.' };
      }
      db.khuyenMais = db.khuyenMais.filter(function (k) { return Number(k.id) !== Number(id); });
      getStore().commit();
      return { ok: true, message: 'Đã xóa khuyến mãi thành công.' };
    }
  };

  /* ========================================================================
     5. DatHangController (UC 2.1.10, Sequence 3.1.5 Đặt hàng & 3.1.6 VNPay)
     ======================================================================== */
  var DatHangController = {
    validateCheckout: function (userId, shippingInfo, explicitItems) {
      var items = explicitItems;
      if (!items) {
        var cart = GioHangController.getCart(userId);
        items = cart.items.map(function (it) {
          return {
            bienTheSanPhamId: it.chiTiet.bienTheSanPhamId,
            soLuong: it.chiTiet.soLuong
          };
        });
      }

      if (!items || items.length === 0) {
        return { ok: false, message: 'Giỏ hàng trống. Vui lòng chọn sản phẩm trước khi đặt hàng.' };
      }

      var tenNguoiNhan = String((shippingInfo && shippingInfo.tenNguoiNhan) || '').trim();
      var sdt = String((shippingInfo && shippingInfo.soDienThoaiNguoiNhan) || '').trim();
      var diaChi = String((shippingInfo && shippingInfo.diaChiGiaoHang) || '').trim();
      if (!tenNguoiNhan || !isValidPhone(sdt) || !diaChi) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ và đúng thông tin giao hàng.' };
      }

      var resolvedItems = [];
      var tamTinh = 0;
      for (var i = 0; i < items.length; i++) {
        var req = items[i];
        var vInfo = getStore().getVariantFullInfo(req.bienTheSanPhamId);
        if (!vInfo || !vInfo.sanPham || Number(vInfo.sanPham.trangThai) !== 1 || Number(vInfo.variant.trangThai) !== 1) {
          return { ok: false, message: 'Có sản phẩm trong đơn đã ngừng kinh doanh.' };
        }
        var qty = Number(req.soLuong);
        if (isNaN(qty) || qty < 1 || qty > Number(vInfo.variant.soLuongTon)) {
          return {
            ok: false,
            message: 'Sản phẩm "' + vInfo.sanPham.tenSanPham + '" (' + vInfo.variant.maSku + ') không đủ số lượng tồn kho.'
          };
        }
        var thanhTien = vInfo.giaHienTai * qty;
        tamTinh += thanhTien;
        resolvedItems.push({
          bienTheSanPhamId: vInfo.variant.id,
          donGia: vInfo.giaHienTai,
          soLuong: qty,
          thanhTien: thanhTien
        });
      }

      return {
        ok: true,
        items: resolvedItems,
        tamTinh: tamTinh
      };
    },

    _finalizeOrder: function (userId, payload, trangThaiThanhToan, maDonHangOverride) {
      var check = this.validateCheckout(userId, payload.shippingInfo, payload.items);
      if (!check.ok) return check;

      var khuyenMaiId = null;
      var tienGiam = 0;
      if (payload.maKhuyenMai) {
        var kmRes = KhuyenMaiController.kiemTraVaApDung(payload.maKhuyenMai, check.tamTinh);
        if (!kmRes.ok) return kmRes;
        khuyenMaiId = kmRes.khuyenMai.id;
        tienGiam = kmRes.giamGia;
      }

      var tongTien = Math.max(0, check.tamTinh - tienGiam);
      var db = getStore().getState();
      var orderId = getStore().nextId('donHangs');
      var now = new Date().toISOString();
      var maDH = maDonHangOverride || ('DH' + String(new Date().getFullYear()).slice(-2) + String(orderId + 1000).padStart(4, '0'));
      var actor = payload.nhanVienId ? getStore().findById('nguoiDungs', payload.nhanVienId) : getStore().findById('nguoiDungs', userId);
      var isPOS = Boolean(payload.isPOS);
      var initialStatus = isPOS ? E().TRANG_THAI_MUA.GIAO_THANH_CONG : E().TRANG_THAI_MUA.DA_DAT;

      var history = [{
        status: 0,
        time: now,
        byUserName: actor ? actor.hoTen : payload.shippingInfo.tenNguoiNhan,
        note: isPOS ? 'Lập đơn hàng trực tiếp tại quầy (POS)' : 'Khách hàng đặt đơn hàng mới'
      }];
      if (isPOS) {
        history.push({
          status: E().TRANG_THAI_MUA.GIAO_THANH_CONG,
          time: now,
          byUserName: actor ? actor.hoTen : 'Nhân viên',
          note: 'Khách nhận hàng trực tiếp tại quầy'
        });
      }

      var donHang = {
        id: orderId,
        maDonHang: maDH,
        nguoiDungId: Number(userId),
        nhanVienId: payload.nhanVienId ? Number(payload.nhanVienId) : null,
        khuyenMaiId: khuyenMaiId,
        tenNguoiNhan: String(payload.shippingInfo.tenNguoiNhan).trim(),
        soDienThoaiNguoiNhan: String(payload.shippingInfo.soDienThoaiNguoiNhan).trim(),
        diaChiGiaoHang: String(payload.shippingInfo.diaChiGiaoHang).trim(),
        ghiChu: String(payload.shippingInfo.ghiChu || '').trim(),
        tamTinh: check.tamTinh,
        tienGiam: tienGiam,
        tongTien: tongTien,
        thoiGianDatHang: now,
        trangThaiThanhToan: trangThaiThanhToan,
        trangThaiMua: initialStatus,
        phuongThucThanhToan: Number(payload.phuongThucThanhToan || 0),
        daHoanTonKho: false,
        loaiDon: isPOS ? 'POS' : 'ONLINE',
        statusHistory: history,
        createdAt: now,
        updatedAt: now
      };
      db.donHangs.push(donHang);

      // Tạo ChiTietDonHang & Trừ tồn kho
      var nextCtId = getStore().nextId('chiTietDonHangs');
      check.items.forEach(function (it) {
        db.chiTietDonHangs.push({
          id: nextCtId++,
          donHangId: orderId,
          bienTheSanPhamId: it.bienTheSanPhamId,
          donGia: it.donGia,
          soLuong: it.soLuong,
          thanhTien: it.thanhTien
        });
        var vRaw = getStore().findById('bienTheSanPhams', it.bienTheSanPhamId);
        if (vRaw) {
          vRaw.soLuongTon = Math.max(0, Number(vRaw.soLuongTon) - Number(it.soLuong));
          vRaw.updatedAt = now;
        }
      });

      if (!payload.items) {
        GioHangController.lamRongGioHang(userId);
      }

      getStore().commit();
      return {
        ok: true,
        donHang: getStore().getOrderWithDetails(orderId),
        message: 'Đặt hàng thành công.'
      };
    },

    datHang: function (userId, payload) {
      payload = payload || {};
      var pttt = Number(payload.phuongThucThanhToan || 0);
      if (pttt === E().PHUONG_THUC_THANH_TOAN.QR_CHUYEN_KHOAN && !payload.isPOS) {
        return this.khoiTaoThanhToanVNPay(userId, payload);
      }
      var ttThanhToan = payload.isPOS
        ? E().TRANG_THAI_THANH_TOAN.DA_THANH_TOAN
        : E().TRANG_THAI_THANH_TOAN.CHUA_THANH_TOAN;
      return this._finalizeOrder(userId, payload, ttThanhToan);
    },

    khoiTaoThanhToanVNPay: function (userId, payload) {
      var check = this.validateCheckout(userId, payload.shippingInfo, payload.items);
      if (!check.ok) return check;

      var tienGiam = 0;
      if (payload.maKhuyenMai) {
        var kmRes = KhuyenMaiController.kiemTraVaApDung(payload.maKhuyenMai, check.tamTinh);
        if (!kmRes.ok) return kmRes;
        tienGiam = kmRes.giamGia;
      }
      var tongTien = Math.max(0, check.tamTinh - tienGiam);
      var nextId = getStore().nextId('donHangs');
      var maDH = 'DH' + String(new Date().getFullYear()).slice(-2) + String(nextId + 1000).padStart(4, '0');
      var maGD = 'VNP' + Date.now().toString().slice(-8);

      return {
        ok: true,
        requireVNPay: true,
        vnpaySession: {
          userId: userId,
          payload: payload,
          maDonHang: maDH,
          maGiaoDich: maGD,
          soTien: tongTien,
          createdAt: new Date().toISOString()
        }
      };
    },

    hoanTatThanhToanVNPay: function (vnpaySession, isSuccess) {
      if (!vnpaySession) {
        return { ok: false, message: 'Phiên thanh toán không hợp lệ.' };
      }
      if (!isSuccess) {
        return {
          ok: false,
          paymentFailed: true,
          message: 'Thanh toán VNPay không thành công. Bạn có thể thử lại hoặc chọn phương thức thanh toán khác.'
        };
      }
      return this._finalizeOrder(
        vnpaySession.userId,
        vnpaySession.payload,
        E().TRANG_THAI_THANH_TOAN.DA_THANH_TOAN,
        vnpaySession.maDonHang
      );
    }
  };

  /* ========================================================================
     6. DonHangController (UC 2.1.7, Biểu đồ trạng thái 2.3.1 & Sequence 3.1.7)
     ======================================================================== */
  var VALID_TRANSITIONS = {
    0: [1, 4],
    1: [2, 4],
    2: [3, 4],
    3: [],
    4: [2]
  };

  var DonHangController = {
    getValidNextStatuses: function (currentStatus) {
      return VALID_TRANSITIONS[Number(currentStatus)] || [];
    },

    list: function (actor, filters) {
      filters = filters || {};
      var db = getStore().getState();
      var keyword = String(filters.keyword || '').trim().toLowerCase();
      var trangThaiMua = filters.trangThaiMua !== undefined && filters.trangThaiMua !== '' ? Number(filters.trangThaiMua) : null;
      var trangThaiThanhToan = filters.trangThaiThanhToan !== undefined && filters.trangThaiThanhToan !== '' ? Number(filters.trangThaiThanhToan) : null;

      var results = [];
      for (var i = 0; i < db.donHangs.length; i++) {
        var d = db.donHangs[i];
        if (actor && actor.vaiTro === E().VAI_TRO.KHACH_HANG && Number(d.nguoiDungId) !== Number(actor.id)) {
          continue;
        }
        if (trangThaiMua !== null && Number(d.trangThaiMua) !== trangThaiMua) continue;
        if (trangThaiThanhToan !== null && Number(d.trangThaiThanhToan) !== trangThaiThanhToan) continue;
        if (keyword) {
          var match =
            d.maDonHang.toLowerCase().indexOf(keyword) !== -1 ||
            d.tenNguoiNhan.toLowerCase().indexOf(keyword) !== -1 ||
            d.soDienThoaiNguoiNhan.indexOf(keyword) !== -1;
          if (!match) continue;
        }
        results.push(getStore().getOrderWithDetails(d.id));
      }

      results.sort(function (a, b) {
        return new Date(b.donHang.thoiGianDatHang) - new Date(a.donHang.thoiGianDatHang);
      });
      return results;
    },

    getDetail: function (actor, orderId) {
      var detail = getStore().getOrderWithDetails(orderId);
      if (!detail) return null;
      if (actor && actor.vaiTro === E().VAI_TRO.KHACH_HANG && Number(detail.donHang.nguoiDungId) !== Number(actor.id)) {
        return null;
      }
      return detail;
    },

    capNhatTrangThai: function (actor, orderId, newStatus) {
      if (!actor || (actor.vaiTro !== E().VAI_TRO.QUAN_LY && actor.vaiTro !== E().VAI_TRO.NHAN_VIEN)) {
        return { ok: false, message: 'Bạn không có quyền cập nhật trạng thái đơn hàng.' };
      }
      var order = getStore().findById('donHangs', orderId);
      if (!order) return { ok: false, message: 'Không tìm thấy đơn hàng.' };

      var current = Number(order.trangThaiMua);
      var next = Number(newStatus);
      var allowed = VALID_TRANSITIONS[current] || [];
      if (allowed.indexOf(next) === -1) {
        return {
          ok: false,
          message: 'Chuyển trạng thái không hợp lệ! Vui lòng cập nhật theo đúng thứ tự quy trình.'
        };
      }

      var db = getStore().getState();
      var now = new Date().toISOString();
      var orderItems = db.chiTietDonHangs.filter(function (ct) { return Number(ct.donHangId) === Number(order.id); });

      // Nếu chuyển từ Giao thất bại (4) -> Giao lại (2), kiểm tra & trừ lại tồn kho
      if (current === 4 && next === 2 && order.daHoanTonKho) {
        for (var i = 0; i < orderItems.length; i++) {
          var vCheck = getStore().findById('bienTheSanPhams', orderItems[i].bienTheSanPhamId);
          if (!vCheck || Number(vCheck.soLuongTon) < Number(orderItems[i].soLuong)) {
            return { ok: false, message: 'Không đủ tồn kho để giao lại đơn hàng này.' };
          }
        }
        orderItems.forEach(function (ct) {
          var vRaw = getStore().findById('bienTheSanPhams', ct.bienTheSanPhamId);
          if (vRaw) {
            vRaw.soLuongTon -= Number(ct.soLuong);
            vRaw.updatedAt = now;
          }
        });
        order.daHoanTonKho = false;
      }

      // Giao thành công (3) -> nếu tiền mặt thì cập nhật Đã thanh toán
      if (next === E().TRANG_THAI_MUA.GIAO_THANH_CONG && Number(order.phuongThucThanhToan) === E().PHUONG_THUC_THANH_TOAN.TIEN_MAT) {
        order.trangThaiThanhToan = E().TRANG_THAI_THANH_TOAN.DA_THANH_TOAN;
      }

      // Giao thất bại / Hủy đơn (4) -> Hoàn tồn kho đúng 1 lần (Activity 2.4.6 & Sequence 3.1.7)
      if (next === E().TRANG_THAI_MUA.GIAO_THAT_BAI && !order.daHoanTonKho) {
        orderItems.forEach(function (ct) {
          var vRaw = getStore().findById('bienTheSanPhams', ct.bienTheSanPhamId);
          if (vRaw) {
            vRaw.soLuongTon = Number(vRaw.soLuongTon) + Number(ct.soLuong);
            vRaw.updatedAt = now;
          }
        });
        order.daHoanTonKho = true;
      }

      order.trangThaiMua = next;
      order.nhanVienId = actor.id;
      order.updatedAt = now;
      if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
      order.statusHistory.push({
        status: next,
        time: now,
        byUserName: actor.hoTen,
        note: 'Cập nhật sang trạng thái: ' + E().TRANG_THAI_MUA_LABELS[next]
      });

      getStore().commit();
      return {
        ok: true,
        donHang: getStore().getOrderWithDetails(orderId),
        message: 'Cập nhật trạng thái đơn hàng thành công.'
      };
    },

    huyDonHangKhachHang: function (customerUser, orderId) {
      var order = getStore().findById('donHangs', orderId);
      if (!order) return { ok: false, message: 'Không tìm thấy đơn hàng.' };
      if (Number(order.nguoiDungId) !== Number(customerUser.id)) {
        return { ok: false, message: 'Bạn không có quyền hủy đơn hàng này.' };
      }
      if (Number(order.trangThaiMua) !== E().TRANG_THAI_MUA.DA_DAT) {
        return { ok: false, message: 'Chỉ có thể hủy đơn hàng khi đang ở trạng thái "Đã đặt".' };
      }

      var db = getStore().getState();
      var now = new Date().toISOString();
      if (!order.daHoanTonKho) {
        db.chiTietDonHangs
          .filter(function (ct) { return Number(ct.donHangId) === Number(order.id); })
          .forEach(function (ct) {
            var vRaw = getStore().findById('bienTheSanPhams', ct.bienTheSanPhamId);
            if (vRaw) {
              vRaw.soLuongTon = Number(vRaw.soLuongTon) + Number(ct.soLuong);
              vRaw.updatedAt = now;
            }
          });
        order.daHoanTonKho = true;
      }
      order.trangThaiMua = E().TRANG_THAI_MUA.GIAO_THAT_BAI;
      order.updatedAt = now;
      if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
      order.statusHistory.push({
        status: 4,
        time: now,
        byUserName: customerUser.hoTen,
        note: 'Khách hàng chủ động hủy đơn'
      });
      getStore().commit();
      return { ok: true, message: 'Đã hủy đơn hàng ' + order.maDonHang + ' thành công.' };
    }
  };

  /* ========================================================================
     7. DanhMucThuocTinhController (UC 2.1.14)
     ======================================================================== */
  var DanhMucThuocTinhController = {
    _assertAdmin: function (actor) {
      if (!actor || actor.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền thực hiện thao tác này.' };
      }
      return null;
    },

    listDanhMuc: function () {
      return getStore().getState().danhMucs.map(function (d) { return new App.Models.DanhMuc(d); });
    },

    themDanhMuc: function (actor, data) {
      var err = this._assertAdmin(actor); if (err) return err;
      var ten = String(data.tenDanhMuc || '').trim();
      if (!ten) return { ok: false, message: 'Vui lòng kiểm tra lại thông tin danh mục.' };
      var db = getStore().getState();
      if (db.danhMucs.some(function (d) { return d.tenDanhMuc.toLowerCase() === ten.toLowerCase(); })) {
        return { ok: false, message: 'Tên danh mục đã tồn tại.' };
      }
      var now = new Date().toISOString();
      var dm = {
        id: getStore().nextId('danhMucs'),
        tenDanhMuc: ten,
        moTa: String(data.moTa || '').trim(),
        trangThai: data.trangThai !== undefined ? Number(data.trangThai) : 1,
        createdAt: now,
        updatedAt: now
      };
      db.danhMucs.push(dm);
      getStore().commit();
      return { ok: true, danhMuc: dm, message: 'Thêm danh mục thành công.' };
    },

    capNhatDanhMuc: function (actor, id, data) {
      var err = this._assertAdmin(actor); if (err) return err;
      var dm = getStore().findById('danhMucs', id);
      if (!dm) return { ok: false, message: 'Không tìm thấy danh mục.' };
      var ten = String(data.tenDanhMuc || '').trim();
      if (!ten) return { ok: false, message: 'Vui lòng kiểm tra lại thông tin danh mục.' };
      var db = getStore().getState();
      if (db.danhMucs.some(function (d) { return Number(d.id) !== Number(id) && d.tenDanhMuc.toLowerCase() === ten.toLowerCase(); })) {
        return { ok: false, message: 'Tên danh mục đã tồn tại.' };
      }
      dm.tenDanhMuc = ten;
      dm.moTa = String(data.moTa || '').trim();
      if (data.trangThai !== undefined) dm.trangThai = Number(data.trangThai);
      dm.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, danhMuc: dm, message: 'Cập nhật danh mục thành công.' };
    },

    xoaDanhMuc: function (actor, id) {
      var err = this._assertAdmin(actor); if (err) return err;
      var db = getStore().getState();
      var inUse = db.sanPhams.some(function (sp) { return Number(sp.danhMucId) === Number(id); });
      if (inUse) {
        return { ok: false, message: 'Không thể xóa danh mục đang được sử dụng.' };
      }
      db.danhMucs = db.danhMucs.filter(function (d) { return Number(d.id) !== Number(id); });
      getStore().commit();
      return { ok: true, message: 'Xóa danh mục thành công.' };
    },

    listMauSac: function () {
      return getStore().getState().mauSacs.map(function (m) { return new App.Models.MauSac(m); });
    },

    themMauSac: function (actor, data) {
      var err = this._assertAdmin(actor); if (err) return err;
      var ten = String(data.tenMau || '').trim();
      var ma = String(data.maMau || '#18181B').trim();
      if (!ten || !/^#[0-9A-Fa-f]{6}$/.test(ma)) {
        return { ok: false, message: 'Vui lòng nhập tên màu và mã màu Hex hợp lệ.' };
      }
      var db = getStore().getState();
      if (db.mauSacs.some(function (m) { return m.tenMau.toLowerCase() === ten.toLowerCase(); })) {
        return { ok: false, message: 'Màu sắc này đã tồn tại.' };
      }
      var ms = { id: getStore().nextId('mauSacs'), tenMau: ten, maMau: ma.toUpperCase(), trangThai: 1 };
      db.mauSacs.push(ms);
      getStore().commit();
      return { ok: true, mauSac: ms, message: 'Thêm màu sắc thành công.' };
    },

    capNhatMauSac: function (actor, id, data) {
      var err = this._assertAdmin(actor); if (err) return err;
      var ms = getStore().findById('mauSacs', id);
      if (!ms) return { ok: false, message: 'Không tìm thấy màu sắc.' };
      var ten = String(data.tenMau || '').trim();
      var ma = String(data.maMau || '').trim();
      if (!ten || !/^#[0-9A-Fa-f]{6}$/.test(ma)) {
        return { ok: false, message: 'Vui lòng nhập tên màu và mã màu Hex hợp lệ.' };
      }
      ms.tenMau = ten;
      ms.maMau = ma.toUpperCase();
      if (data.trangThai !== undefined) ms.trangThai = Number(data.trangThai);
      getStore().commit();
      return { ok: true, mauSac: ms, message: 'Cập nhật màu sắc thành công.' };
    },

    xoaMauSac: function (actor, id) {
      var err = this._assertAdmin(actor); if (err) return err;
      var db = getStore().getState();
      var inUse = db.bienTheSanPhams.some(function (v) { return Number(v.mauSacId) === Number(id); });
      if (inUse) {
        return { ok: false, message: 'Không thể xóa thuộc tính đang được sử dụng.' };
      }
      db.mauSacs = db.mauSacs.filter(function (m) { return Number(m.id) !== Number(id); });
      getStore().commit();
      return { ok: true, message: 'Xóa màu sắc thành công.' };
    },

    listKichThuoc: function () {
      return getStore().getState().kichThuocs
        .map(function (k) { return new App.Models.KichThuoc(k); })
        .sort(function (a, b) { return a.thuTuHienThi - b.thuTuHienThi; });
    },

    themKichThuoc: function (actor, data) {
      var err = this._assertAdmin(actor); if (err) return err;
      var ten = String(data.tenKichThuoc || '').trim().toUpperCase();
      var order = Number(data.thuTuHienThi || 1);
      if (!ten) return { ok: false, message: 'Vui lòng nhập tên kích thước.' };
      var db = getStore().getState();
      if (db.kichThuocs.some(function (k) { return k.tenKichThuoc.toUpperCase() === ten; })) {
        return { ok: false, message: 'Kích thước này đã tồn tại.' };
      }
      var kt = { id: getStore().nextId('kichThuocs'), tenKichThuoc: ten, thuTuHienThi: order, trangThai: 1 };
      db.kichThuocs.push(kt);
      getStore().commit();
      return { ok: true, kichThuoc: kt, message: 'Thêm kích thước thành công.' };
    },

    capNhatKichThuoc: function (actor, id, data) {
      var err = this._assertAdmin(actor); if (err) return err;
      var kt = getStore().findById('kichThuocs', id);
      if (!kt) return { ok: false, message: 'Không tìm thấy kích thước.' };
      var ten = String(data.tenKichThuoc || '').trim().toUpperCase();
      if (!ten) return { ok: false, message: 'Vui lòng nhập tên kích thước.' };
      kt.tenKichThuoc = ten;
      kt.thuTuHienThi = Number(data.thuTuHienThi || kt.thuTuHienThi);
      if (data.trangThai !== undefined) kt.trangThai = Number(data.trangThai);
      getStore().commit();
      return { ok: true, kichThuoc: kt, message: 'Cập nhật kích thước thành công.' };
    },

    xoaKichThuoc: function (actor, id) {
      var err = this._assertAdmin(actor); if (err) return err;
      var db = getStore().getState();
      var inUse = db.bienTheSanPhams.some(function (v) { return Number(v.kichThuocId) === Number(id); });
      if (inUse) {
        return { ok: false, message: 'Không thể xóa thuộc tính đang được sử dụng.' };
      }
      db.kichThuocs = db.kichThuocs.filter(function (k) { return Number(k.id) !== Number(id); });
      getStore().commit();
      return { ok: true, message: 'Xóa kích thước thành công.' };
    }
  };

  /* ========================================================================
     8. NguoiDungController (UC 2.1.5, 2.1.11 Khách hàng, 2.1.12 Nhân viên & Phân quyền)
     ======================================================================== */
  var NguoiDungController = {
    listCustomers: function (filters) {
      filters = filters || {};
      var keyword = String(filters.keyword || '').trim().toLowerCase();
      var trangThai = filters.trangThai !== undefined && filters.trangThai !== '' ? Number(filters.trangThai) : null;
      var db = getStore().getState();
      return db.nguoiDungs
        .filter(function (u) {
          if (Number(u.vaiTro) !== E().VAI_TRO.KHACH_HANG) return false;
          if (trangThai !== null && Number(u.trangThai) !== trangThai) return false;
          if (keyword) {
            return u.hoTen.toLowerCase().indexOf(keyword) !== -1 ||
              u.tenDangNhap.toLowerCase().indexOf(keyword) !== -1 ||
              u.email.toLowerCase().indexOf(keyword) !== -1 ||
              u.soDienThoai.indexOf(keyword) !== -1;
          }
          return true;
        })
        .map(function (u) { return App.Models.createUserEntity(u); });
    },

    listStaff: function (filters) {
      filters = filters || {};
      var keyword = String(filters.keyword || '').trim().toLowerCase();
      var vaiTro = filters.vaiTro !== undefined && filters.vaiTro !== '' ? Number(filters.vaiTro) : null;
      var trangThai = filters.trangThai !== undefined && filters.trangThai !== '' ? Number(filters.trangThai) : null;
      var db = getStore().getState();
      return db.nguoiDungs
        .filter(function (u) {
          if (Number(u.vaiTro) === E().VAI_TRO.KHACH_HANG) return false;
          if (vaiTro !== null && Number(u.vaiTro) !== vaiTro) return false;
          if (trangThai !== null && Number(u.trangThai) !== trangThai) return false;
          if (keyword) {
            return u.hoTen.toLowerCase().indexOf(keyword) !== -1 ||
              u.tenDangNhap.toLowerCase().indexOf(keyword) !== -1 ||
              u.email.toLowerCase().indexOf(keyword) !== -1 ||
              (u.maNhanVien && u.maNhanVien.toLowerCase().indexOf(keyword) !== -1);
          }
          return true;
        })
        .map(function (u) { return App.Models.createUserEntity(u); });
    },

    themNguoiDung: function (admin, data) {
      if (!admin || admin.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền thêm tài khoản.' };
      }
      var tenDangNhap = String(data.tenDangNhap || '').trim();
      var hoTen = String(data.hoTen || '').trim();
      var email = String(data.email || '').trim();
      var sdt = String(data.soDienThoai || '').trim();
      var vaiTro = data.vaiTro !== undefined ? Number(data.vaiTro) : E().VAI_TRO.NHAN_VIEN;

      if (!tenDangNhap || !hoTen || !email || !sdt) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ và đúng thông tin.' };
      }
      if (!isValidEmail(email) || !isValidPhone(sdt)) {
        return { ok: false, message: 'Email hoặc số điện thoại không đúng định dạng.' };
      }

      var db = getStore().getState();
      for (var i = 0; i < db.nguoiDungs.length; i++) {
        var u = db.nguoiDungs[i];
        if (u.tenDangNhap.toLowerCase() === tenDangNhap.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()) {
          return { ok: false, message: 'Tên đăng nhập hoặc email đã tồn tại trong hệ thống.' };
        }
        if (data.maNhanVien && u.maNhanVien && u.maNhanVien.toUpperCase() === String(data.maNhanVien).trim().toUpperCase()) {
          return { ok: false, message: 'Mã nhân viên này đã được cấp tài khoản.' };
        }
      }

      var plainPass = data.matKhau && String(data.matKhau).length >= 6 ? String(data.matKhau) : '123456';
      var newId = getStore().nextId('nguoiDungs');
      var now = new Date().toISOString();
      var newRecord = {
        id: newId,
        tenDangNhap: tenDangNhap,
        matKhau: App.Seed.hashPassword(plainPass),
        hoTen: hoTen,
        email: email,
        soDienThoai: sdt,
        diaChi: String(data.diaChi || '').trim(),
        ngaySinh: data.ngaySinh || '',
        vaiTro: vaiTro,
        trangThai: data.trangThai !== undefined ? Number(data.trangThai) : 1,
        maNhanVien: vaiTro !== E().VAI_TRO.KHACH_HANG ? (data.maNhanVien || ('NV' + String(newId).padStart(3, '0'))) : undefined,
        boPhan: vaiTro !== E().VAI_TRO.KHACH_HANG ? (data.boPhan || 'Bán hàng') : undefined,
        createdAt: now,
        updatedAt: now
      };
      db.nguoiDungs.push(newRecord);
      db.gioHangs.push({ id: getStore().nextId('gioHangs'), nguoiDungId: newId, createdAt: now, updatedAt: now });
      getStore().commit();

      return {
        ok: true,
        user: App.Models.createUserEntity(newRecord),
        defaultPassword: plainPass,
        message: 'Tạo tài khoản thành công (Mật khẩu: ' + plainPass + ').'
      };
    },

    capNhatNguoiDung: function (admin, id, data) {
      if (!admin || admin.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền cập nhật tài khoản.' };
      }
      var u = getStore().findById('nguoiDungs', id);
      if (!u) return { ok: false, message: 'Không tìm thấy người dùng.' };

      var hoTen = String(data.hoTen || '').trim();
      var email = String(data.email || '').trim();
      var sdt = String(data.soDienThoai || '').trim();
      if (!hoTen || !email || !sdt || !isValidEmail(email) || !isValidPhone(sdt)) {
        return { ok: false, message: 'Vui lòng nhập đầy đủ và đúng thông tin.' };
      }

      var db = getStore().getState();
      var dupEmail = db.nguoiDungs.some(function (x) {
        return Number(x.id) !== Number(id) && x.email.toLowerCase() === email.toLowerCase();
      });
      if (dupEmail) return { ok: false, message: 'Email đã tồn tại ở tài khoản khác.' };

      u.hoTen = hoTen;
      u.email = email;
      u.soDienThoai = sdt;
      u.diaChi = String(data.diaChi || '').trim();
      if (data.ngaySinh !== undefined) u.ngaySinh = data.ngaySinh;
      if (data.boPhan !== undefined) u.boPhan = data.boPhan;
      if (data.maNhanVien !== undefined) u.maNhanVien = data.maNhanVien;
      if (data.vaiTro !== undefined && Number(data.vaiTro) !== Number(u.vaiTro)) {
        var roleRes = this.phanQuyen(admin, id, Number(data.vaiTro));
        if (!roleRes.ok) return roleRes;
      }
      if (data.matKhau && String(data.matKhau).length >= 6) {
        u.matKhau = App.Seed.hashPassword(data.matKhau);
      }
      u.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, user: App.Models.createUserEntity(u), message: 'Cập nhật thông tin tài khoản thành công.' };
    },

    phanQuyen: function (admin, id, newRole) {
      if (!admin || admin.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền phân quyền.' };
      }
      var u = getStore().findById('nguoiDungs', id);
      if (!u) return { ok: false, message: 'Không tìm thấy tài khoản.' };
      var roleNum = Number(newRole);
      if (Number(u.id) === Number(admin.id) && roleNum !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Không thể tự hạ quyền tài khoản Quản lý đang đăng nhập.' };
      }
      u.vaiTro = roleNum;
      u.updatedAt = new Date().toISOString();
      getStore().commit();
      return { ok: true, message: 'Cập nhật phân quyền thành công.' };
    },

    toggleKhoaTaiKhoan: function (admin, id) {
      if (!admin || admin.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền khóa/mở khóa tài khoản.' };
      }
      var u = getStore().findById('nguoiDungs', id);
      if (!u) return { ok: false, message: 'Không tìm thấy tài khoản.' };
      if (Number(u.id) === Number(admin.id)) {
        return { ok: false, message: 'Không thể khóa tài khoản đang đăng nhập.' };
      }
      u.trangThai = Number(u.trangThai) === 1 ? 0 : 1;
      u.updatedAt = new Date().toISOString();
      getStore().commit();
      return {
        ok: true,
        trangThai: u.trangThai,
        message: u.trangThai === 1 ? 'Đã mở khóa tài khoản "' + u.tenDangNhap + '".' : 'Đã khóa tài khoản "' + u.tenDangNhap + '".'
      };
    },

    xoaNguoiDung: function (admin, id) {
      if (!admin || admin.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền xóa tài khoản.' };
      }
      if (Number(id) === Number(admin.id)) {
        return { ok: false, message: 'Không thể xóa tài khoản đang đăng nhập.' };
      }
      var db = getStore().getState();
      var hasOrders = db.donHangs.some(function (d) {
        return Number(d.nguoiDungId) === Number(id) || Number(d.nhanVienId) === Number(id);
      });
      if (hasOrders) {
        return {
          ok: false,
          message: 'Không thể xóa tài khoản đang có dữ liệu đơn hàng liên quan. Gợi ý: hãy khóa tài khoản thay thế.'
        };
      }
      db.nguoiDungs = db.nguoiDungs.filter(function (u) { return Number(u.id) !== Number(id); });
      db.gioHangs = db.gioHangs.filter(function (g) { return Number(g.nguoiDungId) !== Number(id); });
      getStore().commit();
      return { ok: true, message: 'Đã xóa tài khoản thành công.' };
    }
  };

  /* ========================================================================
     9. ThongKeController (UC 2.1.15)
     ======================================================================== */
  var ThongKeController = {
    thongKe: function (actor, tuNgay, denNgay) {
      if (!actor || actor.vaiTro !== E().VAI_TRO.QUAN_LY) {
        return { ok: false, message: 'Chỉ Quản lý (Admin) mới có quyền xem thống kê.' };
      }
      if (tuNgay && denNgay && tuNgay > denNgay) {
        return { ok: false, message: 'Khoảng thời gian không hợp lệ. Vui lòng kiểm tra lại.' };
      }

      var db = getStore().getState();
      var filteredOrders = db.donHangs.filter(function (d) {
        var datePart = String(d.thoiGianDatHang || '').slice(0, 10);
        if (tuNgay && datePart < tuNgay) return false;
        if (denNgay && datePart > denNgay) return false;
        return true;
      });

      if (filteredOrders.length === 0) {
        return {
          ok: true,
          empty: true,
          message: 'Không có dữ liệu trong khoảng thời gian đã chọn.'
        };
      }

      var totalRevenue = 0;
      var totalDiscount = 0;
      var statusCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
      var paymentCounts = { 0: { count: 0, revenue: 0 }, 1: { count: 0, revenue: 0 } };
      var dailyMap = {};
      var productSalesMap = {};
      var categoryRevenueMap = {};
      var customerSpendMap = {};

      filteredOrders.forEach(function (o) {
        var st = Number(o.trangThaiMua);
        statusCounts[st] = (statusCounts[st] || 0) + 1;
        var dateKey = String(o.thoiGianDatHang).slice(0, 10);
        if (!dailyMap[dateKey]) {
          dailyMap[dateKey] = { date: dateKey, orders: 0, revenue: 0, failedOrders: 0 };
        }
        dailyMap[dateKey].orders += 1;

        var isValidRevenue = st !== E().TRANG_THAI_MUA.GIAO_THAT_BAI;
        if (isValidRevenue) {
          totalRevenue += Number(o.tongTien || 0);
          totalDiscount += Number(o.tienGiam || 0);
          dailyMap[dateKey].revenue += Number(o.tongTien || 0);

          var pm = Number(o.phuongThucThanhToan || 0);
          paymentCounts[pm].count += 1;
          paymentCounts[pm].revenue += Number(o.tongTien || 0);

          if (!customerSpendMap[o.nguoiDungId]) {
            var cu = getStore().findById('nguoiDungs', o.nguoiDungId);
            customerSpendMap[o.nguoiDungId] = {
              id: o.nguoiDungId,
              hoTen: cu ? cu.hoTen : o.tenNguoiNhan,
              soDienThoai: cu ? cu.soDienThoai : o.soDienThoaiNguoiNhan,
              orders: 0,
              totalSpend: 0
            };
          }
          customerSpendMap[o.nguoiDungId].orders += 1;
          customerSpendMap[o.nguoiDungId].totalSpend += Number(o.tongTien || 0);

          var ratio = o.tamTinh > 0 ? (o.tongTien / o.tamTinh) : 1;
          db.chiTietDonHangs
            .filter(function (ct) { return Number(ct.donHangId) === Number(o.id); })
            .forEach(function (ct) {
              var vInfo = getStore().getVariantFullInfo(ct.bienTheSanPhamId);
              if (!vInfo || !vInfo.sanPham) return;
              var sp = vInfo.sanPham;
              var dm = getStore().findById('danhMucs', sp.danhMucId);
              var netAmt = Math.round(Number(ct.thanhTien || 0) * ratio);

              if (!productSalesMap[sp.id]) {
                productSalesMap[sp.id] = {
                  sanPhamId: sp.id,
                  maSanPham: sp.maSanPham,
                  tenSanPham: sp.tenSanPham,
                  danhMuc: dm ? dm.tenDanhMuc : '',
                  qtySold: 0,
                  revenue: 0
                };
              }
              productSalesMap[sp.id].qtySold += Number(ct.soLuong);
              productSalesMap[sp.id].revenue += netAmt;

              var catName = dm ? dm.tenDanhMuc : 'Khác';
              if (!categoryRevenueMap[catName]) {
                categoryRevenueMap[catName] = { name: catName, qty: 0, revenue: 0 };
              }
              categoryRevenueMap[catName].qty += Number(ct.soLuong);
              categoryRevenueMap[catName].revenue += netAmt;
            });
        } else {
          dailyMap[dateKey].failedOrders += 1;
        }
      });

      var dailySeries = Object.keys(dailyMap).sort().map(function (k) { return dailyMap[k]; });
      var topProducts = Object.keys(productSalesMap).map(function (k) { return productSalesMap[k]; })
        .sort(function (a, b) { return b.qtySold - a.qtySold; });
      var categoryStats = Object.keys(categoryRevenueMap).map(function (k) { return categoryRevenueMap[k]; })
        .sort(function (a, b) { return b.revenue - a.revenue; });
      var topCustomers = Object.keys(customerSpendMap).map(function (k) { return customerSpendMap[k]; })
        .sort(function (a, b) { return b.totalSpend - a.totalSpend; });

      var totalStock = 0;
      var lowStockVariants = [];
      db.bienTheSanPhams.forEach(function (v) {
        if (Number(v.trangThai) !== 1) return;
        totalStock += Number(v.soLuongTon || 0);
        if (Number(v.soLuongTon) <= 5) {
          var vInfo = getStore().getVariantFullInfo(v.id);
          if (vInfo) lowStockVariants.push(vInfo);
        }
      });

      var activeCustomers = db.nguoiDungs.filter(function (u) {
        return Number(u.vaiTro) === E().VAI_TRO.KHACH_HANG && Number(u.trangThai) === 1;
      }).length;

      return {
        ok: true,
        empty: false,
        tongQuan: {
          totalRevenue: totalRevenue,
          totalDiscount: totalDiscount,
          totalOrders: filteredOrders.length,
          successfulOrders: statusCounts[3],
          pendingOrders: statusCounts[0] + statusCounts[1] + statusCounts[2],
          failedOrders: statusCounts[4],
          statusCounts: statusCounts,
          activeCustomers: activeCustomers,
          totalStock: totalStock,
          lowStockVariants: lowStockVariants
        },
        doanhThu: {
          dailySeries: dailySeries,
          paymentCounts: paymentCounts
        },
        sanPham: {
          topProducts: topProducts,
          categoryStats: categoryStats
        },
        khachHang: {
          topCustomers: topCustomers
        }
      };
    }
  };

  App.Controllers = {
    Auth: AuthController,
    SanPham: SanPhamController,
    GioHang: GioHangController,
    KhuyenMai: KhuyenMaiController,
    DatHang: DatHangController,
    DonHang: DonHangController,
    DanhMucThuocTinh: DanhMucThuocTinhController,
    NguoiDung: NguoiDungController,
    ThongKe: ThongKeController
  };
})(window);
