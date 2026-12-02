(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  /**
   * Bảng giá trị tham chiếu theo Chương 2.2 (Phân tích & Thiết kế hệ thống - Nhóm 11)
   */
  App.Enums = {
    TRANG_THAI: {
      KHONG_HOAT_DONG: 0,
      HOAT_DONG: 1
    },
    VAI_TRO: {
      QUAN_LY: 0,
      NHAN_VIEN: 1,
      KHACH_HANG: 2
    },
    TRANG_THAI_THANH_TOAN: {
      CHUA_THANH_TOAN: 0,
      DA_THANH_TOAN: 1
    },
    TRANG_THAI_MUA: {
      DA_DAT: 0,
      DANG_CHUAN_BI: 1,
      DANG_GIAO_HANG: 2,
      GIAO_THANH_CONG: 3,
      GIAO_THAT_BAI: 4
    },
    PHUONG_THUC_THANH_TOAN: {
      TIEN_MAT: 0,
      QR_CHUYEN_KHOAN: 1
    },
    VAI_TRO_LABELS: {
      0: 'Quản lý (Admin)',
      1: 'Nhân viên',
      2: 'Khách hàng'
    },
    TRANG_THAI_LABELS: {
      0: 'Không hoạt động',
      1: 'Hoạt động'
    },
    TRANG_THAI_THANH_TOAN_LABELS: {
      0: 'Chưa thanh toán',
      1: 'Đã thanh toán'
    },
    TRANG_THAI_MUA_LABELS: {
      0: 'Đã đặt',
      1: 'Đang chuẩn bị',
      2: 'Đang giao hàng',
      3: 'Giao hàng thành công',
      4: 'Giao hàng thất bại'
    },
    PHUONG_THUC_THANH_TOAN_LABELS: {
      0: 'Tiền mặt (COD)',
      1: 'QR chuyển khoản (VNPay)'
    }
  };

  function nowIso() {
    return new Date().toISOString();
  }

  /**
   * Lớp cha NguoiDung theo Biểu đồ lớp (Hình 2.14 / image15.png)
   */
  class NguoiDung {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.tenDangNhap = data.tenDangNhap || '';
      this.matKhau = data.matKhau || '';
      this.hoTen = data.hoTen || '';
      this.email = data.email || '';
      this.soDienThoai = data.soDienThoai || '';
      this.diaChi = data.diaChi || '';
      this.ngaySinh = data.ngaySinh || '';
      this.anhDaiDien = data.anhDaiDien || '';
      this.vaiTro = data.vaiTro !== undefined ? Number(data.vaiTro) : App.Enums.VAI_TRO.KHACH_HANG;
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }

    isActive() {
      return this.trangThai === App.Enums.TRANG_THAI.HOAT_DONG;
    }

    isAdmin() {
      return this.vaiTro === App.Enums.VAI_TRO.QUAN_LY;
    }

    isStaff() {
      return this.vaiTro === App.Enums.VAI_TRO.NHAN_VIEN;
    }

    isCustomer() {
      return this.vaiTro === App.Enums.VAI_TRO.KHACH_HANG;
    }

    capNhatThongTin(info) {
      if (info.hoTen !== undefined) this.hoTen = info.hoTen;
      if (info.email !== undefined) this.email = info.email;
      if (info.soDienThoai !== undefined) this.soDienThoai = info.soDienThoai;
      if (info.diaChi !== undefined) this.diaChi = info.diaChi;
      if (info.ngaySinh !== undefined) this.ngaySinh = info.ngaySinh;
      if (info.anhDaiDien !== undefined) this.anhDaiDien = info.anhDaiDien;
      this.updatedAt = nowIso();
      return true;
    }

    doiMatKhau(newHashedPassword) {
      this.matKhau = newHashedPassword;
      this.updatedAt = nowIso();
      return true;
    }
  }

  class KhachHang extends NguoiDung {
    constructor(data) {
      super(Object.assign({}, data, { vaiTro: App.Enums.VAI_TRO.KHACH_HANG }));
    }
  }

  class NhanVien extends NguoiDung {
    constructor(data) {
      super(Object.assign({}, data, {
        vaiTro: data && data.vaiTro !== undefined ? data.vaiTro : App.Enums.VAI_TRO.NHAN_VIEN
      }));
      this.maNhanVien = data && data.maNhanVien ? data.maNhanVien : ('NV' + String(this.id || 0).padStart(3, '0'));
      this.boPhan = data && data.boPhan ? data.boPhan : 'Bán hàng & Xử lý đơn';
    }
  }

  class Admin extends NhanVien {
    constructor(data) {
      super(Object.assign({}, data, { vaiTro: App.Enums.VAI_TRO.QUAN_LY }));
      this.boPhan = data && data.boPhan ? data.boPhan : 'Quản trị hệ thống';
    }
  }

  function createUserEntity(data) {
    if (!data) return null;
    var role = Number(data.vaiTro);
    if (role === App.Enums.VAI_TRO.QUAN_LY) return new Admin(data);
    if (role === App.Enums.VAI_TRO.NHAN_VIEN) return new NhanVien(data);
    return new KhachHang(data);
  }

  class DanhMuc {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.tenDanhMuc = data.tenDanhMuc || '';
      this.moTa = data.moTa || '';
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }
  }

  class MauSac {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.tenMau = data.tenMau || '';
      this.maMau = data.maMau || '#18181B';
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
    }
  }

  class KichThuoc {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.tenKichThuoc = data.tenKichThuoc || '';
      this.thuTuHienThi = data.thuTuHienThi !== undefined ? Number(data.thuTuHienThi) : 1;
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
    }
  }

  class SanPham {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.maSanPham = data.maSanPham || '';
      this.tenSanPham = data.tenSanPham || '';
      this.danhMucId = Number(data.danhMucId || 0);
      this.thuongHieu = data.thuongHieu || 'N11 Studio';
      this.moTa = data.moTa || '';
      this.luotXem = Number(data.luotXem || 0);
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
      this.ngayNhap = data.ngayNhap || nowIso().slice(0, 10);
      this.garmentType = data.garmentType || 'tshirt';
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }
  }

  class BienTheSanPham {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.sanPhamId = Number(data.sanPhamId || 0);
      this.mauSacId = Number(data.mauSacId || 0);
      this.kichThuocId = Number(data.kichThuocId || 0);
      this.maSku = data.maSku || '';
      this.giaBan = Number(data.giaBan || 0);
      this.giaKhuyenMai = data.giaKhuyenMai !== null && data.giaKhuyenMai !== undefined && data.giaKhuyenMai !== ''
        ? Number(data.giaKhuyenMai)
        : 0;
      this.soLuongTon = Number(data.soLuongTon || 0);
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }

    layGiaHienTai() {
      if (this.giaKhuyenMai > 0 && this.giaKhuyenMai < this.giaBan) {
        return this.giaKhuyenMai;
      }
      return this.giaBan;
    }

    kiemTraTonKho(soLuong) {
      return this.trangThai === App.Enums.TRANG_THAI.HOAT_DONG && this.soLuongTon >= Number(soLuong);
    }
  }

  class HinhAnhSanPham {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.sanPhamId = Number(data.sanPhamId || 0);
      this.duongDanHinhAnh = data.duongDanHinhAnh || '';
      this.moTaAnh = data.moTaAnh || '';
      this.laAnhChinh = Boolean(data.laAnhChinh);
      this.createdAt = data.createdAt || nowIso();
    }
  }

  class GioHang {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.nguoiDungId = Number(data.nguoiDungId || 0);
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }
  }

  class ChiTietGioHang {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.gioHangId = Number(data.gioHangId || 0);
      this.bienTheSanPhamId = Number(data.bienTheSanPhamId || 0);
      this.soLuong = Number(data.soLuong || 1);
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }

    tinhThanhTien(donGia) {
      return Number(donGia || 0) * this.soLuong;
    }
  }

  class KhuyenMai {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.tenKhuyenMai = data.tenKhuyenMai || '';
      this.maKhuyenMai = String(data.maKhuyenMai || '').trim().toUpperCase();
      this.phanTramKhuyenMai = Number(data.phanTramKhuyenMai || 0);
      this.ngayBatDau = data.ngayBatDau || '';
      this.ngayKetThuc = data.ngayKetThuc || '';
      this.moTa = data.moTa || '';
      this.trangThai = data.trangThai !== undefined ? Number(data.trangThai) : App.Enums.TRANG_THAI.HOAT_DONG;
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }

    kiemTraHieuLuc(ngayKiemTra) {
      if (this.trangThai !== App.Enums.TRANG_THAI.HOAT_DONG) {
        return { valid: false, reason: 'Mã khuyến mãi đã ngừng áp dụng.' };
      }
      var today = ngayKiemTra || new Date().toISOString().slice(0, 10);
      if (this.ngayBatDau && today < this.ngayBatDau) {
        return { valid: false, reason: 'Mã khuyến mãi chưa đến thời gian áp dụng.' };
      }
      if (this.ngayKetThuc && today > this.ngayKetThuc) {
        return { valid: false, reason: 'Mã khuyến mãi đã hết hạn.' };
      }
      return { valid: true };
    }
  }

  class DonHang {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.maDonHang = data.maDonHang || '';
      this.nguoiDungId = Number(data.nguoiDungId || 0);
      this.nhanVienId = data.nhanVienId ? Number(data.nhanVienId) : null;
      this.khuyenMaiId = data.khuyenMaiId ? Number(data.khuyenMaiId) : null;
      this.tenNguoiNhan = data.tenNguoiNhan || '';
      this.soDienThoaiNguoiNhan = data.soDienThoaiNguoiNhan || '';
      this.diaChiGiaoHang = data.diaChiGiaoHang || '';
      this.ghiChu = data.ghiChu || '';
      this.tamTinh = Number(data.tamTinh || 0);
      this.tienGiam = Number(data.tienGiam || 0);
      this.tongTien = Number(data.tongTien || 0);
      this.thoiGianDatHang = data.thoiGianDatHang || nowIso();
      this.trangThaiThanhToan = data.trangThaiThanhToan !== undefined
        ? Number(data.trangThaiThanhToan)
        : App.Enums.TRANG_THAI_THANH_TOAN.CHUA_THANH_TOAN;
      this.trangThaiMua = data.trangThaiMua !== undefined
        ? Number(data.trangThaiMua)
        : App.Enums.TRANG_THAI_MUA.DA_DAT;
      this.phuongThucThanhToan = data.phuongThucThanhToan !== undefined
        ? Number(data.phuongThucThanhToan)
        : App.Enums.PHUONG_THUC_THANH_TOAN.TIEN_MAT;
      this.daHoanTonKho = Boolean(data.daHoanTonKho);
      this.loaiDon = data.loaiDon || 'ONLINE'; // ONLINE | POS
      this.statusHistory = Array.isArray(data.statusHistory) ? data.statusHistory : [];
      this.createdAt = data.createdAt || nowIso();
      this.updatedAt = data.updatedAt || nowIso();
    }
  }

  class ChiTietDonHang {
    constructor(data) {
      data = data || {};
      this.id = data.id || 0;
      this.donHangId = Number(data.donHangId || 0);
      this.bienTheSanPhamId = Number(data.bienTheSanPhamId || 0);
      this.donGia = Number(data.donGia || 0);
      this.soLuong = Number(data.soLuong || 1);
      this.thanhTien = data.thanhTien !== undefined ? Number(data.thanhTien) : this.tinhThanhTien();
    }

    tinhThanhTien() {
      return Number(this.donGia || 0) * Number(this.soLuong || 0);
    }
  }

  App.Models = {
    NguoiDung: NguoiDung,
    KhachHang: KhachHang,
    NhanVien: NhanVien,
    Admin: Admin,
    createUserEntity: createUserEntity,
    DanhMuc: DanhMuc,
    MauSac: MauSac,
    KichThuoc: KichThuoc,
    SanPham: SanPham,
    BienTheSanPham: BienTheSanPham,
    HinhAnhSanPham: HinhAnhSanPham,
    GioHang: GioHang,
    ChiTietGioHang: ChiTietGioHang,
    KhuyenMai: KhuyenMai,
    DonHang: DonHang,
    ChiTietDonHang: ChiTietDonHang
  };
})(window);
