(function (global) {
  'use strict';

  var App = global.App = global.App || {};
  var DB_KEY = 'pttk_nhom11_db_v1';
  var SESSION_KEY = 'pttk_nhom11_session_v1';

  function loadDb() {
    try {
      var raw = global.localStorage.getItem(DB_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.sanPhams)) {
          return parsed;
        }
      }
    } catch (e) {
      // ignore parse errors and re-seed
    }
    var fresh = App.Seed.createInitialState();
    saveDb(fresh);
    return fresh;
  }

  function saveDb(state) {
    try {
      global.localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore storage quota errors in fallback
    }
  }

  var Store = {
    _state: null,

    init: function () {
      if (!this._state) {
        this._state = loadDb();
      }
      return this._state;
    },

    getState: function () {
      if (!this._state) {
        this.init();
      }
      return this._state;
    },

    commit: function () {
      if (this._state) {
        saveDb(this._state);
      }
    },

    reset: function () {
      this._state = App.Seed.createInitialState();
      saveDb(this._state);
      this.clearSession();
      return this._state;
    },

    nextId: function (collectionName) {
      var list = this.getState()[collectionName] || [];
      var max = 0;
      for (var i = 0; i < list.length; i++) {
        if (Number(list[i].id) > max) max = Number(list[i].id);
      }
      return max + 1;
    },

    getSessionUserId: function () {
      try {
        var raw = global.localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        var data = JSON.parse(raw);
        return data && data.userId ? Number(data.userId) : null;
      } catch (e) {
        return null;
      }
    },

    setSessionUserId: function (userId) {
      try {
        global.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: Number(userId), loginAt: new Date().toISOString() }));
      } catch (e) {}
    },

    clearSession: function () {
      try {
        global.localStorage.removeItem(SESSION_KEY);
      } catch (e) {}
    },

    getCurrentUser: function () {
      var uid = this.getSessionUserId();
      if (!uid) return null;
      var rawUser = this.findById('nguoiDungs', uid);
      if (!rawUser || Number(rawUser.trangThai) !== App.Enums.TRANG_THAI.HOAT_DONG) {
        this.clearSession();
        return null;
      }
      return App.Models.createUserEntity(rawUser);
    },

    findById: function (collectionName, id) {
      var list = this.getState()[collectionName] || [];
      var target = Number(id);
      for (var i = 0; i < list.length; i++) {
        if (Number(list[i].id) === target) return list[i];
      }
      return null;
    },

    getOrCreateCartForUser: function (userId) {
      var db = this.getState();
      var uid = Number(userId);
      for (var i = 0; i < db.gioHangs.length; i++) {
        if (Number(db.gioHangs[i].nguoiDungId) === uid) {
          return db.gioHangs[i];
        }
      }
      var cart = {
        id: this.nextId('gioHangs'),
        nguoiDungId: uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.gioHangs.push(cart);
      this.commit();
      return cart;
    },

    getProductWithDetails: function (sanPhamId) {
      var db = this.getState();
      var sp = this.findById('sanPhams', sanPhamId);
      if (!sp) return null;
      var danhMuc = this.findById('danhMucs', sp.danhMucId);
      var mauMap = {};
      db.mauSacs.forEach(function (m) { mauMap[m.id] = m; });
      var sizeMap = {};
      db.kichThuocs.forEach(function (k) { sizeMap[k.id] = k; });

      var variants = db.bienTheSanPhams
        .filter(function (v) { return Number(v.sanPhamId) === Number(sp.id); })
        .map(function (v) {
          var entity = new App.Models.BienTheSanPham(v);
          entity.mauSac = mauMap[v.mauSacId] || null;
          entity.kichThuoc = sizeMap[v.kichThuocId] || null;
          return entity;
        });

      var images = db.hinhAnhSanPhams
        .filter(function (img) { return Number(img.sanPhamId) === Number(sp.id); })
        .sort(function (a, b) { return (b.laAnhChinh ? 1 : 0) - (a.laAnhChinh ? 1 : 0); });

      var activeVariants = variants.filter(function (v) { return v.trangThai === 1; });
      var prices = activeVariants.map(function (v) { return v.layGiaHienTai(); });
      var basePrices = activeVariants.map(function (v) { return v.giaBan; });
      var totalStock = activeVariants.reduce(function (s, v) { return s + Number(v.soLuongTon || 0); }, 0);

      var minPrice = prices.length ? Math.min.apply(null, prices) : 0;
      var maxPrice = prices.length ? Math.max.apply(null, prices) : 0;
      var minBasePrice = basePrices.length ? Math.min.apply(null, basePrices) : 0;

      return {
        sanPham: new App.Models.SanPham(sp),
        danhMuc: danhMuc ? new App.Models.DanhMuc(danhMuc) : null,
        variants: variants,
        images: images,
        mainImage: images[0] ? images[0].duongDanHinhAnh : App.Art.renderGarmentDataUri(sp.garmentType, '#1E3A5F', sp.tenSanPham),
        minPrice: minPrice,
        maxPrice: maxPrice,
        minBasePrice: minBasePrice,
        totalStock: totalStock
      };
    },

    getVariantFullInfo: function (variantId) {
      var vRaw = this.findById('bienTheSanPhams', variantId);
      if (!vRaw) return null;
      var sp = this.findById('sanPhams', vRaw.sanPhamId);
      var mau = this.findById('mauSacs', vRaw.mauSacId);
      var size = this.findById('kichThuocs', vRaw.kichThuocId);
      var db = this.getState();
      var imgs = db.hinhAnhSanPhams.filter(function (i) { return Number(i.sanPhamId) === Number(vRaw.sanPhamId); });
      var variant = new App.Models.BienTheSanPham(vRaw);
      var thumb = sp
        ? App.Art.renderGarmentDataUri(sp.garmentType, mau ? mau.maMau : '#1F2937', (sp.maSanPham || '') + (mau ? ' • ' + mau.tenMau : ''))
        : (imgs[0] ? imgs[0].duongDanHinhAnh : '');
      return {
        variant: variant,
        sanPham: sp,
        mauSac: mau,
        kichThuoc: size,
        image: thumb,
        giaHienTai: variant.layGiaHienTai()
      };
    },

    getOrderWithDetails: function (orderId) {
      var db = this.getState();
      var orderRaw = this.findById('donHangs', orderId);
      if (!orderRaw) return null;
      var order = new App.Models.DonHang(orderRaw);
      var customer = this.findById('nguoiDungs', order.nguoiDungId);
      var staff = order.nhanVienId ? this.findById('nguoiDungs', order.nhanVienId) : null;
      var promo = order.khuyenMaiId ? this.findById('khuyenMais', order.khuyenMaiId) : null;
      var self = this;
      var items = db.chiTietDonHangs
        .filter(function (ct) { return Number(ct.donHangId) === Number(order.id); })
        .map(function (ct) {
          var vInfo = self.getVariantFullInfo(ct.bienTheSanPhamId);
          return {
            chiTiet: new App.Models.ChiTietDonHang(ct),
            variantInfo: vInfo
          };
        });
      return {
        donHang: order,
        khachHang: customer,
        nhanVien: staff,
        khuyenMai: promo,
        items: items
      };
    }
  };

  App.Store = Store;
})(window);
